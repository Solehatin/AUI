export type IndicatorCategory = "Profil" | "Perilaku" | "Konteks" | "Preferensi";

export interface IndicatorDefinition {
  code: string;
  label: string;
  category: IndicatorCategory;
  type: "categorical" | "ordinal";
  options: readonly string[];
  description: string;
}

export const INDICATORS: readonly IndicatorDefinition[] = [
  {
    code: "IP1",
    label: "Kelompok usia",
    category: "Profil",
    type: "categorical",
    options: ["18-25", "26-40", ">40"],
    description: "Rentang usia responden.",
  },
  {
    code: "IP2",
    label: "Jenis kelamin",
    category: "Profil",
    type: "categorical",
    options: ["Laki-laki", "Perempuan"],
    description: "Jenis kelamin responden.",
  },
  {
    code: "IP3",
    label: "Tingkat pendidikan",
    category: "Profil",
    type: "categorical",
    options: ["SD/SMP", "SMA/SMK", "D3/D4", "S1", "S2/S3"],
    description: "Pendidikan terakhir.",
  },
  {
    code: "IP4",
    label: "Tingkat pendapatan",
    category: "Profil",
    type: "categorical",
    options: ["<1 juta", "1-3 juta", "3-5 juta", "5-10 juta", ">10 juta"],
    description: "Pendapatan bulanan.",
  },
  {
    code: "IP5",
    label: "Pengalaman digital",
    category: "Profil",
    type: "ordinal",
    options: ["Rendah", "Sedang", "Tinggi"],
    description: "Kenyamanan menggunakan aplikasi digital.",
  },
  {
    code: "IP6",
    label: "Status pengguna",
    category: "Profil",
    type: "categorical",
    options: ["Baru", "Lama"],
    description: "Pengguna baru atau pernah bertransaksi.",
  },
  {
    code: "IB1",
    label: "Jumlah klik",
    category: "Perilaku",
    type: "ordinal",
    options: ["Rendah", "Sedang", "Tinggi"],
    description: "Banyaknya klik selama sesi.",
  },
  {
    code: "IB2",
    label: "Durasi kunjungan",
    category: "Perilaku",
    type: "ordinal",
    options: ["Singkat", "Sedang", "Lama"],
    description: "Lama sesi belanja.",
  },
  {
    code: "IB3",
    label: "Frekuensi akses",
    category: "Perilaku",
    type: "ordinal",
    options: ["Jarang", "Kadang", "Sering"],
    description: "Seberapa sering pengguna kembali.",
  },
  {
    code: "IB4",
    label: "Halaman dikunjungi",
    category: "Perilaku",
    type: "ordinal",
    options: ["Sedikit", "Sedang", "Banyak"],
    description: "Jumlah halaman unik yang dibuka.",
  },
  {
    code: "IB5",
    label: "Pola navigasi",
    category: "Perilaku",
    type: "categorical",
    options: ["Linear", "Eksploratif", "Pencarian", "Langsung"],
    description: "Cara pengguna berpindah halaman.",
  },
  {
    code: "IC1",
    label: "Jenis perangkat",
    category: "Konteks",
    type: "categorical",
    options: ["Mobile", "Tablet", "Desktop"],
    description: "Perangkat yang digunakan saat mengakses.",
  },
  {
    code: "IC2",
    label: "Kualitas jaringan",
    category: "Konteks",
    type: "ordinal",
    options: ["Lambat", "Sedang", "Cepat"],
    description: "Kualitas koneksi internet.",
  },
  {
    code: "IR1",
    label: "Preferensi tata letak",
    category: "Preferensi",
    type: "categorical",
    options: ["Grid", "List", "Hero"],
    description: "Tata letak produk yang disukai.",
  },
  {
    code: "IR2",
    label: "Preferensi ukuran font",
    category: "Preferensi",
    type: "ordinal",
    options: ["Kecil", "Sedang", "Besar"],
    description: "Ukuran teks yang nyaman.",
  },
  {
    code: "IR3",
    label: "Preferensi tema warna",
    category: "Preferensi",
    type: "categorical",
    options: ["Terang", "Hangat", "Gelap", "Kontras tinggi"],
    description: "Tema warna yang disukai.",
  },
  {
    code: "IR4",
    label: "Preferensi navigasi",
    category: "Preferensi",
    type: "categorical",
    options: ["Atas", "Bawah", "Hamburger", "Breadcrumb"],
    description: "Posisi dan gaya navigasi yang disukai.",
  },
] as const;

export const INDICATOR_MAP: Record<string, IndicatorDefinition> = Object.fromEntries(
  INDICATORS.map((indicator) => [indicator.code, indicator]),
);

export const INDICATOR_CODES = INDICATORS.map((indicator) => indicator.code);

/** Input form wisata: 12 indikator tanpa IB5; Preferensi IR1–IR4 adalah output. */
export const TOURISM_INPUT_INDICATORS = INDICATORS.filter(
  (indicator) => indicator.category !== "Preferensi" && indicator.code !== "IB5",
);

export function indicatorsByCategory(category: IndicatorCategory) {
  return INDICATORS.filter((indicator) => indicator.category === category);
}

export type FeatureValue = string | number | null;
export type FeatureVector = Record<string, FeatureValue>;

export type Layout = "grid-2" | "grid-3" | "grid-4" | "list" | "hero";
export type FontFamily = "sans" | "serif" | "readable";
export type Theme = "light" | "warm" | "dark" | "high-contrast";
export type Navigation = "top" | "bottom" | "hamburger" | "breadcrumb";
export type Density = "compact" | "comfortable" | "spacious";
export type Media = "large" | "optimized" | "text-first";
export type ContentStyle = "simple" | "detailed";
export type Guidance = "none" | "tips" | "step-by-step";
export type Radius = "sm" | "md" | "lg" | "xl";
export type Contrast = "normal" | "high";

export interface UISpec {
  layout: Layout;
  fontScale: number;
  fontFamily: FontFamily;
  theme: Theme;
  nav: Navigation;
  density: Density;
  media: Media;
  components: {
    quickAdd: boolean;
    carousel: boolean;
    tooltips: boolean;
    stickyCta: boolean;
  };
  content: ContentStyle;
  guidance: Guidance;
  borderRadius: Radius;
  contrast: Contrast;
}

export interface UIProfileDefinition {
  key: string;
  name: string;
  description: string;
  prior: number;
  uiSpec: UISpec;
}

export const UI_CLASSES: readonly UIProfileDefinition[] = [
  {
    key: "Senior_Simple",
    name: "Senior Simple",
    description:
      "Pengguna usia di atas 40 tahun dengan pengalaman digital rendah. Tampilan sederhana, teks besar, kontras tinggi, dan navigasi linear.",
    prior: 0.25,
    uiSpec: {
      layout: "grid-2",
      fontScale: 1.25,
      fontFamily: "readable",
      theme: "high-contrast",
      nav: "bottom",
      density: "spacious",
      media: "large",
      components: { quickAdd: true, carousel: false, tooltips: true, stickyCta: true },
      content: "simple",
      guidance: "step-by-step",
      borderRadius: "lg",
      contrast: "high",
    },
  },
  {
    key: "Young_Interactive",
    name: "Young Interactive",
    description:
      "Pengguna usia 18-25 tahun yang terbiasa teknologi. Tampilan modern, media kaya, grid padat, dan komponen interaktif.",
    prior: 0.35,
    uiSpec: {
      layout: "grid-4",
      fontScale: 1,
      fontFamily: "sans",
      theme: "dark",
      nav: "top",
      density: "compact",
      media: "large",
      components: { quickAdd: true, carousel: true, tooltips: false, stickyCta: true },
      content: "detailed",
      guidance: "none",
      borderRadius: "xl",
      contrast: "normal",
    },
  },
  {
    key: "Mature_Efficient",
    name: "Mature Efficient",
    description:
      "Pengguna matang dengan pengalaman digital tinggi. Tampilan efisien, navigasi jelas, konten informatif, dan waktu akses singkat.",
    prior: 0.2,
    uiSpec: {
      layout: "grid-3",
      fontScale: 1.1,
      fontFamily: "sans",
      theme: "light",
      nav: "top",
      density: "comfortable",
      media: "optimized",
      components: { quickAdd: true, carousel: false, tooltips: true, stickyCta: false },
      content: "detailed",
      guidance: "tips",
      borderRadius: "md",
      contrast: "normal",
    },
  },
  {
    key: "Young_Guided",
    name: "Young Guided",
    description:
      "Pengguna muda dengan pengalaman digital rendah. Tampilan modern tetapi terpandu, langkah jelas, dan konten sederhana.",
    prior: 0.2,
    uiSpec: {
      layout: "grid-2",
      fontScale: 1.05,
      fontFamily: "sans",
      theme: "warm",
      nav: "bottom",
      density: "comfortable",
      media: "optimized",
      components: { quickAdd: true, carousel: false, tooltips: true, stickyCta: true },
      content: "simple",
      guidance: "tips",
      borderRadius: "lg",
      contrast: "normal",
    },
  },
] as const;

export const UI_CLASS_MAP: Record<string, UIProfileDefinition> = Object.fromEntries(
  UI_CLASSES.map((profile) => [profile.key, profile]),
);

export const NEUTRAL_UI_SPEC: UISpec = {
  layout: "grid-3",
  fontScale: 1.05,
  fontFamily: "sans",
  theme: "light",
  nav: "top",
  density: "comfortable",
  media: "optimized",
  components: { quickAdd: true, carousel: false, tooltips: true, stickyCta: false },
  content: "detailed",
  guidance: "tips",
  borderRadius: "md",
  contrast: "normal",
};

export const DEFAULT_CLASS_KEY = "Mature_Efficient";

export interface RuleDefinition {
  id: string;
  name: string;
  priority: number;
  conditions: FeatureVector;
  overrides: Partial<UISpec>;
  rationale: string;
}

export const RULE_DEFINITIONS: readonly RuleDefinition[] = [
  {
    id: "R-SENIOR-FONT",
    name: "Senior butuh teks besar",
    priority: 90,
    conditions: { IP1: ">40", IP5: "Rendah" },
    overrides: { fontScale: 1.25, content: "simple", density: "spacious" },
    rationale: "Usia lanjut dan pengalaman digital rendah menurunkan toleransi terhadap teks kecil.",
  },
  {
    id: "R-HIGH-CONTRAST",
    name: "Preferensi kontras tinggi",
    priority: 80,
    conditions: { IR3: "Kontras tinggi" },
    overrides: { theme: "high-contrast", contrast: "high" },
    rationale: "Preferensi eksplisit pengguna harus dihormati di atas aturan kelas.",
  },
  {
    id: "R-SLOW-NETWORK",
    name: "Jaringan lambat",
    priority: 70,
    conditions: { IC2: "Lambat" },
    overrides: { media: "text-first", density: "compact" },
    rationale: "Gambar besar tidak layak dimuat pada koneksi lambat.",
  },
  {
    id: "R-MOBILE-SLOW",
    name: "Mobile + jaringan lambat",
    priority: 75,
    conditions: { IC1: "Mobile", IC2: "Lambat" },
    overrides: { media: "optimized", layout: "grid-2" },
    rationale: "Kombinasi perangkat kecil dan koneksi lambat membutuhkan tata letak ringkas.",
  },
  {
    id: "R-DESKTOP",
    name: "Desktop memakai navigasi atas",
    priority: 60,
    conditions: { IC1: "Desktop" },
    overrides: { nav: "top", layout: "grid-3" },
    rationale: "Ruang layar desktop lebih cocok untuk navigasi atas dan grid lebih lebar.",
  },
  {
    id: "R-NEW-USER",
    name: "Pengguna baru perlu panduan",
    priority: 50,
    conditions: { IP6: "Baru" },
    overrides: { guidance: "tips" },
    rationale: "Pengguna baru membutuhkan orientasi tanpa mengganggu pengguna lama.",
  },
  {
    id: "R-EXPLORATORY",
    name: "Navigasi eksploratif",
    priority: 40,
    conditions: { IB5: "Eksploratif" },
    overrides: { layout: "grid-3", components: { quickAdd: true, carousel: true, tooltips: false, stickyCta: true } },
    rationale: "Pengguna yang menjelajah mendapat lebih banyak pilihan visual.",
  },
] as const;

export function applyRuleList(
  base: UISpec,
  features: FeatureVector,
  rules: readonly RuleDefinition[],
): { spec: UISpec; applied: RuleDefinition[] } {
  const applied = rules
    .filter((rule) =>
      Object.entries(rule.conditions).every(([code, expected]) => {
        const actual = features[code];
        return actual != null && String(actual) === String(expected);
      }),
    )
    .sort((a, b) => a.priority - b.priority);

  let spec: UISpec = { ...base, components: { ...base.components } };
  for (const rule of applied) {
    spec = {
      ...spec,
      ...rule.overrides,
      components: { ...spec.components, ...(rule.overrides.components ?? {}) },
    };
  }
  return { spec, applied };
}

export function applyRules(
  base: UISpec,
  features: FeatureVector,
): { spec: UISpec; applied: RuleDefinition[] } {
  return applyRuleList(base, features, RULE_DEFINITIONS);
}

export interface OutputAdaptation {
  code: string;
  label: string;
  description: string;
}

export const OUTPUT_ADAPTATIONS: readonly OutputAdaptation[] = [
  { code: "OA1", label: "Layout halaman", description: "Susunan grid, list, atau hero." },
  { code: "OA2", label: "Tipografi", description: "Ukuran, keluarga, dan line-height teks." },
  { code: "OA3", label: "Warna & kontras", description: "Tema terang, hangat, gelap, atau kontras tinggi." },
  { code: "OA4", label: "Navigasi", description: "Posisi dan gaya menu utama." },
  { code: "OA5", label: "Kepadatan konten", description: "Jarak antar elemen dan jumlah informasi." },
  { code: "OA6", label: "Media & gambar", description: "Ukuran dan prioritas gambar produk." },
  { code: "OA7", label: "Komponen interaktif", description: "Quick add, carousel, tooltip, sticky CTA." },
  { code: "OA8", label: "Guidance & aksesibilitas", description: "Panduan langkah dan bantuan kontekstual." },
  { code: "OA9", label: "Konten & bahasa", description: "Tingkat detail deskripsi dan gaya bahasa." },
] as const;

export interface UXOutcome {
  code: string;
  label: string;
  question: string;
}

export const UX_OUTCOMES: readonly UXOutcome[] = [
  { code: "UX1", label: "Kemudahan", question: "Tampilan ini mudah digunakan." },
  { code: "UX2", label: "Kenyamanan", question: "Saya nyaman menjelajahi tampilan ini." },
  { code: "UX3", label: "Kepuasan", question: "Saya puas dengan pengalaman belanja ini." },
  { code: "UX4", label: "Kepercayaan", question: "Saya percaya informasi di toko ini." },
  { code: "UX5", label: "Kegunaan", question: "Tampilan ini membantu saya menemukan produk." },
  { code: "UX6", label: "Niat beli", question: "Saya ingin membeli produk dari toko ini." },
] as const;

export interface PreferenceOption {
  value: string;
  label: string;
  description: string;
  preview: "grid" | "list" | "hero" | "font-small" | "font-medium" | "font-large" | "light" | "warm" | "dark" | "contrast" | "nav-top" | "nav-bottom" | "nav-hamburger" | "nav-breadcrumb";
}

export const PREFERENCE_OPTIONS = {
  layout: [
    { value: "Grid", label: "Grid produk", description: "Banyak produk terlihat sekaligus.", preview: "grid" },
    { value: "List", label: "Daftar", description: "Satu produk per baris, mudah dibaca.", preview: "list" },
    { value: "Hero", label: "Hero", description: "Satu produk utama ditonjolkan.", preview: "hero" },
  ],
  font: [
    { value: "Kecil", label: "Teks kecil", description: "Lebih banyak konten di layar.", preview: "font-small" },
    { value: "Sedang", label: "Teks sedang", description: "Seimbang antara isi dan keterbacaan.", preview: "font-medium" },
    { value: "Besar", label: "Teks besar", description: "Paling nyaman untuk mata.", preview: "font-large" },
  ],
  color: [
    { value: "Terang", label: "Terang", description: "Latar putih, bersih, dan netral.", preview: "light" },
    { value: "Hangat", label: "Hangat", description: "Nuansa krem dan oranye yang ramah.", preview: "warm" },
    { value: "Gelap", label: "Gelap", description: "Latar gelap dengan aksen cerah.", preview: "dark" },
    { value: "Kontras tinggi", label: "Kontras tinggi", description: "Teks dan latar sangat kontras.", preview: "contrast" },
  ],
  nav: [
    { value: "Atas", label: "Navigasi atas", description: "Menu di bagian atas halaman.", preview: "nav-top" },
    { value: "Bawah", label: "Navigasi bawah", description: "Menu di bagian bawah, dekat ibu jari.", preview: "nav-bottom" },
    { value: "Hamburger", label: "Hamburger", description: "Menu ringkas di pojok.", preview: "nav-hamburger" },
    { value: "Breadcrumb", label: "Breadcrumb", description: "Jejak lokasi halaman.", preview: "nav-breadcrumb" },
  ],
} as const;

export const DEMO_PROFILES: Record<string, FeatureVector> = {
  Senior_Simple: {
    IP1: ">40",
    IP2: "Perempuan",
    IP3: "SMA/SMK",
    IP4: "1-3 juta",
    IP5: "Rendah",
    IP6: "Baru",
    IB1: "Rendah",
    IB2: "Sedang",
    IB3: "Jarang",
    IB4: "Sedikit",
    IB5: "Linear",
    IC1: "Mobile",
    IC2: "Sedang",
    IR1: "List",
    IR2: "Besar",
    IR3: "Kontras tinggi",
    IR4: "Bawah",
  },
  Young_Interactive: {
    IP1: "18-25",
    IP2: "Laki-laki",
    IP3: "S1",
    IP4: "1-3 juta",
    IP5: "Tinggi",
    IP6: "Lama",
    IB1: "Tinggi",
    IB2: "Lama",
    IB3: "Sering",
    IB4: "Banyak",
    IB5: "Eksploratif",
    IC1: "Mobile",
    IC2: "Cepat",
    IR1: "Grid",
    IR2: "Kecil",
    IR3: "Gelap",
    IR4: "Atas",
  },
  Mature_Efficient: {
    IP1: "26-40",
    IP2: "Laki-laki",
    IP3: "S2/S3",
    IP4: "5-10 juta",
    IP5: "Tinggi",
    IP6: "Lama",
    IB1: "Sedang",
    IB2: "Sedang",
    IB3: "Sering",
    IB4: "Sedang",
    IB5: "Pencarian",
    IC1: "Desktop",
    IC2: "Cepat",
    IR1: "Grid",
    IR2: "Sedang",
    IR3: "Terang",
    IR4: "Breadcrumb",
  },
  Young_Guided: {
    IP1: "18-25",
    IP2: "Perempuan",
    IP3: "SMA/SMK",
    IP4: "<1 juta",
    IP5: "Rendah",
    IP6: "Baru",
    IB1: "Sedang",
    IB2: "Singkat",
    IB3: "Kadang",
    IB4: "Sedikit",
    IB5: "Linear",
    IC1: "Mobile",
    IC2: "Sedang",
    IR1: "List",
    IR2: "Sedang",
    IR3: "Hangat",
    IR4: "Bawah",
  },
};

export function makeFeatureVector(entries: Partial<FeatureVector>): FeatureVector {
  return Object.fromEntries(
    INDICATORS.map((indicator) => [indicator.code, entries[indicator.code] ?? null]),
  );
}

export function labelForClass(key: string): string {
  return UI_CLASS_MAP[key]?.name ?? key;
}
