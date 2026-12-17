import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BrainCircuit,
  CheckCircle2,
  Database,
  Download,
  FlaskConical,
  Gauge,
  HeartHandshake,
  Layers,
  MessageSquareHeart,
  Target,
  Users,
} from "lucide-react";
import { ClassDistributionChart } from "@/components/admin/class-distribution-chart";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Progress,
  StatCard,
} from "@/components/ui/primitives";
import { getDashboardData } from "@/lib/admin-data";
import { UI_CLASS_MAP } from "@/lib/domain";
import { formatNumber, formatPercent } from "@/lib/utils";

export const dynamic = "force-dynamic";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default async function AdminDashboardPage() {
  const data = await getDashboardData();
  const feedbackAverage =
    data.uxScores.filter((score) => score.value > 0).reduce((sum, score) => sum + score.value, 0) /
    Math.max(data.uxScores.filter((score) => score.value > 0).length, 1);

  const pipeline = [
    {
      label: "Dataset",
      value: formatNumber(data.counts.datasetRecords),
      hint: `${data.counts.syntheticRecords} sintetis`,
      icon: Database,
      href: "/admin/dataset",
    },
    {
      label: "Model aktif",
      value: data.latestModel?.name ?? "Belum ada",
      hint: data.latestModel
        ? `Akurasi ${formatPercent(data.latestModel.metrics?.accuracy ?? 0)}`
        : "Latih model pertama",
      icon: BrainCircuit,
      href: "/admin/model-lab",
    },
    {
      label: "Aturan aktif",
      value: String(data.counts.activeRules),
      hint: `${data.counts.classes} kelas UI`,
      icon: Layers,
      href: "/admin/knowledge-base",
    },
    {
      label: "Cakupan τ = 0,60",
      value: data.latestModel?.metrics
        ? formatPercent(data.latestModel.metrics.coverage)
        : "—",
      hint: "coverage adaptasi",
      icon: Target,
      href: "/admin/model-lab",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-700">
            Ringkasan penelitian
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
            Dashboard peneliti
          </h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
            Status data, model, dan evaluasi framework UI adaptif. Semua angka dihitung dari
            penyimpanan lokal.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/api/export/dataset" download>
            <Button variant="outline" size="sm">
              <Download className="h-3.5 w-3.5" /> Ekspor dataset
            </Button>
          </a>
          <Link href="/admin/model-lab">
            <Button size="sm">
              <BrainCircuit className="h-3.5 w-3.5" /> Buka Model Lab
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Responden"
          value={formatNumber(data.counts.participants)}
          hint={`${formatNumber(data.counts.sessions)} sesi belanja`}
          icon={Users}
          accent="teal"
        />
        <StatCard
          label="Prediksi NB"
          value={formatNumber(data.counts.predictions)}
          hint={`rata-rata keyakinan ${formatPercent(data.avgConfidence)}`}
          icon={BrainCircuit}
          accent="violet"
        />
        <StatCard
          label="Dataset"
          value={formatNumber(data.counts.datasetRecords)}
          hint={`${formatNumber(data.counts.syntheticRecords)} baris sintetis`}
          icon={Database}
          accent="amber"
        />
        <StatCard
          label="Feedback terkumpul"
          value={formatNumber(data.counts.feedbacks)}
          hint={
            data.counts.feedbacks > 0
              ? `rata-rata ${feedbackAverage.toFixed(2)} / 5`
              : "belum ada feedback"
          }
          icon={HeartHandshake}
          accent="slate"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="grid divide-y divide-slate-100 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {pipeline.map((step) => (
            <Link
              key={step.label}
              href={step.href}
              className="group flex items-start gap-2.5 px-4 py-3.5 transition hover:bg-slate-50/80"
            >
              <div className="rounded-lg bg-slate-100 p-1.5 text-slate-500 transition group-hover:bg-teal-50 group-hover:text-teal-700">
                <step.icon className="h-3.5 w-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-medium text-slate-500">{step.label}</p>
                <p className="truncate text-xs font-semibold text-slate-900">{step.value}</p>
                <p className="text-[10px] text-slate-400">{step.hint}</p>
              </div>
            </Link>
          ))}
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Distribusi kelas prediksi</CardTitle>
              <CardDescription>
                Seberapa sering tiap kelas UI dipilih oleh model pada sesi nyata.
              </CardDescription>
            </div>
            <Badge variant="teal">{formatNumber(data.counts.predictions)} total</Badge>
          </CardHeader>
          <CardContent>
            <ClassDistributionChart data={data.classDistribution} />
            <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
              {data.classDistribution.map((item) => (
                <span
                  key={item.key}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2 py-0.5 text-[10px] text-slate-500"
                >
                  {item.name}
                  <span className="font-mono text-slate-400">
                    prior {(item.prior * 100).toFixed(0)}%
                  </span>
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Kinerja model aktif</CardTitle>
                <CardDescription>
                  {data.latestModel
                    ? `${data.latestModel.name} · ${formatDate(data.latestModel.createdAt)}`
                    : "Belum ada model terlatih."}
                </CardDescription>
              </div>
              <Link href="/admin/model-lab">
                <Button variant="ghost" size="icon" aria-label="Buka Model Lab">
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {data.latestModel?.metrics ? (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: "Akurasi", value: data.latestModel.metrics.accuracy },
                      { label: "Macro F1", value: data.latestModel.metrics.macroF1 },
                      { label: "Coverage", value: data.latestModel.metrics.coverage },
                      { label: "Personalization", value: data.latestModel.metrics.personalizationAccuracy },
                    ].map((metric) => (
                      <div key={metric.label} className="rounded-xl bg-slate-50 px-3 py-2">
                        <p className="text-[10px] text-slate-500">{metric.label}</p>
                        <p className="text-sm font-semibold tabular-nums text-slate-900">
                          {formatPercent(metric.value)}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500">
                    <span>Brier score</span>
                    <span className="font-mono">{data.latestModel.metrics.brier.toFixed(4)}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500">
                    <span>Ambang keputusan</span>
                    <span className="font-mono">τ = {data.latestModel.metrics.threshold.toFixed(2)}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500">
                    <span>Fallback rate sesi</span>
                    <span className="font-mono">{formatPercent(data.fallbackRate)}</span>
                  </div>
                </>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center">
                  <BrainCircuit className="mx-auto h-6 w-6 text-slate-300" />
                  <p className="mt-2 text-xs font-medium text-slate-700">Model belum dilatih</p>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    Buat dataset sintetis lalu latih Naive Bayes.
                  </p>
                  <Link href="/admin/model-lab" className="mt-3 inline-block">
                    <Button size="sm">Ke Model Lab</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>UX outcome rata-rata</CardTitle>
              <CardDescription>Skala 1–5 dari feedback responden.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {data.uxScores.map((score) => (
                <div key={score.key}>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-600">{score.label}</span>
                    <span className="font-mono text-slate-500">
                      {score.value > 0 ? score.value.toFixed(2) : "—"}
                    </span>
                  </div>
                  <Progress value={score.value * 20} className="mt-0.5 h-1.5" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Sesi terbaru</CardTitle>
              <CardDescription>Prediksi terakhir dan ringkasan feedback per sesi.</CardDescription>
            </div>
            <Badge variant="outline">{formatNumber(data.counts.sessions)} sesi</Badge>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px]">
              <thead className="border-y border-slate-100 bg-slate-50/70 text-[9px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-2 font-semibold">Responden</th>
                  <th className="px-4 py-2 font-semibold">Prediksi</th>
                  <th className="px-4 py-2 font-semibold">Konteks</th>
                  <th className="px-4 py-2 font-semibold">Feedback</th>
                  <th className="px-4 py-2 font-semibold">Waktu</th>
                  <th className="px-2 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentSessions.map((session) => (
                  <tr key={session.id} className="bg-white transition hover:bg-slate-50/60">
                    <td className="px-4 py-2.5">
                      <p className="font-mono text-[10px] font-semibold text-slate-800">
                        {session.participantCode}
                      </p>
                      <p className="text-[10px] text-slate-400">{session.clicks} klik</p>
                    </td>
                    <td className="px-4 py-2.5">
                      {session.prediction ? (
                        <>
                          <p className="font-medium text-slate-800">
                            {session.prediction.className}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {formatPercent(session.prediction.confidence)}
                            {session.prediction.fallback ? " · fallback" : ""}
                          </p>
                        </>
                      ) : (
                        <span className="text-slate-400">Belum ada</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-[10px] text-slate-500">
                      {session.deviceType}
                      <br />
                      <span className="text-slate-400">{session.networkQuality}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      {session.feedbackAverage ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                          ★ {session.feedbackAverage.toFixed(1)}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-[10px] text-slate-500">
                      {formatDate(session.startedAt)}
                    </td>
                    <td className="px-2 py-2.5">
                      <Link
                        href={`/admin/sessions/${session.id}`}
                        className="inline-flex rounded-lg p-1 text-slate-400 transition hover:bg-white hover:text-teal-700"
                        aria-label="Lihat detail sesi"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
                {data.recentSessions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[11px] text-slate-400">
                      Belum ada sesi. Mulai dari mode responden atau demo toko.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Feedback terbaru</CardTitle>
              <CardDescription>Komentar dan skor kepuasan responden.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {data.latestFeedback.map((feedback) => (
                <div key={feedback.id} className="rounded-xl border border-slate-100 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold text-slate-700">
                      {feedback.participantCode}
                    </span>
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-600">
                      ★ {feedback.satisfaction}/5
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[10px] leading-relaxed text-slate-500">
                    {feedback.comment || "Tanpa komentar."}
                  </p>
                  <p className="mt-1 text-[9px] text-slate-400">
                    {feedback.deviceType} · {formatDate(feedback.createdAt)}
                  </p>
                </div>
              ))}
              {data.latestFeedback.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center">
                  <MessageSquareHeart className="mx-auto h-5 w-5 text-slate-300" />
                  <p className="mt-1.5 text-[11px] text-slate-500">Belum ada feedback.</p>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Aksi cepat</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-2">
              {[
                { href: "/admin/dataset", label: "Buat data sintetis", icon: FlaskConical },
                { href: "/admin/model-lab", label: "Latih ulang NB", icon: BrainCircuit },
                { href: "/admin/knowledge-base", label: "Ubah aturan", icon: Layers },
                { href: "/shop?demo=Senior_Simple", label: "Buka toko demo", icon: Gauge },
              ].map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="flex flex-col gap-1.5 rounded-xl border border-slate-200 p-2.5 text-[10px] font-medium text-slate-600 transition hover:border-teal-300 hover:bg-teal-50/40 hover:text-teal-800"
                >
                  <action.icon className="h-3.5 w-3.5" />
                  {action.label}
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[10px] text-slate-500">
        <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
        Pipeline aktif: {data.counts.datasetRecords} baris dataset → {data.latestModel?.name ?? "model belum ada"} →{" "}
        {data.counts.activeRules} aturan → fallback {formatPercent(data.fallbackRate)}.
        <Link
          href="/admin/knowledge-base"
          className="ml-auto inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
        >
          Kelola knowledge base <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
