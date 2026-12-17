"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import type { UISpec } from "@/lib/domain";
import { PRODUCTS, PRODUCT_CATEGORIES } from "@/lib/products";
import { trackClick } from "@/lib/track-client";
import { gridClass } from "@/lib/ui-style";
import { cn } from "@/lib/utils";

export function CatalogSection({
  spec,
  demoKey,
  sessionId,
}: {
  spec: UISpec;
  demoKey: string | null;
  sessionId: string | null;
}) {
  const [category, setCategory] = useState("Semua");
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");

  const filtered = useMemo(() => {
    return PRODUCTS.filter((product) => {
      const matchCategory = category === "Semua" || product.category === category;
      const needle = submittedQuery.trim().toLowerCase();
      const matchQuery =
        !needle ||
        product.name.toLowerCase().includes(needle) ||
        product.shortDescription.toLowerCase().includes(needle) ||
        product.category.toLowerCase().includes(needle);
      return matchCategory && matchQuery;
    });
  }, [category, submittedQuery]);

  const catalogGrid =
    spec.layout === "hero" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[var(--aui-gap)]" : `${gridClass(spec)} gap-[var(--aui-gap)]`;

  return (
    <section id="katalog" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="aui-text-xs font-bold uppercase tracking-[0.16em] aui-accent">
            Katalog kurasi
          </p>
          <h2 className="aui-text-2xl mt-1 font-semibold tracking-tight">
            {spec.content === "simple" ? "Pilih produk" : "Produk unggulan UMKM Banyuwangi"}
          </h2>
          {spec.content === "detailed" ? (
            <p className="aui-text-sm aui-muted mt-1">
              {filtered.length} produk · dikirim langsung dari perajin dan petani lokal.
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          {spec.components.tooltips ? (
            <span className="aui-text-xs aui-muted inline-flex items-center gap-1">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Filter aktif
            </span>
          ) : null}
          {category !== "Semua" || submittedQuery ? (
            <button
              type="button"
              onClick={() => {
                setCategory("Semua");
                setQuery("");
                setSubmittedQuery("");
              }}
              className="aui-text-xs inline-flex items-center gap-1 rounded-full border aui-border px-2.5 py-1 font-medium"
            >
              <X className="h-3 w-3" /> Reset
            </button>
          ) : null}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2.5">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSubmittedQuery(query);
            if (query.trim()) trackClick(sessionId, "search", "/shop");
          }}
          className="relative"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-40" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={
              spec.content === "simple"
                ? "Cari produk…"
                : "Cari batik, kopi, madu, atau oleh-oleh…"
            }
            className="aui-focus aui-text-sm w-full rounded-xl border aui-border bg-[var(--aui-surface)] py-2.5 pl-9 pr-20 outline-none placeholder:opacity-40"
            aria-label="Cari produk"
          />
          <button
            type="submit"
            className="aui-bg-accent absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg px-3 py-1.5 text-[11px] font-semibold"
          >
            Cari
          </button>
        </form>

        <div className="flex gap-1.5 overflow-x-auto pb-1 aui-scroll">
          {["Semua", ...PRODUCT_CATEGORIES].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={cn(
                "aui-text-xs shrink-0 rounded-full px-3 py-1.5 font-medium transition",
                category === item
                  ? "aui-bg-accent"
                  : "border aui-border bg-[var(--aui-surface)] opacity-70 hover:opacity-100",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className={cn("mt-5", catalogGrid)}>
        {filtered.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            spec={spec}
            demoKey={demoKey}
            sessionId={sessionId}
          />
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed aui-border px-6 py-12 text-center">
          <p className="aui-text-sm font-semibold">Produk tidak ditemukan</p>
          <p className="aui-text-xs aui-muted mt-1">Coba kata kunci atau kategori lain.</p>
        </div>
      ) : null}

      {spec.components.carousel ? (
        <div className="mt-8">
          <div className="flex items-center justify-between">
            <h3 className="aui-text-lg font-semibold">Lagi populer</h3>
            <span className="aui-text-xs aui-muted">Geser untuk lihat semua</span>
          </div>
          <div className="mt-3 flex gap-2.5 overflow-x-auto pb-2 aui-scroll">
            {PRODUCTS.slice(0, 6).map((product) => (
              <div
                key={product.id}
                className="aui-card flex w-36 shrink-0 flex-col gap-1.5 p-2"
              >
                <div
                  className="flex h-20 items-center justify-center rounded-lg"
                  style={{ background: `linear-gradient(135deg, ${product.accent}14, ${product.accent}38)` }}
                >
                  <span className="text-3xl">{product.emoji}</span>
                </div>
                <p className="aui-text-xs truncate font-semibold">{product.name}</p>
                <p className="aui-text-xs aui-muted">Rp{(product.price / 1000).toFixed(0)}rb</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
