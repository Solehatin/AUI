import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  BrainCircuit,
  Clock,
  Database,
  Download,
  FlaskConical,
  Gauge,
  Layers,
  Microscope,
  Target,
  TrendingUp,
} from "lucide-react";
import { ThresholdSimulator } from "@/components/admin/threshold-simulator";
import { TrainModelForm } from "@/components/admin/train-model-form";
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
import { getModelLabData } from "@/lib/admin-data";
import { UI_CLASS_MAP } from "@/lib/domain";
import type { CVFoldPrediction } from "@/lib/types";
import { formatNumber, formatPercent } from "@/lib/utils";

export const dynamic = "force-dynamic";

const benchmarkRows = [
  {
    metric: "Akurasi (N 60–1000, s = 0,5)",
    nb: "Unggul +0,026 s.d. +0,055",
    rf: "Lebih rendah di sebagian besar skenario",
  },
  { metric: "Pengguna baru (cold start)", nb: "0,563–0,623", rf: "0,490–0,526 (imputasi)" },
  { metric: "Coverage τ = 0,60", nb: "71,9%", rf: "24,2%" },
  { metric: "Personalization Accuracy", nb: "0,538", rf: "0,201" },
  { metric: "Waktu pelatihan", nb: "0,29–1,31 ms", rf: "0,25–0,40 s" },
  { metric: "Kapan RF unggul", nb: "—", rf: "Dependensi fitur kuat & N ≥ 250" },
];

function shortClass(key: string) {
  return key.replace(/_/g, " ");
}

export default async function ModelLabPage() {
  const data = await getModelLabData();
  const active = data.active;
  const metrics = active?.metrics ?? null;
  const classKeys =
    metrics?.perClass.map((item) => item.classKey) ??
    data.classes.map((item) => item.key);
  const predictions = (metrics?.predictions ?? []) as CVFoldPrediction[];
  const priors = active?.artifact?.priors ?? null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-700">
            Lapis 2 · Mesin keputusan
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">Model Lab</h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
            Latih Naive Bayes, validasi silang, simulasikan ambang keputusan, dan bandingkan dengan
            benchmark Random Forest dari eksperimen.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/dataset">
            <Button variant="outline" size="sm">
              <Database className="h-3.5 w-3.5" /> Kelola dataset
            </Button>
          </Link>
          <a href="/api/export/dataset" download>
            <Button variant="ghost" size="sm">
              <Download className="h-3.5 w-3.5" /> Ekspor
            </Button>
          </a>
        </div>
      </div>

      {metrics ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Akurasi (CV)"
            value={formatPercent(metrics.accuracy)}
            hint={`${metrics.n} prediksi validasi`}
            icon={Target}
            accent="teal"
          />
          <StatCard
            label="Macro F1"
            value={formatPercent(metrics.macroF1)}
            hint={`${classKeys.length} kelas`}
            icon={BarChart3}
            accent="violet"
          />
          <StatCard
            label="Coverage"
            value={formatPercent(metrics.coverage)}
            hint={`τ = ${metrics.threshold.toFixed(2)}`}
            icon={Gauge}
            accent="amber"
          />
          <StatCard
            label="Personalization Acc."
            value={formatPercent(metrics.personalizationAccuracy)}
            hint={`Brier ${metrics.brier.toFixed(4)}`}
            icon={TrendingUp}
            accent="slate"
          />
        </div>
      ) : (
        <Card className="px-6 py-10 text-center">
          <BrainCircuit className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-900">Belum ada model terlatih</p>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
            Buat dataset sintetis di halaman Dataset, lalu latih Naive Bayes. Toko adaptif akan
            memakai model terbaru secara otomatis.
          </p>
          <Link href="/admin/dataset" className="mt-4 inline-block">
            <Button size="sm">Buat dataset sintetis</Button>
          </Link>
        </Card>
      )}

      {active ? (
        <Card>
          <CardContent className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                <BrainCircuit className="h-3.5 w-3.5" />
              </span>
              <div>
                <p className="text-[10px] text-slate-400">Model aktif</p>
                <p className="text-xs font-semibold text-slate-900">{active.name}</p>
              </div>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="slate">α = {active.config.alpha ?? 1}</Badge>
              <Badge variant="slate">prior weight {active.config.priorWeight ?? 10}</Badge>
              <Badge variant="slate">{active.config.folds ?? 10} lipatan</Badge>
              <Badge variant="slate">τ = {(active.config.threshold ?? 0.6).toFixed(2)}</Badge>
              <Badge variant="outline">N = {active.config.n ?? active.artifact?.trainingSize ?? "?"}</Badge>
              {active.config.includeReal ? <Badge variant="amber">+ silver labels</Badge> : null}
            </div>
            <div className="ml-auto flex items-center gap-1.5 text-[10px] text-slate-400">
              <Clock className="h-3 w-3" />
              {new Intl.DateTimeFormat("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(active.createdAt))}
            </div>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Simulasi ambang keputusan</CardTitle>
            <CardDescription>
              Trade-off cakupan adaptasi (coverage) dan personalization accuracy dari prediksi
              validasi silang.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ThresholdSimulator
              predictions={predictions}
              defaultThreshold={metrics?.threshold ?? 0.6}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Latih ulang model</CardTitle>
            <CardDescription>
              Model baru otomatis menjadi aktif untuk seluruh sesi berikutnya.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TrainModelForm realCandidates={data.realLabelCandidates} />
          </CardContent>
        </Card>
      </div>

      {metrics ? (
        <div className="grid gap-4 xl:grid-cols-[1.15fr_1fr]">
          <Card>
            <CardHeader>
              <CardTitle>Confusion matrix</CardTitle>
              <CardDescription>
                Baris = label aktual, kolom = prediksi model. Diagonal adalah prediksi benar.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[420px] border-collapse text-[10px]">
                  <thead>
                    <tr>
                      <th className="px-2 py-1.5 text-left text-[9px] font-semibold text-slate-400">
                        Aktual ↓ / Prediksi →
                      </th>
                      {classKeys.map((key) => (
                        <th
                          key={key}
                          className="px-1.5 py-1.5 text-center text-[9px] font-semibold text-slate-500"
                          title={key}
                        >
                          {shortClass(key).split(" ")[1] ?? shortClass(key)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {classKeys.map((actual) => {
                      const row = metrics.confusionMatrix[actual] ?? {};
                      const max = Math.max(...Object.values(row), 1);
                      return (
                        <tr key={actual}>
                          <th className="whitespace-nowrap px-2 py-1 text-left text-[9px] font-medium text-slate-600" title={actual}>
                            {shortClass(actual)}
                          </th>
                          {classKeys.map((predicted) => {
                            const value = row[predicted] ?? 0;
                            const intensity = 0.06 + 0.55 * (value / max);
                            const correct = actual === predicted;
                            return (
                              <td key={predicted} className="p-0.5">
                                <div
                                  className="flex h-8 items-center justify-center rounded-md text-[10px] font-semibold tabular-nums"
                                  style={{
                                    background: value === 0 ? "#f8fafc" : `rgba(13,148,136,${intensity})`,
                                    color: value === 0 ? "#cbd5e1" : correct ? "#042f2e" : "#134e4a",
                                    outline: correct ? "1px solid rgba(13,148,136,0.35)" : "none",
                                  }}
                                  title={`${actual} → ${predicted}: ${value}`}
                                >
                                  {value}
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[9px] text-slate-400">
                <span>Support per kelas:</span>
                {metrics.perClass.map((item) => (
                  <span key={item.classKey}>
                    {shortClass(item.classKey)} = {item.support}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Metrik per kelas</CardTitle>
              <CardDescription>Presisi, recall, dan F1 pada validasi silang.</CardDescription>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[10px]">
                <thead className="border-y border-slate-100 bg-slate-50/70 text-[9px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-2 font-semibold">Kelas</th>
                    <th className="px-3 py-2 text-right font-semibold">Precision</th>
                    <th className="px-3 py-2 text-right font-semibold">Recall</th>
                    <th className="px-3 py-2 text-right font-semibold">F1</th>
                    <th className="px-3 py-2 text-right font-semibold">Support</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {metrics.perClass.map((item) => (
                    <tr key={item.classKey} className="bg-white">
                      <td className="px-4 py-2.5 font-medium text-slate-800">
                        {UI_CLASS_MAP[item.classKey]?.name ?? item.classKey}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-slate-600">
                        {formatPercent(item.precision)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-slate-600">
                        {formatPercent(item.recall)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-semibold text-teal-700">
                        {formatPercent(item.f1)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-slate-500">
                        {item.support}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <CardContent className="border-t border-slate-100">
              <p className="text-[10px] font-semibold text-slate-700">Contoh penanganan fallback</p>
              <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                Jika confidence &lt; τ, sesi memakai UI netral dan tidak dihitung sebagai
                personalisasi. Ini menjaga keamanan pengalaman pada pengguna baru yang datanya
                masih tipis.
              </p>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Naive Bayes vs Random Forest</CardTitle>
              <CardDescription>
                Ringkasan eksperimen sintetis dari paper; RF dipertahankan sebagai pembanding.
              </CardDescription>
            </div>
            <Badge variant="green">NB dipilih</Badge>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[10px]">
              <thead className="border-y border-slate-100 bg-slate-50/70 text-[9px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-2 font-semibold">Aspek</th>
                  <th className="px-3 py-2 font-semibold">Naive Bayes</th>
                  <th className="px-3 py-2 font-semibold">Random Forest</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {benchmarkRows.map((row) => (
                  <tr key={row.metric} className="bg-white">
                    <td className="px-4 py-2 text-slate-600">{row.metric}</td>
                    <td className="px-3 py-2 font-medium text-teal-700">{row.nb}</td>
                    <td className="px-3 py-2 text-slate-500">{row.rf}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 px-4 py-2.5 text-[9px] leading-relaxed text-slate-400">
            Hasil berasal dari data sintetis dunia Dirichlet, label noise 0,10, dan validasi silang
            10-lipatan. Bukan klaim performa pada responden nyata.
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Prior kelas</CardTitle>
            <CardDescription>
              {priors ? "Prior posterior model aktif." : "Prior pakar dari knowledge base."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {(priors
              ? Object.entries(priors).map(([key, value]) => ({ key, value }))
              : data.classes.map((item) => ({ key: item.key, value: item.prior }))
            ).map((item) => (
              <div key={item.key}>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-medium text-slate-700">
                    {UI_CLASS_MAP[item.key]?.name ?? item.key}
                  </span>
                  <span className="font-mono text-slate-500">
                    {(Number(item.value) * 100).toFixed(1)}%
                  </span>
                </div>
                <Progress value={Number(item.value) * 100} className="mt-1 h-1.5" />
              </div>
            ))}
            <p className="pt-1 text-[9px] leading-relaxed text-slate-400">
              Prior pakar digabung dengan frekuensi kelas data melalui bobot prior (m-estimate).
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Riwayat model</CardTitle>
            <CardDescription>12 pelatihan terakhir pada database ini.</CardDescription>
          </div>
          <Badge variant="outline">
            <FlaskConical className="h-3 w-3" /> {formatNumber(data.datasetCount)} baris dataset
          </Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[10px]">
            <thead className="border-y border-slate-100 bg-slate-50/70 text-[9px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-2 font-semibold">Nama model</th>
                <th className="px-4 py-2 font-semibold">Algoritma</th>
                <th className="px-4 py-2 text-right font-semibold">Akurasi</th>
                <th className="px-4 py-2 text-right font-semibold">Coverage</th>
                <th className="px-4 py-2 text-right font-semibold">τ</th>
                <th className="px-4 py-2 font-semibold">Dibuat</th>
                <th className="px-4 py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {active ? (
                <tr className="bg-teal-50/40">
                  <td className="px-4 py-2.5 font-mono text-[10px] font-semibold text-slate-900">
                    {active.name}
                  </td>
                  <td className="px-4 py-2.5 text-slate-500">{active.algorithm}</td>
                  <td className="px-4 py-2.5 text-right font-mono">
                    {metrics ? formatPercent(metrics.accuracy) : "—"}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono">
                    {metrics ? formatPercent(metrics.coverage) : "—"}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono">
                    {metrics ? metrics.threshold.toFixed(2) : "—"}
                  </td>
                  <td className="px-4 py-2.5 text-slate-500">
                    {new Date(active.createdAt).toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge variant="teal">Aktif</Badge>
                  </td>
                </tr>
              ) : null}
              {data.history.map((model) => (
                <tr key={model.id} className="bg-white hover:bg-slate-50/60">
                  <td className="px-4 py-2.5 font-mono text-[10px] text-slate-700">{model.name}</td>
                  <td className="px-4 py-2.5 text-slate-500">{model.algorithm}</td>
                  <td className="px-4 py-2.5 text-right font-mono">
                    {model.accuracy !== null ? formatPercent(model.accuracy) : "—"}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono">
                    {model.coverage !== null ? formatPercent(model.coverage) : "—"}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono">
                    {model.threshold !== null ? model.threshold.toFixed(2) : "—"}
                  </td>
                  <td className="px-4 py-2.5 text-slate-500">
                    {new Date(model.createdAt).toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 py-2.5 text-slate-400">Arsip</td>
                </tr>
              ))}
              {!active ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    Belum ada riwayat model.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: Microscope,
            title: "Validasi silang",
            text: "Stratified k-fold memastikan tiap kelas terwakili di setiap lipatan.",
          },
          {
            icon: Layers,
            title: "Knowledge base",
            text: "Aturan prioritas diterapkan setelah NB, dengan override yang dapat diaudit.",
            href: "/admin/knowledge-base",
          },
          {
            icon: Gauge,
            title: "Ambang & fallback",
            text: "τ = 0,60 default; simulasi menunjukkan biaya-manfaat menaikkan ambang.",
          },
        ].map((item) => (
          <Card key={item.title} className="p-4">
            <item.icon className="h-4 w-4 text-teal-700" />
            <p className="mt-2 text-xs font-semibold text-slate-900">{item.title}</p>
            <p className="mt-1 text-[10px] leading-relaxed text-slate-500">{item.text}</p>
            {item.href ? (
              <Link
                href={item.href}
                className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-teal-700 hover:underline"
              >
                Buka <ArrowUpRight className="h-3 w-3" />
              </Link>
            ) : null}
          </Card>
        ))}
      </div>
    </div>
  );
}
