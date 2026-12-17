import { NextResponse } from "next/server";
import { z } from "zod";
import { buildFeaturesFromSession } from "@/lib/classify";
import { prisma } from "@/lib/db";
import { UI_CLASSES, UIProfileDefinition } from "@/lib/domain";
import {
  crossValidateNaiveBayes,
  NBRecord,
} from "@/lib/ml/naive-bayes";
import { parseJson } from "@/lib/utils";

const trainSchema = z.object({
  threshold: z.number().min(0.3).max(0.95),
  folds: z.number().int().min(2).max(10),
  alpha: z.number().min(0.1).max(5),
  priorWeight: z.number().min(0).max(50),
  includeReal: z.boolean().optional(),
  name: z.string().max(80).optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  const parsed = trainSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Konfigurasi pelatihan tidak valid.", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { threshold, folds, alpha, priorWeight, includeReal, name } = parsed.data;

  try {
    const classRows = await prisma.uIClass.findMany({ where: { active: true } });
    const classes: UIProfileDefinition[] =
      classRows.length > 0
        ? classRows.map((row) => ({
            key: row.key,
            name: row.name,
            description: row.description,
            prior: row.prior,
            uiSpec: parseJson(row.uiSpec, UI_CLASSES[0].uiSpec),
          }))
        : [...UI_CLASSES];

    const syntheticRows = await prisma.datasetRecord.findMany();
    const records: NBRecord[] = syntheticRows.map((row) => ({
      features: parseJson(row.features, {}),
      label: row.label,
    }));

    let realRecords = 0;
    if (includeReal) {
      const feedbacks = await prisma.feedback.findMany({
        where: { satisfaction: { gte: 4 }, sessionId: { not: null } },
        include: {
          session: {
            include: {
              participant: { include: { preferences: true } },
              predictions: { orderBy: { createdAt: "desc" }, take: 1 },
            },
          },
        },
      });

      for (const feedback of feedbacks) {
        if (!feedback.session) continue;
        const label = feedback.session.predictions[0]?.classKey;
        if (!label || !classes.some((profile) => profile.key === label)) continue;
        records.push({
          features: buildFeaturesFromSession(feedback.session),
          label,
        });
        realRecords += 1;
      }
    }

    if (records.length < 40) {
      return NextResponse.json(
        { error: "Dataset terlalu kecil. Buat minimal 40 baris data sintetis terlebih dahulu." },
        { status: 400 },
      );
    }

    const result = crossValidateNaiveBayes(records, {
      classes: classes.map((profile) => profile.key),
      priors: Object.fromEntries(classes.map((profile) => [profile.key, profile.prior])),
      alpha,
      priorWeight,
      folds,
      threshold,
      seed: 42,
    });

    const modelName =
      name?.trim() || `nb-${new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19)}`;

    await prisma.modelVersion.create({
      data: {
        name: modelName,
        algorithm: "naive-bayes",
        config: JSON.stringify({
          n: records.length,
          alpha,
          priorWeight,
          folds,
          threshold,
          includeReal: Boolean(includeReal),
          syntheticRecords: syntheticRows.length,
          realRecords,
        }),
        metrics: JSON.stringify({ ...result.metrics, predictions: result.predictions }),
        artifact: JSON.stringify(result.model),
      },
    });

    return NextResponse.json({
      ok: true,
      name: modelName,
      n: records.length,
      realRecords,
      syntheticRecords: syntheticRows.length,
      metrics: result.metrics,
      folds: result.folds,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal melatih model." }, { status: 500 });
  }
}
