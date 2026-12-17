"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  BrainCircuit,
  CheckCircle2,
  CircleAlert,
  GitCompareArrows,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { UI_CLASSES, UI_CLASS_MAP, indicatorsByCategory } from "@/lib/domain";
import type { DecisionResult } from "@/lib/types";
import type { FeatureVector, UISpec } from "@/lib/domain";
import { cn, formatPercent } from "@/lib/utils";

export function AdaptivePanel({
  decision,
  features,
  spec,
  mode,
  demoKey,
  sessionId,
}: {
  decision: DecisionResult | null;
  features: FeatureVector;
  spec: UISpec;
  mode: "demo" | "live" | "neutral";
  demoKey: string | null;
  sessionId: string | null;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  const sorted = decision
    ? Object.entries(decision.probabilities).sort((a, b) => b[1] - a[1])
    : [];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "fixed right-4 z-40 flex items-center gap-2 rounded-full bg-slate-950 px-3.5 py-2.5 text-[11px] font-semibold text-white shadow-lg shadow-slate-950/25 ring-1 ring-white/10 transition hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500",
          spec.nav === "bottom" ? "bottom-20" : "bottom-4",
        )}
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-teal-400" />
        </span>
        Mengapa tampilan ini?
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            type="button"
            aria-label="Tutup panel"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="adaptive-panel-title"
            className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-slide-in-right"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
              <div>
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-teal-700">
                  <SlidersHorizontal className="h-3 w-3" /> Lapis 2 & 3
                </p>
                <h2
                  id="adaptive-panel-title"
                  className="mt-0.5 text-base font-semibold tracking-tight text-slate-950"
                >
                  Keputusan adaptasi
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              {decision ? (
                <>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                          Kelas terpilih
                        </p>
                        <p className="mt-1 text-lg font-semibold tracking-tight text-slate-950">
                          {decision.className}
                        </p>
                        <p className="font-mono text-[10px] text-slate-400">{decision.classKey}</p>
                      </div>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset",
                          decision.fallback
                            ? "bg-amber-50 text-amber-700 ring-amber-600/20"
                            : "bg-teal-50 text-teal-700 ring-teal-600/20",
                        )}
                      >
                        {formatPercent(decision.confidence)} yakin
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                      {decision.classDescription}
                    </p>
                    {decision.fallback ? (
                      <div className="mt-3 flex items-start gap-1.5 rounded-lg bg-amber-50 px-2.5 py-2 text-[10px] leading-relaxed text-amber-800">
                        <CircleAlert className="mt-0.5 h-3 w-3 shrink-0" />
                        Di bawah ambang τ = {decision.threshold.toFixed(2)}. UI netral dipakai agar
                        tidak salah personalisasi.
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-5">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
                      <BrainCircuit className="h-3.5 w-3.5 text-teal-700" /> Probabilitas posterior
                    </p>
                    <div className="mt-2.5 space-y-2">
                      {sorted.map(([classKey, probability]) => (
                        <div key={classKey}>
                          <div className="mb-0.5 flex items-center justify-between text-[10px]">
                            <span
                              className={cn(
                                classKey === decision.classKey
                                  ? "font-semibold text-slate-900"
                                  : "text-slate-500",
                              )}
                            >
                              {UI_CLASS_MAP[classKey]?.name ?? classKey}
                            </span>
                            <span className="font-mono text-slate-500">
                              {formatPercent(probability)}
                            </span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                classKey === decision.classKey ? "bg-teal-600" : "bg-slate-300",
                              )}
                              style={{ width: `${Math.max(probability * 100, 1)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
                      <Sparkles className="h-3.5 w-3.5 text-teal-700" /> Fitur pendukung teratas
                    </p>
                    {decision.explanation.length > 0 ? (
                      <ul className="mt-2 space-y-1.5">
                        {decision.explanation.map((item) => (
                          <li
                            key={item.feature}
                            className="flex items-start justify-between gap-2 rounded-lg border border-slate-100 px-2.5 py-1.5 text-[10px]"
                          >
                            <span className="min-w-0 text-slate-600">
                              <span className="font-mono text-[9px] text-slate-400">
                                {item.feature}
                              </span>{" "}
                              <span className="font-medium text-slate-800">{item.label}</span>
                              <span className="block truncate text-slate-500">{item.value}</span>
                            </span>
                            <span
                              className={cn(
                                "mt-0.5 shrink-0 rounded-full px-1.5 py-0.5 font-semibold",
                                item.direction === "mendukung"
                                  ? "bg-teal-50 text-teal-700"
                                  : "bg-amber-50 text-amber-700",
                              )}
                            >
                              {item.direction === "mendukung" ? "mendukung" : "menolak"}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-[10px] text-slate-500">
                        Belum cukup fitur untuk menjelaskan posterior.
                      </p>
                    )}
                  </div>

                  {decision.appliedRules.length > 0 ? (
                    <div className="mt-5">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
                        <Layers className="h-3.5 w-3.5 text-teal-700" /> Aturan knowledge base
                      </p>
                      <ul className="mt-2 space-y-1.5">
                        {decision.appliedRules.map((rule) => (
                          <li
                            key={rule.id}
                            className="rounded-lg border border-slate-100 bg-slate-50/60 px-2.5 py-1.5"
                          >
                            <p className="text-[10px] font-medium text-slate-800">{rule.name}</p>
                            <p className="mt-0.5 text-[9px] leading-relaxed text-slate-500">
                              {rule.rationale}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                  <ShieldCheck className="mx-auto h-6 w-6 text-slate-400" />
                  <p className="mt-2 text-sm font-semibold text-slate-900">UI netral aktif</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                    Belum ada sesi responden di perangkat ini. Tampilan netral dipakai agar semua
                    orang mendapat pengalaman yang aman dan dapat diprediksi.
                  </p>
                  <Link
                    href="/participate"
                    className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:text-teal-800"
                  >
                    Isi profil untuk personalisasi <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              )}

              {features && Object.keys(features).length > 0 ? (
                <div className="mt-5">
                  <p className="text-[11px] font-semibold text-slate-800">Vektor indikator</p>
                  <div className="mt-2 space-y-2.5">
                    {(["Profil", "Perilaku", "Konteks", "Preferensi"] as const).map((category) => {
                      const rows = indicatorsByCategory(category)
                        .map((indicator) => ({
                          indicator,
                          value: features[indicator.code],
                        }))
                        .filter((row) => row.value !== null && row.value !== undefined);
                      if (rows.length === 0) return null;
                      return (
                        <div key={category}>
                          <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
                            {category}
                          </p>
                          <div className="mt-1 grid grid-cols-2 gap-1">
                            {rows.map(({ indicator, value }) => (
                              <div
                                key={indicator.code}
                                className="rounded-md border border-slate-100 px-2 py-1"
                              >
                                <p className="font-mono text-[8px] text-slate-400">
                                  {indicator.code}
                                </p>
                                <p className="truncate text-[10px] font-medium text-slate-700">
                                  {String(value)}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <div className="mt-5 rounded-xl bg-slate-950 px-3.5 py-3 text-[10px] leading-relaxed text-slate-300">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Ambang keputusan</span>
                  <span className="font-mono text-teal-300">τ = {decision?.threshold.toFixed(2) ?? "0.60"}</span>
                </div>
                <p className="mt-1">
                  Probabilitas tertinggi di bawah ambang memicu fallback ke UI netral. Ubah ambang
                  dan latih ulang model di Model Lab.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-200 bg-slate-50 px-5 py-4">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-600">
                <GitCompareArrows className="h-3.5 w-3.5" /> Bandingkan kelas secara langsung
              </p>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                {UI_CLASSES.map((profile) => {
                  const active = mode === "demo" && demoKey === profile.key;
                  return (
                    <Link
                      key={profile.key}
                      href={`${pathname}?demo=${profile.key}`}
                      className={cn(
                        "flex items-center justify-between gap-1 rounded-lg border px-2.5 py-1.5 text-[10px] font-medium transition",
                        active
                          ? "border-teal-600 bg-teal-50 text-teal-800"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300",
                      )}
                    >
                      <span className="truncate">{profile.name}</span>
                      {active ? <CheckCircle2 className="h-3 w-3 shrink-0" /> : null}
                    </Link>
                  );
                })}
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <Link
                  href="/admin/model-lab"
                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 hover:text-slate-800"
                >
                  <BrainCircuit className="h-3 w-3" /> Model Lab
                </Link>
                {mode === "live" && sessionId ? (
                  <Link
                    href="/feedback"
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-700 hover:text-teal-800"
                  >
                    Beri feedback <ArrowUpRight className="h-3 w-3" />
                  </Link>
                ) : mode === "demo" ? (
                  <Link
                    href="/shop"
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-700 hover:text-teal-800"
                  >
                    Kembali ke sesi saya <ArrowUpRight className="h-3 w-3" />
                  </Link>
                ) : (
                  <Link
                    href="/participate"
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-700 hover:text-teal-800"
                  >
                    Mulai sesi nyata <ArrowUpRight className="h-3 w-3" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
