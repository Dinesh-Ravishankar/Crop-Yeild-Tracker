import { CROP_BENCHMARKS, SAMPLE_RECORDS } from './cropData';
import type {
  CropMixEntry,
  FarmTwinScenario,
  FarmTwinResult,
  ForecastCase,
  RiskAlert,
  SavedFarmTwinScenario,
  ScoreBreakdown,
} from '../types';

const STORAGE_KEY = 'croptracker.farmTwin.scenarios.v1';

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

const seasonFactor = (season: string, primarySeason: string) => {
  if (!season || season.toLowerCase() === 'any') return 0.02;
  return season.toLowerCase() === primarySeason.toLowerCase() ? 0.08 : -0.06;
};

const irrigationYieldFactor: Record<string, number> = {
  Drip: 0.08,
  Sprinkler: 0.04,
  Canal: 0.02,
  Borewell: 0.01,
  Rainfed: -0.05,
};

const irrigationCostFactor: Record<string, number> = {
  Drip: 0.12,
  Sprinkler: 0.08,
  Canal: 0.04,
  Borewell: 0.06,
  Rainfed: -0.04,
};

const weatherYieldFactor: Record<string, number> = {
  Dry: -0.11,
  Normal: 0,
  Wet: 0.06,
};

const weatherCostFactor: Record<string, number> = {
  Dry: 0.09,
  Normal: 0,
  Wet: 0.03,
};

const riskBandSpread: Record<string, number> = {
  Low: 0.07,
  Medium: 0.13,
  High: 0.2,
};

const maxOrOne = (values: number[]) => {
  const max = Math.max(...values);
  return max > 0 ? max : 1;
};

const averageSellingPrice = (cropName: string) => {
  const entries = SAMPLE_RECORDS.filter((r) => r.cropName === cropName && r.yieldKg > 0);
  if (entries.length === 0) return 24;
  const total = entries.reduce((sum, r) => sum + r.sellingPricePerKg, 0);
  return total / entries.length;
};

const forecastMargin = (profit: number, revenue: number) => (revenue <= 0 ? 0 : (profit / revenue) * 100);

const confidenceScore = (mix: CropMixEntry[]) => {
  if (mix.length === 0) return 40;
  let score = 50;
  mix.forEach((m) => {
    const count = SAMPLE_RECORDS.filter((r) => r.cropName === m.cropName).length;
    score += Math.min(10, count * 2);
  });
  return Math.max(45, Math.min(95, score));
};

const buildTimeline = (scenario: FarmTwinScenario): FarmTwinResult['timeline'] => {
  const baseTasks = [
    { week: 1, task: 'Land Prep & Sowing', details: `Prepare land and begin sowing for ${scenario.season}.`, costImpactPercent: 18 },
    { week: 2, task: 'Moisture Check', details: `${scenario.irrigationMode} water scheduling and moisture baseline check.`, costImpactPercent: 4 },
    { week: 4, task: 'Nutrient Stage 1', details: 'Apply first fertilizer dose and monitor uptake.', costImpactPercent: 14 },
    { week: 6, task: 'Pest Surveillance', details: 'Scout field hotspots and trigger targeted spray only if required.', costImpactPercent: 8 },
    { week: 8, task: 'Nutrient Stage 2', details: 'Second-stage fertilizer with weather-aware dosage.', costImpactPercent: 11 },
    { week: 10, task: 'Yield Lock Pass', details: 'Pre-harvest inspection and stress mitigation actions.', costImpactPercent: 7 },
    { week: 12, task: 'Harvest & Market Window', details: 'Harvest scheduling and sale channel optimization.', costImpactPercent: 9 },
  ];

  return baseTasks;
};

const buildRiskAlerts = (scenario: FarmTwinScenario, base: ForecastCase): RiskAlert[] => {
  const alerts: RiskAlert[] = [];

  const largestShare = scenario.cropMix.length > 0
    ? Math.max(...scenario.cropMix.map((m) => (scenario.totalAcres > 0 ? (m.acres / scenario.totalAcres) * 100 : 0)))
    : 0;

  if (scenario.weatherCondition === 'Dry') {
    alerts.push({
      level: 'high',
      title: 'Moisture Stress Risk',
      message: 'Dry weather profile can significantly reduce crop realization.',
      mitigation: 'Prioritize drip zones, mulch exposed soil, and schedule two extra moisture checks.',
      impact: 'Can recover 6-10% yield if executed on time.',
    });
  }

    if (base.margin < 12) {
      alerts.push({
        level: 'high',
        title: 'Low Margin Projection',
        message: 'Base case margin is below healthy threshold.',
        mitigation: 'Trim high-input acres and switch part of area to lower cost crop set.',
        impact: 'Expected margin improvement 4-9 points.',
      });
    }

    if (base.cost > scenario.budget * 0.95) {
      alerts.push({
        level: 'medium',
        title: 'Budget Pressure',
        message: 'Projected cost is close to budget limit.',
        mitigation: 'Stagger input purchases and reserve 8-10% buffer for contingencies.',
        impact: 'Reduces emergency funding risk.',
      });
    }

    if (largestShare >= 60) {
      alerts.push({
        level: 'medium',
        title: 'Concentration Risk',
        message: 'Large dependence on a single crop increases volatility.',
        mitigation: 'Diversify 10-20% acreage into second-best season-aligned crop.',
        impact: 'Improves downside resilience in bad weather.',
      });
    }

    if (alerts.length === 0) {
      alerts.push({
        level: 'low',
        title: 'Risk Profile Stable',
        message: 'No major threshold breaches detected for the selected scenario.',
        mitigation: 'Continue weekly field monitoring and keep a cost buffer.',
        impact: 'Maintains current forecast stability.',
      });
    }

    return alerts;
  };

  const scoreScenario = (scenario: FarmTwinScenario, result: Omit<FarmTwinResult, 'scoreBreakdown' | 'totalScore'>): ScoreBreakdown => {
    const profitIndex = clamp01(result.base.profit / Math.max(1, scenario.budget * 0.35));
    const stabilityIndex = clamp01(result.base.profit <= 0 ? 0 : result.worst.profit / result.base.profit);

    const weightedRisk = result.riskAlerts.reduce((sum, a) => {
      if (a.level === 'high') return sum + 0.45;
      if (a.level === 'medium') return sum + 0.25;
      return sum + 0.1;
    }, 0);
    const riskSafetyIndex = clamp01(1 - weightedRisk / 1.2);

    const overBudget = Math.max(0, result.base.cost - scenario.budget);
    const budgetFitIndex = clamp01(1 - overBudget / Math.max(1, scenario.budget));

    return {
      profitIndex,
      stabilityIndex,
      riskSafetyIndex,
      budgetFitIndex,
    };
  };

  export const simulateFarmTwin = (scenario: FarmTwinScenario): FarmTwinResult => {
    let baseYield = 0;
    let baseRevenue = 0;
    let baseCost = 0;

    scenario.cropMix.forEach((mix) => {
      const benchmark = CROP_BENCHMARKS[mix.cropName];
      if (!benchmark || mix.acres <= 0) return;

      const yieldAdj = seasonFactor(scenario.season, benchmark.primarySeason)
        + (irrigationYieldFactor[scenario.irrigationMode] ?? 0)
        + (weatherYieldFactor[scenario.weatherCondition] ?? 0);

      const realizedYieldPerAcre = benchmark.avgYieldPerAcre * Math.max(0.55, Math.min(1.45, 1 + yieldAdj));

      const costAdj = (irrigationCostFactor[scenario.irrigationMode] ?? 0)
        + (weatherCostFactor[scenario.weatherCondition] ?? 0);
      const realizedCostPerAcre = benchmark.avgCostPerAcre * Math.max(0.75, Math.min(1.55, 1 + costAdj));

      const pricePerKg = averageSellingPrice(mix.cropName);

      baseYield += realizedYieldPerAcre * mix.acres;
      baseCost += realizedCostPerAcre * mix.acres;
      baseRevenue += realizedYieldPerAcre * pricePerKg * mix.acres;
    });

    const baseProfit = baseRevenue - baseCost;
    const spread = riskBandSpread[scenario.riskTolerance] ?? 0.12;
    const weatherSpreadBump = scenario.weatherCondition === 'Dry' ? 0.04 : (scenario.weatherCondition === 'Wet' ? 0.02 : 0);
    const totalSpread = spread + weatherSpreadBump;

    const base: ForecastCase = {
      yieldKg: baseYield,
      revenue: baseRevenue,
      cost: baseCost,
      profit: baseProfit,
      margin: forecastMargin(baseProfit, baseRevenue),
    };

    const bestYield = baseYield * (1 + totalSpread * 0.8);
    const bestRevenue = baseRevenue * (1 + totalSpread);
    const bestCost = baseCost * (1 - totalSpread * 0.25);
    const bestProfit = bestRevenue - bestCost;

    const worstYield = baseYield * (1 - totalSpread * 0.85);
    const worstRevenue = baseRevenue * (1 - totalSpread);
    const worstCost = baseCost * (1 + totalSpread * 0.35);
    const worstProfit = worstRevenue - worstCost;

    const best: ForecastCase = {
      yieldKg: bestYield,
      revenue: bestRevenue,
      cost: bestCost,
      profit: bestProfit,
      margin: forecastMargin(bestProfit, bestRevenue),
    };

    const worst: ForecastCase = {
      yieldKg: worstYield,
      revenue: worstRevenue,
      cost: worstCost,
      profit: worstProfit,
      margin: forecastMargin(worstProfit, worstRevenue),
    };

    const riskAlerts = buildRiskAlerts(scenario, base);
    const timeline = buildTimeline(scenario);

    const draftResult = {
      scenarioId: scenario.id,
      confidence: confidenceScore(scenario.cropMix),
      base,
      best,
      worst,
      riskAlerts,
      timeline,
    };

    const scoreBreakdown = scoreScenario(scenario, draftResult);
    const totalScore = (
      0.45 * scoreBreakdown.profitIndex +
      0.25 * scoreBreakdown.stabilityIndex +
      0.2 * scoreBreakdown.riskSafetyIndex +
      0.1 * scoreBreakdown.budgetFitIndex
    ) * 100;

    return {
      ...draftResult,
      scoreBreakdown,
      totalScore,
    };
  };

  export const recommendScenarios = (saved: SavedFarmTwinScenario[]) => {
    if (saved.length === 0) return { recommendedId: '', sorted: [] as SavedFarmTwinScenario[] };

    const sorted = [...saved].sort((a, b) => b.result.totalScore - a.result.totalScore);
    return {
      recommendedId: sorted[0].scenario.id,
      sorted,
    };
  };

  export const loadSavedFarmTwinScenarios = (): SavedFarmTwinScenario[] => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as SavedFarmTwinScenario[];
      if (!Array.isArray(parsed)) return [];
      return parsed;
    } catch {
      return [];
    }
  };

  const persist = (items: SavedFarmTwinScenario[]) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  };

  export const saveFarmTwinScenario = (entry: SavedFarmTwinScenario) => {
    const current = loadSavedFarmTwinScenarios();
    const deduped = current.filter((x) => x.scenario.id !== entry.scenario.id);
    persist([entry, ...deduped].slice(0, 20));
  };

  export const deleteFarmTwinScenario = (id: string) => {
    const current = loadSavedFarmTwinScenarios();
    persist(current.filter((x) => x.scenario.id !== id));
  };

  export const scenarioSummaryStats = (saved: SavedFarmTwinScenario[]) => {
    if (saved.length === 0) {
      return { maxProfit: 0, minRiskAlerts: 0, bestScore: 0 };
    }

    const maxProfit = maxOrOne(saved.map((s) => s.result.base.profit));
    const minRiskAlerts = Math.min(...saved.map((s) => s.result.riskAlerts.length));
    const bestScore = maxOrOne(saved.map((s) => s.result.totalScore));
    return { maxProfit, minRiskAlerts, bestScore };
  };
