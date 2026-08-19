import type { CropRecord, Analytics, CropBenchmark, PortfolioPlan, PortfolioRequest } from '../types';

// Mirrors KnowledgeBase.h constants
export const CROP_BENCHMARKS: Record<string, CropBenchmark> = {
  Wheat:     { avgYieldPerAcre: 1200, avgCostPerAcre: 15000, primarySeason: 'Winter' },
  Rice:      { avgYieldPerAcre: 1800, avgCostPerAcre: 25000, primarySeason: 'Monsoon' },
  Corn:      { avgYieldPerAcre: 2500, avgCostPerAcre: 18000, primarySeason: 'Summer' },
  Soybean:   { avgYieldPerAcre: 1000, avgCostPerAcre: 12000, primarySeason: 'Summer' },
  Potato:    { avgYieldPerAcre: 8000, avgCostPerAcre: 45000, primarySeason: 'Winter' },
  Cotton:    { avgYieldPerAcre: 800,  avgCostPerAcre: 20000, primarySeason: 'Spring' },
  Sugarcane: { avgYieldPerAcre: 35000,avgCostPerAcre: 60000, primarySeason: 'Yearly' },
};

// Finance helpers
export const getTotalInvestment = (r: CropRecord) =>
  r.seedCost + r.fertilizerCost + r.pesticideCost + r.laborCost + r.miscCost;

export const getGrossRevenue = (r: CropRecord) =>
  r.yieldKg * r.sellingPricePerKg;

export const getNetProfit = (r: CropRecord) =>
  getGrossRevenue(r) - getTotalInvestment(r);

export const getProfitMargin = (r: CropRecord) => {
  const inv = getTotalInvestment(r);
  return inv === 0 ? 0 : (getNetProfit(r) / inv) * 100;
};

// Analytics summary
export const buildAnalytics = (records: CropRecord[]): Analytics => {
  if (records.length === 0) {
    return { mostProfitableCrop: 'N/A', totalInvestment: 0, totalRevenue: 0, totalNetProfit: 0, totalRecords: 0 };
  }
  const profitMap: Record<string, number> = {};
  let totalInvestment = 0, totalRevenue = 0, totalNetProfit = 0;
  records.forEach(r => {
    const p = getNetProfit(r);
    profitMap[r.cropName] = (profitMap[r.cropName] ?? 0) + p;
    totalInvestment += getTotalInvestment(r);
    totalRevenue += getGrossRevenue(r);
    totalNetProfit += p;
  });
  const mostProfitableCrop = Object.entries(profitMap).sort((a, b) => b[1] - a[1])[0][0];
  return { mostProfitableCrop, totalInvestment, totalRevenue, totalNetProfit, totalRecords: records.length };
};

// Sample seed data (mirrors what backend stores in records.csv)
export const SAMPLE_RECORDS: CropRecord[] = [
  {
    id: '1',
    season: 'Winter 2024',
    cropName: 'Wheat',
    landAreaAcres: 2.5,
    irrigationType: 'Canal',
    soilType: 'Loamy',
    seedCost: 5000,
    fertilizerCost: 3000,
    pesticideCost: 1200,
    laborCost: 4000,
    miscCost: 1000,
    yieldKg: 1250,
    sellingPricePerKg: 25.5,
  },
  {
    id: '2',
    season: 'Monsoon 2024',
    cropName: 'Rice',
    landAreaAcres: 3.0,
    irrigationType: 'Rainfed',
    soilType: 'Clay',
    seedCost: 7000,
    fertilizerCost: 5000,
    pesticideCost: 1800,
    laborCost: 8000,
    miscCost: 2000,
    yieldKg: 1900,
    sellingPricePerKg: 30.0,
  },
  {
    id: '3',
    season: 'Winter 2024',
    cropName: 'Potato',
    landAreaAcres: 1.8,
    irrigationType: 'Drip',
    soilType: 'Sandy Loam',
    seedCost: 15000,
    fertilizerCost: 10000,
    pesticideCost: 2600,
    laborCost: 12000,
    miscCost: 3000,
    yieldKg: 8500,
    sellingPricePerKg: 12.0,
  },
  {
    id: '4',
    season: 'Summer 2024',
    cropName: 'Corn',
    landAreaAcres: 2.2,
    irrigationType: 'Sprinkler',
    soilType: 'Sandy Loam',
    seedCost: 6200,
    fertilizerCost: 4100,
    pesticideCost: 1300,
    laborCost: 5200,
    miscCost: 1200,
    yieldKg: 5100,
    sellingPricePerKg: 19.5,
  },
  {
    id: '5',
    season: 'Spring 2024',
    cropName: 'Cotton',
    landAreaAcres: 1.9,
    irrigationType: 'Canal',
    soilType: 'Black Soil',
    seedCost: 5600,
    fertilizerCost: 3800,
    pesticideCost: 1700,
    laborCost: 6400,
    miscCost: 1100,
    yieldKg: 1650,
    sellingPricePerKg: 72.0,
  },
  {
    id: '6',
    season: 'Yearly 2024',
    cropName: 'Sugarcane',
    landAreaAcres: 3.4,
    irrigationType: 'Borewell',
    soilType: 'Clay',
    seedCost: 18000,
    fertilizerCost: 11500,
    pesticideCost: 4200,
    laborCost: 15000,
    miscCost: 3200,
    yieldKg: 118000,
    sellingPricePerKg: 3.8,
  },
  {
    id: '7',
    season: 'Monsoon 2024',
    cropName: 'Rice',
    landAreaAcres: 2.8,
    irrigationType: 'Rainfed',
    soilType: 'Clay',
    seedCost: 7400,
    fertilizerCost: 5200,
    pesticideCost: 2100,
    laborCost: 8600,
    miscCost: 1800,
    yieldKg: 5600,
    sellingPricePerKg: 31.2,
  },
];

const toLower = (value: string) => value.trim().toLowerCase();

const stdDev = (values: number[]) => {
  if (values.length <= 1) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((acc, v) => {
    const d = v - mean;
    return acc + d * d;
  }, 0) / values.length;
  return Math.sqrt(variance);
};

const riskPenaltyWeight = (risk: PortfolioRequest['riskTolerance']) => {
  if (risk === 'Low') return 1.5;
  if (risk === 'High') return 0.6;
  return 1.0;
};

const diversifyCount = (risk: PortfolioRequest['riskTolerance']) => {
  if (risk === 'Low') return 3;
  if (risk === 'High') return 1;
  return 2;
};

export const buildPortfolioPlan = (
  request: PortfolioRequest,
  records: CropRecord[] = SAMPLE_RECORDS
): PortfolioPlan => {
  const emptyPlan: PortfolioPlan = {
    feasible: false,
    budgetConstrained: false,
    message: '',
    riskBand: request.riskTolerance,
    allocations: [],
    totalAllocatedAcres: 0,
    totalExpectedYieldKg: 0,
    totalExpectedRevenue: 0,
    totalExpectedCost: 0,
    totalExpectedProfit: 0,
  };

  if (request.totalAcres <= 0) {
    return { ...emptyPlan, message: 'Total acres must be greater than 0.' };
  }
  if (request.budget <= 0) {
    return { ...emptyPlan, message: 'Budget must be greater than 0.' };
  }

  type CropStats = {
    totalArea: number;
    totalYield: number;
    totalRevenue: number;
    totalCost: number;
    profitPerAcre: number[];
  };

  const statsByCrop: Record<string, CropStats> = {};
  records.forEach((r) => {
    if (r.landAreaAcres <= 0) return;
    const current = statsByCrop[r.cropName] ?? {
      totalArea: 0,
      totalYield: 0,
      totalRevenue: 0,
      totalCost: 0,
      profitPerAcre: [],
    };
    const totalCost = getTotalInvestment(r);
    const revenue = getGrossRevenue(r);
    const profit = revenue - totalCost;

    current.totalArea += r.landAreaAcres;
    current.totalYield += r.yieldKg;
    current.totalRevenue += revenue;
    current.totalCost += totalCost;
    current.profitPerAcre.push(profit / r.landAreaAcres);
    statsByCrop[r.cropName] = current;
  });

  const seasonFilter = toLower(request.season || 'Any');
  const penalty = riskPenaltyWeight(request.riskTolerance);

  const candidates = Object.entries(CROP_BENCHMARKS).map(([cropName, intel]) => {
    const stats = statsByCrop[cropName];
    const histYieldPerAcre = stats ? stats.totalYield / stats.totalArea : intel.avgYieldPerAcre;
    const histRevenuePerAcre = stats ? stats.totalRevenue / stats.totalArea : 0;
    const histCostPerAcre = stats ? stats.totalCost / stats.totalArea : intel.avgCostPerAcre;

    const benchmarkYield = intel.avgYieldPerAcre;
    const yieldRatio = Math.min(1.2, Math.max(0.8, benchmarkYield > 0 ? histYieldPerAcre / benchmarkYield : 1));
    const expectedYieldPerAcre = benchmarkYield * yieldRatio;
    const expectedCostPerAcre = (histCostPerAcre + intel.avgCostPerAcre) / 2;

    const marketPricePerKg = histYieldPerAcre > 0 && histRevenuePerAcre > 0
      ? histRevenuePerAcre / histYieldPerAcre
      : 24;

    const expectedRevenuePerAcre = expectedYieldPerAcre * marketPricePerKg;
    const expectedProfitPerAcre = expectedRevenuePerAcre - expectedCostPerAcre;
    const vol = stats ? stdDev(stats.profitPerAcre) : expectedCostPerAcre * 0.2;
    const normalizedVol = expectedCostPerAcre > 0 ? vol / expectedCostPerAcre : 0;
    const riskPenalty = normalizedVol * expectedCostPerAcre * penalty;

    const seasonAligned = seasonFilter === 'any' || seasonFilter === '' || toLower(intel.primarySeason) === seasonFilter;
    const seasonBonus = seasonAligned ? expectedCostPerAcre * 0.04 : -expectedCostPerAcre * 0.02;

    return {
      cropName,
      expectedYieldPerAcre,
      expectedRevenuePerAcre,
      expectedCostPerAcre,
      expectedProfitPerAcre,
      rationale: seasonAligned ? 'season-aligned' : 'off-season',
      score: expectedProfitPerAcre - riskPenalty + seasonBonus,
    };
  }).filter(c => c.score > 0).sort((a, b) => b.score - a.score);

  if (candidates.length === 0) {
    return { ...emptyPlan, message: 'No feasible profitable crops found under current assumptions.' };
  }

  const take = Math.min(diversifyCount(request.riskTolerance), candidates.length);
  const selected = candidates.slice(0, take);
  const totalScore = selected.reduce((sum, c) => sum + c.score, 0);
  if (totalScore <= 0) {
    return { ...emptyPlan, message: 'Plan generation failed due to low candidate quality.' };
  }

  const plan: PortfolioPlan = {
    feasible: true,
    budgetConstrained: false,
    message: 'Plan generated successfully within budget and acreage limits.',
    riskBand: request.riskTolerance,
    allocations: selected.map((c) => {
      const weight = c.score / totalScore;
      const acres = request.totalAcres * weight;
      return {
        cropName: c.cropName,
        allocatedAcres: acres,
        expectedYieldKg: acres * c.expectedYieldPerAcre,
        expectedRevenue: acres * c.expectedRevenuePerAcre,
        expectedCost: acres * c.expectedCostPerAcre,
        expectedProfit: acres * c.expectedProfitPerAcre,
        rationale: c.rationale,
      };
    }),
    totalAllocatedAcres: 0,
    totalExpectedYieldKg: 0,
    totalExpectedRevenue: 0,
    totalExpectedCost: 0,
    totalExpectedProfit: 0,
  };

  plan.allocations.forEach((a) => {
    plan.totalAllocatedAcres += a.allocatedAcres;
    plan.totalExpectedYieldKg += a.expectedYieldKg;
    plan.totalExpectedRevenue += a.expectedRevenue;
    plan.totalExpectedCost += a.expectedCost;
    plan.totalExpectedProfit += a.expectedProfit;
  });

  if (plan.totalExpectedCost > request.budget && plan.totalExpectedCost > 0) {
    const scale = request.budget / plan.totalExpectedCost;
    plan.budgetConstrained = true;
    plan.message = 'Plan adjusted to stay within budget. Some land remains unallocated.';

    plan.totalAllocatedAcres = 0;
    plan.totalExpectedYieldKg = 0;
    plan.totalExpectedRevenue = 0;
    plan.totalExpectedCost = 0;
    plan.totalExpectedProfit = 0;

    plan.allocations = plan.allocations.map((a) => ({
      ...a,
      allocatedAcres: a.allocatedAcres * scale,
      expectedYieldKg: a.expectedYieldKg * scale,
      expectedRevenue: a.expectedRevenue * scale,
      expectedCost: a.expectedCost * scale,
      expectedProfit: a.expectedProfit * scale,
    }));

    plan.allocations.forEach((a) => {
      plan.totalAllocatedAcres += a.allocatedAcres;
      plan.totalExpectedYieldKg += a.expectedYieldKg;
      plan.totalExpectedRevenue += a.expectedRevenue;
      plan.totalExpectedCost += a.expectedCost;
      plan.totalExpectedProfit += a.expectedProfit;
    });
  }

  return plan;
};
