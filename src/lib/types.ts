import type { UISpec } from "./domain";

export interface DecisionExplanation {
  feature: string;
  label: string;
  value: string;
  direction: "mendukung" | "menolak";
  pmi?: number;
  likelihood?: number;
}

export interface AppliedRuleSummary {
  id: string;
  name: string;
  rationale: string;
}

export interface DecisionResult {
  classKey: string;
  className: string;
  classDescription: string;
  confidence: number;
  probabilities: Record<string, number>;
  fallback: boolean;
  explanation: DecisionExplanation[];
  uiSpec: UISpec;
  baseSpec: UISpec;
  appliedRules: AppliedRuleSummary[];
  modelVersion: string;
  observedFeatures: number;
  threshold: number;
}

export interface SessionSummary {
  id: string;
  participantId: string | null;
  deviceType: string;
  networkQuality: string;
  clicks: number;
  durationSec: number;
  frequency: number;
  pagesVisited: string[];
  navPattern: string;
  startedAt: string;
}

export interface ClassMetricSummary {
  classKey: string;
  precision: number;
  recall: number;
  f1: number;
  support: number;
}

export interface CVFoldPrediction {
  actual: string;
  predicted: string;
  confidence: number;
  fallback: boolean;
  probabilities: Record<string, number>;
}

export interface EvaluationSummary {
  n: number;
  accuracy: number;
  macroF1: number;
  brier: number;
  threshold: number;
  coverage: number;
  personalizationAccuracy: number;
  coveredAccuracy: number;
  confusionMatrix: Record<string, Record<string, number>>;
  perClass: ClassMetricSummary[];
  predictions?: CVFoldPrediction[];
}

export interface ModelConfigSummary {
  n?: number;
  s?: number;
  noise?: number;
  seed?: number;
  alpha?: number;
  priorWeight?: number;
  folds?: number;
  threshold?: number;
  includeReal?: boolean;
  realRecords?: number;
  syntheticRecords?: number;
}

export interface ModelVersionSummary {
  id: string;
  name: string;
  algorithm: string;
  createdAt: string;
  config: ModelConfigSummary;
  metrics: EvaluationSummary;
}

