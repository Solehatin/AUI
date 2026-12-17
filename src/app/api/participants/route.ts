import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { classifySession } from "@/lib/classify";
import { ensureSession } from "@/lib/classify";
import { prisma } from "@/lib/db";
import { INDICATOR_MAP } from "@/lib/domain";
import { SESSION_COOKIE } from "@/lib/session";

function optionSchema(code: string) {
  const indicator = INDICATOR_MAP[code];
  const options = (indicator?.options ?? []) as [string, ...string[]];
  return z.enum(options);
}

const participantSchema = z.object({
  consent: z.literal(true),
  ageGroup: optionSchema("IP1"),
  gender: optionSchema("IP2"),
  education: optionSchema("IP3"),
  income: optionSchema("IP4"),
  digitalExperience: optionSchema("IP5"),
  userStatus: optionSchema("IP6"),
  preferredLayout: optionSchema("IR1"),
  preferredFont: optionSchema("IR2"),
  preferredColor: optionSchema("IR3"),
  preferredNav: optionSchema("IR4"),
  layoutRating: z.number().int().min(1).max(5),
  fontRating: z.number().int().min(1).max(5),
  colorRating: z.number().int().min(1).max(5),
  navRating: z.number().int().min(1).max(5),
  deviceType: z.string().max(40).optional(),
  networkQuality: z.string().max(40).optional(),
});

async function nextParticipantCode() {
  const year = new Date().getFullYear();
  const count = await prisma.participant.count();
  let sequence = count + 1;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const code = `P-${year}-${String(sequence).padStart(4, "0")}`;
    const existing = await prisma.participant.findUnique({ where: { code } });
    if (!existing) return code;
    sequence += 1;
  }
  return `P-${year}-${Date.now().toString().slice(-6)}`;
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  const parsed = participantSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Data responden belum lengkap atau tidak valid.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const code = await nextParticipantCode();

  try {
    const participant = await prisma.participant.create({
      data: {
        code,
        consent: true,
        ageGroup: data.ageGroup,
        gender: data.gender,
        education: data.education,
        income: data.income,
        digitalExperience: data.digitalExperience,
        userStatus: data.userStatus,
        preferences: {
          create: {
            layoutRating: data.layoutRating,
            fontRating: data.fontRating,
            colorRating: data.colorRating,
            navRating: data.navRating,
            preferredLayout: data.preferredLayout,
            preferredFont: data.preferredFont,
            preferredColor: data.preferredColor,
            preferredNav: data.preferredNav,
            prototypeRatings: JSON.stringify({}),
          },
        },
      },
    });

    const session = await ensureSession({
      participantId: participant.id,
      deviceType: data.deviceType ?? "mobile",
      networkQuality: data.networkQuality ?? "sedang",
    });

    await prisma.interactionEvent.create({
      data: {
        sessionId: session.id,
        type: "profile_submitted",
        page: "/participate",
        metadata: JSON.stringify({ participantCode: participant.code }),
      },
    });

    const decision = await classifySession(session.id);

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE, session.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });

    return NextResponse.json({
      participantCode: participant.code,
      sessionId: session.id,
      decision,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal menyimpan profil responden. Silakan coba lagi." },
      { status: 500 },
    );
  }
}
