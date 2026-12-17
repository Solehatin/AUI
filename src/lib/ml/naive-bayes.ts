import { DEFAULT_CLASS_KEY, FeatureVector, INDICATOR_CODES, UI_CLASSES } from "../domain";
import { mulberry32, shuffle } from "./random";

export interface NBRecord {
  features: FeatureVector;
  label: string;
}

export interface NBModel {
  classes: string[];
  priors: Record<string, number>;
  counts: Record<string, Record<string, Record<string, number>>>;
  featureTotals: Record<string, Record<string, number>>;
  classCounts: Record<string, number>;
  featureVocab: Record<string, string[]>;
  features: string[];
  alpha: number;
  priorWeight: number;
  trainingSize: number;
  trainedAt: string;
}

export interface NBTrainingOptions {
  classes?: string[];
  features?: string[];
  priors?: Record<string, number>;
  alpha?: number;
  priorWeight?: number;
}

export interface NBExplanationItem {
  feature: string;
  label: string;
  value: string;
  likelihood: number;
  pmi: number;
  direction: "mendukung" | "menolak";
}

export interface NBPrediction {
  classKey: string;
  probabilities: Record<string, number>;
  confidence: number;
  fallback: boolean;
  explanation: NBExplanationItem[];
  observedFeatures: number;
}

const DEFAULT_ALPHA = 1;
const DEFAULT_PRIOR_WEIGHT = 10;
const DEFAULT_THRESHOLD = 0.6;

function normalizedPrior(
  classKey: string,
  classCount: number,
  total: number,
  expertPrior: number | undefined,
  priorWeight: number,
) {
  if (total === 0) return 1;
  const expert = expertPrior ?? 1;
  return (classCount + priorWeight * expert) / (total + priorWeight);
}

function softmax(logScores: Record<string, number>): Record<string, number> {
  const values = Object.values(logScores);
  const max = Math.max(...values);
  const exps = Object.fromEntries(
    Object.entries(logScores).map(([key, value]) => [key, Math.exp(value - max)]),
  );
  const sum = Object.values(exps).reduce((acc, value) => acc + value, 0);
  return Object.fromEntries(Object.entries(exps).map(([key, value]) => [key, value / sum]));
}

function likelihood(
  model: NBModel,
  classKey: string,
  feature: string,
  value: string,
): number {
  const vocab = model.featureVocab[feature] ?? [];
  const counts = model.counts[classKey]?.[feature] ?? {};
  const total = model.featureTotals[classKey]?.[feature] ?? 0;
  const alpha = model.alpha;
  const vocabSize = Math.max(vocab.length, 1);
  if (vocab.includes(value)) {
    return ((counts[value] ?? 0) + alpha) / (total + alpha * vocabSize);
  }
  return alpha / (total + alpha * (vocabSize + 1));
}

export function trainNaiveBayes(records: NBRecord[], options: NBTrainingOptions = {}): NBModel {
  const classes = options.classes ?? Array.from(new Set(records.map((record) => record.label))).sort();
  const features = options.features ?? INDICATOR_CODES;
  const alpha = options.alpha ?? DEFAULT_ALPHA;
  const priorWeight = options.priorWeight ?? DEFAULT_PRIOR_WEIGHT;

  const counts: Record<string, Record<string, Record<string, number>>> = {};
  const featureTotals: Record<string, Record<string, number>> = {};
  const classCounts: Record<string, number> = {};
  const vocabSets: Record<string, Set<string>> = {};

  for (const classKey of classes) {
    counts[classKey] = {};
    featureTotals[classKey] = {};
    classCounts[classKey] = 0;
    for (const feature of features) {
      counts[classKey][feature] = {};
      featureTotals[classKey][feature] = 0;
      vocabSets[feature] = vocabSets[feature] ?? new Set<string>();
    }
  }

  let total = 0;
  for (const record of records) {
    if (!classes.includes(record.label)) continue;
    classCounts[record.label] += 1;
    total += 1;
    for (const feature of features) {
      const raw = record.features[feature];
      if (raw === null || raw === undefined || raw === "") continue;
      const value = String(raw);
      vocabSets[feature]?.add(value);
      counts[record.label][feature][value] = (counts[record.label][feature][value] ?? 0) + 1;
      featureTotals[record.label][feature] += 1;
    }
  }

  const priors: Record<string, number> = {};
  for (const classKey of classes) {
    const expert = options.priors?.[classKey];
    priors[classKey] = normalizedPrior(
      classKey,
      classCounts[classKey],
      total,
      expert,
      priorWeight,
    );
  }

  const featureVocab = Object.fromEntries(
    Object.entries(vocabSets).map(([feature, values]) => [feature, Array.from(values).sort()]),
  );

  return {
    classes,
    priors,
    counts,
    featureTotals,
    classCounts,
    featureVocab,
    features,
    alpha,
    priorWeight,
    trainingSize: total,
    trainedAt: new Date().toISOString(),
  };
}

export function predictNaiveBayes(
  model: NBModel,
  features: FeatureVector,
  threshold = DEFAULT_THRESHOLD,
): NBPrediction {
  const observed = model.features.filter((feature) => {
    const value = features[feature];
    return value !== null && value !== undefined && value !== "";
  });

  if (observed.length === 0) {
    const probabilities = { ...model.priors };
    const classKey = Object.entries(probabilities).sort((a, b) => b[1] - a[1])[0]?.[0] ?? DEFAULT_CLASS_KEY;
    return {
      classKey,
      probabilities,
      confidence: probabilities[classKey] ?? 0,
      fallback: true,
      explanation: [],
      observedFeatures: 0,
    };
  }

  const logScores: Record<string, number> = {};
  for (const classKey of model.classes) {
    let score = Math.log(Math.max(model.priors[classKey] ?? 1e-9, 1e-9));
    for (const feature of observed) {
      const value = String(features[feature]);
      score += Math.log(Math.max(likelihood(model, classKey, feature, value), 1e-12));
    }
    logScores[classKey] = score;
  }

  const probabilities = softmax(logScores);
  const bestClass = Object.entries(probabilities).sort((a, b) => b[1] - a[1])[0][0];
  const confidence = probabilities[bestClass];

  const explanation: NBExplanationItem[] = [];
  for (const feature of observed) {
    const value = String(features[feature]);
    const bestLikelihood = likelihood(model, bestClass, feature, value);
    let marginal = 0;
    for (const classKey of model.classes) {
      marginal += (model.priors[classKey] ?? 0) * likelihood(model, classKey, feature, value);
    }
    if (marginal <= 0 || bestLikelihood <= 0) continue;
    const pmi = Math.log(bestLikelihood) - Math.log(marginal);
    explanation.push({
      feature,
      label: feature,
      value,
      likelihood: bestLikelihood,
      pmi,
      direction: pmi >= 0 ? "mendukung" : "menolak",
    });
  }
  explanation.sort((a, b) => Math.abs(b.pmi) - Math.abs(a.pmi));

  return {
    classKey: bestClass,
    probabilities,
    confidence,
    fallback: confidence < threshold,
    explanation: explanation.slice(0, 6),
    observedFeatures: observed.length,
  };
}

export interface FoldPrediction {
  actual: string;
  predicted: string;
  confidence: number;
  fallback: boolean;
  probabilities: Record<string, number>;
}

export interface ClassMetric {
  classKey: string;
  precision: number;
  recall: number;
  f1: number;
  support: number;
}

export interface EvaluationMetrics {
  n: number;
  accuracy: number;
  macroF1: number;
  brier: number;
  threshold: number;
  coverage: number;
  personalizationAccuracy: number;
  coveredAccuracy: number;
  confusionMatrix: Record<string, Record<string, number>>;
  perClass: ClassMetric[];
}

export function evaluatePredictions(
  predictions: FoldPrediction[],
  classes: string[],
  threshold = DEFAULT_THRESHOLD,
): EvaluationMetrics {
  const n = predictions.length;
  let correct = 0;
  let brier = 0;
  let covered = 0;
  let coveredCorrect = 0;

  const confusionMatrix: Record<string, Record<string, number>> = {};
  for (const actual of classes) {
    confusionMatrix[actual] = {};
    for (const predicted of classes) confusionMatrix[actual][predicted] = 0;
  }

  for (const prediction of predictions) {
    if (prediction.actual === prediction.predicted) correct += 1;
    if (confusionMatrix[prediction.actual]?.[prediction.predicted] !== undefined) {
      confusionMatrix[prediction.actual][prediction.predicted] += 1;
    }
    for (const classKey of classes) {
      const target = prediction.actual === classKey ? 1 : 0;
      const p = prediction.probabilities[classKey] ?? 0;
      brier += (p - target) ** 2;
    }
    if (!prediction.fallback) {
      covered += 1;
      if (prediction.actual === prediction.predicted) coveredCorrect += 1;
    }
  }

  const perClass: ClassMetric[] = classes.map((classKey) => {
    const tp = confusionMatrix[classKey]?.[classKey] ?? 0;
    const fp = classes.reduce(
      (sum, actual) => sum + (actual === classKey ? 0 : (confusionMatrix[actual]?.[classKey] ?? 0)),
      0,
    );
    const fn = classes.reduce(
      (sum, predicted) => sum + (predicted === classKey ? 0 : (confusionMatrix[classKey]?.[predicted] ?? 0)),
      0,
    );
    const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
    const recall = tp + fn === 0 ? 0 : tp / (tp + fn);
    const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);
    const support = classes.reduce(
      (sum, predicted) => sum + (confusionMatrix[classKey]?.[predicted] ?? 0),
      0,
    );
    return { classKey, precision, recall, f1, support };
  });

  const macroF1 =
    perClass.length === 0 ? 0 : perClass.reduce((sum, item) => sum + item.f1, 0) / perClass.length;

  return {
    n,
    accuracy: n === 0 ? 0 : correct / n,
    macroF1,
    brier: n === 0 ? 0 : brier / n,
    threshold,
    coverage: n === 0 ? 0 : covered / n,
    personalizationAccuracy: n === 0 ? 0 : coveredCorrect / n,
    coveredAccuracy: covered === 0 ? 0 : coveredCorrect / covered,
    confusionMatrix,
    perClass,
  };
}

export function stratifiedFolds(records: NBRecord[], k: number, seed = 42): NBRecord[][] {
  const random = mulberry32(seed);
  const groups = new Map<string, NBRecord[]>();
  for (const record of records) {
    const group = groups.get(record.label) ?? [];
    group.push(record);
    groups.set(record.label, group);
  }
  const folds: NBRecord[][] = Array.from({ length: k }, () => []);
  let index = 0;
  for (const group of groups.values()) {
    for (const record of shuffle(group, random)) {
      folds[index % k].push(record);
      index += 1;
    }
  }
  return shuffle(folds, random).filter((fold) => fold.length > 0);
}

export interface CrossValidationResult {
  model: NBModel;
  metrics: EvaluationMetrics;
  predictions: FoldPrediction[];
  folds: number;
}

export function crossValidateNaiveBayes(
  records: NBRecord[],
  options: NBTrainingOptions & { folds?: number; threshold?: number; seed?: number } = {},
): CrossValidationResult {
  const classes =
    options.classes ?? Array.from(new Set(records.map((record) => record.label))).sort();
  const threshold = options.threshold ?? DEFAULT_THRESHOLD;
  const requestedFolds = options.folds ?? 10;
  const folds = stratifiedFolds(records, Math.min(requestedFolds, Math.max(2, records.length)), options.seed ?? 42);

  const predictions: FoldPrediction[] = [];
  for (const testFold of folds) {
    const testSet = new Set(testFold);
    const train = records.filter((record) => !testSet.has(record));
    if (train.length === 0) continue;
    const model = trainNaiveBayes(train, { ...options, classes });
    for (const record of testFold) {
      const prediction = predictNaiveBayes(model, record.features, threshold);
      predictions.push({
        actual: record.label,
        predicted: prediction.classKey,
        confidence: prediction.confidence,
        fallback: prediction.fallback,
        probabilities: prediction.probabilities,
      });
    }
  }

  const finalModel = trainNaiveBayes(records, { ...options, classes });
  return {
    model: finalModel,
    metrics: evaluatePredictions(predictions, classes, threshold),
    predictions,
    folds: folds.length,
  };
}

export function classDisplayName(classKey: string) {
  return UI_CLASSES.find((profile) => profile.key === classKey)?.name ?? classKey;
}
