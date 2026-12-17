import { prisma } from "@/lib/db";
import { csvResponse, toCsv } from "@/lib/csv";
import { parseJson } from "@/lib/utils";

export async function GET() {
  const participants = await prisma.participant.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      preferences: true,
      sessions: {
        orderBy: { startedAt: "desc" },
        take: 1,
        include: {
          predictions: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      },
      feedbacks: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  const header = [
    "participant_code",
    "created_at",
    "consent",
    "IP1_age",
    "IP2_gender",
    "IP3_education",
    "IP4_income",
    "IP5_digital_experience",
    "IP6_user_status",
    "IR1_layout",
    "IR2_font",
    "IR3_color",
    "IR4_nav",
    "rating_layout",
    "rating_font",
    "rating_color",
    "rating_nav",
    "sessions",
    "IC1_device",
    "IC2_network",
    "clicks",
    "duration_sec",
    "pages_visited",
    "nav_pattern",
    "predicted_class",
    "prediction_confidence",
    "fallback",
    "UX_ease",
    "UX_comfort",
    "UX_satisfaction",
    "UX_trust",
    "UX_usefulness",
    "UX_intention_to_buy",
    "UX_average",
    "comment",
  ];

  const body = participants.map((participant) => {
    const session = participant.sessions[0];
    const prediction = session?.predictions[0];
    const feedback = participant.feedbacks[0];
    const scores = feedback
      ? [
          feedback.ease,
          feedback.comfort,
          feedback.satisfaction,
          feedback.trust,
          feedback.usefulness,
          feedback.intentionToBuy,
        ].filter((value): value is number => value !== null)
      : [];
    const average =
      scores.length > 0 ? scores.reduce((sum, value) => sum + value, 0) / scores.length : null;

    return [
      participant.code,
      participant.createdAt.toISOString(),
      participant.consent,
      participant.ageGroup,
      participant.gender,
      participant.education,
      participant.income,
      participant.digitalExperience,
      participant.userStatus,
      participant.preferences?.preferredLayout ?? "",
      participant.preferences?.preferredFont ?? "",
      participant.preferences?.preferredColor ?? "",
      participant.preferences?.preferredNav ?? "",
      participant.preferences?.layoutRating ?? "",
      participant.preferences?.fontRating ?? "",
      participant.preferences?.colorRating ?? "",
      participant.preferences?.navRating ?? "",
      participant.sessions.length,
      session?.deviceType ?? "",
      session?.networkQuality ?? "",
      session?.clicks ?? "",
      session?.durationSec ?? "",
      session ? parseJson<string[]>(session.pagesVisited, []).join(" | ") : "",
      session?.navPattern ?? "",
      prediction?.classKey ?? "",
      prediction?.confidence?.toFixed(4) ?? "",
      prediction?.fallback ?? "",
      feedback?.ease ?? "",
      feedback?.comfort ?? "",
      feedback?.satisfaction ?? "",
      feedback?.trust ?? "",
      feedback?.usefulness ?? "",
      feedback?.intentionToBuy ?? "",
      average !== null ? average.toFixed(2) : "",
      feedback?.comment ?? "",
    ];
  });

  const csv = toCsv([header, ...body]);
  const stamp = new Date().toISOString().slice(0, 10);
  return csvResponse(csv, `aui-responden-${stamp}.csv`);
}
