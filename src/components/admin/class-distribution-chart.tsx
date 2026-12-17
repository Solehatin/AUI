"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const COLORS: Record<string, string> = {
  Senior_Simple: "#0d9488",
  Young_Interactive: "#f59e0b",
  Mature_Efficient: "#8b5cf6",
  Young_Guided: "#64748b",
};

export function ClassDistributionChart({
  data,
}: {
  data: Array<{ key: string; name: string; count: number; prior: number }>;
}) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const chartData = data.filter((item) => item.count > 0);

  if (total === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-400">
        Belum ada prediksi terkumpul.
      </div>
    );
  }

  return (
    <div className="grid items-center gap-2 sm:grid-cols-[1fr_1fr]">
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="count"
              nameKey="name"
              innerRadius={52}
              outerRadius={86}
              paddingAngle={2}
              strokeWidth={2}
              stroke="#ffffff"
            >
              {chartData.map((entry) => (
                <Cell key={entry.key} fill={COLORS[entry.key] ?? "#94a3b8"} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [`${String(value)} prediksi`, String(name)]}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                fontSize: 11,
                boxShadow: "0 8px 24px rgba(15,23,42,0.08)",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-2">
        {data.map((item) => {
          const share = total === 0 ? 0 : item.count / total;
          return (
            <div key={item.key} className="flex items-center gap-2">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ background: COLORS[item.key] ?? "#94a3b8" }}
              />
              <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-slate-700">
                {item.name}
              </span>
              <span className="text-[10px] tabular-nums text-slate-500">
                {item.count} · {(share * 100).toFixed(0)}%
              </span>
            </div>
          );
        })}
        <p className="pt-1 text-[10px] text-slate-400">
          Distribusi seluruh {total} prediksi tersimpan.
        </p>
      </div>
    </div>
  );
}
