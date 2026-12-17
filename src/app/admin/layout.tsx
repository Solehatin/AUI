import type { Metadata } from "next";
import Link from "next/link";
import { Database, FlaskConical, ShieldCheck } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";

export const metadata: Metadata = {
  title: "Dashboard Peneliti — AUI Research Workbench",
  description:
    "Pantau dataset, latih model Naive Bayes, kelola knowledge base, dan evaluasi hasil adaptasi.",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col bg-slate-950 px-3 py-5 lg:flex">
        <Link href="/" className="flex items-center gap-2.5 px-2">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[13px] font-black tracking-tighter text-slate-950">
            AU
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-slate-950 bg-teal-400" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight text-white">AUI Research</p>
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-teal-300">
              Mode Peneliti
            </p>
          </div>
        </Link>

        <div className="mt-6 flex flex-1 flex-col">
          <AdminNav />
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold text-white">
            <ShieldCheck className="h-3.5 w-3.5 text-teal-300" /> Penyimpanan lokal
          </p>
          <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
            SQLite · data penelitian tersimpan di perangkat ini. Ekspor CSV sebelum menghapus
            dataset.
          </p>
          <div className="mt-2 flex items-center gap-1 text-[9px] font-medium text-slate-500">
            <FlaskConical className="h-3 w-3" /> Prototipe RM2 · 2026
          </div>
        </div>
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-2 lg:hidden">
              <Link href="/" className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-950 text-[11px] font-black text-white">
                AU
              </Link>
              <div className="leading-tight">
                <p className="text-xs font-bold text-slate-950">AUI Research</p>
                <p className="text-[9px] font-medium uppercase tracking-wide text-teal-700">
                  Mode Peneliti
                </p>
              </div>
            </div>
            <div className="hidden items-center gap-2 text-[11px] text-slate-500 lg:flex">
              <Database className="h-3.5 w-3.5 text-slate-400" />
              Data lokal · tanpa autentikasi (prototipe)
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Sistem aktif
              </span>
              <Link
                href="/"
                className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Situs utama
              </Link>
            </div>
          </div>
          <div className="lg:hidden">
            <AdminNav variant="mobile" />
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
