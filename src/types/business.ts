// ====================================================================
// Shared types — Business Health Diagnostic
// These types define the API contract between frontend and backend.
// NO business logic here — only data shapes.
// ====================================================================

export type Industry = "services" | "trade" | "production" | "technology" | "other";

export interface BusinessInput {
  industry: Industry;
  revenue: number;
  expenses: number;
  cash: number;
  receivables: number;
  liabilities: number;
  shortTermLiabilities: number;
  equity: number;
  totalAssets: number;
  inventory: number;
  employees: number;
}

export interface DimensionScores {
  profitability: number;
  liquidity: number;
  leverage: number;
  capital: number;
  efficiency: number;
  workforce: number;
}

export interface WorkforceIntelligence {
  profitPerEmployee: number;
  revenuePerEmployee: number;
  costPerEmployee: number;
  workforceEfficiencyRatio: number;
  laborCostRatio: number;
  diagnosis: WorkforceDiagnosis;
}

export type WorkforceDiagnosis =
  | "optimal"
  | "lean_efficient"
  | "overstaffed"
  | "understaffed"
  | "cost_heavy"
  | "low_output";

export interface DimensionDetail {
  key: keyof DimensionScores;
  label: string;
  score: number;
  weight: number;
  ratioLabel: string;
  ratioValue: number;
  ratioFormat: "percent" | "ratio" | "times";
  benchmark: string;
  interpretation: string;
}

export interface StrategicInsight {
  strength: { dimension: string; text: string };
  weakness: { dimension: string; text: string };
  nextStep: string;
  executiveSummary: string;
}

export interface BusinessResult {
  profit: number;
  profitMargin: number;
  currentAssets: number;
  currentRatio: number;
  debtRatio: number;
  equityRatio: number;
  assetTurnover: number;
  returnOnAssets: number;
  returnOnEquity: number;
  scores: DimensionScores;
  dimensions: DimensionDetail[];
  totalScore: number;
  status: string;
  statusColor: string;
  workforce: WorkforceIntelligence;
  insights: StrategicInsight;
}

export interface DimensionAnalysis {
  title: string;
  metaphor: string;
  body: string;
}

export interface PremiumReportData {
  introduction: string;
  dimensions: DimensionAnalysis[];
  riskInterpretation: string;
  strategicDirection: string;
}

// Workforce diagnosis labels — display-only text (not proprietary logic)
export const workforceDiagnosisLabels: Record<WorkforceDiagnosis, string> = {
  optimal: "Headcount, cost, and output are well-aligned. The team is sized correctly for current revenue levels and margin targets.",
  lean_efficient: "The team generates above-average revenue per person at below-average cost. This is a competitive advantage — but monitor for burnout and capacity limits.",
  overstaffed: "Revenue per employee is less than half the industry benchmark. Either the team is too large for current volumes, or output per person is structurally low.",
  understaffed: "Output per person is high, but cost pressure indicates the team is stretched thin. This creates execution risk.",
  cost_heavy: "Operating cost per employee consumes 95%+ of the revenue each person generates. The business is one bad quarter away from negative margins.",
  low_output: "Neither revenue nor profit per employee meets industry expectations.",
};

export const workforceDiagnosisLabel = (d: WorkforceDiagnosis): string => workforceDiagnosisLabels[d];
