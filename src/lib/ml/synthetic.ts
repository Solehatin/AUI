import { FeatureVector, INDICATORS, UI_CLASSES } from "../domain";
import { mulberry32, weightedPick } from "./random";

export interface SyntheticOptions {
  n: number;
  s: number;
  noise: number;
  seed?: number;
}

export interface SyntheticRecord {
  features: FeatureVector;
  label: string;
  trueLabel: string;
  rating: number;
}

type Distribution = Record<string, number>;

const GLOBAL_DISTRIBUTIONS: Record<string, Distribution> = {
  IP1: { "18-25": 0.3, "26-40": 0.4, ">40": 0.3 },
  IP2: { "Laki-laki": 0.5, Perempuan: 0.5 },
  IP3: { "SD/SMP": 0.12, "SMA/SMK": 0.43, "D3/D4": 0.15, S1: 0.25, "S2/S3": 0.05 },
  IP4: { "<1 juta": 0.16, "1-3 juta": 0.34, "3-5 juta": 0.25, "5-10 juta": 0.18, ">10 juta": 0.07 },
  IP5: { Rendah: 0.32, Sedang: 0.43, Tinggi: 0.25 },
  IP6: { Baru: 0.4, Lama: 0.6 },
  IB1: { Rendah: 0.32, Sedang: 0.43, Tinggi: 0.25 },
  IB2: { Singkat: 0.32, Sedang: 0.43, Lama: 0.25 },
  IB3: { Jarang: 0.3, Kadang: 0.45, Sering: 0.25 },
  IB4: { Sedikit: 0.3, Sedang: 0.45, Banyak: 0.25 },
  IB5: { Linear: 0.3, Eksploratif: 0.28, Pencarian: 0.27, Langsung: 0.15 },
  IC1: { Mobile: 0.65, Tablet: 0.15, Desktop: 0.2 },
  IC2: { Lambat: 0.2, Sedang: 0.45, Cepat: 0.35 },
  IR1: { Grid: 0.5, List: 0.35, Hero: 0.15 },
  IR2: { Kecil: 0.25, Sedang: 0.5, Besar: 0.25 },
  IR3: { Terang: 0.4, Hangat: 0.24, Gelap: 0.21, "Kontras tinggi": 0.15 },
  IR4: { Atas: 0.35, Bawah: 0.35, Hamburger: 0.14, Breadcrumb: 0.16 },
};

const CLASS_PREFERENCES: Record<string, Record<string, Record<string, number>>> = {
  Senior_Simple: {
    IP1: { ">40": 7 },
    IP5: { Rendah: 7 },
    IP6: { Baru: 3 },
    IB1: { Rendah: 3 },
    IB2: { Sedang: 2 },
    IB3: { Jarang: 3 },
    IB4: { Sedikit: 3 },
    IB5: { Linear: 5 },
    IC1: { Mobile: 3 },
    IC2: { Sedang: 2 },
    IR1: { List: 5 },
    IR2: { Besar: 7 },
    IR3: { "Kontras tinggi": 6 },
    IR4: { Bawah: 6 },
  },
  Young_Interactive: {
    IP1: { "18-25": 7 },
    IP5: { Tinggi: 7 },
    IP6: { Lama: 3 },
    IB1: { Tinggi: 5 },
    IB2: { Lama: 5 },
    IB3: { Sering: 5 },
    IB4: { Banyak: 5 },
    IB5: { Eksploratif: 5 },
    IC1: { Mobile: 3 },
    IC2: { Cepat: 3 },
    IR1: { Grid: 5 },
    IR2: { Kecil: 5 },
    IR3: { Gelap: 6 },
    IR4: { Atas: 4 },
  },
  Mature_Efficient: {
    IP1: { "26-40": 5, ">40": 3 },
    IP5: { Tinggi: 6 },
    IP6: { Lama: 5 },
    IB1: { Sedang: 3 },
    IB2: { Sedang: 3 },
    IB3: { Sering: 4 },
    IB4: { Sedang: 3 },
    IB5: { Pencarian: 5 },
    IC1: { Desktop: 6 },
    IC2: { Cepat: 4 },
    IR1: { Grid: 5 },
    IR2: { Sedang: 4 },
    IR3: { Terang: 4 },
    IR4: { Breadcrumb: 6 },
  },
  Young_Guided: {
    IP1: { "18-25": 6 },
    IP5: { Rendah: 6 },
    IP6: { Baru: 5 },
    IB1: { Sedang: 3 },
    IB2: { Singkat: 3 },
    IB3: { Kadang: 3 },
    IB4: { Sedikit: 3 },
    IB5: { Linear: 4, Pencarian: 2 },
    IC1: { Mobile: 4 },
    IC2: { Sedang: 3 },
    IR1: { List: 4 },
    IR2: { Sedang: 4 },
    IR3: { Hangat: 5 },
    IR4: { Bawah: 5 },
  },
};

function classDistribution(classKey: string, feature: string, s: number): Distribution {
  const base = GLOBAL_DISTRIBUTIONS[feature] ?? {};
  const preferences = CLASS_PREFERENCES[classKey]?.[feature] ?? {};
  const entries = Object.entries(base).map(([value, weight]) => {
    const boost = preferences[value] ?? 1;
    const adjusted = weight * (1 + s * (boost - 1));
    return { value, weight: adjusted };
  });
  const total = entries.reduce((sum, entry) => sum + entry.weight, 0);
  return Object.fromEntries(entries.map((entry) => [entry.value, entry.weight / total]));
}

export function generateSyntheticData(options: SyntheticOptions): SyntheticRecord[] {
  const { n, s, noise, seed = 42 } = options;
  const random = mulberry32(seed);
  const classes = UI_CLASSES.map((profile) => profile.key);
  const priors = UI_CLASSES.map((profile) => ({ value: profile.key, weight: profile.prior }));

  const distributions = new Map<string, Map<string, Distribution>>();
  for (const classKey of classes) {
    const featureMap = new Map<string, Distribution>();
    for (const feature of INDICATORS) {
      featureMap.set(feature.code, classDistribution(classKey, feature.code, s));
    }
    distributions.set(classKey, featureMap);
  }

  const records: SyntheticRecord[] = [];
  for (let i = 0; i < n; i += 1) {
    const trueLabel = weightedPick(priors, random);
    const featureMap = distributions.get(trueLabel)!;
    const features: FeatureVector = {};
    for (const indicator of INDICATORS) {
      const distribution = featureMap.get(indicator.code)!;
      const value = weightedPick(
        Object.entries(distribution).map(([option, weight]) => ({ value: option, weight })),
        random,
      );
      features[indicator.code] = value;
    }

    let label = trueLabel;
    if (random() < noise) {
      const alternatives = classes.filter((classKey) => classKey !== trueLabel);
      label = alternatives[Math.floor(random() * alternatives.length)];
    }

    records.push({
      features,
      label,
      trueLabel,
      rating: Math.min(5, Math.max(1, 4.2 + (random() - 0.5) * 1.6)),
    });
  }

  return records;
}

export function syntheticRecordsToCSV(records: SyntheticRecord[]): string {
  const header = [
    ...INDICATORS.map((indicator) => indicator.code),
    "label",
    "trueLabel",
    "rating",
  ];
  const lines = records.map((record) =>
    [
      ...INDICATORS.map((indicator) => `"${String(record.features[indicator.code] ?? "")}"`),
      `"${record.label}"`,
      `"${record.trueLabel}"`,
      record.rating.toFixed(2),
    ].join(","),
  );
  return [header.join(","), ...lines].join("\n");
}
