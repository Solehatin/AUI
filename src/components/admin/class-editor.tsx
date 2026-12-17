"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Save } from "lucide-react";
import { Badge, Button, Card, CardContent, CardHeader, Input } from "@/components/ui/primitives";
import type { UISpec } from "@/lib/domain";
import { cn, formatPercent } from "@/lib/utils";

export interface ClassRow {
  id: string;
  key: string;
  name: string;
  description: string;
  prior: number;
  active: boolean;
  uiSpec: UISpec;
}

export function ClassEditor({ row }: { row: ClassRow }) {
  const router = useRouter();
  const [prior, setPrior] = useState(row.prior);
  const [active, setActive] = useState(row.active);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty = Math.abs(prior - row.prior) > 0.0001 || active !== row.active;

  async function save() {
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const response = await fetch("/api/admin/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: row.key, prior, active }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Gagal menyimpan.");
      setSaved(true);
      router.refresh();
      window.setTimeout(() => setSaved(false), 1800);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Terjadi kesalahan.");
    } finally {
      setBusy(false);
    }
  }

  const spec = row.uiSpec;
  const tokens = [
    ["Layout", spec.layout],
    ["Tipografi", `${spec.fontFamily} · ${spec.fontScale}×`],
    ["Tema", spec.theme],
    ["Navigasi", spec.nav],
    ["Kepadatan", spec.density],
    ["Media", spec.media],
    ["Konten", spec.content],
    ["Guidance", spec.guidance],
    ["Radius", spec.borderRadius],
    ["Kontras", spec.contrast],
  ];

  return (
    <Card className={cn(!active && "opacity-70")}>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="text-sm font-semibold text-slate-900">{row.name}</p>
            <Badge variant={active ? "teal" : "slate"}>{active ? "Aktif" : "Nonaktif"}</Badge>
          </div>
          <p className="mt-0.5 font-mono text-[10px] text-slate-400">{row.key}</p>
        </div>
        <div className="text-right">
          <p className="text-[9px] text-slate-400">Prior</p>
          <p className="text-sm font-semibold tabular-nums text-slate-900">
            {formatPercent(prior)}
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-[11px] leading-relaxed text-slate-500">{row.description}</p>

        <div className="mt-3 flex flex-wrap gap-1">
          {tokens.map(([label, value]) => (
            <span
              key={label}
              className="rounded-md border border-slate-200 px-1.5 py-0.5 text-[9px] text-slate-600"
              title={`${label}: ${value}`}
            >
              {label}: <span className="font-medium text-slate-800">{value}</span>
            </span>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-end gap-2 rounded-xl bg-slate-50 p-2.5">
          <div className="w-24">
            <label className="mb-1 block text-[9px] font-semibold text-slate-500" htmlFor={`prior-${row.key}`}>
              Prior pakar
            </label>
            <Input
              id={`prior-${row.key}`}
              type="number"
              min={0}
              max={1}
              step={0.01}
              value={prior}
              onChange={(event) => setPrior(Number(event.target.value))}
              className="h-8 py-1 text-xs"
            />
          </div>
          <label className="mb-1 flex cursor-pointer items-center gap-1.5 text-[10px] text-slate-600">
            <input
              type="checkbox"
              checked={active}
              onChange={(event) => setActive(event.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            Ikut klasifikasi
          </label>
          <Button
            size="sm"
            variant={dirty ? "primary" : "outline"}
            onClick={save}
            disabled={busy || !dirty}
            className="ml-auto h-8"
          >
            {busy ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : saved ? (
              <Check className="h-3 w-3" />
            ) : (
              <Save className="h-3 w-3" />
            )}
            {saved ? "Tersimpan" : "Simpan"}
          </Button>
        </div>
        {error ? <p className="mt-1 text-[10px] text-red-600">{error}</p> : null}
      </CardContent>
    </Card>
  );
}
