import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BrainCircuit,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  MessageSquareHeart,
  MousePointerClick,
  Network,
  Smartphone,
  Sparkles,
  UserRound,
} from "lucide-react";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Progress,
} from "@/components/ui/primitives";
import { getSessionDetail } from "@/lib/admin-data";
import { UI_CLASS_MAP } from "@/lib/domain";
import { formatPercent } from "@/lib/utils";

export const dynamic = "force-dynamic";

const eventIcons: Record<string, typeof Eye> = {
  page_view: Eye,
  click: MousePointerClick,
  checkout: CreditCard,
  feedback_submitted: MessageSquareHeart,
  profile_submitted: UserRound,
};

function formatDuration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}m ${rest}s`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default async function SessionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSessionDetail(id);
  if (!session) notFound();

  const latest = session.predictions[0] ?? null;
  const feedbackScores = session.feedback
    ? [
        ["Kemudahan", session.feedback.ease],
        ["Kenyamanan", session.feedback.comfort],
        ["Kepuasan", session.feedback.satisfaction],
        ["Kepercayaan", session.feedback.trust],
        ["Kegunaan", session.feedback.usefulness],
        ["Niat beli", session.feedback.intentionToBuy],
      ].filter((entry): entry is [string, number] => typeof entry[1] === "number")
    : [];
  const feedbackAverage =
    feedbackScores.length > 0
      ? feedbackScores.reduce((sum, [, value]) => sum + value, 0) / feedbackScores.length
      : null;

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-3 w-3" /> Kembali ke dashboard
        </Link>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-700">
              Session replay
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
              {session.participant?.code ?? "Sesi anonim"}
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Dimulai {formatDate(session.startedAt)} · {session.deviceType} · jaringan{" "}
              {session.networkQuality}
            </p>
          </div>
          <div className="flex gap-1.5">
            <Badge variant="outline">
              <Clock className="h-3 w-3" /> {formatDuration(session.durationSec)}
            </Badge>
            <Badge variant="outline">
              <MousePointerClick className="h-3 w-3" /> {session.clicks} klik
            </Badge>
            <Badge variant="outline">
              <Smartphone className="h-3 w-3" /> {session.pagesVisited.length} halaman
            </Badge>
          </div>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Profil & preferensi</CardTitle>
              <CardDescription>Data eksplisit yang diisi responden.</CardDescription>
            </CardHeader>
            <CardContent>
              {session.participant ? (
                <>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {[
                      ["Usia", session.participant.ageGroup],
                      ["Gender", session.participant.gender],
                      ["Pendidikan", session.participant.education],
                      ["Pendapatan", session.participant.income],
                      ["Pengalaman", session.participant.digitalExperience],
                      ["Status", session.participant.userStatus],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-xl bg-slate-50 px-2.5 py-1.5">
                        <p className="text-[9px] text-slate-400">{label}</p>
                        <p className="text-[11px] font-medium text-slate-800">{value}</p>
                      </div>
                    ))}
                  </div>
                  {session.participant.preferences ? (
                    <div className="mt-3">
                      <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
                        Preferensi eksplisit
                      </p>
                      <div className="mt-1.5 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                        {[
                          ["Layout", session.participant.preferences.layout, session.participant.preferences.ratings.layout],
                          ["Font", session.participant.preferences.font, session.participant.preferences.ratings.font],
                          ["Warna", session.participant.preferences.color, session.participant.preferences.ratings.color],
                          ["Navigasi", session.participant.preferences.nav, session.participant.preferences.ratings.nav],
                        ].map(([label, value, rating]) => (
                          <div key={String(label)} className="rounded-lg border border-slate-100 px-2 py-1.5">
                            <p className="text-[9px] text-slate-400">{label}</p>
                            <p className="text-[11px] font-medium text-slate-800">{value}</p>
                            <p className="text-[9px] text-amber-600">★ {rating}/5</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </>
              ) : (
                <p className="text-[11px] text-slate-400">
                  Sesi anonim (demo atau tanpa profil responden).
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Timeline interaksi</CardTitle>
              <CardDescription>
                {session.events.length} event terakhir, terbaru di atas. Pola navigasi terdeteksi:{" "}
                <span className="font-medium text-slate-700">{session.navPattern}</span>.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {session.events.length > 0 ? (
                <ol className="relative space-y-2 border-l border-slate-200 pl-4">
                  {session.events.map((event) => {
                    const Icon = eventIcons[event.type] ?? Sparkles;
                    return (
                      <li key={event.id} className="relative">
                        <span className="absolute -left-[21px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-slate-200 bg-white">
                          <Icon className="h-2 w-2 text-slate-500" />
                        </span>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px]">
                          <span className="font-medium text-slate-800">{event.type}</span>
                          {event.page ? (
                            <span className="font-mono text-slate-400">{event.page}</span>
                          ) : null}
                          {event.target ? (
                            <Badge variant="outline" className="text-[8px]">
                              {event.target}
                            </Badge>
                          ) : null}
                          <span className="ml-auto text-[9px] text-slate-400">
                            {new Date(event.createdAt).toLocaleTimeString("id-ID")}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="text-[11px] text-slate-400">Belum ada event tercatat.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Riwayat prediksi</CardTitle>
              <CardDescription>
                {session.predictions.length} prediksi tersimpan selama sesi.
              </CardDescription>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[10px]">
                <thead className="border-y border-slate-100 bg-slate-50/70 text-[9px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-2 font-semibold">Waktu</th>
                    <th className="px-3 py-2 font-semibold">Kelas</th>
                    <th className="px-3 py-2 text-right font-semibold">Confidence</th>
                    <th className="px-3 py-2 font-semibold">Status</th>
                    <th className="px-3 py-2 font-semibold">Model</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {session.predictions.map((prediction) => (
                    <tr key={prediction.id} className="bg-white">
                      <td className="px-4 py-2 text-slate-500">
                        {new Date(prediction.createdAt).toLocaleTimeString("id-ID")}
                      </td>
                      <td className="px-3 py-2 font-medium text-slate-800">
                        {prediction.className}
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-slate-600">
                        {formatPercent(prediction.confidence)}
                      </td>
                      <td className="px-3 py-2">
                        {prediction.fallback ? (
                          <Badge variant="amber">fallback</Badge>
                        ) : (
                          <Badge variant="teal">adaptif</Badge>
                        )}
                      </td>
                      <td className="px-3 py-2 font-mono text-[9px] text-slate-400">
                        {prediction.modelVersion}
                      </td>
                    </tr>
                  ))}
                  {session.predictions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-slate-400">
                        Belum ada prediksi.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Prediksi terakhir</CardTitle>
                <CardDescription>Posterior Naive Bayes pada fitur sesi.</CardDescription>
              </div>
              <BrainCircuit className="h-4 w-4 text-teal-700" />
            </CardHeader>
            <CardContent>
              {latest ? (
                <>
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-950 px-3 py-2.5 text-white">
                    <div>
                      <p className="text-[9px] uppercase tracking-wide text-slate-400">Kelas</p>
                      <p className="text-sm font-semibold">{latest.className}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] uppercase tracking-wide text-slate-400">
                        Confidence
                      </p>
                      <p className="text-sm font-semibold text-teal-300">
                        {formatPercent(latest.confidence)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1.5">
                    {Object.entries(latest.probabilities)
                      .sort((a, b) => b[1] - a[1])
                      .map(([key, value]) => (
                        <div key={key}>
                          <div className="flex items-center justify-between text-[10px]">
                            <span
                              className={
                                key === latest.classKey
                                  ? "font-semibold text-slate-800"
                                  : "text-slate-500"
                              }
                            >
                              {UI_CLASS_MAP[key]?.name ?? key}
                            </span>
                            <span className="font-mono text-slate-500">{formatPercent(value)}</span>
                          </div>
                          <Progress value={value * 100} className="mt-0.5 h-1" />
                        </div>
                      ))}
                  </div>
                  {latest.explanation.length > 0 ? (
                    <div className="mt-3">
                      <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-slate-400">
                        Fitur pendukung
                      </p>
                      <ul className="mt-1 space-y-1">
                        {latest.explanation.slice(0, 5).map((item) => (
                          <li
                            key={item.feature}
                            className="flex items-start justify-between gap-2 rounded-lg border border-slate-100 px-2 py-1 text-[10px]"
                          >
                            <span className="text-slate-600">
                              <span className="font-mono text-[9px] text-slate-400">
                                {item.feature}
                              </span>{" "}
                              {item.value}
                            </span>
                            <span
                              className={
                                item.direction === "mendukung"
                                  ? "text-teal-600"
                                  : "text-amber-600"
                              }
                            >
                              {item.direction}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  <p className="mt-3 text-[9px] text-slate-400">
                    Diprediksi {formatDate(latest.createdAt)} · model {latest.modelVersion}
                  </p>
                </>
              ) : (
                <p className="text-[11px] text-slate-400">Belum ada prediksi untuk sesi ini.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Feedback UX</CardTitle>
              <CardDescription>
                {session.feedback
                  ? `Diisi ${formatDate(session.feedback.createdAt)}`
                  : "Belum diisi oleh responden."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {session.feedback ? (
                <>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                      ★ {feedbackAverage?.toFixed(2) ?? "—"} / 5
                    </span>
                    <span className="text-[10px] text-slate-500">rata-rata 6 dimensi</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {feedbackScores.map(([label, value]) => (
                      <div key={label}>
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="text-slate-600">{label}</span>
                          <span className="font-mono text-slate-500">{value}/5</span>
                        </div>
                        <Progress value={value * 20} className="mt-0.5 h-1" />
                      </div>
                    ))}
                  </div>
                  {session.feedback.comment ? (
                    <blockquote className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-[10px] italic leading-relaxed text-slate-600">
                      “{session.feedback.comment}”
                    </blockquote>
                  ) : null}
                  <div className="mt-3 flex items-center gap-1 text-[9px] text-teal-700">
                    <CheckCircle2 className="h-3 w-3" /> Masuk loop evaluasi lapis 4
                  </div>
                </>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 px-4 py-5 text-center">
                  <MessageSquareHeart className="mx-auto h-5 w-5 text-slate-300" />
                  <p className="mt-1.5 text-[10px] text-slate-500">
                    Responden belum mengirim feedback UX.
                  </p>
                  <Link
                    href="/feedback"
                    className="mt-2 inline-block text-[10px] font-semibold text-teal-700 hover:underline"
                  >
                    Buka halaman feedback
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Metadata sesi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 text-[10px]">
              {[
                ["Session ID", session.id],
                ["Frekuensi kunjungan", String(session.frequency)],
                ["Pola navigasi", session.navPattern],
                ["Selesai", session.endedAt ? formatDate(session.endedAt) : "Masih berjalan"],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">{label}</span>
                  <span className="max-w-[60%] truncate font-mono text-slate-600" title={value}>
                    {value}
                  </span>
                </div>
              ))}
              <div className="flex items-center gap-1 pt-1 text-slate-400">
                <Network className="h-3 w-3" /> {session.pagesVisited.length} halaman unik
              </div>
              <div className="flex flex-wrap gap-1 pt-1">
                {session.pagesVisited.map((page) => (
                  <span
                    key={page}
                    className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[8px] text-slate-500"
                  >
                    {page}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
