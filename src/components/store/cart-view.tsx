"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/store/cart-provider";
import type { UISpec } from "@/lib/domain";
import { PRODUCTS } from "@/lib/products";
import { formatRupiah } from "@/lib/utils";

export function CartView({ spec, demoKey }: { spec: UISpec; demoKey: string | null }) {
  const { items, ready, setQty, remove } = useCart();
  const demo = demoKey ? `?demo=${demoKey}` : "";
  const lines = items
    .map((item) => {
      const product = PRODUCTS.find((candidate) => candidate.slug === item.slug);
      return product ? { ...item, product } : null;
    })
    .filter((line): line is NonNullable<typeof line> => line !== null);

  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const shipping = subtotal >= 150000 || subtotal === 0 ? 0 : 20000;
  const total = subtotal + shipping;

  if (!ready) {
    return (
      <div className="aui-card px-6 py-16 text-center">
        <p className="aui-text-sm aui-muted">Memuat keranjang…</p>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="aui-card px-6 py-14 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl aui-surface-muted">
          <ShoppingBag className="h-6 w-6 opacity-50" />
        </div>
        <h1 className="aui-text-2xl mt-4 font-semibold">Keranjang masih kosong</h1>
        <p className="aui-text-sm aui-muted mx-auto mt-2 max-w-sm leading-relaxed">
          {spec.content === "simple"
            ? "Pilih produk terlebih dahulu, lalu kembali ke halaman ini."
            : "Mulai dari katalog kurasi kami — kopi Ijen, batik tulis, madu hutan, dan kriya perajin lokal."}
        </p>
        <Link
          href={`/shop${demo}`}
          className="aui-focus aui-bg-accent mt-5 inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
        >
          Lihat katalog <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="aui-text-xs font-bold uppercase tracking-[0.16em] aui-accent">Keranjang</p>
          <h1 className="aui-text-2xl mt-1 font-semibold tracking-tight">
            {lines.length} produk siap dipesan
          </h1>
        </div>
        <Link href={`/shop${demo}`} className="aui-text-xs font-semibold aui-accent hover:underline">
          Tambah produk lain
        </Link>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <div className="space-y-2.5">
          {lines.map((line) => (
            <div key={line.slug} className="aui-card flex gap-3 p-3">
              <Link href={`/shop/${line.product.slug}${demo}`} className="shrink-0">
                <div
                  className="flex h-20 w-20 items-center justify-center rounded-xl"
                  style={{
                    background: `linear-gradient(135deg, ${line.product.accent}14, ${line.product.accent}38)`,
                  }}
                >
                  <span className="text-3xl">{line.product.emoji}</span>
                </div>
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="aui-text-xs aui-muted">{line.product.category}</p>
                    <Link
                      href={`/shop/${line.product.slug}${demo}`}
                      className="aui-text-sm block truncate font-semibold hover:underline"
                    >
                      {line.product.name}
                    </Link>
                    <p className="aui-text-xs aui-muted mt-0.5">{line.product.seller}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => remove(line.slug)}
                    className="aui-focus rounded-lg p-1.5 opacity-50 transition hover:opacity-100"
                    aria-label={`Hapus ${line.product.name}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
                  <div className="inline-flex items-center rounded-lg border aui-border">
                    <button
                      type="button"
                      onClick={() => setQty(line.slug, line.qty - 1)}
                      className="aui-focus px-2 py-1.5 hover:opacity-70"
                      aria-label="Kurangi"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-7 text-center text-xs font-semibold">{line.qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty(line.slug, line.qty + 1)}
                      className="aui-focus px-2 py-1.5 hover:opacity-70"
                      aria-label="Tambah"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <p className="aui-text-sm font-bold">
                    {formatRupiah(line.product.price * line.qty)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="aui-card p-4 lg:sticky lg:top-20">
          <p className="aui-text-sm font-semibold">Ringkasan pesanan</p>
          <dl className="mt-3 space-y-2">
            <div className="flex justify-between gap-2">
              <dt className="aui-text-sm aui-muted">Subtotal</dt>
              <dd className="aui-text-sm font-medium">{formatRupiah(subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="aui-text-sm aui-muted">Pengiriman</dt>
              <dd className="aui-text-sm font-medium">
                {shipping === 0 ? "Gratis" : formatRupiah(shipping)}
              </dd>
            </div>
            {shipping > 0 ? (
              <p className="aui-text-xs aui-muted">
                Tambah {formatRupiah(150000 - subtotal)} lagi untuk gratis ongkir.
              </p>
            ) : null}
            <div className="flex justify-between gap-2 border-t aui-border pt-2">
              <dt className="aui-text-base font-semibold">Total</dt>
              <dd className="aui-text-base font-bold">{formatRupiah(total)}</dd>
            </div>
          </dl>
          <Link
            href={`/checkout${demo}`}
            className="aui-focus aui-bg-accent mt-4 flex items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-sm font-semibold transition hover:opacity-90"
          >
            Lanjut ke checkout <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="aui-text-xs aui-muted mt-2 text-center">
            Prototipe penelitian · pembayaran tidak diproses nyata
          </p>
        </div>
      </div>
    </div>
  );
}
