"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Check, CircleAlert, Loader2, Menu, Sparkles } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";
import { buildAdaptiveDisplay, displaySpacing } from "@/lib/adaptive-display";
import { TOURISM_INPUT_INDICATORS, type IndicatorCategory } from "@/lib/domain";
import type { TourismRecommendationResult } from "@/lib/tourism";
import { formatPercent } from "@/lib/utils";

const CATEGORIES: readonly IndicatorCategory[] = ["Profil", "Perilaku", "Konteks"];
const INPUT_INDICATORS = TOURISM_INPUT_INDICATORS;

function renderedRecommendationLayout(layout: string) {
  if (layout === "list") return "List";
  if (layout === "hero") return "Hero";
  return "Grid";
}

function renderedRecommendationNav(nav: string) {
  const normalized = nav.toLowerCase();
  if (normalized === "bottom" || normalized === "bawah") return "Bawah";
  if (normalized === "hamburger") return "Hamburger";
  if (normalized === "breadcrumb") return "Breadcrumb";
  return "Atas";
}

function recommendationListClass(layout: string, density = "comfortable", itemCount = 2) {
  const spaceY = density === "spacious" ? "space-y-6" : density === "compact" ? "space-y-3" : "space-y-4";
  const gridGap = density === "spacious" ? "gap-6" : density === "compact" ? "gap-3" : "gap-4";
  if (itemCount <= 1) return spaceY;
  if (layout === "Grid") return `grid ${gridGap} sm:grid-cols-2`;
  if (layout === "Hero") return `${spaceY} [&>li:first-child]:mb-6`;
  return spaceY;
}

type Recommendation = TourismRecommendationResult["recommendations"][number];

/** Halaman publik menampilkan 3 destinasi paling direkomendasikan; data tetap menyimpan seluruh peringkat. */
const VISIBLE_DESTINATION_COUNT = 3;

const DESTINATION_NAV_ITEMS = [
  { key: "ringkasan", label: "Ringkasan" },
  { key: "info", label: "Info Detail" },
  { key: "itinerary", label: "Itinerary" },
  { key: "testimoni", label: "Testimoni" },
] as const;

function revealDestinationSection(rank: number, section: string) {
  if (section !== "ringkasan") {
    const details = document.getElementById(`detail-${rank}`) as HTMLDetailsElement | null;
    if (details) details.open = true;
  }
  const targetId = section === "ringkasan" ? `rekomendasi-${rank}` : `rekomendasi-${rank}-${section}`;
  document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function DestinationNavigation({
  recommendation,
  preference,
}: {
  recommendation: Recommendation;
  preference: string;
}) {
  return (
    <details
      data-aui-nav={preference}
      data-aui-nav-menu="true"
      className="group relative"
    >
      <summary
        aria-label={`Buka navigasi ${recommendation.name}`}
        title="Navigasi destinasi"
        className="aui-focus aui-text inline-flex h-7 w-7 cursor-pointer list-none items-center justify-center rounded-lg border aui-border bg-[var(--aui-surface)] hover:bg-[var(--aui-surface-muted)] [&::-webkit-details-marker]:hidden"
      >
        <Menu className="aui-accent h-3.5 w-3.5" />
      </summary>
      <div className="absolute right-0 z-20 mt-1 hidden w-44 rounded-xl border aui-border bg-[var(--aui-surface)] p-1.5 shadow-[var(--aui-shadow)] group-open:block">
        <p className="aui-accent aui-nav-caption px-2 py-1 font-semibold uppercase tracking-wider">Navigasi</p>
        <ul className="space-y-0.5">
          {DESTINATION_NAV_ITEMS.map((item) => (
            <li key={item.key}>
              <button
                type="button"
                onClick={(event) => {
                  revealDestinationSection(recommendation.rank, item.key);
                  event.currentTarget.closest("details")?.removeAttribute("open");
                }}
                className="aui-focus aui-text aui-nav-text w-full rounded-lg px-2 py-1.5 text-left font-medium hover:bg-[var(--aui-surface-muted)]"
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}

function RecommendationShortcuts({ recommendations, preference }: { recommendations: Recommendation[]; preference: string }) {
  if (recommendations.length === 0) return null;
  const links = recommendations.map((recommendation) => (
    <li key={recommendation.key}>
      <a href={`#rekomendasi-${recommendation.rank}`} className="font-medium aui-accent hover:underline">{recommendation.name}</a>
    </li>
  ));

  if (preference === "Breadcrumb") {
    return (
      <nav aria-label="Breadcrumb rekomendasi" data-aui-nav="Breadcrumb" className="aui-muted aui-nav-text mb-4">
        <ol className="flex flex-wrap gap-2">
          <li>Beranda</li><li>/</li><li>Rekomendasi Wisata</li><li>/</li><li>Banyuwangi</li>
        </ol>
      </nav>
    );
  }

  if (preference === "Hamburger") {
    return (
      <details data-aui-nav="Hamburger" className="mb-4 rounded-xl border aui-border p-3">
        <summary className="aui-accent aui-nav-text cursor-pointer font-semibold">Menu rekomendasi</summary>
        <ul className="aui-nav-text mt-2 space-y-1">{links}</ul>
      </details>
    );
  }

  return (
    <nav aria-label="Pintasan rekomendasi" data-aui-nav={preference} className={preference === "Bawah" ? "mt-4" : "mb-4"}>
      <ul className="aui-nav-text flex flex-wrap gap-3">{links}</ul>
    </nav>
  );
}

const FONT_FAMILIES: Record<string, string> = {
  sans: '"Inter", ui-sans-serif, system-ui, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  readable: 'Georgia, "Times New Roman", serif',
};

function fontScalePercent(fontScale: number) {
  return `${Math.round(fontScale * 100)}%`;
}

function emptyFeatures() {
  return Object.fromEntries(INPUT_INDICATORS.map((indicator) => [indicator.code, ""]));
}

export function BanyuwangiTourismForm() {
  const [features, setFeatures] = useState<Record<string, string>>(emptyFeatures);
  const [result, setResult] = useState<TourismRecommendationResult | null>(null);
  const [submissionId, setSubmissionId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const adaptiveDisplay = buildAdaptiveDisplay(features, result?.derivedIndicators ?? {});
  const adaptiveSpacing = displaySpacing(adaptiveDisplay);
  const adaptiveStyle = {
    fontSize: fontScalePercent(adaptiveDisplay.fontScale),
    fontFamily: FONT_FAMILIES[adaptiveDisplay.fontFamily] ?? FONT_FAMILIES.sans,
    lineHeight: adaptiveDisplay.density === "spacious" ? 1.7 : 1.55,
    padding: adaptiveSpacing.padding,
    "--aui-gap": adaptiveSpacing.gap,
    "--aui-pad": adaptiveSpacing.padding,
    "--aui-font-scale": String(adaptiveDisplay.fontScale),
  } as CSSProperties & Record<string, string | number>;
  const missingIndicators = INPUT_INDICATORS.filter((indicator) => !features[indicator.code]);
  const completedCount = INPUT_INDICATORS.length - missingIndicators.length;
  const complete = missingIndicators.length === 0;
  const recommendations = result?.recommendations ?? [];
  const visibleRecommendations = recommendations.slice(0, VISIBLE_DESTINATION_COUNT);
  // Tampilan usia >40 memakai fontScale 1.25; ringkasan detail dikecilkan agar tidak terlalu besar.
  const detailSummaryTextClass = features.IP1 === ">40" ? "text-[0.9em]" : "text-[1em]";
  const recommendationLayout = result?.derivedIndicators?.IR1 ?? "Grid";
  const recommendationFont = result?.derivedIndicators?.IR2 ?? "Sedang";
  const recommendationColor = result?.derivedIndicators?.IR3 ?? "Terang";
  const recommendationNav = result?.derivedIndicators?.IR4 ?? "Atas";
  const recommendationNavigation = (
    <RecommendationShortcuts recommendations={visibleRecommendations} preference={renderedRecommendationNav(adaptiveDisplay.nav)} />
  );

  function update(code: string, value: string) {
    setFeatures((previous) => ({ ...previous, [code]: value }));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!complete) {
      const missing = missingIndicators.map((indicator) => `${indicator.code} ${indicator.label}`).join(", ");
      setError(`Belum diisi: ${missing}. Lengkapi semua ${INPUT_INDICATORS.length} indikator input.`);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch("/api/rekomendasi-wisata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ features }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Gagal memproses rekomendasi.");
      setResult(data.result as TourismRecommendationResult);
      setSubmissionId((data.submissionId as string) ?? null);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Terjadi kesalahan.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main
      className="aui-root mx-auto max-w-5xl"
      data-aui-theme={adaptiveDisplay.theme}
      data-aui-layout={adaptiveDisplay.layout}
      data-aui-density={adaptiveDisplay.density}
      data-aui-nav={adaptiveDisplay.nav}
      data-aui-font={adaptiveDisplay.fontFamily}
      data-aui-font-scale={adaptiveDisplay.fontScale}
      data-aui-contrast={adaptiveDisplay.contrast}
      style={adaptiveStyle}
    >
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="aui-text text-xl font-semibold tracking-tight sm:text-2xl">
            Rekomendasi Wisata Banyuwangi
          </h1>
        </div>
        <Link href="/admin/rekomendasi-wisata" className="aui-accent text-xs font-semibold hover:underline">
          Admin <ArrowRight className="inline h-3.5 w-3.5" />
        </Link>
      </header>

      <Card className="border-[var(--aui-border)] bg-[var(--aui-surface)] p-4 sm:p-5">
        <form onSubmit={submit}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="sr-only">{INPUT_INDICATORS.length} indikator pengguna</h2>
            <span className="sr-only">{completedCount}/{INPUT_INDICATORS.length}</span>
          </div>

          <div className="space-y-5">
            {CATEGORIES.map((category) => (
              <fieldset key={category}>
                <legend className="sr-only">{category}</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {INPUT_INDICATORS.filter((indicator) => indicator.category === category).map((indicator) => {
                    const id = `tourism-${indicator.code}`;
                    return (
                      <div key={indicator.code}>
                        <p id={`${id}-label`} className="aui-text mb-1.5 block text-xs font-semibold">
                          <span className="sr-only">{indicator.code}</span>
                          <span>{indicator.label}</span>
                        </p>
                        <div id={id} role="group" aria-labelledby={`${id}-label`} className="flex flex-wrap gap-2">
                          {indicator.options.map((option) => {
                            const selected = features[indicator.code] === option;
                            return (
                              <button
                                key={option}
                                type="button"
                                name={indicator.code}
                                value={option}
                                aria-pressed={selected}
                                aria-label={option}
                                onClick={() => update(indicator.code, option)}
                                className={`aui-focus inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-left text-[11px] font-medium transition ${
                                  selected
                                    ? "border-[var(--aui-accent)] bg-[var(--aui-accent-soft)] font-semibold text-[var(--aui-text)]"
                                    : "border-[var(--aui-border)] bg-[var(--aui-surface)] text-[var(--aui-text)] hover:bg-[var(--aui-surface-muted)]"
                                }`}
                              >
                                {selected ? <Check className="aui-accent h-3.5 w-3.5 shrink-0" /> : null}
                                <span>{option}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          {error ? (
            <div className="aui-danger-box mt-4 flex items-start gap-2 rounded-xl border border-[var(--aui-border)] px-3 py-2 text-xs">
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" /> {error}
            </div>
          ) : null}

          <Button
            type="submit"
            className="mt-5 w-full bg-[var(--aui-accent)] text-[var(--aui-accent-contrast)] hover:opacity-90 disabled:bg-[var(--aui-accent)] disabled:opacity-60"
            disabled={submitting}
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            Proses dengan Naive Bayes
          </Button>
        </form>
      </Card>

      {result ? (
        <section
          className="aui-root mt-5 space-y-4"
          data-aui-theme={adaptiveDisplay.theme}
          data-aui-layout={renderedRecommendationLayout(adaptiveDisplay.layout)}
          data-aui-font={adaptiveDisplay.fontFamily}
          data-aui-nav={renderedRecommendationNav(adaptiveDisplay.nav)}
          data-aui-density={adaptiveDisplay.density}
          data-aui-contrast={adaptiveDisplay.contrast}
          data-aui-font-scale={adaptiveDisplay.fontScale}
          data-aui-bayes-layout={recommendationLayout}
          data-aui-bayes-font={recommendationFont}
          data-aui-bayes-color={recommendationColor}
          data-aui-bayes-nav={recommendationNav}
          style={{
            fontSize: fontScalePercent(adaptiveDisplay.fontScale),
            fontFamily: FONT_FAMILIES[adaptiveDisplay.fontFamily] ?? FONT_FAMILIES.sans,
            "--aui-font-scale": String(adaptiveDisplay.fontScale),
          } as CSSProperties & Record<string, string>}
        >
          <Card className="border-[var(--aui-border)] bg-[var(--aui-surface)] p-4">
            <h2 className="aui-text text-sm font-semibold">Rekomendasi Wisata Banyuwangi</h2>

            {renderedRecommendationNav(adaptiveDisplay.nav) === "Bawah" ? null : recommendationNavigation}
            <ol
              id="rekomendasi-wisata-list"
              className={`mt-4 ${recommendationListClass(renderedRecommendationLayout(adaptiveDisplay.layout), adaptiveDisplay.density, visibleRecommendations.length)}`}
            >
              {visibleRecommendations.map((recommendation) => {
                const recommendationCardNav = renderedRecommendationNav(adaptiveDisplay.nav);
                return (
                  <li
                    id={`rekomendasi-${recommendation.rank}`}
                    key={recommendation.key}
                    className="scroll-mt-24 overflow-hidden rounded-xl border aui-border"
                  >
                    {recommendation.imageUrl ? (
                      <img
                        src={recommendation.imageUrl}
                        alt={recommendation.imageAlt}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-48 w-full object-cover sm:h-56"
                      />
                    ) : (
                      <div className="aui-surface-muted aui-muted flex h-32 items-center justify-center text-xs">Gambar tempat belum tersedia</div>
                    )}
                    <div className="p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="aui-accent font-semibold">#{recommendation.rank} · {recommendation.category}</span>
                        <div className="flex items-center gap-2">
                          <span className="aui-bg-accent-soft rounded-full px-2 py-0.5 font-semibold">{formatPercent(recommendation.probability)}</span>
                          <DestinationNavigation recommendation={recommendation} preference={recommendationCardNav} />
                        </div>
                      </div>
                      <h3 className="aui-text mt-1 text-base font-semibold">{recommendation.name}</h3>
                      <p className="aui-muted mt-1 text-[11px]">{recommendation.area}</p>
                      <p className="aui-text mt-2 leading-relaxed" style={{ fontSize: "1em" }}>
                        {adaptiveDisplay.content === "simple"
                          ? recommendation.highlights?.[0] ?? recommendation.description
                          : recommendation.description}
                      </p>
                      <details id={`detail-${recommendation.rank}`} className="scroll-mt-24 aui-border mt-3 rounded-xl border p-3">
                        <summary className={`aui-text cursor-pointer font-semibold ${detailSummaryTextClass}`}>Info Detail · Itinerary Terjadwal · Testimoni</summary>
                        <div className="mt-4 space-y-5 text-[0.9em]">
                          <section id={`rekomendasi-${recommendation.rank}-info`} className="scroll-mt-24">
                            <h4 className="aui-accent text-[1em] font-bold uppercase tracking-wider">Info Detail</h4>
                            <div className="aui-text mt-2 space-y-2 text-[1em] leading-relaxed">
                              <p>{recommendation.infoDetail ?? recommendation.description}</p>
                              <p className="aui-warning-box rounded-xl p-3">{recommendation.practicalTip}</p>
                              {(recommendation.highlights ?? []).length > 0 ? (
                                <ul className="list-disc space-y-1 pl-4">
                                  {(recommendation.highlights ?? []).map((highlight) => <li key={highlight}>{highlight}</li>)}
                                </ul>
                              ) : null}
                            </div>
                          </section>

                          <section id={`rekomendasi-${recommendation.rank}-itinerary`} className="scroll-mt-24">
                            <h4 className="aui-accent text-[1em] font-bold uppercase tracking-wider">Itinerary Terjadwal</h4>
                            <p className="aui-warning mt-2 text-[1em] leading-relaxed">Contoh jadwal prototipe; konfirmasi jam, durasi, transport, biaya, izin, kondisi, dan ketersediaan kepada pengelola.</p>
                            {(recommendation.itinerary ?? []).length > 0 ? (
                              <ol className="aui-border mt-3 space-y-3 border-l pl-4">
                                {(recommendation.itinerary ?? []).map((item, index) => (
                                  <li key={`${item.time}-${item.title}-${index}`} className="relative">
                                    <p className="aui-text text-[1em] font-semibold"><span className="aui-accent mr-1.5 font-mono">{item.time}</span>{item.title}</p>
                                    <p className="aui-muted mt-0.5 text-[1em] leading-relaxed">{item.description}</p>
                                  </li>
                                ))}
                              </ol>
                            ) : <p className="aui-muted mt-2 text-[1em]">Jadwal terjadwal belum tersedia.</p>}
                          </section>

                          <section id={`rekomendasi-${recommendation.rank}-testimoni`} className="scroll-mt-24">
                            <h4 className="aui-accent text-[1em] font-bold uppercase tracking-wider">Testimoni</h4>
                            {(recommendation.testimonials ?? []).length > 0 ? (
                              <div className="mt-3 space-y-3">
                                <p className="aui-warning text-[1em] leading-relaxed">Contoh testimoni prototipe · belum diverifikasi dari pengguna nyata.</p>
                                {(recommendation.testimonials ?? []).map((testimonial, index) => (
                                  <blockquote key={`${testimonial.author}-${index}`} className="aui-quote rounded-xl p-3 text-[1em] leading-relaxed">
                                    <p>“{testimonial.quote}”</p>
                                    <footer className="aui-text mt-2 text-[1em] font-semibold">— {testimonial.author}{testimonial.role ? ` · ${testimonial.role}` : ""}</footer>
                                  </blockquote>
                                ))}
                              </div>
                            ) : <p className="aui-muted mt-2 text-[1em] leading-relaxed">Belum ada testimoni terverifikasi. Admin dapat menambahkan testimoni pengguna nyata.</p>}
                          </section>
                        </div>
                      </details>

                      <div className="mt-3 flex flex-wrap gap-3 text-[10px]">
                        {recommendation.sourceUrl ? <a href={recommendation.sourceUrl} target="_blank" rel="noreferrer" className="aui-accent font-semibold hover:underline">Sumber tempat</a> : null}
                        {recommendation.imageSourceUrl ? <a href={recommendation.imageSourceUrl} target="_blank" rel="noreferrer" className="aui-muted font-semibold hover:underline">Sumber &amp; lisensi gambar</a> : null}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
            {renderedRecommendationNav(adaptiveDisplay.nav) === "Bawah" ? recommendationNavigation : null}
          </Card>

          {submissionId ? (
            <p className="aui-muted text-center text-[11px]">
              Tersimpan untuk admin. <Link href="/admin/rekomendasi-wisata" className="aui-accent font-semibold hover:underline">Buka olahan admin</Link>
            </p>
          ) : null}
        </section>
      ) : null}
    </main>
  );
}
