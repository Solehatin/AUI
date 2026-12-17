"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, Save } from "lucide-react";
import { Badge, Button, Card, CardContent, Input } from "@/components/ui/primitives";
import type { FeatureVector, UISpec } from "@/lib/domain";
import { INDICATOR_MAP } from "@/lib/domain";
import { cn } from "@/lib/utils";

export interface RuleRow {
  id: string;
  name: string;
  priority: number;
  active: boolean;
  conditions: FeatureVector;
  overrides: Partial<UISpec>;
  rationale: string;
}

export function RuleEditor({ row }: { row: RuleRow }) {
  const router = useRouter();
  const [priority, setPriority] = useState(row.priority);
  const [active, setActive] = useState(row.active);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty = priority !== row.priority || active !== row.active;

  async function save() {
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const response = await fetch("/api/admin/rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, priority, active }),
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

  const overrideEntries = Object.entries(row.overrides).filter(([key]) => key !== "components");

  return (
    <Card className={cn("p-3.5", !active && "opacity-70")}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="text-xs font-semibold text-slate-900">{row.name}</p>
            <Badge variant={active ? "teal" : "slate"}>{active ? "Aktif" : "Nonaktif"}</Badge>
          </div>
          <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">{row.rationale}</p>
        </div>
        <div className="flex items-end gap-1.5">
          <div className="w-16">
            <label className="mb-0.5 block text-[9px] text-slate-400" htmlFor={`priority-${row.id}`}>
              Prioritas
            </label>
            <Input
              id={`priority-${row.id}`}
              type="number"
              min={0}
              max={100}
              value={priority}
              onChange={(event) => setPriority(Number(event.target.value))}
              className="h-7 px-2 py-0.5 text-[11px]"
            />
          </div>
          <label className="mb-1 flex cursor-pointer items-center gap-1 text-[10px] text-slate-600">
            <input
              type="checkbox"
              checked={active}
              onChange={(event) => setActive(event.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            Aktif
          </label>
          <Button
            size="sm"
            variant={dirty ? "primary" : "outline"}
            onClick={save}
            disabled={busy || !dirty}
            className="h-7 px-2 text-[10px]"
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
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1">
        <span className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
          Jika
        </span>
        {Object.entries(row.conditions).map(([code, value]) => (
          <span
            key={code}
            className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[9px] text-slate-600"
            title={INDICATOR_MAP[code]?.label ?? code}
          >
            {code}={String(value)}
          </span>
        ))}
        <span className="ml-1 text-[9px] font-semibold uppercase tracking-wide text-slate-400">
          maka
        </span>
        {overrideEntries.map(([key, value]) => (
          <span
            key={key}
            className="rounded-md bg-teal-50 px-1.5 py-0.5 text-[9px] text-teal-700"
          >
            {key} → {String(value)}
          </span>
        ))}
        {row.overrides.components ? (
          <span className="rounded-md bg-teal-50 px-1.5 py-0.5 text-[9px] text-teal-700">
            komponen →{" "}
            {Object.entries(row.overrides.components)
              .filter(([, value]) => value)
              .map(([key]) => key)
              .join(", ")}
          </span>
        ) : null}
      </div>
      {error ? <p className="mt-1 text-[10px] text-red-600">{error}</p> : null}
    </Card>
  );
}
