import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const schema = z.object({
  id: z.string().min(1),
  priority: z.number().int().min(0).max(100).optional(),
  active: z.boolean().optional(),
  name: z.string().min(1).max(160).optional(),
  rationale: z.string().max(1000).optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data aturan tidak valid." }, { status: 400 });
  }

  const { id, priority, active, name, rationale } = parsed.data;

  try {
    const updated = await prisma.rule.update({
      where: { id },
      data: {
        ...(priority !== undefined ? { priority } : {}),
        ...(active !== undefined ? { active } : {}),
        ...(name !== undefined ? { name } : {}),
        ...(rationale !== undefined ? { rationale } : {}),
      },
    });
    return NextResponse.json({
      ok: true,
      rule: { id: updated.id, priority: updated.priority, active: updated.active },
    });
  } catch {
    return NextResponse.json({ error: "Aturan tidak ditemukan." }, { status: 404 });
  }
}
