import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  FileDown,
  FlaskConical,
  MessageSquareHeart,
  Users,
} from "lucide-react";
import { SyntheticForm } from "@/components/admin/synthetic-form";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  StatCard,
} from "@/components/ui/primitives";
import { getDatasetData } from "@/lib/admin-data";
import { INDICATORS, UI_CLASS_MAP } from "@/lib/domain";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

type SearchParams = { page?: string; source?: string };

const labelVariant: Record<string, "teal" | "amber" | "violet" | "slate"> = {
  Senior_Simple: "teal",
  Young_Interactive: "amber",
  Mature_Efficient: "violet",
  Young_Guided: "slate",
};

export default async function DatasetPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const parsedPage = Number.parseInt(params.page ?? "1", 10);
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const source = params.source === "synthetic" ? "synthetic" : "all";
  const data = await getDatasetData(page, source);
  const totalSynthetic = data.sourceGroups.synthetic ?? 0;

  const queryFor = (nextPage: number) =>
    `/admin/dataset?source=${source}&page=${nextPage}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-700">
            Lapis 1 · Akuisisi data
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
            Dataset & responden
          </h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
            Jelajahi vektor 17 indikator, kelola data sintetis untuk eksperimen, dan ekspor data
            penelitian dalam format CSV.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/api/export/dataset" download>
            <Button variant="outline" size="sm">
              <FileDown className="h-3.5 w-3.5" /> Ekspor dataset
            </Button>
          </a>
          <a href="/api/export/participants" download>
            <Button size="sm">
              <Download className="h-3.5 w-3.5" /> Ekspor responden
            </Button>
          </a>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total baris dataset"
          value={formatNumber(data.total)}
          hint={`${formatNumber(totalSynthetic)} sintetis`}
          icon={Database}
          accent="teal"
        />
        <StatCard
          label="Responden nyata"
          value={formatNumber(data.participantTotal)}
          hint={`${formatNumber(data.realSessions)} sesi terhubung`}
          icon={Users}
          accent="violet"
        />
        <StatCard
          label="Feedback UX"
          value={formatNumber(data.feedbackCount)}
          hint="tersimpan per sesi"
          icon={MessageSquareHeart}
          accent="amber"
        />
        <StatCard
          label="Kelas label"
          value={String(data.labelGroups.length)}
          hint="distribusi kelas UI"
          icon={FlaskConical}
          accent="slate"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Generate data sintetis</CardTitle>
            <CardDescription>
              Data dunia Dirichlet dengan noise label — mengikuti desain eksperimen pada paper.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SyntheticForm />
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Komposisi label</CardTitle>
              <CardDescription>Distribusi kelas pada seluruh data tersimpan.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {data.labelGroups.map((group) => {
                const share = data.total === 0 ? 0 : group.count / data.total;
                return (
                  <div key={group.label}>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-medium text-slate-700">{group.name}</span>
                      <span className="font-mono text-slate-500">
                        {group.count} · {(share * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-teal-600"
                        style={{ width: `${Math.max(share * 100, 1)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
              {data.labelGroups.length === 0 ? (
                <p className="text-[11px] text-slate-400">Belum ada data. Generate terlebih dahulu.</p>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Catatan metodologis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-[10px] leading-relaxed text-slate-500">
              <p>
                Fitur kategorikal: 17 indikator (profil, perilaku, konteks, preferensi). Model
                Naive Bayes memakai Laplace smoothing dan prior pakar berbobot.
              </p>
              <p>
                Data sintetis hanya untuk menguji pipeline. Klaim performa final harus divalidasi
                pada data survei responden nyata.
              </p>
              <Link
                href="/admin/model-lab"
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-700 hover:underline"
              >
                Latih model dari dataset ini <ArrowRight className="h-3 w-3" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>Explorer dataset</CardTitle>
            <CardDescription>
              {data.total} baris · halaman {data.page} dari {data.pageCount}
            </CardDescription>
          </div>
          <div className="flex items-center gap-1.5">
            {[
              { key: "all", label: "Semua" },
              { key: "synthetic", label: "Sintetis" },
            ].map((option) => (
              <Link
                key={option.key}
                href={`/admin/dataset?source=${option.key}&page=1`}
                className={
                  source === option.key
                    ? "rounded-lg bg-slate-950 px-2.5 py-1 text-[10px] font-semibold text-white"
                    : "rounded-lg border border-slate-200 px-2.5 py-1 text-[10px] font-medium text-slate-500 hover:bg-slate-50"
                }
              >
                {option.label}
              </Link>
            ))}
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-[10px]">
            <thead className="border-y border-slate-100 bg-slate-50/70 uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-3 py-2 font-semibold">Sumber</th>
                {INDICATORS.map((indicator) => (
                  <th
                    key={indicator.code}
                    className="px-1.5 py-2 text-center font-semibold"
                    title={`${indicator.category} · ${indicator.label}`}
                  >
                    {indicator.code}
                  </th>
                ))}
                <th className="px-3 py-2 font-semibold">Label</th>
                <th className="px-3 py-2 font-semibold">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.records.map((record) => (
                <tr key={record.id} className="bg-white hover:bg-slate-50/70">
                  <td className="px-3 py-2">
                    <Badge variant="outline" className="font-mono text-[9px]">
                      {record.source}
                    </Badge>
                  </td>
                  {INDICATORS.map((indicator) => (
                    <td key={indicator.code} className="px-1.5 py-2 text-center text-slate-600">
                      {String(record.features[indicator.code] ?? "—")}
                    </td>
                  ))}
                  <td className="px-3 py-2">
                    <Badge variant={labelVariant[record.label] ?? "slate"} className="whitespace-nowrap">
                      {UI_CLASS_MAP[record.label]?.name ?? record.label}
                    </Badge>
                  </td>
                  <td className="px-3 py-2 font-mono text-slate-500">
                    {record.rating?.toFixed(2) ?? "—"}
                  </td>
                </tr>
              ))}
              {data.records.length === 0 ? (
                <tr>
                  <td colSpan={INDICATORS.length + 3} className="px-4 py-10 text-center text-slate-400">
                    Tidak ada baris untuk filter ini.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-4 py-3">
          <p className="text-[10px] text-slate-400">
            Menampilkan {data.records.length} dari {data.total} baris.
          </p>
          <div className="flex items-center gap-1.5">
            <Link
              href={queryFor(Math.max(1, data.page - 1))}
              aria-disabled={data.page <= 1}
              className={
                data.page <= 1
                  ? "pointer-events-none inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[10px] text-slate-300"
                  : "inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-medium text-slate-600 hover:bg-slate-50"
              }
            >
              <ChevronLeft className="h-3 w-3" /> Sebelumnya
            </Link>
            <span className="rounded-lg bg-slate-950 px-2 py-1 text-[10px] font-semibold text-white">
              {data.page}
            </span>
            <Link
              href={queryFor(Math.min(data.pageCount, data.page + 1))}
              aria-disabled={data.page >= data.pageCount}
              className={
                data.page >= data.pageCount
                  ? "pointer-events-none inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[10px] text-slate-300"
                  : "inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[10px] font-medium text-slate-600 hover:bg-slate-50"
              }
            >
              Berikutnya <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Responden terbaru</CardTitle>
          <CardDescription>
            Profil dan preferensi eksplisit dari sesi nyata. Data perilaku lengkap ada di detail sesi.
          </CardDescription>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-[11px]">
            <thead className="border-y border-slate-100 bg-slate-50/70 text-[9px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-2 font-semibold">Kode</th>
                <th className="px-4 py-2 font-semibold">Profil</th>
                <th className="px-4 py-2 font-semibold">Preferensi</th>
                <th className="px-4 py-2 font-semibold">Perangkat</th>
                <th className="px-4 py-2 font-semibold">Sesi</th>
                <th className="px-4 py-2 font-semibold">Feedback</th>
                <th className="px-2 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.participants.map((participant) => (
                <tr key={participant.id} className="bg-white hover:bg-slate-50/70">
                  <td className="px-4 py-2.5">
                    <p className="font-mono text-[10px] font-semibold text-slate-800">
                      {participant.code}
                    </p>
                    <p className="text-[9px] text-slate-400">
                      {new Date(participant.createdAt).toLocaleDateString("id-ID")}
                    </p>
                  </td>
                  <td className="px-4 py-2.5 text-[10px] text-slate-600">
                    <p>{participant.ageGroup} · {participant.digitalExperience}</p>
                    <p className="text-slate-400">{participant.userStatus}</p>
                  </td>
                  <td className="px-4 py-2.5">
                    {participant.preferences ? (
                      <div className="flex flex-wrap gap-1">
                        {[
                          participant.preferences.layout,
                          participant.preferences.font,
                          participant.preferences.color,
                          participant.preferences.nav,
                        ].map((value) => (
                          <span
                            key={value}
                            className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] text-slate-600"
                          >
                            {value}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-[10px] text-slate-500">
                    {participant.deviceType}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[10px] text-slate-500">
                    {participant.sessions}
                  </td>
                  <td className="px-4 py-2.5">
                    {participant.feedbackAverage ? (
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                        ★ {participant.feedbackAverage.toFixed(1)}
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-2 py-2.5">
                    {participant.sessionId ? (
                      <Link
                        href={`/admin/sessions/${participant.sessionId}`}
                        className="inline-flex rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-teal-700"
                        aria-label={`Lihat sesi ${participant.code}`}
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : null}
                  </td>
                </tr>
              ))}
              {data.participants.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-[11px] text-slate-400">
                    Belum ada responden. Bagikan tautan <span className="font-mono">/participate</span>.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
