"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  Check,
  CheckCircle2,
  CircleAlert,
  Info,
  Loader2,
  LockKeyhole,
  MonitorSmartphone,
  Sparkles,
  TrendingUp,
  Wand2,
  Wifi,
} from "lucide-react";
import { Badge, Button, Card, Label, Select } from "@/components/ui/primitives";
import { Rating } from "@/components/ui/rating";
import {
  INDICATORS,
  PREFERENCE_OPTIONS,
  PreferenceOption,
  UI_CLASS_MAP,
} from "@/lib/domain";
import type { DecisionResult } from "@/lib/types";
import { formatPercent } from "@/lib/utils";
import { cn } from "@/lib/utils";

type PrefKey = "preferredLayout" | "preferredFont" | "preferredColor" | "preferredNav";
type RatingKey = "layoutRating" | "fontRating" | "colorRating" | "navRating";

interface FormState {
  consent: boolean;
  ageGroup: string;
  gender: string;
  education: string;
  income: string;
  digitalExperience: string;
  userStatus: string;
  preferredLayout: string;
  preferredFont: string;
  preferredColor: string;
  preferredNav: string;
  layoutRating: number;
  fontRating: number;
  colorRating: number;
  navRating: number;
}

interface Dimension {
  code: string;
  title: string;
  hint: string;
  prefKey: PrefKey;
  ratingKey: RatingKey;
  options: readonly PreferenceOption[];
}

const DIMENSIONS: Dimension[] = [
  {
    code: "IR1",
    title: "Tata letak produk",
    hint: "Bagaimana produk sebaiknya ditampilkan di katalog?",
    prefKey: "preferredLayout",
    ratingKey: "layoutRating",
    options: PREFERENCE_OPTIONS.layout,
  },
  {
    code: "IR2",
    title: "Ukuran teks",
    hint: "Ukuran huruf yang paling nyaman untuk Anda baca.",
    prefKey: "preferredFont",
    ratingKey: "fontRating",
    options: PREFERENCE_OPTIONS.font,
  },
  {
    code: "IR3",
    title: "Tema warna",
    hint: "Nuansa warna yang Anda sukai saat berbelanja.",
    prefKey: "preferredColor",
    ratingKey: "colorRating",
    options: PREFERENCE_OPTIONS.color,
  },
  {
    code: "IR4",
    title: "Gaya navigasi",
    hint: "Posisi menu yang memudahkan Anda berpindah halaman.",
    prefKey: "preferredNav",
    ratingKey: "navRating",
    options: PREFERENCE_OPTIONS.nav,
  },
];

const FRAMEWORK_LAYERS = [
  "Akuisisi Konteks & Profiling",
  "Mesin Keputusan & Aturan",
  "Pengiriman & Eksekusi Adaptasi",
  "Evaluasi & Dampak Sistem",
] as const;

const INITIAL_FORM: FormState = {
  consent: false,
  ageGroup: "",
  gender: "",
  education: "",
  income: "",
  digitalExperience: "",
  userStatus: "",
  preferredLayout: "",
  preferredFont: "",
  preferredColor: "",
  preferredNav: "",
  layoutRating: 0,
  fontRating: 0,
  colorRating: 0,
  navRating: 0,
};

const PROFILE_FIELDS = [
  { code: "IP1", key: "ageGroup", label: "Kelompok usia" },
  { code: "IP2", key: "gender", label: "Jenis kelamin" },
  { code: "IP3", key: "education", label: "Pendidikan terakhir" },
  { code: "IP4", key: "income", label: "Pendapatan bulanan" },
  { code: "IP5", key: "digitalExperience", label: "Pengalaman digital" },
  { code: "IP6", key: "userStatus", label: "Status pengguna" },
] as const;

function optionsFor(code: string) {
  return INDICATORS.find((indicator) => indicator.code === code)?.options ?? [];
}

export function ParticipantWizard({ hasSession }: { hasSession: boolean }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [device, setDevice] = useState("Mobile");
  const [network, setNetwork] = useState("Sedang");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DecisionResult | null>(null);
  const [participantCode, setParticipantCode] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const ua = navigator.userAgent;
      const isTablet = /ipad|tablet|playbook|silk/i.test(ua);
      const isMobile = /android|iphone|ipod|mobile|blackberry|opera mini/i.test(ua);
      setDevice(isTablet ? "Tablet" : isMobile ? "Mobile" : "Desktop");

      const connection = (navigator as Navigator & {
        connection?: { effectiveType?: string };
      }).connection;
      const type = connection?.effectiveType ?? "";
      if (type.includes("2g") || type === "slow-2g") setNetwork("Lambat");
      else if (type.includes("4g") || type.includes("5g")) setNetwork("Cepat");
      else setNetwork("Sedang");
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  const profileComplete = PROFILE_FIELDS.every((field) => form[field.key]);
  const preferencesComplete = DIMENSIONS.every(
    (dimension) => form[dimension.prefKey] && form[dimension.ratingKey] > 0,
  );

  function next() {
    setError(null);
    if (step === 0 && !form.consent) {
      setError("Persetujuan diperlukan sebelum melanjutkan.");
      return;
    }
    if (step === 1 && !profileComplete) {
      setError("Lengkapi enam indikator profil terlebih dahulu.");
      return;
    }
    if (step === 2 && !preferencesComplete) {
      setError("Pilih preferensi dan beri penilaian pada keempat dimensi.");
      return;
    }
    setStep((current) => Math.min(current + 1, 2));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function back() {
    setError(null);
    setStep((current) => Math.max(current - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit() {
    if (!preferencesComplete || !profileComplete) {
      setError("Data belum lengkap.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/participants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          consent: true,
          deviceType: device,
          networkQuality: network,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "Gagal menyimpan profil.");
      }
      setResult(data.decision);
      setParticipantCode(data.participantCode);
      setStep(3);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Terjadi kesalahan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-[13px] font-black text-white">
              AU
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold tracking-tight text-slate-950">AUI Research</p>
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400">
                Mode Responden
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            {hasSession && step < 3 ? (
              <Link
                href="/shop"
                className="hidden items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800 sm:inline-flex"
              >
                Lanjutkan sesi aktif <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : null}
            <Badge variant="outline">
              <LockKeyhole className="h-3 w-3" /> Data anonim
            </Badge>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        {step < 3 ? <Steps current={step} /> : null}

        {step === 3 && result ? (
          <ResultPanel
            result={result}
            participantCode={participantCode}
            onRestart={() => {
              setForm(INITIAL_FORM);
              setResult(null);
              setParticipantCode(null);
              setStep(0);
            }}
          />
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <Card className="p-5 sm:p-7">
              {step === 0 ? (
                <ConsentStep
                  checked={form.consent}
                  onChange={(checked) => update("consent", checked)}
                />
              ) : null}

              {step === 1 ? (
                <div>
                  <StepHeading
                    eyebrow="Langkah 2 dari 3"
                    title="Tentang Anda"
                    description="Enam indikator profil ini menjadi bagian dari vektor fitur Naive Bayes. Tidak ada jawaban benar atau salah."
                  />
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {PROFILE_FIELDS.map((field) => (
                      <div key={field.code}>
                        <Label htmlFor={field.key}>
                          <span className="mr-1.5 font-mono text-[10px] text-teal-700">
                            {field.code}
                          </span>
                          {field.label}
                        </Label>
                        <Select
                          id={field.key}
                          value={form[field.key]}
                          onChange={(event) =>
                            update(field.key, event.target.value as FormState[typeof field.key])
                          }
                        >
                          <option value="">Pilih…</option>
                          {optionsFor(field.code).map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </Select>
                      </div>
                    ))}
                  </div>

                  <div className="mt-7 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                    <div className="flex items-center gap-2">
                      <MonitorSmartphone className="h-4 w-4 text-slate-500" />
                      <p className="text-xs font-semibold text-slate-800">
                        Konteks terdeteksi otomatis
                      </p>
                      <Badge variant="slate" className="ml-auto">
                        IC1 · IC2
                      </Badge>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                      Perangkat dan kualitas jaringan dibaca dari browser. Anda dapat menyesuaikan
                      bila deteksi tidak akurat.
                    </p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div>
                        <Label htmlFor="device">Jenis perangkat</Label>
                        <Select
                          id="device"
                          value={device}
                          onChange={(event) => setDevice(event.target.value)}
                        >
                          {["Mobile", "Tablet", "Desktop"].map((option) => (
                            <option key={option}>{option}</option>
                          ))}
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="network">Kualitas jaringan</Label>
                        <Select
                          id="network"
                          value={network}
                          onChange={(event) => setNetwork(event.target.value)}
                        >
                          {["Lambat", "Sedang", "Cepat"].map((option) => (
                            <option key={option}>{option}</option>
                          ))}
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              {step === 2 ? (
                <div>
                  <StepHeading
                    eyebrow="Langkah 3 dari 3"
                    title="Preferensi Anda"
                    description="Pilih satu opsi pada tiap dimensi, lalu beri bintang untuk menunjukkan seberapa sesuai pilihan itu dengan Anda."
                  />
                  <div className="mt-7 space-y-8">
                    {DIMENSIONS.map((dimension) => (
                      <div key={dimension.code}>
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              <span className="mr-1.5 font-mono text-[10px] text-teal-700">
                                {dimension.code}
                              </span>
                              {dimension.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500">{dimension.hint}</p>
                          </div>
                          <div className="shrink-0">
                            <Rating
                              value={form[dimension.ratingKey]}
                              onChange={(value) => update(dimension.ratingKey, value)}
                              label={`Kesesuaian ${dimension.title}`}
                              size="sm"
                            />
                          </div>
                        </div>
                        <div
                          className={cn(
                            "mt-3 grid gap-2.5",
                            dimension.options.length === 4
                              ? "grid-cols-2 sm:grid-cols-4"
                              : "grid-cols-3",
                          )}
                        >
                          {dimension.options.map((option) => {
                            const selected = form[dimension.prefKey] === option.value;
                            return (
                              <button
                                key={option.value}
                                type="button"
                                onClick={() => update(dimension.prefKey, option.value)}
                                aria-pressed={selected}
                                className={cn(
                                  "group rounded-xl border p-2.5 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600",
                                  selected
                                    ? "border-teal-600 bg-teal-50/60 ring-2 ring-teal-600/20"
                                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50",
                                )}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[11px] font-semibold text-slate-800">
                                    {option.label}
                                  </span>
                                  {selected ? (
                                    <Check className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                                  ) : null}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-6 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    Bintang mengukur keyakinan preferensi; membantu model membedakan pilihan yang
                    kuat dari yang ragu-ragu.
                  </p>
                </div>
              ) : null}

              {error ? (
                <div className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  {error}
                </div>
              ) : null}

              {step > 0 ? (
                <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-5">
                  <Button variant="ghost" onClick={back}>
                    <ArrowLeft className="h-4 w-4" /> Kembali
                  </Button>
                  {step === 2 ? (
                    <Button onClick={submit} disabled={submitting || !preferencesComplete}>
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Wand2 className="h-4 w-4" />
                      )}
                      Simpan & lihat hasil
                    </Button>
                  ) : (
                    <Button onClick={next}>
                      Lanjut <ArrowRight className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ) : (
                <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-5">
                  <Link href="/" className="text-xs font-medium text-slate-500 hover:text-slate-800">
                    Kembali ke beranda
                  </Link>
                  <Button onClick={next} disabled={!form.consent}>
                    Saya setuju, mulai <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </Card>

            <div className="space-y-4 lg:sticky lg:top-6 lg:self-start">
              {hasSession && step < 3 ? (
                <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-800">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    Sesi sebelumnya masih aktif. Mengirim profil baru akan membuat sesi baru dan
                    menggantikan sesi pada perangkat ini.
                  </span>
                </div>
              ) : null}
              <SimpleOverview form={form} device={device} network={network} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function Steps({ current }: { current: number }) {
  const steps = ["Persetujuan", "Profil", "Preferensi"];
  return (
    <ol className="flex items-center gap-2 sm:gap-3">
      {steps.map((label, index) => {
        const state = index < current ? "done" : index === current ? "active" : "todo";
        return (
          <li key={label} className="flex flex-1 items-center gap-2">
            <div
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition",
                state === "done" && "bg-teal-700 text-white",
                state === "active" && "bg-slate-950 text-white",
                state === "todo" && "bg-white text-slate-400 ring-1 ring-slate-200",
              )}
            >
              {state === "done" ? <Check className="h-3.5 w-3.5" /> : index + 1}
            </div>
            <span
              className={cn(
                "hidden text-[11px] font-semibold sm:inline",
                state === "todo" ? "text-slate-400" : "text-slate-800",
              )}
            >
              {label}
            </span>
            {index < steps.length - 1 ? (
              <div className={cn("h-px flex-1", index < current ? "bg-teal-500" : "bg-slate-200")} />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

function StepHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-700">{eyebrow}</p>
      <h1 className="mt-1.5 text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">
        {title}
      </h1>
      <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-500">{description}</p>
    </div>
  );
}

function ConsentStep({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div>
      <Badge variant="teal" className="mb-3">
        <Sparkles className="h-3 w-3" /> Prototipe sederhana
      </Badge>
      <h1 className="text-balance text-2xl font-semibold tracking-tight text-slate-950">
        Isi 17 indikator. Antarmuka menyesuaikan diri.
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        Framework 4 lapis memakai <strong>Naive Bayes</strong> untuk memilih profil UI dan aturan
        knowledge base. Data anonim, tanpa kamera, mikrofon, nama, email, atau nomor telepon.
      </p>
      <label
        className={cn(
          "mt-6 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition",
          checked ? "border-teal-600 bg-teal-50/60" : "border-slate-200 bg-white hover:bg-slate-50",
        )}
      >
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
        />
        <span className="text-xs leading-relaxed text-slate-700">
          Saya bersedia berpartisipasi secara sukarela dan memahami bahwa data dianonimkan untuk
          penelitian.
        </span>
      </label>
    </div>
  );
}

function IndicatorRow({
  label,
  count,
  total,
  auto,
}: {
  label: string;
  count: number;
  total: number;
  auto?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-16 shrink-0 text-[10px] font-medium text-slate-600">{label}</span>
      <div className="flex flex-1 gap-1">
        {Array.from({ length: total }).map((_, index) => (
          <span
            key={index}
            className={cn(
              "h-1.5 flex-1 rounded-full",
              index < count ? "bg-teal-600" : "bg-slate-200",
            )}
          />
        ))}
      </div>
      <span className="w-10 shrink-0 text-right text-[10px] font-semibold text-slate-500">
        {auto && count === total ? "auto" : `${count}/${total}`}
      </span>
    </div>
  );
}

function SimpleOverview({
  form,
  device,
  network,
}: {
  form: FormState;
  device: string;
  network: string;
}) {
  const profilCount = PROFILE_FIELDS.filter((field) => form[field.key]).length;
  const preferensiCount = DIMENSIONS.filter((dimension) => form[dimension.prefKey]).length;
  const perilakuCount = 0;

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-4 py-2.5">
        <p className="text-[11px] font-semibold text-slate-700">Indikator yang terkumpul</p>
        <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
          <MonitorSmartphone className="h-3 w-3" />
          {device}
          <Wifi className="ml-1 h-3 w-3" />
          {network}
        </div>
      </div>
      <div className="space-y-4 p-4">
        <div className="rounded-xl bg-teal-50 p-3">
          <p className="text-xs font-semibold text-teal-900">17 indikator → Naive Bayes</p>
          <p className="mt-1 text-[10px] leading-relaxed text-teal-800">
            Profil 6 · Perilaku 5 · Konteks 2 · Preferensi 4
          </p>
        </div>
        <div className="space-y-2">
          <IndicatorRow label="Profil" count={profilCount} total={6} />
          <IndicatorRow label="Preferensi" count={preferensiCount} total={4} />
          <IndicatorRow label="Konteks" count={2} total={2} auto />
          <IndicatorRow label="Perilaku" count={perilakuCount} total={5} auto />
        </div>
        <div className="rounded-xl bg-slate-50 p-3">
          <p className="text-[10px] font-semibold text-slate-800">Framework 4 lapis</p>
          <ol className="mt-2 space-y-1.5">
            {FRAMEWORK_LAYERS.map((layer, index) => (
              <li key={layer} className="flex items-start gap-1.5 text-[10px] leading-snug text-slate-500">
                <span className="font-mono font-semibold text-teal-700">{index + 1}</span>
                <span>{layer}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Card>
  );
}

function ResultPanel({
  result,
  participantCode,
  onRestart,
}: {
  result: DecisionResult;
  participantCode: string | null;
  onRestart: () => void;
}) {
  const sorted = Object.entries(result.probabilities).sort((a, b) => b[1] - a[1]);
  const profile = UI_CLASS_MAP[result.classKey];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-lg shadow-teal-700/20">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h1 className="mt-5 text-balance text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
          Profil Anda tersimpan.
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-600">
          Framework memakai 17 indikator; klasifikasi ini memakai {result.observedFeatures} indikator
          yang tersedia. Naive Bayes memilih profil antarmuka untuk sesi ini.
        </p>
        {participantCode ? (
          <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] text-slate-500">
            Kode responden
            <span className="font-mono font-semibold text-slate-900">{participantCode}</span>
          </div>
        ) : null}
      </div>

      <Card className="mt-8 overflow-hidden">
        <div className="bg-slate-950 px-5 py-4 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-4 w-4 text-teal-300" />
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-300">
                Hasil klasifikasi Naive Bayes
              </p>
            </div>
            <span className="rounded-full bg-white/10 px-2.5 py-1 font-mono text-[10px] text-teal-200">
              τ = {result.threshold.toFixed(2)}
            </span>
          </div>
        </div>
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-teal-700">
                Kelas profil UI
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
                {result.className}
              </h2>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                {profile?.description ?? result.classDescription}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 px-4 py-3 text-center ring-1 ring-slate-200">
              <p className="text-[10px] font-medium text-slate-500">Keyakinan model</p>
              <p className="text-2xl font-semibold tracking-tight text-teal-700">
                {formatPercent(result.confidence)}
              </p>
              <p className="text-[10px] text-slate-400">{result.observedFeatures} fitur observasi</p>
            </div>
          </div>

          {result.fallback ? (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] leading-relaxed text-amber-800">
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
              Keyakinan berada di bawah ambang τ = 0,60. Sistem memakai UI netral agar tidak
              salah menebak; perilaku Anda akan memperkaya fitur dan dapat menaikkan keyakinan.
            </div>
          ) : null}

          <div className="mt-5 space-y-2">
            {sorted.map(([classKey, probability]) => (
              <div key={classKey}>
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span
                    className={cn(
                      "font-medium",
                      classKey === result.classKey ? "text-slate-900" : "text-slate-500",
                    )}
                  >
                    {UI_CLASS_MAP[classKey]?.name ?? classKey}
                  </span>
                  <span className="font-mono text-slate-500">{formatPercent(probability)}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-700",
                      classKey === result.classKey ? "bg-teal-600" : "bg-slate-300",
                    )}
                    style={{ width: `${Math.max(probability * 100, 1)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
                <TrendingUp className="h-3.5 w-3.5 text-teal-700" /> Indikator paling berpengaruh
              </p>
              <ul className="mt-2 space-y-1.5">
                {result.explanation.slice(0, 4).map((item) => (
                  <li key={item.feature} className="flex items-start gap-1.5 text-[11px]">
                    <span
                      className={cn(
                        "mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full",
                        item.direction === "mendukung" ? "bg-teal-500" : "bg-amber-500",
                      )}
                    />
                    <span className="text-slate-500">
                      <span className="font-medium text-slate-800">{item.label}</span> ={" "}
                      {item.value}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
                <Sparkles className="h-3.5 w-3.5 text-teal-700" /> Aturan yang diterapkan
              </p>
              {result.appliedRules.length > 0 ? (
                <ul className="mt-2 space-y-1.5">
                  {result.appliedRules.slice(0, 4).map((rule) => (
                    <li key={rule.id} className="text-[11px] text-slate-500">
                      <span className="font-medium text-slate-800">{rule.name}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[11px] text-slate-500">
                  Tidak ada aturan tambahan yang aktif untuk profil ini.
                </p>
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4">
          <p className="text-[11px] text-slate-500">
            Model: <span className="font-mono">{result.modelVersion}</span>
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" size="sm" onClick={onRestart}>
              Isi ulang profil
            </Button>
            <Link href="/shop">
              <Button size="sm">
                Masuk ke toko adaptif <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
        <p className="text-xs font-semibold text-slate-900">Apa yang berubah di toko?</p>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
          Kelas <strong>{result.className}</strong> memetakan keluaran adaptasi OA1–OA9 melalui
          framework 4 lapis.
        </p>
        <ol className="mt-3 grid gap-2 sm:grid-cols-4">
          {FRAMEWORK_LAYERS.map((layer, index) => (
            <li key={layer} className="rounded-xl bg-slate-50 p-2.5 text-[10px] leading-snug text-slate-500">
              <span className="mb-1 block font-mono font-semibold text-teal-700">0{index + 1}</span>
              {layer}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
