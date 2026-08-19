export interface CropRecord {
  id: string;
  season: string;
  cropName: string;
  landAreaAcres: number;
  irrigationType: string;
  soilType: string;
  seedCost: number;
  fertilizerCost: number;
  pesticideCost: number;
  laborCost: number;
  miscCost: number;
  yieldKg: number;
  sellingPricePerKg: number;
}

export interface CropBenchmark {
  avgYieldPerAcre: number;
  avgCostPerAcre: number;
  primarySeason: string;
}

export interface Analytics {
  mostProfitableCrop: string;
  totalInvestment: number;
  totalRevenue: number;
  totalNetProfit: number;
  totalRecords: number;
}

export interface PortfolioRequest {
  totalAcres: number;
  budget: number;
  season: string;
  riskTolerance: 'Low' | 'Medium' | 'High';
}

export interface PortfolioAllocation {
  cropName: string;
  allocatedAcres: number;
  expectedYieldKg: number;
  expectedRevenue: number;
  expectedCost: number;
  expectedProfit: number;
  rationale: string;
}

export interface PortfolioPlan {
  feasible: boolean;
  budgetConstrained: boolean;
  message: string;
  riskBand: string;
  allocations: PortfolioAllocation[];
  totalAllocatedAcres: number;
  totalExpectedYieldKg: number;
  totalExpectedRevenue: number;
  totalExpectedCost: number;
  totalExpectedProfit: number;
}

export type RiskTolerance = 'Low' | 'Medium' | 'High';
export type WeatherCondition = 'Dry' | 'Normal' | 'Wet';
export type IrrigationMode = 'Canal' | 'Drip' | 'Sprinkler' | 'Rainfed' | 'Borewell';

export interface CropMixEntry {
  cropName: string;
  acres: number;
}

export interface FarmTwinScenario {
  id: string;
  name: string;
  totalAcres: number;
  budget: number;
  season: string;
  irrigationMode: IrrigationMode;
  weatherCondition: WeatherCondition;
  riskTolerance: RiskTolerance;
  cropMix: CropMixEntry[];
  createdAt: string;
}

export interface ForecastCase {
  yieldKg: number;
  revenue: number;
  cost: number;
  profit: number;
  margin: number;
}

export type AlertLevel = 'low' | 'medium' | 'high';

export interface RiskAlert {
  level: AlertLevel;
  title: string;
  message: string;
  mitigation: string;
  impact: string;
}

export interface ActionTimelineItem {
  week: number;
  task: string;
  details: string;
  costImpactPercent: number;
}

export interface ScoreBreakdown {
  profitIndex: number;
  stabilityIndex: number;
  riskSafetyIndex: number;
  budgetFitIndex: number;
}

export interface FarmTwinResult {
  scenarioId: string;
  confidence: number;
  base: ForecastCase;
  best: ForecastCase;
  worst: ForecastCase;
  riskAlerts: RiskAlert[];
  timeline: ActionTimelineItem[];
  scoreBreakdown: ScoreBreakdown;
  totalScore: number;
}

export interface SavedFarmTwinScenario {
  scenario: FarmTwinScenario;
  result: FarmTwinResult;
}
