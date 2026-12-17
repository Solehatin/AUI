"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  BrainCircuit,
  Database,
  LayoutDashboard,
  Layers,
  MapPin,
  ShoppingBag,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/admin", label: "Ringkasan", icon: LayoutDashboard, exact: true },
  { href: "/admin/rekomendasi-wisata", label: "Rekomendasi Wisata", icon: MapPin },
  { href: "/admin/dataset", label: "Dataset", icon: Database },
  { href: "/admin/model-lab", label: "Model Lab", icon: BrainCircuit },
  { href: "/admin/knowledge-base", label: "Knowledge Base", icon: Layers },
];

export function AdminNav({ variant = "sidebar" }: { variant?: "sidebar" | "mobile" }) {
  const pathname = usePathname();

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  if (variant === "mobile") {
    return (
      <nav className="flex gap-1 overflow-x-auto px-3 pb-2 aui-scroll" aria-label="Navigasi admin">
        {ITEMS.map((item) => {
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition",
                active
                  ? "bg-slate-950 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-slate-900",
              )}
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="flex flex-1 flex-col gap-1" aria-label="Navigasi peneliti">
      <p className="px-3 pb-1 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">
        Ruang peneliti
      </p>
      {ITEMS.map((item) => {
        const active = isActive(item.href, item.exact);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium transition",
              active
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-400 hover:bg-white/5 hover:text-white",
            )}
          >
            <item.icon
              className={cn("h-4 w-4", active ? "text-teal-700" : "text-slate-500 group-hover:text-slate-300")}
            />
            {item.label}
            {active ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-teal-500" /> : null}
          </Link>
        );
      })}

      <p className="mt-5 px-3 pb-1 text-[9px] font-bold uppercase tracking-[0.18em] text-slate-500">
        Prototipe
      </p>
      <Link
        href="/shop?demo=Senior_Simple"
        className="group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
      >
        <ShoppingBag className="h-4 w-4 text-slate-500 group-hover:text-slate-300" />
        Toko adaptif
        <ArrowUpRight className="ml-auto h-3 w-3 opacity-50" />
      </Link>
      <Link
        href="/participate"
        className="group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
      >
        <LayoutDashboard className="h-4 w-4 text-slate-500 group-hover:text-slate-300" />
        Mode responden
        <ArrowUpRight className="ml-auto h-3 w-3 opacity-50" />
      </Link>
    </nav>
  );
}
