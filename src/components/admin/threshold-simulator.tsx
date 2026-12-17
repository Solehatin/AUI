"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SlidersHorizontal } from "lucide-react";
import type { CVFoldPrediction } from "@/lib/types";
import { formatPercent } from "@/lib/utils";

export function ThresholdSimulator({
  predictions,
  defaultThreshold,
}: {
  predictions: CVFoldPrediction[];
  defaultThreshold: number;
}) {
  const [threshold, setThreshold] = useState(defaultThreshold);

  const stats = useMemo(() => {
    const n = predictions.length;
    if (n === 0) {
      return { coverage: 0, pa: 0, coveredAccuracy: 0, fallback: 1, n: 0 };
    }
    let covered = 0;
    let correct = 0;
    let coveredCorrect = 0;
    for (const prediction of predictions) {
      const isCovered = prediction.confidence >= threshold;
      const isCorrect = prediction.actual === prediction.predicted;
      if (isCovered) {
        covered += 1;
        if (isCorrect) coveredCorrect += 1;
      }
      if (isCorrect) correct += 1;
    }
    return {
      coverage: covered / n,
      pa: coveredCorrect / n,
      coveredAccuracy: covered === 0 ? 0 : coveredCorrect / covered,
      fallback: 1 - covered / n,
      n,
    };
  }, [predictions, threshold]);

  const curve = useMemo(() => {
    const points: Array<{ t: number; coverage: number; pa: number }> = [];
    for (let step = 30; step <= 95; step += 5) {
      const t = step / 100;
      let covered = 0;
      let coveredCorrect = 0;
      for (const prediction of predictions) {
        if (prediction.confidence >= t) {
          covered += 1;
          if (prediction.actual === prediction.predicted) coveredCorrect += 1;
        }
      }
      points.push({
        t,
        coverage: (covered / Math.max(predictions.length, 1)) * 100,
        pa: (coveredCorrect / Math.max(predictions.length, 1)) * 100,
      });
    }
    return points;
  }, [predictions]);

  if (predictions.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center">
        <SlidersHorizontal className="mx-auto h-5 w-5 text-slate-300" />
        <p className="mt-2 text-[11px] font-medium text-slate-700">
          Simulasi ambang belum tersedia
        </p>
        <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
          Model ini belum menyimpan prediksi validasi silang. Latih ulang model untuk mengaktifkan
          analisis trade-off cakupan vs personalisasi.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold text-slate-800">Ambang keputusan τ</p>
          <p className="text-[10px] text-slate-500">
            Prediksi di bawah ambang jatuh ke UI netral. Menyeimbangkan cakupan dan presisi.
          </p>
        </div>
        <span className="rounded-lg bg-slate-950 px-2.5 py-1 font-mono text-[11px] font-semibold text-white">
          τ = {threshold.toFixed(2)}
        </span>
      </div>

      <input
        type="range"
        min={0.3}
        max={0.95}
        step={0.05}
        value={threshold}
        onChange={(event) => setThreshold(Number(event.target.value))}
        className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-teal-700"
        aria-label="Ambang keputusan"
      />
      <div className="mt-1 flex justify-between text-[9px] text-slate-400">
        <span>0.30 · agresif</span>
        <span>0.60 · default</span>
        <span>0.95 · konservatif</span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { label: "Coverage", value: stats.coverage, hint: "adaptasi aktif" },
          { label: "PA", value: stats.pa, hint: "benar & covered" },
          { label: "Acc. covered", value: stats.coveredAccuracy, hint: "di antara covered" },
          { label: "Fallback", value: stats.fallback, hint: "UI netral" },
        ].map((metric) => (
          <div key={metric.label} className="rounded-xl bg-slate-50 px-2.5 py-2">
            <p className="text-[9px] text-slate-500">{metric.label}</p>
            <p className="text-sm font-semibold tabular-nums text-slate-900">
              {formatPercent(metric.value)}
            </p>
            <p className="text-[8px] text-slate-400">{metric.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={curve} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
            <CartesianGrid stroke="#f1f5f9" strokeDasharray="3 3" />
            <XAxis
              dataKey="t"
              tick={{ fontSize: 9, fill: "#94a3b8" }}
              tickLine={false}
              axisLine={{ stroke: "#e2e8f0" }}
              tickFormatter={(value: number) => value.toFixed(2)}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 9, fill: "#94a3b8" }}
              tickLine={false}
              axisLine={false}
              unit="%"
            />
            <Tooltip
              formatter={(value, name) => [`${Number(value).toFixed(1)}%`, String(name)]}
              labelFormatter={(value) => `τ = ${Number(value).toFixed(2)}`}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                fontSize: 11,
              }}
            />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            <ReferenceLine
              x={Number(defaultThreshold.toFixed(2))}
              stroke="#0f766e"
              strokeDasharray="4 4"
              label={{ value: "default", fontSize: 9, fill: "#0f766e", position: "insideTopRight" }}
            />
            <Line
              type="monotone"
              dataKey="coverage"
              name="Coverage"
              stroke="#0d9488"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="pa"
              name="Personalization Accuracy"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
        Cakupan turun saat ambang naik, tetapi akurasi di antara sesi yang tercakup meningkat.
        Personalization Accuracy adalah proporsi seluruh sesi yang diprediksi benar{" "}
        <em>dan</em> melewati ambang.
      </p>
    </div>
  );
}
