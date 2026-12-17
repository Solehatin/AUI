import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { generateSyntheticData } from "@/lib/ml/synthetic";

const syntheticSchema = z.object({
  n: z.number().int().min(50).max(3000),
  s: z.number().min(0).max(1),
  noise: z.number().min(0).max(0.4),
  seed: z.number().int().min(1).max(999999).optional(),
  mode: z.enum(["append", "replace"]).optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  const parsed = syntheticSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Parameter dataset tidak valid.", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { n, s, noise, seed, mode = "replace" } = parsed.data;

  try {
    const records = generateSyntheticData({ n, s, noise, seed: seed ?? Date.now() % 100000 });

    if (mode === "replace") {
      await prisma.datasetRecord.deleteMany({ where: { source: "synthetic" } });
    }

    const batchSize = 500;
    for (let index = 0; index < records.length; index += batchSize) {
      const batch = records.slice(index, index + batchSize);
      await prisma.datasetRecord.createMany({
        data: batch.map((record) => ({
          source: "synthetic",
          features: JSON.stringify(record.features),
          label: record.label,
          rating: record.rating,
        })),
      });
    }

    const labelCounts: Record<string, number> = {};
    for (const record of records) {
      labelCounts[record.label] = (labelCounts[record.label] ?? 0) + 1;
    }

    return NextResponse.json({
      ok: true,
      inserted: records.length,
      labelCounts,
      config: { n, s, noise, seed },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal membuat data sintetis." }, { status: 500 });
  }
}
