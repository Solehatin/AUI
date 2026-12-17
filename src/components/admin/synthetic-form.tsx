"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleAlert, DatabaseZap, Loader2, Sparkles } from "lucide-react";
import { Badge, Button, Input, Label, Select } from "@/components/ui/primitives";
import { UI_CLASS_MAP } from "@/lib/domain";

export function SyntheticForm() {
  const router = useRouter();
  const [n, setN] = useState(600);
  const [s, setS] = useState(0.5);
  const [noise, setNoise] = useState(0.1);
  const [seed, setSeed] = useState(2026);
  const [mode, setMode] = useState<"replace" | "append">("replace");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    inserted: number;
    labelCounts: Record<string, number>;
  } | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch("/api/admin/synthetic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ n, s, noise, seed, mode }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Gagal membuat data.");
      setResult({ inserted: data.inserted, labelCounts: data.labelCounts });
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Terjadi kesalahan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor="n">Jumlah baris (N)</Label>
          <Input
            id="n"
            type="number"
            min={50}
            max={3000}
            step={50}
            value={n}
            onChange={(event) => setN(Number(event.target.value))}
          />
        </div>
        <div>
          <Label htmlFor="seed">Random seed</Label>
          <Input
            id="seed"
            type="number"
            min={1}
            value={seed}
            onChange={(event) => setSeed(Number(event.target.value))}
          />
        </div>
        <div>
          <Label htmlFor="s">Kekuatan dependensi (s) · {s.toFixed(1)}</Label>
          <input
            id="s"
            type="range"
            min={0}
            max={1}
            step={0.1}
            value={s}
            onChange={(event) => setS(Number(event.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-teal-700"
          />
          <p className="mt-1 text-[10px] text-slate-400">
            0 = fitur independen (sah untuk NB), 1 = dependensi kuat.
          </p>
        </div>
        <div>
          <Label htmlFor="noise">Label noise · {(noise * 100).toFixed(0)}%</Label>
          <input
            id="noise"
            type="range"
            min={0}
            max={0.3}
            step={0.01}
            value={noise}
            onChange={(event) => setNoise(Number(event.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-teal-700"
          />
          <p className="mt-1 text-[10px] text-slate-400">
            Mensimulasikan kesalahan pelabelan (paper: 0,10).
          </p>
        </div>
        <div>
          <Label htmlFor="mode">Cara penyimpanan</Label>
          <Select
            id="mode"
            value={mode}
            onChange={(event) => setMode(event.target.value as "replace" | "append")}
          >
            <option value="replace">Ganti dataset sintetis</option>
            <option value="append">Tambahkan ke dataset</option>
          </Select>
        </div>
        <div className="flex items-end">
          <Button onClick={submit} disabled={busy} className="w-full">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <DatabaseZap className="h-4 w-4" />}
            {busy ? "Membuat data…" : "Generate dataset"}
          </Button>
        </div>
      </div>

      {error ? (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
          <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </div>
      ) : null}

      {result ? (
        <div className="mt-3 rounded-xl border border-teal-200 bg-teal-50/70 px-3 py-2.5">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-teal-800">
            <Sparkles className="h-3.5 w-3.5" /> {result.inserted} baris berhasil dibuat
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {Object.entries(result.labelCounts).map(([key, count]) => (
              <Badge key={key} variant="teal" className="bg-white/70">
                {UI_CLASS_MAP[key]?.name ?? key}: {count}
              </Badge>
            ))}
          </div>
        </div>
      ) : null}

      <p className="mt-3 text-[10px] leading-relaxed text-slate-400">
        Generator mengikuti model dunia Dirichlet: tiap kelas punya distribusi fitur sendiri, lalu
        sebagian label dibalik sesuai tingkat noise. Data sintetis tidak mewakili orang nyata.
      </p>
    </div>
  );
}
