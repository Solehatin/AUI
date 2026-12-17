import "server-only";

import { prisma } from "./db";
import {
  DEFAULT_CLASS_KEY,
  FeatureVector,
  INDICATOR_MAP,
  NEUTRAL_UI_SPEC,
  RuleDefinition,
  UISpec,
  UI_CLASS_MAP,
} from "./domain";
import type { NBModel } from "./ml/naive-bayes";
import type {
  EvaluationSummary,
  ModelConfigSummary,
} from "./types";
import { parseJson } from "./utils";

export async function getDashboardData() {
  const [
    participants,
    sessions,
    predictions,
    feedbacks,
    datasetRecords,
    syntheticRecords,
    classes,
    activeRules,
    predAggregate,
    fallbackCount,
    feedbackAggregate,
    classGroups,
    latestModel,
    recentSessions,
    latestFeedback,
  ] = await Promise.all([
    prisma.participant.count(),
    prisma.session.count(),
    prisma.prediction.count(),
    prisma.feedback.count(),
    prisma.datasetRecord.count(),
    prisma.datasetRecord.count({ where: { source: "synthetic" } }),
    prisma.uIClass.findMany({ orderBy: { prior: "desc" } }),
    prisma.rule.count({ where: { active: true } }),
    prisma.prediction.aggregate({ _avg: { confidence: true } }),
    prisma.prediction.count({ where: { fallback: true } }),
    prisma.feedback.aggregate({
      _avg: {
        ease: true,
        comfort: true,
        satisfaction: true,
        trust: true,
        usefulness: true,
        intentionToBuy: true,
      },
    }),
    prisma.prediction.groupBy({
      by: ["classKey"],
      _count: { _all: true },
      _avg: { confidence: true },
    }),
    prisma.modelVersion.findFirst({ orderBy: { createdAt: "desc" } }),
    prisma.session.findMany({
      orderBy: { startedAt: "desc" },
      take: 8,
      include: {
        participant: { select: { code: true } },
        predictions: { orderBy: { createdAt: "desc" }, take: 1 },
        feedback: { select: { ease: true, comfort: true, satisfaction: true } },
      },
    }),
    prisma.feedback.findMany({
      orderBy: { createdAt: "desc" },
      take: 4,
      include: { participant: { select: { code: true } }, session: { select: { deviceType: true } } },
    }),
  ]);

  const predictionCount = predictions;
  const avgConfidence = predAggregate._avg.confidence ?? 0;
  const classMap = new Map(classes.map((row) => [row.key, row]));
  const keys = new Set<string>([
    ...classes.map((row) => row.key),
    ...classGroups.map((group) => group.classKey),
  ]);
  const classDistribution = Array.from(keys).map((key) => {
    const group = classGroups.find((item) => item.classKey === key);
    return {
      key,
      name: classMap.get(key)?.name ?? UI_CLASS_MAP[key]?.name ?? key,
      count: group?._count._all ?? 0,
      avgConfidence: group?._avg.confidence ?? 0,
      prior: classMap.get(key)?.prior ?? 0,
      active: classMap.get(key)?.active ?? true,
    };
  });

  const modelMetrics = latestModel
    ? parseJson<EvaluationSummary | null>(latestModel.metrics, null)
    : null;

  const feedbackAvg = feedbackAggregate._avg;
  const uxScores = [
    { key: "ease", label: "Kemudahan", value: feedbackAvg.ease ?? 0 },
    { key: "comfort", label: "Kenyamanan", value: feedbackAvg.comfort ?? 0 },
    { key: "satisfaction", label: "Kepuasan", value: feedbackAvg.satisfaction ?? 0 },
    { key: "trust", label: "Kepercayaan", value: feedbackAvg.trust ?? 0 },
    { key: "usefulness", label: "Kegunaan", value: feedbackAvg.usefulness ?? 0 },
    { key: "intentionToBuy", label: "Niat beli", value: feedbackAvg.intentionToBuy ?? 0 },
  ];

  return {
    counts: {
      participants,
      sessions,
      predictions,
      feedbacks,
      datasetRecords,
      syntheticRecords,
      activeRules,
      classes: classes.length,
    },
    avgConfidence,
    fallbackRate: predictionCount === 0 ? 0 : fallbackCount / predictionCount,
    uxScores,
    classDistribution,
    latestModel: latestModel
      ? {
          name: latestModel.name,
          algorithm: latestModel.algorithm,
          createdAt: latestModel.createdAt.toISOString(),
          metrics: modelMetrics,
        }
      : null,
    recentSessions: recentSessions.map((session) => {
      const prediction = session.predictions[0];
      const feedback = session.feedback;
      const scores = feedback ? [feedback.ease, feedback.comfort, feedback.satisfaction] : [];
      return {
        id: session.id,
        participantCode: session.participant?.code ?? "Anonim",
        deviceType: session.deviceType,
        networkQuality: session.networkQuality,
        startedAt: session.startedAt.toISOString(),
        clicks: session.clicks,
        durationSec: session.durationSec,
        prediction: prediction
          ? {
              classKey: prediction.classKey,
              className: UI_CLASS_MAP[prediction.classKey]?.name ?? prediction.classKey,
              confidence: prediction.confidence,
              fallback: prediction.fallback,
            }
          : null,
        feedbackAverage:
          scores.length > 0
            ? scores.reduce((sum, value) => sum + value, 0) / scores.length
            : null,
      };
    }),
    latestFeedback: latestFeedback.map((feedback) => ({
      id: feedback.id,
      participantCode: feedback.participant?.code ?? "Anonim",
      deviceType: feedback.session?.deviceType ?? "—",
      satisfaction: feedback.satisfaction,
      comment: feedback.comment,
      createdAt: feedback.createdAt.toISOString(),
    })),
    activeModelName: latestModel?.name ?? "Belum ada model",
  };
}

export async function getDatasetData(page = 1, source = "all") {
  const pageSize = 20;
  const where = source === "all" ? {} : { source };
  const [
    total,
    records,
    sourceGroups,
    labelGroups,
    participants,
    participantTotal,
    realSessions,
    feedbackCount,
  ] = await Promise.all([
      prisma.datasetRecord.count({ where }),
      prisma.datasetRecord.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.datasetRecord.groupBy({ by: ["source"], _count: { _all: true } }),
      prisma.datasetRecord.groupBy({
        by: ["label"],
        _count: { _all: true },
      }),
      prisma.participant.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        include: {
          preferences: true,
          sessions: {
            select: { id: true, deviceType: true },
            orderBy: { startedAt: "desc" },
          },
          feedbacks: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { satisfaction: true, ease: true, comfort: true },
          },
        },
      }),
      prisma.participant.count(),
      prisma.session.count({ where: { participantId: { not: null } } }),
      prisma.feedback.count(),
    ]);

  return {
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
    source,
    records: records.map((record) => ({
      id: record.id,
      source: record.source,
      features: parseJson<FeatureVector>(record.features, {}),
      label: record.label,
      rating: record.rating,
      createdAt: record.createdAt.toISOString(),
    })),
    sourceGroups: Object.fromEntries(sourceGroups.map((group) => [group.source, group._count._all])),
    labelGroups: labelGroups
      .map((group) => ({
        label: group.label,
        name: UI_CLASS_MAP[group.label]?.name ?? group.label,
        count: group._count._all,
      }))
      .sort((a, b) => b.count - a.count),
    participants: participants.map((participant) => {
      const feedback = participant.feedbacks[0];
      const scores = feedback
        ? [feedback.ease, feedback.comfort, feedback.satisfaction]
        : [];
      return {
        id: participant.id,
        code: participant.code,
        createdAt: participant.createdAt.toISOString(),
        ageGroup: participant.ageGroup,
        digitalExperience: participant.digitalExperience,
        userStatus: participant.userStatus,
        deviceType: participant.sessions[0]?.deviceType ?? "—",
        sessionId: participant.sessions[0]?.id ?? null,
        sessions: participant.sessions.length,
        preferences: participant.preferences
          ? {
              layout: participant.preferences.preferredLayout,
              font: participant.preferences.preferredFont,
              color: participant.preferences.preferredColor,
              nav: participant.preferences.preferredNav,
            }
          : null,
        feedbackAverage:
          scores.length > 0 ? scores.reduce((sum, value) => sum + value, 0) / scores.length : null,
      };
    }),
    participantTotal,
    realSessions,
    feedbackCount,
  };
}

export async function getModelLabData() {
  const [models, datasetCount, syntheticCount, feedbackCount, classes] = await Promise.all([
    prisma.modelVersion.findMany({ orderBy: { createdAt: "desc" }, take: 12 }),
    prisma.datasetRecord.count(),
    prisma.datasetRecord.count({ where: { source: "synthetic" } }),
    prisma.feedback.count({ where: { satisfaction: { gte: 4 } } }),
    prisma.uIClass.findMany({ orderBy: { prior: "desc" } }),
  ]);

  const active = models[0]
    ? {
        id: models[0].id,
        name: models[0].name,
        algorithm: models[0].algorithm,
        createdAt: models[0].createdAt.toISOString(),
        config: parseJson<ModelConfigSummary>(models[0].config, {}),
        metrics: parseJson<EvaluationSummary | null>(models[0].metrics, null),
        artifact: parseJson<NBModel | null>(models[0].artifact ?? "", null),
      }
    : null;

  return {
    active,
    history: models.slice(1).map((model) => {
      const metrics = parseJson<EvaluationSummary | null>(model.metrics, null);
      return {
        id: model.id,
        name: model.name,
        algorithm: model.algorithm,
        createdAt: model.createdAt.toISOString(),
        accuracy: metrics?.accuracy ?? null,
        coverage: metrics?.coverage ?? null,
        threshold: metrics?.threshold ?? null,
      };
    }),
    datasetCount,
    syntheticCount,
    realLabelCandidates: feedbackCount,
    classes: classes.map((row) => ({
      key: row.key,
      name: row.name,
      prior: row.prior,
      active: row.active,
      uiSpec: parseJson<UISpec>(row.uiSpec, NEUTRAL_UI_SPEC),
    })),
  };
}

export async function getKnowledgeBaseData() {
  const [classes, rules] = await Promise.all([
    prisma.uIClass.findMany({ orderBy: { prior: "desc" } }),
    prisma.rule.findMany({ orderBy: [{ priority: "asc" }, { name: "asc" }] }),
  ]);

  return {
    classes: classes.map((row) => ({
      id: row.id,
      key: row.key,
      name: row.name,
      description: row.description,
      prior: row.prior,
      active: row.active,
      uiSpec: parseJson<UISpec>(row.uiSpec, NEUTRAL_UI_SPEC),
    })),
    rules: rules.map((row) => ({
      id: row.id,
      name: row.name,
      priority: row.priority,
      active: row.active,
      conditions: parseJson<FeatureVector>(row.conditions, {}),
      overrides: parseJson<Partial<UISpec>>(row.overrides, {}),
      rationale: row.rationale ?? "",
    })),
    defaultClassKey: DEFAULT_CLASS_KEY,
  };
}

export async function getSessionDetail(sessionId: string) {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: {
      participant: { include: { preferences: true } },
      predictions: { orderBy: { createdAt: "desc" } },
      events: { orderBy: { createdAt: "desc" }, take: 60 },
      feedback: true,
    },
  });

  if (!session) return null;

  return {
    id: session.id,
    startedAt: session.startedAt.toISOString(),
    endedAt: session.endedAt?.toISOString() ?? null,
    deviceType: session.deviceType,
    networkQuality: session.networkQuality,
    clicks: session.clicks,
    durationSec: session.durationSec,
    frequency: session.frequency,
    pagesVisited: parseJson<string[]>(session.pagesVisited, []),
    navPattern: session.navPattern,
    participant: session.participant
      ? {
          code: session.participant.code,
          ageGroup: session.participant.ageGroup,
          gender: session.participant.gender,
          education: session.participant.education,
          income: session.participant.income,
          digitalExperience: session.participant.digitalExperience,
          userStatus: session.participant.userStatus,
          preferences: session.participant.preferences
            ? {
                layout: session.participant.preferences.preferredLayout,
                font: session.participant.preferences.preferredFont,
                color: session.participant.preferences.preferredColor,
                nav: session.participant.preferences.preferredNav,
                ratings: {
                  layout: session.participant.preferences.layoutRating,
                  font: session.participant.preferences.fontRating,
                  color: session.participant.preferences.colorRating,
                  nav: session.participant.preferences.navRating,
                },
              }
            : null,
        }
      : null,
    predictions: session.predictions.map((prediction) => ({
      id: prediction.id,
      classKey: prediction.classKey,
      className: UI_CLASS_MAP[prediction.classKey]?.name ?? prediction.classKey,
      confidence: prediction.confidence,
      fallback: prediction.fallback,
      probabilities: parseJson<Record<string, number>>(prediction.probabilities, {}),
      explanation: parseJson<
        Array<{ feature: string; label: string; value: string; direction: "mendukung" | "menolak" }>
      >(prediction.explanation, []),
      modelVersion: prediction.modelVersion,
      createdAt: prediction.createdAt.toISOString(),
    })),
    events: session.events.map((event) => ({
      id: event.id,
      type: event.type,
      page: event.page,
      target: event.target,
      createdAt: event.createdAt.toISOString(),
    })),
    feedback: session.feedback
      ? {
          ease: session.feedback.ease,
          comfort: session.feedback.comfort,
          satisfaction: session.feedback.satisfaction,
          trust: session.feedback.trust,
          usefulness: session.feedback.usefulness,
          intentionToBuy: session.feedback.intentionToBuy,
          comment: session.feedback.comment,
          createdAt: session.feedback.createdAt.toISOString(),
        }
      : null,
  };
}

export function indicatorLabel(code: string) {
  return INDICATOR_MAP[code]?.label ?? code;
}

export function ruleToSummary(rule: RuleDefinition) {
  return {
    name: rule.name,
    conditions: Object.entries(rule.conditions)
      .map(([code, value]) => `${code}=${value}`)
      .join(", "),
  };
}
