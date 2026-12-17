"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronRight,
  Home,
  Info,
  Menu,
  MessageSquareHeart,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  Truck,
  UserRound,
  X,
} from "lucide-react";
import { AdaptivePanel } from "@/components/store/adaptive-panel";
import { useCart } from "@/components/store/cart-provider";
import type { FeatureVector, UISpec } from "@/lib/domain";
import { sendTrack } from "@/lib/track-client";
import type { DecisionResult } from "@/lib/types";
import { getUIStyle } from "@/lib/ui-style";
import { cn } from "@/lib/utils";

export interface StoreShellProps {
  spec: UISpec;
  decision: DecisionResult | null;
  features: FeatureVector;
  mode: "demo" | "live" | "neutral";
  demoKey: string | null;
  sessionId: string | null;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/shop", label: "Katalog", icon: Store },
  { href: "/cart", label: "Keranjang", icon: ShoppingCart },
  { href: "/feedback", label: "Feedback", icon: MessageSquareHeart },
  { href: "/", label: "Beranda", icon: Home },
];

export function StoreShell({
  spec,
  decision,
  features,
  mode,
  demoKey,
  sessionId,
  children,
}: StoreShellProps) {
  const pathname = usePathname();
  const { count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sessionId) return;
    let lastTick = Date.now();
    let stopped = false;

    sendTrack({ sessionId, type: "page_view", page: pathname });

    const flush = (keepalive = false) => {
      if (stopped && !keepalive) return;
      const now = Date.now();
      const seconds = Math.floor((now - lastTick) / 1000);
      if (seconds >= 5) {
        sendTrack(
          { sessionId, type: "heartbeat", durationSec: Math.min(seconds, 300) },
          keepalive,
        );
        lastTick = now;
      }
    };

    const interval = window.setInterval(() => flush(), 20000);
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush(true);
    };
    const onPageHide = () => flush(true);

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      flush(true);
      stopped = true;
    };
  }, [sessionId, pathname]);

  function hrefFor(href: string) {
    return demoKey ? `${href}?demo=${encodeURIComponent(demoKey)}` : href;
  }

  const modeLabel =
    mode === "demo"
      ? `Demo · ${decision?.className ?? ""}`
      : mode === "live"
        ? `Sesi aktif · ${decision?.className ?? ""}`
        : "Mode netral";

  const navLinks = (
    <>
      {NAV_ITEMS.slice(0, 3).map((item) => {
        const active = pathname.startsWith(item.href) && item.href !== "/";
        return (
          <Link
            key={item.href}
            href={hrefFor(item.href)}
            className={cn(
              "aui-text-sm inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition",
              active ? "aui-bg-accent-soft" : "hover:opacity-70",
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </>
  );

  const cartLink = (
    <Link
      href={hrefFor("/cart")}
      className="aui-focus relative inline-flex items-center gap-1.5 rounded-xl border aui-border px-2.5 py-1.5 text-xs font-semibold transition hover:opacity-80"
      aria-label={`Keranjang, ${count} item`}
    >
      <ShoppingCart className="h-4 w-4" />
      <span className="hidden sm:inline">Keranjang</span>
      {count > 0 ? (
        <span className="aui-bg-accent ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold">
          {count}
        </span>
      ) : null}
    </Link>
  );

  return (
    <div
      className="aui-root min-h-screen"
      data-aui-theme={spec.theme}
      style={getUIStyle(spec)}
    >
      <div className="bg-slate-950 text-white">
        <div className="mx-auto flex h-8 max-w-6xl items-center justify-between gap-3 px-4 text-[10px] font-medium">
          <span className="inline-flex items-center gap-1.5 truncate">
            <Truck className="h-3 w-3 shrink-0 text-teal-300" />
            <span className="truncate">Gratis ongkir min. Rp150.000 · Kurir lokal Banyuwangi</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-2 py-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-300" />
            {modeLabel}
          </span>
        </div>
      </div>

      {spec.nav === "bottom" ? (
        <header className="aui-surface sticky top-0 z-30 border-b aui-border">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
            <StoreBrand content={spec.content} href={hrefFor("/shop")} />
            {cartLink}
          </div>
        </header>
      ) : (
        <header className="aui-surface sticky top-0 z-30 border-b aui-border">
          <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4">
            <StoreBrand content={spec.content} href={hrefFor("/shop")} />
            {spec.nav === "top" || spec.nav === "breadcrumb" ? (
              <nav className="ml-2 hidden items-center gap-1 md:flex">{navLinks}</nav>
            ) : null}
            <div className="ml-auto flex items-center gap-2">
              {spec.nav === "hamburger" ? (
                <button
                  type="button"
                  onClick={() => setMenuOpen(true)}
                  className="aui-focus inline-flex items-center gap-1.5 rounded-xl border aui-border px-2.5 py-1.5 text-xs font-semibold"
                  aria-label="Buka menu"
                >
                  <Menu className="h-4 w-4" />
                  Menu
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setMenuOpen(true)}
                  className="aui-focus inline-flex items-center rounded-xl border aui-border p-1.5 md:hidden"
                  aria-label="Buka menu"
                >
                  <Menu className="h-4 w-4" />
                </button>
              )}
              {cartLink}
            </div>
          </div>
          {spec.nav === "breadcrumb" ? (
            <div className="border-t aui-border">
              <div className="mx-auto flex h-8 max-w-6xl items-center gap-1 px-4 text-[10px] aui-muted">
                <Link href={hrefFor("/")} className="hover:underline">
                  Beranda
                </Link>
                <ChevronRight className="h-3 w-3" />
                <Link href={hrefFor("/shop")} className="hover:underline">
                  Katalog
                </Link>
                {pathname !== "/shop" && pathname !== "/" ? (
                  <>
                    <ChevronRight className="h-3 w-3" />
                    <span className="font-medium text-[var(--aui-text)]">
                      {pathname.startsWith("/shop/")
                        ? "Detail produk"
                        : pathname === "/cart"
                          ? "Keranjang"
                          : pathname === "/checkout"
                            ? "Checkout"
                            : pathname === "/feedback"
                              ? "Feedback"
                              : "Halaman"}
                    </span>
                  </>
                ) : null}
              </div>
            </div>
          ) : null}
        </header>
      )}

      {menuOpen ? (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            type="button"
            aria-label="Tutup menu"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px]"
          />
          <div className="relative flex h-full w-72 flex-col bg-white p-5 shadow-2xl animate-slide-in-right">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-slate-950">Menu toko</p>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="mt-6 space-y-1">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={hrefFor(item.href)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  <item.icon className="h-4 w-4 text-slate-400" />
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-6 rounded-2xl bg-slate-50 p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-800">
                <Sparkles className="h-3.5 w-3.5 text-teal-700" />
                {decision?.className ?? "UI netral"}
              </p>
              <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                Tampilan ini disusun dari 17 indikator dan kelas profil Naive Bayes.
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <main
        className={cn(
          "mx-auto max-w-6xl px-4 py-6 sm:px-6",
          spec.nav === "bottom" ? "pb-28" : "pb-16",
        )}
      >
        {children}
      </main>

      <footer className="border-t aui-border aui-surface-muted">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <StoreBrand content={spec.content} href={hrefFor("/shop")} />
            <p className="aui-text-sm aui-muted mt-3 max-w-sm leading-relaxed">
              {spec.content === "simple"
                ? "Toko oleh-oleh khas Banyuwangi. Dikelola bersama UMKM lokal."
                : "Kurasi produk UMKM Banyuwangi: batik, kopi, madu, kriya, dan oleh-oleh. Setiap pesanan mendukung perajin dan petani lokal."}
            </p>
          </div>
          <div>
            <p className="aui-text-xs font-bold uppercase tracking-[0.14em] opacity-60">Jelajahi</p>
            <div className="mt-2 space-y-1.5">
              {["/shop", "/cart", "/feedback"].map((href, index) => (
                <Link
                  key={href}
                  href={hrefFor(href)}
                  className="aui-text-sm block opacity-80 transition hover:opacity-100"
                >
                  {["Katalog produk", "Keranjang", "Umpan balik"][index]}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <p className="aui-text-xs font-bold uppercase tracking-[0.14em] opacity-60">Penelitian</p>
            <div className="mt-2 space-y-1.5">
              <Link href="/" className="aui-text-sm block opacity-80 hover:opacity-100">
                Tentang workbench
              </Link>
              <Link href="/admin" className="aui-text-sm block opacity-80 hover:opacity-100">
                Dashboard peneliti
              </Link>
              <Link href="/participate" className="aui-text-sm block opacity-80 hover:opacity-100">
                Ikut sebagai responden
              </Link>
            </div>
          </div>
        </div>
        <div className="border-t aui-border">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-[10px] aui-muted sm:px-6">
            <span>Toko Osing · Prototipe penelitian, bukan toko sebenarnya.</span>
            <span className="inline-flex items-center gap-1">
              <Info className="h-3 w-3" /> OA1–OA9 diterapkan secara dinamis
            </span>
          </div>
        </div>
      </footer>

      {spec.nav === "bottom" ? (
        <nav
          className="aui-surface fixed inset-x-0 bottom-0 z-30 border-t aui-border"
          aria-label="Navigasi utama"
        >
          <div className="mx-auto flex max-w-md items-center justify-around px-2 py-1.5">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={hrefFor(item.href)}
                  className={cn(
                    "aui-focus flex min-w-16 flex-col items-center gap-0.5 rounded-lg px-3 py-1.5 text-[10px] font-medium transition",
                    active ? "aui-bg-accent-soft" : "opacity-70 hover:opacity-100",
                  )}
                >
                  <span className="relative">
                    <item.icon className="h-5 w-5" />
                    {item.href === "/cart" && count > 0 ? (
                      <span className="aui-bg-accent absolute -right-2 -top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full px-0.5 text-[8px] font-bold">
                        {count}
                      </span>
                    ) : null}
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      ) : null}

      <AdaptivePanel
        decision={decision}
        features={features}
        spec={spec}
        mode={mode}
        demoKey={demoKey}
        sessionId={sessionId}
      />
    </div>
  );
}

function StoreBrand({ content, href }: { content: "simple" | "detailed"; href: string }) {
  return (
    <Link href={href} className="aui-focus flex items-center gap-2 rounded-lg">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-[11px] font-black text-white">
        TO
      </div>
      <div className="leading-tight">
        <p className="text-sm font-bold tracking-tight">Toko Osing</p>
        {content === "detailed" ? (
          <p className="text-[9px] font-medium uppercase tracking-[0.14em] opacity-50">
            Banyuwangi
          </p>
        ) : null}
      </div>
    </Link>
  );
}
