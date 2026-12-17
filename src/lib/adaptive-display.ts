import {
  NEUTRAL_UI_SPEC,
  RULE_DEFINITIONS,
  UI_CLASS_MAP,
  applyRuleList,
  type FeatureVector,
  type RuleDefinition,
  type UISpec,
} from "./domain";

export type BayesPreferences = Partial<Record<"IR1" | "IR2" | "IR3" | "IR4", string>>;

/** Kondisi output `Preferensi` tidak diisi pengguna; aturan ini memakai konteks + output Bayes. */
const AGE_DISPLAY_RULES: readonly RuleDefinition[] = [
  ...RULE_DEFINITIONS.filter((rule) => rule.id !== "R-EXPLORATORY"),
  {
    id: "R-SENIOR-COMFORTABLE",
    name: "Kelompok usia di atas 40 tahun lebih lega",
    priority: 95,
    conditions: { IP1: ">40" },
    overrides: {
      layout: "list",
      fontScale: 1.25,
      fontFamily: "readable",
      theme: "high-contrast",
      nav: "bottom",
      density: "spacious",
      media: "large",
      content: "simple",
      guidance: "step-by-step",
      borderRadius: "lg",
      contrast: "high",
    },
    rationale: "Ukuran font, kontras, navigasi, spacing, dan layout disesuaikan agar nyaman digunakan.",
  },
] as const;

function bayesDisplayOverrides(preferences: BayesPreferences): Partial<UISpec> {
  const overrides: Partial<UISpec> = {};

  if (preferences.IR1 === "Grid") overrides.layout = "grid-3";
  if (preferences.IR1 === "List") overrides.layout = "list";
  if (preferences.IR1 === "Hero") overrides.layout = "hero";

  if (preferences.IR2 === "Kecil") overrides.fontScale = 0.9;
  if (preferences.IR2 === "Sedang") overrides.fontScale = 1;
  if (preferences.IR2 === "Besar") overrides.fontScale = 1.25;

  if (preferences.IR3 === "Terang") overrides.theme = "light";
  if (preferences.IR3 === "Hangat") overrides.theme = "warm";
  if (preferences.IR3 === "Gelap") overrides.theme = "dark";
  if (preferences.IR3 === "Kontras tinggi") overrides.theme = "high-contrast";

  if (preferences.IR4 === "Atas") overrides.nav = "top";
  if (preferences.IR4 === "Bawah") overrides.nav = "bottom";
  if (preferences.IR4 === "Hamburger") overrides.nav = "hamburger";
  if (preferences.IR4 === "Breadcrumb") overrides.nav = "breadcrumb";

  return overrides;
}

function ageBaseClassKey(features: FeatureVector): string {
  const age = String(features.IP1 ?? "");
  if (age === ">40") return "Senior_Simple";
  if (age === "18-25") return features.IP5 === "Rendah" ? "Young_Guided" : "Young_Interactive";
  if (age === "26-40") return "Mature_Efficient";
  return "Mature_Efficient";
}

/** `UISpec` final per kelompok usia + kondisi + output Preferensi Bayes; `classKey` wisata tetap terpisah. */
export function buildAdaptiveDisplay(features: FeatureVector, bayesPreferences: BayesPreferences = {}): UISpec {
  const baseClassKey = ageBaseClassKey(features);
  const classSpec = UI_CLASS_MAP[baseClassKey]?.uiSpec ?? NEUTRAL_UI_SPEC;
  const baseSpec: UISpec = { ...classSpec, ...bayesDisplayOverrides(bayesPreferences) };
  const ruleFeatures: FeatureVector = { ...features, ...bayesPreferences };
  return applyRuleList(baseSpec, ruleFeatures, AGE_DISPLAY_RULES).spec;
}

/** Faktor spacing untuk rendering output + input. */
export function displaySpacing(display: UISpec) {
  if (display.density === "spacious") return { padding: "1.5rem", gap: "1.5rem", sectionSpace: "1.5rem" };
  if (display.density === "compact") return { padding: "0.75rem", gap: "0.75rem", sectionSpace: "1rem" };
  return { padding: "1rem", gap: "1rem", sectionSpace: "1.25rem" };
}
