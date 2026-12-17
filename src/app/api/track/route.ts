import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { parseJson } from "@/lib/utils";

const trackSchema = z.object({
  sessionId: z.string().min(1),
  type: z.enum(["page_view", "heartbeat", "click", "checkout", "custom"]),
  page: z.string().max(300).optional(),
  target: z.string().max(120).optional(),
  clicks: z.number().int().min(0).max(5).optional(),
  durationSec: z.number().int().min(0).max(300).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  const parsed = trackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Payload tracking tidak valid." }, { status: 400 });
  }

  const data = parsed.data;
  const session = await prisma.session.findUnique({ where: { id: data.sessionId } });
  if (!session) {
    return NextResponse.json({ error: "Sesi tidak ditemukan." }, { status: 404 });
  }

  const pages = parseJson<string[]>(session.pagesVisited, []);
  const nextPages =
    data.page && !pages.includes(data.page) ? [...pages, data.page].slice(-40) : pages;

  const clicks = session.clicks + (data.clicks ?? (data.type === "click" ? 1 : 0));
  const durationSec = session.durationSec + (data.durationSec ?? 0);

  let navPattern = session.navPattern;
  if (data.target?.toLowerCase().includes("search")) {
    navPattern = "Pencarian";
  } else if (nextPages.length >= 5 || clicks >= 30) {
    navPattern = "Eksploratif";
  } else if (nextPages.length >= 3) {
    navPattern = "Linear";
  } else if (session.frequency >= 3) {
    navPattern = "Langsung";
  }

  await prisma.session.update({
    where: { id: session.id },
    data: {
      clicks,
      durationSec,
      pagesVisited: JSON.stringify(nextPages),
      navPattern,
      endedAt: new Date(),
    },
  });

  if (data.type !== "heartbeat") {
    await prisma.interactionEvent.create({
      data: {
        sessionId: session.id,
        type: data.type,
        page: data.page ?? null,
        target: data.target ?? null,
        metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      },
    });
  }

  return NextResponse.json({ ok: true });
}
