"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  CreditCard,
  Loader2,
  LockKeyhole,
  MessageSquareHeart,
  ShoppingBag,
  Truck,
  Wallet,
} from "lucide-react";
import { useCart } from "@/components/store/cart-provider";
import type { UISpec } from "@/lib/domain";
import { PRODUCTS } from "@/lib/products";
import { sendTrack } from "@/lib/track-client";
import { cn, formatRupiah } from "@/lib/utils";

interface CheckoutForm {
  name: string;
  phone: string;
  address: string;
  city: string;
  postal: string;
  shipping: "reguler" | "express";
  payment: "transfer" | "ewallet" | "cod";
  notes: string;
}

const INITIAL_FORM: CheckoutForm = {
  name: "",
  phone: "",
  address: "",
  city: "",
  postal: "",
  shipping: "reguler",
  payment: "transfer",
  notes: "",
};

export function CheckoutView({
  spec,
  demoKey,
  sessionId,
}: {
  spec: UISpec;
  demoKey: string | null;
  sessionId: string | null;
}) {
  const { items, ready, clear } = useCart();
  const [form, setForm] = useState<CheckoutForm>(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<{ id: string; total: number; items: number } | null>(null);
  const demo = demoKey ? `?demo=${demoKey}` : "";

  const lines = items
    .map((item) => {
      const product = PRODUCTS.find((candidate) => candidate.slug === item.slug);
      return product ? { ...item, product } : null;
    })
    .filter((line): line is NonNullable<typeof line> => line !== null);

  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.qty, 0);
  const baseShipping = subtotal >= 150000 ? 0 : 20000;
  const shipping = subtotal === 0 ? 0 : baseShipping + (form.shipping === "express" ? 15000 : 0);
  const total = subtotal + shipping;

  function update<K extends keyof CheckoutForm>(key: K, value: CheckoutForm[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    const snapshot = { id: `TO-${Date.now().toString().slice(-6)}`, total, items: items.length };
    await new Promise((resolve) => window.setTimeout(resolve, 900));
    if (sessionId) {
      void sendTrack({
        sessionId,
        type: "checkout",
        page: "/checkout",
        metadata: { orderId: snapshot.id, total, items: snapshot.items },
      });
    }
    clear();
    setOrder(snapshot);
    setSubmitting(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (!ready) {
    return (
      <div className="aui-card px-6 py-16 text-center">
        <p className="aui-text-sm aui-muted">Memuat checkout…</p>
      </div>
    );
  }

  if (order) {
    return (
      <div className="mx-auto max-w-lg">
        <div className="aui-card px-6 py-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-700 text-white">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1 className="aui-text-2xl mt-4 font-semibold tracking-tight">Pesanan dibuat!</h1>
          <p className="aui-text-sm aui-muted mx-auto mt-2 max-w-sm leading-relaxed">
            Ini prototipe penelitian — tidak ada pembayaran nyata. Pesanan disimpan sebagai data
            interaksi untuk evaluasi.
          </p>
          <div className="aui-surface-muted mt-5 rounded-xl p-4 text-left">
            <div className="flex items-center justify-between gap-2">
              <span className="aui-text-xs aui-muted">Nomor pesanan</span>
              <span className="aui-text-xs font-mono font-semibold">{order.id}</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <span className="aui-text-xs aui-muted">Total</span>
              <span className="aui-text-sm font-bold">{formatRupiah(order.total)}</span>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <span className="aui-text-xs aui-muted">Jumlah produk</span>
              <span className="aui-text-xs font-semibold">{order.items} item</span>
            </div>
          </div>
          <div className="mt-5 flex flex-col gap-2">
            {sessionId ? (
              <Link
                href="/feedback"
                className="aui-focus aui-bg-accent inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
              >
                <MessageSquareHeart className="h-4 w-4" /> Beri feedback pengalaman
              </Link>
            ) : (
              <Link
                href="/participate"
                className="aui-focus aui-bg-accent inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
              >
                Isi profil untuk sesi nyata <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            <Link
              href={`/shop${demo}`}
              className="aui-focus inline-flex items-center justify-center gap-1.5 rounded-xl border aui-border px-4 py-2.5 text-xs font-semibold"
            >
              <ShoppingBag className="h-4 w-4" /> Kembali belanja
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="aui-card px-6 py-14 text-center">
        <ShoppingBag className="mx-auto h-8 w-8 opacity-40" />
        <h1 className="aui-text-xl mt-3 font-semibold">Belum ada produk untuk dibayar</h1>
        <p className="aui-text-sm aui-muted mt-1">Tambahkan produk ke keranjang terlebih dahulu.</p>
        <Link
          href={`/shop${demo}`}
          className="aui-focus aui-bg-accent mt-4 inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold"
        >
          Lihat katalog <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  const fieldClass =
    "aui-text-sm w-full rounded-xl border aui-border bg-[var(--aui-surface)] px-3 py-2.5 outline-none placeholder:opacity-40 focus:ring-2 focus:ring-[var(--aui-accent)]/30";

  return (
    <div>
      <Link
        href={`/cart${demo}`}
        className="aui-text-xs inline-flex items-center gap-1 font-medium aui-muted hover:underline"
      >
        <ChevronLeft className="h-3.5 w-3.5" /> Kembali ke keranjang
      </Link>
      <h1 className="aui-text-2xl mt-2 font-semibold tracking-tight">Checkout</h1>
      <p className="aui-text-sm aui-muted mt-1">
        Lengkapi data pengiriman. Tidak ada data pembayaran yang diminta.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr] lg:items-start">
        <div className="space-y-4">
          <section className="aui-card p-4">
            <p className="aui-text-sm flex items-center gap-1.5 font-semibold">
              <span className="aui-bg-accent-soft flex h-5 w-5 items-center justify-center rounded-full text-[10px]">
                1
              </span>
              Kontak penerima
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="aui-text-xs mb-1 block font-semibold opacity-70" htmlFor="name">
                  Nama lengkap
                </label>
                <input
                  id="name"
                  required
                  value={form.name}
                  onChange={(event) => update("name", event.target.value)}
                  placeholder="Nama penerima"
                  className={fieldClass}
                />
              </div>
              <div>
                <label className="aui-text-xs mb-1 block font-semibold opacity-70" htmlFor="phone">
                  Nomor HP
                </label>
                <input
                  id="phone"
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(event) => update("phone", event.target.value)}
                  placeholder="08xx"
                  className={fieldClass}
                />
              </div>
              <div>
                <label className="aui-text-xs mb-1 block font-semibold opacity-70" htmlFor="city">
                  Kota / kabupaten
                </label>
                <input
                  id="city"
                  required
                  value={form.city}
                  onChange={(event) => update("city", event.target.value)}
                  placeholder="Banyuwangi"
                  className={fieldClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="aui-text-xs mb-1 block font-semibold opacity-70" htmlFor="address">
                  Alamat lengkap
                </label>
                <textarea
                  id="address"
                  required
                  value={form.address}
                  onChange={(event) => update("address", event.target.value)}
                  placeholder="Jalan, nomor rumah, kelurahan, kecamatan"
                  rows={3}
                  className={fieldClass}
                />
              </div>
              <div>
                <label className="aui-text-xs mb-1 block font-semibold opacity-70" htmlFor="postal">
                  Kode pos
                </label>
                <input
                  id="postal"
                  value={form.postal}
                  onChange={(event) => update("postal", event.target.value)}
                  placeholder="684xx"
                  className={fieldClass}
                />
              </div>
            </div>
          </section>

          <section className="aui-card p-4">
            <p className="aui-text-sm flex items-center gap-1.5 font-semibold">
              <span className="aui-bg-accent-soft flex h-5 w-5 items-center justify-center rounded-full text-[10px]">
                2
              </span>
              Pengiriman
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {[
                {
                  value: "reguler" as const,
                  icon: Truck,
                  title: "Reguler",
                  text: "1–3 hari kerja",
                  price: baseShipping === 0 ? "Gratis" : formatRupiah(baseShipping),
                },
                {
                  value: "express" as const,
                  icon: Truck,
                  title: "Express",
                  text: "Besok sampai",
                  price: formatRupiah(baseShipping + 15000),
                },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => update("shipping", option.value)}
                  className={cn(
                    "flex items-start gap-2 rounded-xl border p-3 text-left transition",
                    form.shipping === option.value
                      ? "border-[var(--aui-accent)] ring-1 ring-[var(--aui-accent)]"
                      : "aui-border",
                  )}
                >
                  <option.icon className="mt-0.5 h-4 w-4 shrink-0 aui-accent" />
                  <span className="min-w-0 flex-1">
                    <span className="aui-text-xs block font-semibold">{option.title}</span>
                    <span className="aui-text-xs aui-muted block">{option.text}</span>
                  </span>
                  <span className="aui-text-xs shrink-0 font-semibold">{option.price}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="aui-card p-4">
            <p className="aui-text-sm flex items-center gap-1.5 font-semibold">
              <span className="aui-bg-accent-soft flex h-5 w-5 items-center justify-center rounded-full text-[10px]">
                3
              </span>
              Pembayaran
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {[
                { value: "transfer" as const, icon: CreditCard, label: "Transfer bank" },
                { value: "ewallet" as const, icon: Wallet, label: "E-wallet" },
                { value: "cod" as const, icon: Truck, label: "COD" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => update("payment", option.value)}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition",
                    form.payment === option.value
                      ? "border-[var(--aui-accent)] ring-1 ring-[var(--aui-accent)]"
                      : "aui-border",
                  )}
                >
                  <option.icon className="h-4 w-4 aui-accent" />
                  <span className="aui-text-xs font-medium">{option.label}</span>
                </button>
              ))}
            </div>
            <div className="mt-3">
              <label className="aui-text-xs mb-1 block font-semibold opacity-70" htmlFor="notes">
                Catatan (opsional)
              </label>
              <textarea
                id="notes"
                rows={2}
                value={form.notes}
                onChange={(event) => update("notes", event.target.value)}
                placeholder="Contoh: kirim setelah pukul 15.00"
                className={fieldClass}
              />
            </div>
          </section>
        </div>

        <aside className="aui-card p-4 lg:sticky lg:top-20">
          <p className="aui-text-sm font-semibold">Pesanan Anda</p>
          <div className="mt-3 max-h-52 space-y-2 overflow-y-auto aui-scroll">
            {lines.map((line) => (
              <div key={line.slug} className="flex items-center gap-2">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                  style={{
                    background: `linear-gradient(135deg, ${line.product.accent}14, ${line.product.accent}38)`,
                  }}
                >
                  <span className="text-lg">{line.product.emoji}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="aui-text-xs truncate font-medium">{line.product.name}</p>
                  <p className="aui-text-xs aui-muted">{line.qty} × {formatRupiah(line.product.price)}</p>
                </div>
                <span className="aui-text-xs font-semibold">
                  {formatRupiah(line.qty * line.product.price)}
                </span>
              </div>
            ))}
          </div>
          <dl className="mt-3 space-y-1.5 border-t aui-border pt-3">
            <div className="flex justify-between gap-2">
              <dt className="aui-text-xs aui-muted">Subtotal</dt>
              <dd className="aui-text-xs font-medium">{formatRupiah(subtotal)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="aui-text-xs aui-muted">Pengiriman</dt>
              <dd className="aui-text-xs font-medium">
                {shipping === 0 ? "Gratis" : formatRupiah(shipping)}
              </dd>
            </div>
            <div className="flex justify-between gap-2 border-t aui-border pt-2">
              <dt className="aui-text-sm font-semibold">Total</dt>
              <dd className="aui-text-sm font-bold">{formatRupiah(total)}</dd>
            </div>
          </dl>
          <button
            type="submit"
            disabled={submitting}
            className="aui-focus aui-bg-accent mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-sm font-semibold transition hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Memproses…
              </>
            ) : (
              <>
                <LockKeyhole className="h-3.5 w-3.5" /> Buat pesanan
              </>
            )}
          </button>
          <p className="aui-text-xs aui-muted mt-2 text-center">
            {spec.components.tooltips
              ? "Data hanya dipakai untuk simulasi penelitian."
              : "Simulasi, tanpa pembayaran nyata."}
          </p>
        </aside>
      </form>
    </div>
  );
}
