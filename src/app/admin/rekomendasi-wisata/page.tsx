import Link from "next/link";
import { revalidatePath } from "next/cache";
import { Check, MapPin, Search, Trash2 } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";
import { INDICATORS, TOURISM_INPUT_INDICATORS } from "@/lib/domain";
import { BANYUWANGI_DESTINATIONS } from "@/lib/tourism";
import { formatPercent } from "@/lib/utils";
import {
  TOURISM_STATUS,
  deleteTourismSubmission,
  listTourismSubmissions,
  updateTourismSubmission,
  type TourismStatus,
  type TourismSubmission,
} from "@/lib/tourism-store";

export const dynamic = "force-dynamic";

const INPUT_INDICATORS = TOURISM_INPUT_INDICATORS;
const DERIVED_PREFERENCE_INDICATORS = INDICATORS.filter((indicator) => indicator.category === "Preferensi");

async function saveSubmission(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  const requestedStatus = String(formData.get("status") ?? "");
  if (!id || !TOURISM_STATUS.includes(requestedStatus as TourismStatus)) return;

  const rekomendasi = String(formData.get("rekomendasi") ?? "").trim().slice(0, 3000);
  if (!rekomendasi) return;
  const catatanAdmin = String(formData.get("catatanAdmin") ?? "").trim().slice(0, 2000);

  await updateTourismSubmission(id, {
    status: requestedStatus as TourismStatus,
    recommendation: rekomendasi,
    catatanAdmin,
  });
  revalidatePath("/admin/rekomendasi-wisata");
  revalidatePath("/rekomendasi-wisata");
}

async function removeSubmission(formData: FormData) {
  "use server";

  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await deleteTourismSubmission(id);
  revalidatePath("/admin/rekomendasi-wisata");
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function filterSubmissions(records: TourismSubmission[], query: string, status: string) {
  const needle = query.trim().toLowerCase();
  return records.filter((record) => {
    if (status && record.status !== status) return false;
    if (!needle) return true;
    const featureText = Object.entries(record.features).map(([key, value]) => `${key} ${String(value ?? "")}`).join(" ");
    const derivedText = Object.entries(record.result.derivedIndicators ?? {}).map(([key, value]) => `${key} ${value}`).join(" ");
    const recommendationText = (record.result.recommendations ?? []).map((item) => `${item.name} ${item.area} ${item.recommendation}`).join(" ");
    return [
      record.result.className,
      record.result.recommendation,
      recommendationText,
      derivedText,
      record.result.destination.name,
      record.result.destination.area,
      record.catatanAdmin,
      featureText,
      record.id,
    ].join(" ").toLowerCase().includes(needle);
  });
}

function FeatureDetails({ record }: { record: TourismSubmission }) {
  return (
    <details className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <summary className="cursor-pointer text-[11px] font-semibold text-slate-700">{INPUT_INDICATORS.length} indikator input</summary>
      <dl className="mt-3 grid gap-x-4 gap-y-2 sm:grid-cols-2">
        {INPUT_INDICATORS.map((indicator) => (
          <div key={indicator.code} className="flex justify-between gap-3 border-b border-slate-100 pb-1 text-[10px]">
            <dt className="text-slate-500"><span className="font-mono text-teal-700">{indicator.code}</span> {indicator.label}</dt>
            <dd className="max-w-[55%] text-right font-medium text-slate-800">{String(record.features[indicator.code] ?? "—")}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function DerivedPreferences({ record }: { record: TourismSubmission }) {
  return (
    <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <p className="text-[11px] font-semibold text-slate-700">4 preferensi hasil Bayes</p>
      <dl className="mt-3 grid gap-2 sm:grid-cols-2">
        {DERIVED_PREFERENCE_INDICATORS.map((indicator) => (
          <div key={indicator.code} className="text-[10px]">
            <dt className="text-slate-500"><span className="font-mono text-teal-700">{indicator.code}</span> {indicator.label}</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">{record.result.derivedIndicators?.[indicator.code as keyof typeof record.result.derivedIndicators] ?? "—"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function RecommendationGallery({ record }: { record: TourismSubmission }) {
  const recommendations = record.result.recommendations ?? [];
  if (recommendations.length === 0) return null;
  return (
    <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
      <p className="text-[11px] font-semibold text-slate-700">Rekomendasi Bayes terurut ({recommendations.length})</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        {recommendations.map((recommendation) => (
          <div key={recommendation.key} className="overflow-hidden rounded-lg border border-slate-100">
            {recommendation.imageUrl ? <img src={recommendation.imageUrl} alt={recommendation.imageAlt} loading="lazy" referrerPolicy="no-referrer" className="h-24 w-full object-cover" /> : null}
            <div className="p-2">
              <p className="text-[10px] font-semibold text-slate-800">#{recommendation.rank} {recommendation.name}</p>
              <p className="mt-1 text-[10px] text-teal-700">{formatPercent(recommendation.probability)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DestinationCatalogTable() {
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-100 p-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-teal-700">Katalog wisata</p>
          <h2 className="mt-1 text-base font-semibold tracking-tight text-slate-950">Tabel Destinasi Wisata</h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Daftar destinasi Banyuwangi yang menjadi kelas pada model Naive Bayes.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
          <MapPin className="h-3.5 w-3.5" /> {BANYUWANGI_DESTINATIONS.length} destinasi
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
              <th className="w-12 px-4 py-2.5 font-semibold">No</th>
              <th className="px-4 py-2.5 font-semibold">Destinasi</th>
              <th className="px-4 py-2.5 font-semibold">Wilayah</th>
              <th className="px-4 py-2.5 font-semibold">Kategori</th>
              <th className="px-4 py-2.5 font-semibold">Sorotan</th>
              <th className="px-4 py-2.5 font-semibold">Sumber</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {BANYUWANGI_DESTINATIONS.map((destination, index) => (
              <tr key={destination.key} className="align-top hover:bg-slate-50/60">
                <td className="px-4 py-3 font-mono text-[10px] text-slate-400">
                  {String(index + 1).padStart(2, "0")}
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-900">{destination.name}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-slate-400">{destination.key}</p>
                </td>
                <td className="max-w-[220px] px-4 py-3 leading-relaxed text-slate-600">
                  {destination.area}
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                    {destination.category}
                  </span>
                </td>
                <td className="max-w-[260px] px-4 py-3 text-[11px] leading-relaxed text-slate-500">
                  {destination.highlights.join(" · ")}
                </td>
                <td className="px-4 py-3">
                  <a
                    href={destination.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] font-semibold text-teal-700 hover:underline"
                  >
                    Buka sumber
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function SubmissionCard({ record }: { record: TourismSubmission }) {
  const probabilities = Object.entries(record.result.probabilities).sort((a, b) => b[1] - a[1]).slice(0, 4);

  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-700">{record.result.destination.category}</p>
          <h2 className="mt-1 text-base font-semibold text-slate-950">{record.result.destination.name}</h2>
          <p className="mt-0.5 text-[11px] text-slate-500">{record.result.destination.area}</p>
        </div>
        <div className="text-right text-[10px] text-slate-500">
          <p>{formatDate(record.createdAt)}</p>
          <p className="mt-1 font-semibold text-teal-700">Keyakinan {formatPercent(record.result.confidence)}</p>
        </div>
      </div>

      <FeatureDetails record={record} />
      <DerivedPreferences record={record} />
      <RecommendationGallery record={record} />

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h3 className="text-[11px] font-semibold text-slate-800">Output engine + olahan admin</h3>
          <form action={saveSubmission} className="mt-2 space-y-3">
            <input type="hidden" name="id" value={record.id} />
            <div>
              <label htmlFor={`rekomendasi-${record.id}`} className="mb-1.5 block text-xs font-semibold text-slate-700">Rekomendasi</label>
              <textarea
                id={`rekomendasi-${record.id}`}
                name="rekomendasi"
                required
                maxLength={3000}
                defaultValue={record.result.recommendation}
                className="min-h-24 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-[1fr_1.5fr]">
              <div>
                <label htmlFor={`status-${record.id}`} className="mb-1.5 block text-xs font-semibold text-slate-700">Status</label>
                <select id={`status-${record.id}`} name="status" defaultValue={record.status} className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm">
                  {TOURISM_STATUS.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor={`catatan-${record.id}`} className="mb-1.5 block text-xs font-semibold text-slate-700">Catatan admin</label>
                <textarea id={`catatan-${record.id}`} name="catatanAdmin" maxLength={2000} defaultValue={record.catatanAdmin} className="min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm" />
              </div>
            </div>
            <Button type="submit" size="sm"><Check className="h-3.5 w-3.5" /> Simpan olahan</Button>
          </form>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl bg-slate-50 p-3">
            <h3 className="text-[11px] font-semibold text-slate-800">Probabilitas Naive Bayes</h3>
            <ul className="mt-2 space-y-1.5 text-[10px] text-slate-500">
              {probabilities.map(([key, probability]) => <li key={key} className="flex justify-between gap-2"><span className="truncate">{key}</span><span>{formatPercent(probability)}</span></li>)}
            </ul>
            {record.result.destination.sourceUrl ? <a href={record.result.destination.sourceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-[10px] font-semibold text-teal-700 hover:underline">Sumber tempat</a> : null}
          </div>
          <form action={removeSubmission}>
            <input type="hidden" name="id" value={record.id} />
            <Button type="submit" variant="danger" size="sm"><Trash2 className="h-3.5 w-3.5" /> Hapus</Button>
          </form>
        </div>
      </div>
    </Card>
  );
}

export default async function TourismAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const params = await searchParams;
  const query = params.q ?? "";
  const requestedStatus = params.status ?? "";
  const status = TOURISM_STATUS.includes(requestedStatus as TourismStatus) ? requestedStatus : "";

  const allRecords = (await listTourismSubmissions()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const shown = filterSubmissions(allRecords, query, status);
  const counts = Object.fromEntries(TOURISM_STATUS.map((item) => [item, 0])) as Record<TourismStatus, number>;
  for (const record of allRecords) counts[record.status] = (counts[record.status] ?? 0) + 1;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-teal-700">Layer 4 · Evaluasi & Dampak Sistem</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">Olah Rekomendasi Wisata</h1>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
            Tinjau {INPUT_INDICATORS.length} indikator input + 4 preferensi Bayes + rekomendasi wisata, revisi output, atur status, tambahkan catatan, atau hapus.
          </p>
        </div>
        <Link href="/rekomendasi-wisata"><Button size="sm" variant="outline">Buka halaman pengguna</Button></Link>
      </div>

      <DestinationCatalogTable />

      <div className="grid gap-2 sm:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-3"><b className="block text-lg">{allRecords.length}</b><span className="text-[10px] text-slate-500">Total</span></div>
        {TOURISM_STATUS.map((item) => <div key={item} className="rounded-xl border border-slate-200 bg-white p-3"><b className="block text-lg">{counts[item] ?? 0}</b><span className="text-[10px] text-slate-500">{item}</span></div>)}
      </div>

      <Card className="p-4">
        <form method="get" className="grid gap-3 sm:grid-cols-[1fr_200px_auto] sm:items-end">
          <div><label htmlFor="q" className="mb-1.5 block text-xs font-semibold text-slate-700">Cari</label><input id="q" name="q" defaultValue={query} className="h-10 w-full rounded-xl border border-slate-300 px-3 text-sm" placeholder="wisata, indikator, kata kunci…" /></div>
          <div><label htmlFor="status" className="mb-1.5 block text-xs font-semibold text-slate-700">Status</label><select id="status" name="status" defaultValue={status} className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"><option value="">Semua status</option>{TOURISM_STATUS.map((item) => <option key={item} value={item}>{item}</option>)}</select></div>
          <Button type="submit" size="sm"><Search className="h-3.5 w-3.5" /> Filter</Button>
        </form>
      </Card>

      {shown.length > 0 ? shown.map((record) => <SubmissionCard key={record.id} record={record} />) : (
        <Card className="p-6 text-center"><p className="text-sm font-medium text-slate-700">Belum ada data{allRecords.length ? " yang sesuai filter" : " rekomendasi wisata"}.</p><p className="mt-1 text-xs text-slate-500">Data dari halaman pengguna akan muncul di sini.</p></Card>
      )}
    </div>
  );
}
