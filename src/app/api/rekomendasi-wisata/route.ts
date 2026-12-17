import { NextResponse } from "next/server";

import { TOURISM_INPUT_INDICATORS } from "@/lib/domain";
import { recommendBanyuwangi, validateTourismFeatures } from "@/lib/tourism";
import { addTourismSubmission } from "@/lib/tourism-store";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  const source = payload && typeof payload === "object" ? payload as Record<string, unknown> : {};
  const rawFeatures = source.features ?? source;
  const validated = validateTourismFeatures(rawFeatures);
  if (!validated.ok) {
    return NextResponse.json(
      { error: `Semua ${TOURISM_INPUT_INDICATORS.length} indikator input wajib diisi; Preferensi IR1–IR4 dihasilkan Naive Bayes.`, issues: validated.errors },
      { status: 400 },
    );
  }

  try {
    const result = recommendBanyuwangi(validated.value);
    const submission = await addTourismSubmission({ features: validated.value, result });
    return NextResponse.json({ result, submissionId: submission.id });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gagal memproses rekomendasi wisata." }, { status: 500 });
  }
}
