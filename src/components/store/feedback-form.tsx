"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Heart,
  Loader2,
  MessageSquareHeart,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { Rating } from "@/components/ui/rating";
import { UX_OUTCOMES } from "@/lib/domain";
import type { DecisionResult } from "@/lib/types";
import { cn, formatPercent } from "@/lib/utils";

type FeedbackField = "ease" | "comfort" | "satisfaction" | "trust" | "usefulness" | "intentionToBuy";

const FIELD_BY_CODE: Record<string, FeedbackField> = {
  UX1: "ease",
  UX2: "comfort",
  UX3: "satisfaction",
  UX4: "trust",
  UX5: "usefulness",
  UX6: "intentionToBuy",
};

const EMPTY_SCORES: Record<FeedbackField, number> = {
  ease: 0,
  comfort: 0,
  satisfaction: 0,
  trust: 0,
  usefulness: 0,
  intentionToBuy: 0,
};

export function FeedbackForm({
  sessionId,
  decision,
}: {
  sessionId: string;
  decision: DecisionResult;
}) {
  const [scores, setScores] = useState<Record<FeedbackField, number>>(EMPTY_SCORES);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<number | null>(null);

  const complete = Object.values(scores).every((value) => value > 0);

  async function submit() {
    if (!complete) {
      setError("Mohon beri penilaian untuk keenam pertanyaan.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, ...scores, comment }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Gagal menyimpan feedback.");
      setDone(data.average ?? 0);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Terjadi kesalahan.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done !== null) {
    return (
      <div className="mx-auto max-w-lg">
        <div className="aui-card px-6 py-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-700 text-white">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="aui-text-2xl mt-4 font-semibold tracking-tight">Terima kasih!</h1>
          <p className="aui-text-sm aui-muted mx-auto mt-2 max-w-sm leading-relaxed">
            Umpan balik Anda tersimpan dan menjadi bagian dari loop evaluasi framework — digunakan
            untuk menilai apakah adaptasi benar-benar membantu.
          </p>
          <div className="aui-surface-muted mt-5 rounded-xl px-4 py-3">
            <p className="aui-text-xs aui-muted">Rata-rata pengalaman Anda</p>
            <p className="aui-text-2xl mt-1 font-bold">{done.toFixed(2)} / 5</p>
            <div className="mt-2 flex justify-center">
              <Rating value={Math.round(done)} onChange={() => undefined} label="Ringkasan rating" size="sm" />
            </div>
          </div>
          <div className="mt-5 flex flex-col gap-2">
            <Link
              href="/shop"
              className="aui-focus aui-bg-accent inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
            >
              Kembali ke toko <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/"
              className="aui-focus inline-flex items-center justify-center gap-1.5 rounded-xl border aui-border px-4 py-2.5 text-xs font-semibold"
            >
              Selesai, ke beranda
            </Link>
          </div>
          <p className="aui-text-xs aui-muted mt-4">
            Ingin mencoba profil lain? Bandingkan empat kelas melalui panel “Mengapa tampilan ini?”
            pada halaman toko.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl aui-bg-accent-soft">
          <MessageSquareHeart className="h-5 w-5 aui-accent" />
        </div>
        <h1 className="aui-text-2xl mt-3 font-semibold tracking-tight">Bagaimana pengalaman Anda?</h1>
        <p className="aui-text-sm aui-muted mx-auto mt-1.5 max-w-md leading-relaxed">
          Enam pertanyaan singkat tentang tampilan yang baru saja Anda gunakan. Skala 1 = sangat
          tidak setuju, 5 = sangat setuju.
        </p>
      </div>

      <div className="aui-card mt-5 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b aui-border bg-[var(--aui-surface-muted)] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Sparkles className="h-3.5 w-3.5 aui-accent" />
            <p className="aui-text-xs font-semibold">
              Anda menggunakan kelas <span className="aui-accent">{decision.className}</span>
            </p>
          </div>
          <span className="aui-text-xs aui-muted font-mono">
            keyakinan {formatPercent(decision.confidence)}
            {decision.fallback ? " · fallback" : ""}
          </span>
        </div>
        <div className="divide-y aui-border">
          {UX_OUTCOMES.map((outcome) => {
            const field = FIELD_BY_CODE[outcome.code];
            return (
              <div key={outcome.code} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div className="flex min-w-0 items-start gap-2.5">
                  <span className="aui-surface-muted mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[9px] font-bold opacity-60">
                    {outcome.code}
                  </span>
                  <div>
                    <p className="aui-text-sm font-medium">{outcome.question}</p>
                    <p className="aui-text-xs aui-muted mt-0.5">{outcome.label}</p>
                  </div>
                </div>
                <Rating
                  value={scores[field]}
                  onChange={(value) => setScores((previous) => ({ ...previous, [field]: value }))}
                  label={outcome.label}
                />
              </div>
            );
          })}
        </div>
        <div className="border-t aui-border px-4 py-3">
          <label className="aui-text-xs mb-1 block font-semibold opacity-70" htmlFor="comment">
            Cerita singkat (opsional)
          </label>
          <textarea
            id="comment"
            rows={3}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Apa yang paling membantu atau mengganggu?"
            className="aui-text-sm w-full rounded-xl border aui-border bg-[var(--aui-surface)] px-3 py-2.5 outline-none placeholder:opacity-40 focus:ring-2 focus:ring-[var(--aui-accent)]/30"
          />
        </div>
      </div>

      {error ? (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
          <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setScores(EMPTY_SCORES)}
          className="aui-text-xs inline-flex items-center gap-1 rounded-lg px-2 py-1.5 font-medium aui-muted hover:underline"
        >
          <RotateCcw className="h-3 w-3" /> Reset penilaian
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={submitting || !complete}
          className={cn(
            "aui-focus inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition",
            complete ? "aui-bg-accent hover:opacity-90" : "border aui-border opacity-50",
          )}
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Heart className="h-4 w-4" />
          )}
          Kirim feedback
        </button>
      </div>
      <p className="aui-text-xs aui-muted mt-2 text-right">
        Feedback dikaitkan dengan sesi ini, bukan dengan identitas Anda.
      </p>
    </div>
  );
}
