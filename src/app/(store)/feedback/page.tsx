import Link from "next/link";
import { ArrowRight, MessageSquareHeart, Sparkles } from "lucide-react";
import { FeedbackForm } from "@/components/store/feedback-form";
import { StoreShell } from "@/components/store/store-shell";
import { resolveStorefront } from "@/lib/store";
import { formatPercent } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Feedback UX — Toko Osing",
  description: "Enam pertanyaan UX untuk mengevaluasi dampak adaptasi antarmuka.",
};

export default async function FeedbackPage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const params = await searchParams;
  const state = await resolveStorefront(params.demo);
  const { spec, decision } = state;

  return (
    <StoreShell
      spec={spec}
      decision={decision}
      features={state.features}
      mode={state.mode}
      demoKey={state.demoKey}
      sessionId={state.sessionId}
    >
      {state.mode === "live" && state.sessionId && decision ? (
        <FeedbackForm sessionId={state.sessionId} decision={decision} />
      ) : (
        <div className="mx-auto max-w-lg">
          <div className="aui-card px-6 py-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl aui-bg-accent-soft">
              <MessageSquareHeart className="h-5 w-5 aui-accent" />
            </div>
            <h1 className="aui-text-2xl mt-4 font-semibold tracking-tight">
              {state.mode === "demo" ? "Ini mode demo" : "Belum ada sesi aktif"}
            </h1>
            <p className="aui-text-sm aui-muted mx-auto mt-2 max-w-sm leading-relaxed">
              {state.mode === "demo"
                ? "Anda sedang melihat tampilan kelas contoh. Feedback hanya dapat dikirim dari sesi responden nyata agar terhubung dengan 17 indikator dan prediksi model."
                : "Isi profil responden terlebih dahulu. Feedback akan dikaitkan dengan sesi, prediksi, dan perilaku Anda di toko."}
            </p>

            {decision ? (
              <div className="aui-surface-muted mt-5 rounded-xl px-4 py-3 text-left">
                <div className="flex items-center justify-between gap-2">
                  <span className="aui-text-xs aui-muted">Kelas yang sedang dilihat</span>
                  <span className="aui-text-xs font-semibold">{decision.className}</span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className="aui-text-xs aui-muted">Keyakinan model</span>
                  <span className="aui-text-xs font-mono">
                    {formatPercent(decision.confidence)}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className="aui-text-xs aui-muted">Sumber</span>
                  <span className="aui-text-xs">Demo kelas · tidak disimpan</span>
                </div>
              </div>
            ) : null}

            <div className="mt-5 flex flex-col gap-2">
              <Link
                href="/participate"
                className="aui-focus aui-bg-accent inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
              >
                <Sparkles className="h-3.5 w-3.5" /> Mulai sesi responden
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href={`/shop${state.demoKey ? `?demo=${state.demoKey}` : ""}`}
                className="aui-focus inline-flex items-center justify-center gap-1.5 rounded-xl border aui-border px-4 py-2.5 text-xs font-semibold"
              >
                Kembali ke katalog
              </Link>
            </div>
          </div>
        </div>
      )}
    </StoreShell>
  );
}
