"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BrainCircuit, CircleAlert, Loader2, Sparkles } from "lucide-react";
import { Badge, Button, Input, Label } from "@/components/ui/primitives";
import { cn, formatPercent } from "@/lib/utils";

export function TrainModelForm({ realCandidates }: { realCandidates: number }) {
  const router = useRouter();
  const [threshold, setThreshold] = useState(0.6);
  const [folds, setFolds] = useState(10);
  const [alpha, setAlpha] = useState(1);
  const [priorWeight, setPriorWeight] = useState(10);
  const [includeReal, setIncludeReal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    name: string;
    n: number;
    realRecords: number;
    syntheticRecords: number;
    metrics: { accuracy: number; coverage: number; macroF1: number; brier: number };
    folds: number;
  } | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch("/api/admin/train", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threshold,
          folds,
          alpha,
          priorWeight,
          includeReal,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Gagal melatih model.");
      setResult(data);
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Terjadi kesalahan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="threshold">Ambang τ</Label>
          <Input
            id="threshold"
            type="number"
            min={0.3}
            max={0.95}
            step={0.05}
            value={threshold}
            onChange={(event) => setThreshold(Number(event.target.value))}
          />
        </div>
        <div>
          <Label htmlFor="folds">Lipatan CV</Label>
          <Input
            id="folds"
            type="number"
            min={2}
            max={10}
            value={folds}
            onChange={(event) => setFolds(Number(event.target.value))}
          />
        </div>
        <div>
          <Label htmlFor="alpha">Laplace α</Label>
          <Input
            id="alpha"
            type="number"
            min={0.1}
            max={5}
            step={0.1}
            value={alpha}
            onChange={(event) => setAlpha(Number(event.target.value))}
          />
        </div>
        <div>
          <Label htmlFor="priorWeight">Bobot prior</Label>
          <Input
            id="priorWeight"
            type="number"
            min={0}
            max={50}
            step={1}
            value={priorWeight}
            onChange={(event) => setPriorWeight(Number(event.target.value))}
          />
        </div>
      </div>

      <label
        className={cn(
          "mt-3 flex cursor-pointer items-start gap-2 rounded-xl border px-3 py-2.5 transition",
          includeReal ? "border-teal-300 bg-teal-50/50" : "border-slate-200 bg-slate-50/60",
        )}
      >
        <input
          type="checkbox"
          checked={includeReal}
          onChange={(event) => setIncludeReal(event.target.checked)}
          className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
        />
        <span className="text-[10px] leading-relaxed text-slate-600">
          Sertakan sesi nyata sebagai <em>silver label</em> — prediksi kelas pada sesi dengan
          kepuasan ≥ 4. Kandidat saat ini:{" "}
          <span className="font-mono font-semibold">{realCandidates}</span>.
        </span>
      </label>

      <Button onClick={submit} disabled={busy} className="mt-3 w-full">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <BrainCircuit className="h-4 w-4" />}
        {busy ? "Melatih & validasi silang…" : "Latih Naive Bayes"}
      </Button>

      {error ? (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
          <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </div>
      ) : null}

      {result ? (
        <div className="mt-3 rounded-xl border border-teal-200 bg-teal-50/70 px-3 py-2.5">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-teal-800">
            <Sparkles className="h-3.5 w-3.5" /> Model baru aktif: {result.name}
          </p>
          <p className="mt-1 text-[10px] text-teal-800/80">
            {result.n} baris ({result.syntheticRecords} sintetis + {result.realRecords} nyata) ·{" "}
            {result.folds} lipatan. Akurasi {formatPercent(result.metrics.accuracy)} · coverage{" "}
            {formatPercent(result.metrics.coverage)}.
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1">
            <Badge variant="teal" className="bg-white/70">Macro F1 {formatPercent(result.metrics.macroF1)}</Badge>
            <Badge variant="outline" className="bg-white/70">Brier {result.metrics.brier.toFixed(4)}</Badge>
          </div>
        </div>
      ) : null}

      <p className="mt-3 text-[10px] leading-relaxed text-slate-400">
        Pelatihan memakai validasi silang berlapis. Model terbaru otomatis dipakai toko adaptif.
        Artefak model disimpan di SQLite.
      </p>
    </div>
  );
}
