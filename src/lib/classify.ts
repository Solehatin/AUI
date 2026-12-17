import "server-only";

import type { Prisma } from "../generated/prisma/client";
import { prisma } from "./db";
import {
  DEFAULT_CLASS_KEY,
  FeatureVector,
  INDICATOR_MAP,
  NEUTRAL_UI_SPEC,
  RULE_DEFINITIONS,
  RuleDefinition,
  UI_CLASS_MAP,
  UI_CLASSES,
  UIProfileDefinition,
  UISpec,
  applyRuleList,
} from "./domain";
import {
  NBModel,
  trainNaiveBayes,
  predictNaiveBayes,
} from "./ml/naive-bayes";
import { generateSyntheticData } from "./ml/synthetic";
import type { DecisionResult, SessionSummary } from "./types";
import { parseJson } from "./utils";

const THRESHOLD = 0.6;

type SessionWithParticipant = Prisma.SessionGetPayload<{
  include: { participant: { include: { preferences: true } } };
}>;

let fallbackModel: { model: NBModel; name: string } | null = null;

async function loadClasses(): Promise<UIProfileDefinition[]> {
  const rows = await prisma.uIClass.findMany({
    where: { active: true },
    orderBy: { prior: "desc" },
  });
  if (rows.length === 0) return [...UI_CLASSES];
  return rows.map((row) => ({
    key: row.key,
    name: row.name,
    description: row.description,
    prior: row.prior,
    uiSpec: parseJson<UISpec>(row.uiSpec, NEUTRAL_UI_SPEC),
  }));
}

async function loadRules(): Promise<RuleDefinition[]> {
  const rows = await prisma.rule.findMany({
    where: { active: true },
    orderBy: { priority: "asc" },
  });
  if (rows.length === 0) return [...RULE_DEFINITIONS];
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    priority: row.priority,
    conditions: parseJson<FeatureVector>(row.conditions, {}),
    overrides: parseJson<Partial<UISpec>>(row.overrides, {}),
    rationale: row.rationale ?? "",
  }));
}

export async function getActiveModel(): Promise<{ model: NBModel; name: string }> {
  const row = await prisma.modelVersion.findFirst({
    orderBy: { createdAt: "desc" },
  });
  if (row?.artifact) {
    const model = parseJson<NBModel | null>(row.artifact, null);
    if (model) return { model, name: row.name };
  }

  if (!fallbackModel) {
    const synthetic = generateSyntheticData({ n: 500, s: 0.5, noise: 0.1, seed: 7 });
    const records = synthetic.map((record) => ({
      features: record.features,
      label: record.label,
    }));
    const model = trainNaiveBayes(records, {
      classes: UI_CLASSES.map((profile) => profile.key),
      priors: Object.fromEntries(UI_CLASSES.map((profile) => [profile.key, profile.prior])),
      priorWeight: 10,
    });
    fallbackModel = { model, name: "nb-fallback" };
  }
  return fallbackModel;
}

export async function classifyFeatures(features: FeatureVector): Promise<DecisionResult> {
  const [classes, rules, activeModel] = await Promise.all([
    loadClasses(),
    loadRules(),
    getActiveModel(),
  ]);

  const prediction = predictNaiveBayes(activeModel.model, features, THRESHOLD);
  const profile =
    classes.find((item) => item.key === prediction.classKey) ??
    UI_CLASS_MAP[DEFAULT_CLASS_KEY] ??
    classes[0];

  const baseSpec = prediction.fallback ? NEUTRAL_UI_SPEC : profile.uiSpec;
  const { spec, applied } = applyRuleList(baseSpec, features, rules);

  return {
    classKey: prediction.classKey,
    className: profile?.name ?? prediction.classKey,
    classDescription: profile?.description ?? "",
    confidence: prediction.confidence,
    probabilities: prediction.probabilities,
    fallback: prediction.fallback,
    explanation: prediction.explanation.map((item) => ({
      ...item,
      label: INDICATOR_MAP[item.feature]?.label ?? item.feature,
    })),
    uiSpec: spec,
    baseSpec,
    appliedRules: applied.map((rule) => ({
      id: rule.id,
      name: rule.name,
      rationale: rule.rationale,
    })),
    modelVersion: activeModel.name,
    observedFeatures: prediction.observedFeatures,
    threshold: THRESHOLD,
  };
}

function bucketClicks(value: number) {
  if (value < 10) return "Rendah";
  if (value < 30) return "Sedang";
  return "Tinggi";
}

function bucketDuration(value: number) {
  if (value < 180) return "Singkat";
  if (value < 600) return "Sedang";
  return "Lama";
}

function bucketFrequency(value: number) {
  if (value <= 1) return "Jarang";
  if (value <= 3) return "Kadang";
  return "Sering";
}

function bucketPages(value: number) {
  if (value <= 2) return "Sedikit";
  if (value <= 5) return "Sedang";
  return "Banyak";
}

function normalizeDevice(value: string) {
  const normalized = value.toLowerCase();
  if (normalized.includes("desktop") || normalized.includes("laptop")) return "Desktop";
  if (normalized.includes("tablet") || normalized.includes("ipad")) return "Tablet";
  return "Mobile";
}

function normalizeNetwork(value: string) {
  const normalized = value.toLowerCase();
  if (normalized.includes("lambat") || normalized.includes("slow") || normalized.includes("2g")) return "Lambat";
  if (normalized.includes("cepat") || normalized.includes("fast") || normalized.includes("4g") || normalized.includes("5g")) return "Cepat";
  return "Sedang";
}

function normalizeNavPattern(value: string) {
  const normalized = value.toLowerCase();
  if (normalized.includes("eksplor")) return "Eksploratif";
  if (normalized.includes("pencarian") || normalized.includes("search")) return "Pencarian";
  if (normalized.includes("langsung") || normalized.includes("direct")) return "Langsung";
  return "Linear";
}

export function buildFeaturesFromSession(session: SessionWithParticipant): FeatureVector {
  const pages = parseJson<string[]>(session.pagesVisited, []);
  const isColdStart = session.clicks === 0 && session.durationSec === 0 && pages.length <= 1;
  const features: FeatureVector = {};

  if (session.participant) {
    const participant = session.participant;
    features.IP1 = participant.ageGroup;
    features.IP2 = participant.gender;
    features.IP3 = participant.education;
    features.IP4 = participant.income;
    features.IP5 = participant.digitalExperience;
    features.IP6 = participant.userStatus;

    if (participant.preferences) {
      features.IR1 = participant.preferences.preferredLayout;
      features.IR2 = participant.preferences.preferredFont;
      features.IR3 = participant.preferences.preferredColor;
      features.IR4 = participant.preferences.preferredNav;
    }
  }

  if (!isColdStart) {
    features.IB1 = bucketClicks(session.clicks);
    features.IB2 = bucketDuration(session.durationSec);
    features.IB3 = bucketFrequency(session.frequency);
    features.IB4 = bucketPages(pages.length);
    features.IB5 = normalizeNavPattern(session.navPattern);
  }

  features.IC1 = normalizeDevice(session.deviceType);
  features.IC2 = normalizeNetwork(session.networkQuality);

  return features;
}

export async function classifySession(sessionId: string): Promise<DecisionResult> {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { participant: { include: { preferences: true } } },
  });
  if (!session) {
    throw new Error("Sesi tidak ditemukan.");
  }

  const features = buildFeaturesFromSession(session);
  const result = await classifyFeatures(features);

  await prisma.prediction.create({
    data: {
      sessionId,
      classKey: result.classKey,
      confidence: result.confidence,
      probabilities: JSON.stringify(result.probabilities),
      fallback: result.fallback,
      explanation: JSON.stringify(result.explanation),
      modelVersion: result.modelVersion,
    },
  });

  return result;
}

export async function getSessionFeatures(sessionId: string): Promise<FeatureVector> {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: { participant: { include: { preferences: true } } },
  });
  if (!session) return {};
  return buildFeaturesFromSession(session);
}

export async function ensureSession(input: {
  sessionId?: string | null;
  participantId?: string | null;
  deviceType?: string | null;
  networkQuality?: string | null;
}) {
  if (input.sessionId) {
    const existing = await prisma.session.findUnique({
      where: { id: input.sessionId },
      include: { participant: { include: { preferences: true } } },
    });
    if (existing) return existing;
  }

  let frequency = 1;
  if (input.participantId) {
    const count = await prisma.session.count({
      where: { participantId: input.participantId },
    });
    frequency = count + 1;
  }

  return prisma.session.create({
    data: {
      participantId: input.participantId ?? null,
      deviceType: normalizeDevice(input.deviceType ?? "mobile"),
      networkQuality: normalizeNetwork(input.networkQuality ?? "medium"),
      frequency,
    },
    include: { participant: { include: { preferences: true } } },
  });
}

export async function getSessionSummary(sessionId: string): Promise<SessionSummary | null> {
  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) return null;
  return {
    id: session.id,
    participantId: session.participantId,
    deviceType: session.deviceType,
    networkQuality: session.networkQuality,
    clicks: session.clicks,
    durationSec: session.durationSec,
    frequency: session.frequency,
    pagesVisited: parseJson<string[]>(session.pagesVisited, []),
    navPattern: session.navPattern,
    startedAt: session.startedAt.toISOString(),
  };
}
