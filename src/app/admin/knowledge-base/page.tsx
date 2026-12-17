import { ArrowDown, ArrowRight, BrainCircuit, Info, Layers, SlidersHorizontal, Sparkles } from "lucide-react";
import Link from "next/link";
import { ClassEditor } from "@/components/admin/class-editor";
import { RuleEditor } from "@/components/admin/rule-editor";
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/primitives";
import { getKnowledgeBaseData } from "@/lib/admin-data";
import { OUTPUT_ADAPTATIONS } from "@/lib/domain";
import { formatPercent } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function KnowledgeBasePage() {
  const data = await getKnowledgeBaseData();
  const activeClasses = data.classes.filter((row) => row.active);
  const priorSum = activeClasses.reduce((sum, row) => sum + row.prior, 0);
  const activeRules = data.rules.filter((rule) => rule.active).length;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-700">
          Lapis 2 · Knowledge base
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
          Kelas & aturan adaptasi
        </h1>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-slate-500">
          Naive Bayes memilih kelas, lalu aturan knowledge base menyempurnakan token UI. Semua
          perubahan langsung dipakai pada prediksi berikutnya — tanpa deploy ulang.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Kelas UI",
            value: `${activeClasses.length} / ${data.classes.length}`,
            hint: "aktif / total",
            icon: Layers,
          },
          {
            label: "Total prior aktif",
            value: formatPercent(priorSum),
            hint: Math.abs(priorSum - 1) < 0.01 ? "konsisten (≈1)" : "perlu dinormalisasi",
            icon: SlidersHorizontal,
          },
          {
            label: "Aturan aktif",
            value: String(activeRules),
            hint: `${data.rules.length} aturan tersimpan`,
            icon: Sparkles,
          },
          {
            label: "Output adaptasi",
            value: String(OUTPUT_ADAPTATIONS.length),
            hint: "OA1–OA9",
            icon: BrainCircuit,
          },
        ].map((stat) => (
          <Card key={stat.label} className="flex items-center gap-3 p-3.5">
            <div className="rounded-xl bg-slate-100 p-2 text-slate-600">
              <stat.icon className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[9px] font-medium text-slate-400">{stat.label}</p>
              <p className="text-sm font-semibold text-slate-900">{stat.value}</p>
              <p className="text-[9px] text-slate-400">{stat.hint}</p>
            </div>
          </Card>
        ))}
      </div>

      {Math.abs(priorSum - 1) > 0.01 && activeClasses.length > 0 ? (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] leading-relaxed text-amber-800">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Total prior aktif {formatPercent(priorSum)}. Model menormalkan prior pakar secara internal,
          tetapi nilai yang berjumlah 1 memudahkan interpretasi.
        </div>
      ) : null}

      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Kelas profil UI</h2>
            <p className="text-[11px] text-slate-500">
              Prior pakar menjadi masukan m-estimate untuk Naive Bayes; spesifikasi UI dipakai saat
              kelas terpilih.
            </p>
          </div>
          <Badge variant="outline">{data.classes.length} kelas</Badge>
        </div>
        <div className="mt-3 grid gap-3 xl:grid-cols-2">
          {data.classes.map((row) => (
            <ClassEditor key={row.key} row={row} />
          ))}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Aturan knowledge base</h2>
            <p className="text-[11px] text-slate-500">
              Aturan diurutkan menaik berdasarkan prioritas; aturan berprioritas lebih tinggi
              diterapkan terakhir dan menimpa token sebelumnya.
            </p>
          </div>
          <Badge variant="outline">{activeRules} aktif</Badge>
        </div>
        <div className="mt-3 grid gap-2 lg:grid-cols-2">
          {data.rules.map((rule) => (
            <RuleEditor key={rule.id} row={rule} />
          ))}
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Pemetaan OA1–OA9</CardTitle>
            <CardDescription>
              Sembilan keluaran adaptasi yang dirender dari token UI kelas dan aturan.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-1.5 sm:grid-cols-2">
            {OUTPUT_ADAPTATIONS.map((item) => (
              <div
                key={item.code}
                className="flex items-start gap-2 rounded-lg border border-slate-100 px-2.5 py-1.5"
              >
                <span className="mt-0.5 rounded bg-teal-50 px-1 py-0.5 font-mono text-[9px] font-bold text-teal-700">
                  {item.code}
                </span>
                <div>
                  <p className="text-[10px] font-semibold text-slate-800">{item.label}</p>
                  <p className="text-[9px] text-slate-500">{item.description}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Urutan eksekusi keputusan</CardTitle>
            <CardDescription>Dari vektor fitur ke token antarmuka.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {[
              {
                step: "1",
                title: "Naive Bayes posterior",
                text: "Hitung P(kelas | fitur) dengan Laplace smoothing dan prior pakar.",
              },
              {
                step: "2",
                title: "Ambang τ = 0,60",
                text: "Jika confidence di bawah ambang, gunakan UI netral (fallback).",
              },
              {
                step: "3",
                title: "Base spec kelas",
                text: "Ambil layout, tipografi, warna, navigasi, dan token lainnya.",
              },
              {
                step: "4",
                title: "Aturan knowledge base",
                text: "Terapkan aturan aktif berurutan sesuai prioritas; override menimpa token.",
              },
              {
                step: "5",
                title: "Render adaptif",
                text: "Token dipetakan ke CSS variables dan komponen toko (OA1–OA9).",
              },
            ].map((item, index, array) => (
              <div key={item.step}>
                <div className="flex items-start gap-2 rounded-xl border border-slate-100 px-2.5 py-1.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-950 text-[9px] font-bold text-white">
                    {item.step}
                  </span>
                  <div>
                    <p className="text-[10px] font-semibold text-slate-800">{item.title}</p>
                    <p className="text-[9px] leading-relaxed text-slate-500">{item.text}</p>
                  </div>
                </div>
                {index < array.length - 1 ? (
                  <div className="flex justify-center py-0.5">
                    <ArrowDown className="h-3 w-3 text-slate-300" />
                  </div>
                ) : null}
              </div>
            ))}
            <Link
              href="/admin/model-lab"
              className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-teal-700 hover:underline"
            >
              Periksa kinerja model <ArrowRight className="h-3 w-3" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
