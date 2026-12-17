import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import type { FeatureVector } from "./domain";
import {
  TOURISM_MODEL_VERSION,
  recommendBanyuwangi,
  validateTourismFeatures,
  type TourismRecommendationResult,
} from "./tourism";

export const TOURISM_STATUS = ["Baru", "Diproses", "Selesai", "Ditolak"] as const;
export type TourismStatus = (typeof TOURISM_STATUS)[number];

export interface TourismSubmission {
  id: string;
  createdAt: string;
  updatedAt: string;
  features: FeatureVector;
  result: TourismRecommendationResult;
  status: TourismStatus;
  catatanAdmin: string;
}

const DATA_FILE = process.env.TOURISM_DATA_FILE
  ? path.resolve(process.env.TOURISM_DATA_FILE)
  : path.join(process.cwd(), ".data", "tourism-submissions.json");

function legacyAutoRecommendation(record: TourismSubmission) {
  const destination = record.result?.destination;
  if (!destination) return "";
  return `Rekomendasi wisata Banyuwangi: ${destination.name}. ${destination.description} Lokasi: ${destination.area}.`;
}

/**
 * Hasil model lama dihitung ulang memakai model/daftar destinasi saat ini.
 * Status, catatan admin, dan teks revisi rekomendasi tetap dipertahankan.
 */
function upgradeLegacySubmission(record: TourismSubmission): TourismSubmission {
  const isCurrentResult = record.result?.modelVersion === TOURISM_MODEL_VERSION;
  if (isCurrentResult) return record;

  const validation = validateTourismFeatures(record.features ?? {});
  if (!validation.ok) return record;

  const result = recommendBanyuwangi(validation.value);
  const previousRecommendation =
    typeof record.result?.recommendation === "string" ? record.result.recommendation.trim() : "";
  if (previousRecommendation && previousRecommendation !== legacyAutoRecommendation(record)) {
    result.recommendation = previousRecommendation;
    if (result.recommendations[0]) {
      result.recommendations[0] = { ...result.recommendations[0], recommendation: previousRecommendation };
    }
  }

  return {
    ...record,
    features: validation.value,
    result,
  };
}

async function readAll(): Promise<TourismSubmission[]> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    if (!raw.trim()) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("Format data rekomendasi wisata tidak valid.");
    const records = parsed as TourismSubmission[];
    const migrated = records.map(upgradeLegacySubmission);
    if (migrated.some((record, index) => record !== records[index])) {
      await writeAll(migrated);
    }
    return migrated;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

async function writeAll(records: TourismSubmission[]) {
  await mkdir(path.dirname(DATA_FILE), { recursive: true });
  const temporary = `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporary, JSON.stringify(records, null, 2), "utf8");
  await rename(temporary, DATA_FILE);
}

let queue = Promise.resolve();

function serialize<T>(operation: () => Promise<T>): Promise<T> {
  const run = queue.then(operation, operation);
  queue = run.then(() => undefined, () => undefined);
  return run;
}

export function listTourismSubmissions(): Promise<TourismSubmission[]> {
  return serialize(readAll);
}

export function addTourismSubmission(input: {
  features: FeatureVector;
  result: TourismRecommendationResult;
}): Promise<TourismSubmission> {
  return serialize(async () => {
    const records = await readAll();
    const now = new Date().toISOString();
    const record: TourismSubmission = {
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
      features: input.features,
      result: input.result,
      status: "Baru",
      catatanAdmin: "",
    };
    records.push(record);
    await writeAll(records);
    return record;
  });
}

export function updateTourismSubmission(
  id: string,
  patch: { status?: TourismStatus; catatanAdmin?: string; recommendation?: string },
): Promise<TourismSubmission | null> {
  return serialize(async () => {
    const records = await readAll();
    const index = records.findIndex((record) => record.id === id);
    if (index === -1) return null;

    const current = records[index];
    let result = current.result;
    if (typeof patch.recommendation === "string") {
      const recommendations = [...(current.result.recommendations ?? [])];
      if (recommendations.length > 0) {
        recommendations[0] = { ...recommendations[0], recommendation: patch.recommendation };
      }
      result = { ...current.result, recommendation: patch.recommendation, recommendations };
    }
    const updated: TourismSubmission = {
      ...current,
      ...(patch.status ? { status: patch.status } : {}),
      ...(typeof patch.catatanAdmin === "string" ? { catatanAdmin: patch.catatanAdmin } : {}),
      result,
      updatedAt: new Date().toISOString(),
    };
    records[index] = updated;
    await writeAll(records);
    return updated;
  });
}

export function deleteTourismSubmission(id: string): Promise<boolean> {
  return serialize(async () => {
    const records = await readAll();
    const next = records.filter((record) => record.id !== id);
    if (next.length === records.length) return false;
    await writeAll(next);
    return true;
  });
}
