import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const feedbackSchema = z.object({
  sessionId: z.string().min(1),
  ease: z.number().int().min(1).max(5),
  comfort: z.number().int().min(1).max(5),
  satisfaction: z.number().int().min(1).max(5),
  trust: z.number().int().min(1).max(5),
  intentionToBuy: z.number().int().min(1).max(5),
  usefulness: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Semua pertanyaan UX perlu diisi dengan skala 1–5." },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const session = await prisma.session.findUnique({ where: { id: data.sessionId } });
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 404 });
  }

  const payload = {
    participantId: session.participantId,
    ease: data.ease,
    comfort: data.comfort,
    satisfaction: data.satisfaction,
    trust: data.trust,
    intentionToBuy: data.intentionToBuy,
    usefulness: data.usefulness,
    comment: data.comment?.trim() || null,
  };

  await prisma.feedback.upsert({
    where: { sessionId: session.id },
    update: payload,
    create: { ...payload, sessionId: session.id },
  });

  await prisma.interactionEvent.create({
    data: {
      sessionId: session.id,
      type: "feedback_submitted",
      page: "/feedback",
    },
  });

  const average =
    (data.ease +
      data.comfort +
      data.satisfaction +
      data.trust +
      data.intentionToBuy +
      data.usefulness) /
    6;

  return NextResponse.json({ ok: true, average });
}
