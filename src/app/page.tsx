import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Database,
  FlaskConical,
  Gauge,
  Layers,
  LayoutGrid,
  MousePointerClick,
  Network,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { Badge, Button, Card, Logo, SectionHeading } from "@/components/ui/primitives";
import {
  INDICATORS,
  OUTPUT_ADAPTATIONS,
  UI_CLASSES,
  UX_OUTCOMES,
  indicatorsByCategory,
} from "@/lib/domain";

const frameworkLayers = [
  {
    number: "01",
    title: "Akuisisi Konteks & Profiling",
    description:
      "Data eksplisit berupa profil pengguna dan preferensi, serta data implisit dari perangkat, jaringan, dan perilaku interaksi.",
    icon: MousePointerClick,
    accent: "bg-teal-50 text-teal-700",
    items: ["Profil 6 indikator", "Perilaku 5 indikator", "Konteks 2 indikator", "Preferensi 4 indikator"],
  },
  {
    number: "02",
    title: "Mesin Keputusan & Aturan",
    description:
      "Knowledge base berisi aturan dan segmentasi, lalu decision engine Naive Bayes menentukan kelas profil UI beserta confidence-nya.",
    icon: BrainCircuit,
    accent: "bg-slate-900 text-white",
    items: ["Knowledge base", "Naive Bayes", "Ambang τ = 0,60", "Fallback aman"],
  },
  {
    number: "03",
    title: "Pengiriman & Eksekusi Adaptasi",
    description:
      "Kelas profil diterjemahkan menjadi token UI: layout, tipografi, warna, navigasi, kepadatan, media, dan komponen.",
    icon: SlidersHorizontal,
    accent: "bg-amber-50 text-amber-700",
    items: ["Adaptasi UI", "Adaptasi fitur", "Adaptasi konten", "OA1–OA9"],
  },
  {
    number: "04",
    title: "Evaluasi & Dampak Sistem",
    description:
      "UX outcomes diukur, lalu umpan balik masuk kembali ke profil pengguna dan model untuk learning loop berikutnya.",
    icon: BarChart3,
    accent: "bg-violet-50 text-violet-700",
    items: ["Kemudahan", "Kenyamanan", "Kepuasan", "Feedback loop"],
  },
];

const categories = [
  { key: "Profil" as const, color: "teal", icon: Users, description: "Karakteristik pengguna yang relatif tetap." },
  { key: "Perilaku" as const, color: "amber", icon: MousePointerClick, description: "Sinyal interaksi yang dicatat otomatis." },
  { key: "Konteks" as const, color: "violet", icon: Network, description: "Perangkat dan kualitas jaringan saat akses." },
  { key: "Preferensi" as const, color: "slate", icon: SlidersHorizontal, description: "Pilihan eksplisit dari elicitation." },
];

const engineRows = [
  { metric: "Akurasi (N 60–1000, s = 0,5)", nb: "Lebih tinggi +0,026 s.d. +0,055", rf: "Pembanding" },
  { metric: "Pengguna baru", nb: "0,563–0,623", rf: "0,490–0,526 (impute)" },
  { metric: "Cakupan adaptasi τ = 0,60", nb: "71,9%", rf: "24,2%" },
  { metric: "Personalization Accuracy", nb: "0,538", rf: "0,201" },
  { metric: "Waktu pelatihan", nb: "0,29–1,31 ms", rf: "0,25–0,40 s" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" aria-label="Beranda AUI Research Workbench">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            <a href="#framework" className="transition hover:text-slate-950">
              Framework
            </a>
            <a href="#indikator" className="transition hover:text-slate-950">
              Indikator
            </a>
            <a href="#engine" className="transition hover:text-slate-950">
              Decision Engine
            </a>
            <Link href="/shop?demo=Senior_Simple" className="transition hover:text-slate-950">
              Demo
            </Link>
            <Link href="/admin" className="transition hover:text-slate-950">
              Dashboard
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/shop?demo=Senior_Simple">
              <Button variant="outline" size="sm" className="hidden sm:inline-flex">
                <ShoppingBag className="h-4 w-4" />
                Demo toko
              </Button>
            </Link>
            <Link href="/participate">
              <Button size="sm">
                Mulai
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-slate-200 bg-white">
          <div className="absolute inset-0 bg-grid opacity-60" />
          <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-teal-200/40 blur-3xl" />
          <div className="absolute -bottom-40 left-1/3 h-96 w-96 rounded-full bg-amber-100/60 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="animate-slide-up">
                <Badge variant="teal" className="mb-5 px-3 py-1 text-xs">
                  <Sparkles className="h-3.5 w-3.5" />
                  Seminar Kemajuan 1 · Fokus RM2
                </Badge>
                <h1 className="text-balance text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                  Framework UI Adaptif untuk{" "}
                  <span className="text-teal-700">E-Commerce UMKM</span>
                </h1>
                <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  Workbench penelitian yang menghubungkan <strong>17 indikator</strong> pengguna,
                  klasifikasi <strong>Naive Bayes</strong>, dan susunan antarmuka yang benar-benar
                  berubah — dari layout, tipografi, warna, hingga navigasi.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link href="/participate">
                    <Button size="lg">
                      Mulai sebagai responden
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/shop?demo=Senior_Simple">
                    <Button size="lg" variant="outline">
                      <ShoppingBag className="h-4 w-4" />
                      Lihat demo adaptif
                    </Button>
                  </Link>
                  <Link href="/admin">
                    <Button size="lg" variant="ghost">
                      Dashboard peneliti
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-teal-600" />
                    Tanpa penginderaan multimodal
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Database className="h-4 w-4 text-teal-600" />
                    Data anonim & dapat diekspor
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Gauge className="h-4 w-4 text-teal-600" />
                    Ambang kepercayaan 0,60
                  </span>
                </div>
              </div>

              <div className="animate-slide-up-delay relative">
                <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-teal-200/60 via-white to-amber-100/60 blur-xl" />
                <Card className="relative overflow-hidden border-slate-200/80 p-0 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 bg-slate-950 px-5 py-3.5 text-white">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-300">
                      <Layers className="h-4 w-4 text-teal-300" />
                      Framework 4 Lapis
                    </div>
                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-teal-200">
                      NB Engine
                    </span>
                  </div>
                  <div className="space-y-3 p-5">
                    {frameworkLayers.map((layer) => (
                      <div
                        key={layer.number}
                        className="group flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3 transition hover:border-teal-200 hover:bg-white"
                      >
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${layer.accent}`}>
                          <layer.icon className="h-4.5 w-4.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-slate-400">{layer.number}</span>
                            <p className="truncate text-xs font-semibold text-slate-900">{layer.title}</p>
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                            {layer.description}
                          </p>
                        </div>
                        <ChevronRight className="mt-2 h-3.5 w-3.5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-600" />
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-slate-100 bg-white px-5 py-3">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>17 indikator → 4 kelas → OA1–OA9</span>
                      <span className="font-semibold text-teal-700">feedback loop</span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-slate-200 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
            {[
              { value: "17", label: "Indikator input", hint: "4 kategori" },
              { value: "4", label: "Kelas profil UI", hint: "prior terkonfigurasi" },
              { value: "0,60", label: "Ambang τ", hint: "fallback aman" },
              { value: "10×", label: "Validasi silang", hint: "stratified" },
            ].map((stat) => (
              <div key={stat.label} className="px-4 py-6 sm:px-6">
                <p className="text-2xl font-semibold tracking-tight text-slate-950">{stat.value}</p>
                <p className="mt-0.5 text-xs font-medium text-slate-700">{stat.label}</p>
                <p className="text-[11px] text-slate-400">{stat.hint}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="framework" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="Alur framework"
              title="Dari sinyal pengguna menjadi susunan antarmuka"
              description="Setiap lapis punya peran jelas. Workbench ini membuat alur tersebut dapat dijalankan, diamati, dan dievaluasi — bukan hanya diagram."
            />
            <Badge variant="outline" className="w-fit px-3 py-1">
              <FlaskConical className="h-3.5 w-3.5" />
              Prototipe RM2
            </Badge>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {frameworkLayers.map((layer) => (
              <Card key={layer.number} className="group relative overflow-hidden p-5 transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex items-center justify-between">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${layer.accent}`}>
                    <layer.icon className="h-5 w-5" />
                  </div>
                  <span className="text-3xl font-black tracking-tighter text-slate-100 transition group-hover:text-slate-200">
                    {layer.number}
                  </span>
                </div>
                <h3 className="mt-4 text-sm font-semibold text-slate-950">{layer.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-500">{layer.description}</p>
                <ul className="mt-4 space-y-1.5">
                  {layer.items.map((item) => (
                    <li key={item} className="flex items-center gap-1.5 text-[11px] text-slate-600">
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </section>

        <section id="indikator" className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
              <SectionHeading
                eyebrow="Instrumen"
                title="17 indikator dalam 4 kategori"
                description="Kombinasi profil, perilaku, konteks, dan preferensi inilah yang menjadi input decision engine. Sebagian diisi pengguna, sebagian dicatat otomatis."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                {categories.map((category) => {
                  const items = indicatorsByCategory(category.key);
                  return (
                    <Card key={category.key} className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="rounded-lg bg-slate-100 p-1.5 text-slate-700">
                          <category.icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-900">
                            {category.key}{" "}
                            <span className="font-normal text-slate-400">({items.length})</span>
                          </p>
                          <p className="text-[10px] text-slate-500">{category.description}</p>
                        </div>
                      </div>
                      <div className="mt-3 space-y-1.5">
                        {items.map((indicator) => (
                          <div key={indicator.code} className="flex items-center gap-2 text-[11px]">
                            <span className="w-8 shrink-0 font-mono font-semibold text-teal-700">
                              {indicator.code}
                            </span>
                            <span className="text-slate-600">{indicator.label}</span>
                          </div>
                        ))}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section id="engine" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <div>
              <SectionHeading
                eyebrow="Decision engine"
                title="Naive Bayes dipilih, RF tetap pembanding"
                description="Hasil eksperimen sintetis menunjukkan NB lebih akurat di sebagian besar skenario, jauh lebih cepat dilatih, dan punya cakupan adaptasi yang lebih tinggi. RF hanya unggul pada dependensi kuat dengan N ≥ 250."
              />
              <div className="mt-6 space-y-3">
                <div className="flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50/70 p-4">
                  <BrainCircuit className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
                  <div>
                    <p className="text-sm font-semibold text-teal-900">Naive Bayes — engine utama</p>
                    <p className="mt-1 text-xs leading-relaxed text-teal-800/80">
                      Kategorikal, Laplace smoothing α = 1, prior pakar berbobot, dan ambang
                      keputusan τ = 0,60. Jika confidence di bawah ambang, UI kembali ke netral.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
                  <BarChart3 className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Random Forest — pembanding</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      Dipertahankan di Model Lab untuk validasi. Bukan engine produksi prototipe ini.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <Card className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-3">
                <p className="text-xs font-semibold text-slate-700">Ringkasan hasil eksperimen</p>
                <Badge variant="green">NB dipilih</Badge>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white text-[10px] uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Metrik</th>
                      <th className="px-4 py-3 font-semibold">Naive Bayes</th>
                      <th className="px-4 py-3 font-semibold">Random Forest</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {engineRows.map((row) => (
                      <tr key={row.metric} className="bg-white">
                        <td className="px-5 py-3 text-slate-600">{row.metric}</td>
                        <td className="px-4 py-3 font-semibold text-teal-700">{row.nb}</td>
                        <td className="px-4 py-3 text-slate-500">{row.rf}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-slate-100 bg-slate-50/60 px-5 py-3 text-[10px] leading-relaxed text-slate-500">
                Data sintetis, model dunia Dirichlet, label noise 0,10, validasi silang 10-lipatan.
                Hasil final akan divalidasi pada data survei.
              </div>
            </Card>
          </div>
        </section>

        <section className="border-y border-slate-200 bg-slate-950 text-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-300">
                  Dua mode, satu workbench
                </p>
                <h2 className="mt-3 text-balance text-3xl font-semibold tracking-tight">
                  Dari responden ke dataset, dari model ke antarmuka.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-300">
                  Dirancang untuk penelitian: setiap sesi menghasilkan data, setiap keputusan dapat
                  dijelaskan, dan setiap hasil dapat diekspor.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {UI_CLASSES.map((profile) => (
                    <Link key={profile.key} href={`/shop?demo=${profile.key}`}>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-slate-200 transition hover:border-teal-300/50 hover:bg-white/10">
                        <span className="h-1.5 w-1.5 rounded-full bg-teal-300" />
                        {profile.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-400/15 text-teal-300">
                    <Users className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold">Mode Responden</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    Profil, elicitation preferensi, sesi belanja adaptif, pelacakan perilaku, dan
                    feedback UX.
                  </p>
                  <Link href="/participate" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-teal-300 hover:text-teal-200">
                    Mulai sesi <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                    <FlaskConical className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold">Mode Peneliti</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    Dataset, Model Lab, knowledge base, evaluasi, dan session replay untuk analisis.
                  </p>
                  <Link href="/admin" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-amber-300 hover:text-amber-200">
                    Buka dashboard <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <SectionHeading
                eyebrow="Keluaran adaptasi"
                title="Sembilan dimensi yang disusun ulang"
                description="Setiap kelas profil memetakan ke token UI yang konkret. Admin dapat mengubah knowledge base tanpa menyentuh kode."
              />
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {OUTPUT_ADAPTATIONS.map((item) => (
                  <div key={item.code} className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-3">
                    <span className="rounded-md bg-teal-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-teal-700">
                      {item.code}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-slate-900">{item.label}</p>
                      <p className="text-[10px] text-slate-500">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <SectionHeading
                eyebrow="Evaluasi"
                title="UX outcomes yang diukur"
                description="Feedback dikumpulkan setelah sesi. Skor ini menjadi bahan learning loop dan evaluasi RM3–RM4."
              />
              <div className="mt-6 space-y-2">
                {UX_OUTCOMES.map((item) => (
                  <div key={item.code} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 font-mono text-[10px] font-bold text-slate-500">
                      {item.code}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-900">{item.label}</p>
                      <p className="truncate text-[10px] text-slate-500">{item.question}</p>
                    </div>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span key={n} className="h-1.5 w-1.5 rounded-full bg-slate-200" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-12 text-center shadow-xl sm:px-12">
              <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-teal-500/20 blur-3xl" />
              <div className="absolute -bottom-24 -right-16 h-64 w-64 rounded-full bg-amber-500/15 blur-3xl" />
              <div className="relative">
                <Badge variant="teal" className="mb-4 bg-teal-400/10 text-teal-200 ring-teal-300/20">
                  <Target className="h-3.5 w-3.5" />
                  Siap diuji
                </Badge>
                <h2 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Coba framework-nya, lalu lihat datanya.
                </h2>
                <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
                  Mulai sebagai responden untuk merasakan adaptasi, atau buka dashboard untuk
                  memeriksa model, dataset, dan keputusan.
                </p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <Link href="/participate">
                    <Button size="lg">
                      Mulai sebagai responden
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/admin">
                    <Button size="lg" variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/10">
                      <ClipboardList className="h-4 w-4" />
                      Buka dashboard peneliti
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="flex items-center gap-3">
            <Logo />
            <span className="hidden text-xs text-slate-400 sm:inline">·</span>
            <p className="text-xs text-slate-500">
              Prototipe penelitian framework UI adaptif untuk UMKM pariwisata.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
            <Link href="/participate" className="hover:text-slate-900">
              Responden
            </Link>
            <Link href="/admin" className="hover:text-slate-900">
              Peneliti
            </Link>
            <Link href="/admin/knowledge-base" className="hover:text-slate-900">
              Knowledge Base
            </Link>
            <span className="text-slate-300">·</span>
            <span>2026</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
