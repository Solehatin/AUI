import { prisma } from "@/lib/db";
import { INDICATORS } from "@/lib/domain";
import { csvResponse, toCsv } from "@/lib/csv";
import { parseJson } from "@/lib/utils";

export async function GET() {
  const rows = await prisma.datasetRecord.findMany({ orderBy: { createdAt: "asc" } });

  const header = [
    "id",
    "source",
    ...INDICATORS.map((indicator) => indicator.code),
    "label",
    "rating",
    "created_at",
  ];

  const body = rows.map((row) => {
    const features = parseJson<Record<string, unknown>>(row.features, {});
    return [
      row.id,
      row.source,
      ...INDICATORS.map((indicator) => features[indicator.code] ?? ""),
      row.label,
      row.rating?.toFixed(2) ?? "",
      row.createdAt.toISOString(),
    ];
  });

  const csv = toCsv([header, ...body]);
  const stamp = new Date().toISOString().slice(0, 10);
  return csvResponse(csv, `aui-dataset-${stamp}.csv`);
}
