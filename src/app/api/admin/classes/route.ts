import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const schema = z.object({
  key: z.string().min(1),
  prior: z.number().min(0).max(1).optional(),
  active: z.boolean().optional(),
  name: z.string().min(1).max(120).optional(),
  description: z.string().max(1000).optional(),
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
    return NextResponse.json({ error: "Data kelas tidak valid." }, { status: 400 });
  }

  const { key, prior, active, name, description } = parsed.data;

  try {
    const updated = await prisma.uIClass.update({
      where: { key },
      data: {
        ...(prior !== undefined ? { prior } : {}),
        ...(active !== undefined ? { active } : {}),
        ...(name !== undefined ? { name } : {}),
        ...(description !== undefined ? { description } : {}),
      },
    });
    return NextResponse.json({ ok: true, class: { key: updated.key, prior: updated.prior, active: updated.active } });
  } catch {
    return NextResponse.json({ error: "Kelas tidak ditemukan." }, { status: 404 });
  }
}
