import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  ChevronRight,
  MapPin,
  Package,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { ProductBuyBox } from "@/components/store/product-buy-box";
import { ProductCard } from "@/components/store/product-card";
import { StoreShell } from "@/components/store/store-shell";
import { PRODUCTS, getProduct } from "@/lib/products";
import { resolveStorefront } from "@/lib/store";
import { mediaHeight } from "@/lib/ui-style";
import { formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return { title: "Produk tidak ditemukan — Toko Osing" };
  return {
    title: `${product.name} — Toko Osing`,
    description: product.shortDescription,
  };
}

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ demo?: string }>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const product = getProduct(slug);
  if (!product) notFound();

  const state = await resolveStorefront(query.demo);
  const { spec, decision } = state;
  const demo = state.demoKey ? `?demo=${state.demoKey}` : "";
  const related = PRODUCTS.filter(
    (item) => item.id !== product.id && item.category !== product.category,
  ).slice(0, 3);
  const simple = spec.content === "simple";

  return (
    <StoreShell
      spec={spec}
      decision={decision}
      features={state.features}
      mode={state.mode}
      demoKey={state.demoKey}
      sessionId={state.sessionId}
    >
      <div className={spec.components.stickyCta ? "pb-20" : ""}>
        <nav className="flex flex-wrap items-center gap-1 text-[10px] aui-muted" aria-label="Breadcrumb">
          <Link href={`/shop${demo}`} className="hover:underline">
            Katalog
          </Link>
          <ChevronRight className="h-3 w-3" />
          <span>{product.category}</span>
          <ChevronRight className="h-3 w-3" />
          <span className="font-medium text-[var(--aui-text)]">{product.name}</span>
        </nav>

        <div className="mt-4 grid gap-6 lg:grid-cols-2 lg:items-start">
          <div className="aui-card overflow-hidden">
            <div
              className={`flex ${mediaHeight(spec) === "h-24" ? "h-64" : "h-80 sm:h-96"} items-center justify-center`}
              style={{
                background: `linear-gradient(135deg, ${product.accent}16, ${product.accent}44)`,
              }}
            >
              <span className="text-[8rem] leading-none sm:text-[10rem]">{product.emoji}</span>
            </div>
            {spec.components.carousel ? (
              <div className="grid grid-cols-4 gap-1.5 border-t aui-border p-2">
                {[product.emoji, "🎋", "📍", "✨"].map((emoji, index) => (
                  <div
                    key={index}
                    className="flex h-12 items-center justify-center rounded-lg border aui-border text-xl opacity-80"
                  >
                    {emoji}
                  </div>
                ))}
              </div>
            ) : null}
            <div className="border-t aui-border px-4 py-3">
              <p className="aui-text-xs aui-muted inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" /> Dikirim dari {product.location}
              </p>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="aui-bg-accent-soft rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide">
                {product.category}
              </span>
              <span className="aui-text-xs inline-flex items-center gap-1 font-semibold">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)}
                <span className="aui-muted font-normal">({product.reviews} ulasan)</span>
              </span>
            </div>

            <h1 className="aui-text-3xl mt-2 text-balance font-semibold tracking-tight">
              {product.name}
            </h1>
            <p className="aui-text-sm aui-muted mt-2 leading-relaxed">
              {simple ? product.shortDescription : product.description}
            </p>
            <p className="aui-text-2xl mt-4 font-bold">{formatRupiah(product.price)}</p>
            <p className="aui-text-xs aui-muted mt-0.5">
              Termasuk kemasan · gratis ongkir min. Rp150.000
            </p>

            <div className="aui-card mt-4 flex items-center gap-2.5 p-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                {product.seller.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="aui-text-xs inline-flex items-center gap-1 font-semibold">
                  {product.seller}
                  <BadgeCheck className="h-3.5 w-3.5 text-teal-600" />
                </p>
                <p className="aui-text-xs aui-muted">{product.location} · UMKM terverifikasi</p>
              </div>
              <Link
                href={`/shop${demo}`}
                className="aui-text-xs font-semibold underline underline-offset-2 hover:opacity-70"
              >
                Toko
              </Link>
            </div>

            <ProductBuyBox
              product={product}
              spec={spec}
              sessionId={state.sessionId}
              demoKey={state.demoKey}
            />

            {spec.guidance === "step-by-step" ? (
              <div className="aui-bg-accent-soft mt-4 rounded-xl px-3 py-2.5">
                <p className="aui-text-xs font-semibold">Langkah berikutnya</p>
                <p className="aui-text-xs mt-0.5 leading-relaxed opacity-80">
                  Setelah menambah produk, buka <strong>Keranjang</strong> di bagian bawah, periksa
                  pesanan, lalu isi alamat pengiriman.
                </p>
              </div>
            ) : null}

            <div className="mt-5 grid grid-cols-3 gap-2">
              {[
                { icon: Truck, label: "Ongkir lokal", hint: "1–3 hari" },
                { icon: ShieldCheck, label: "Jaminan", hint: "Produk asli" },
                { icon: Package, label: "Kemasan", hint: "Aman" },
              ].map((item) => (
                <div key={item.label} className="aui-card p-2.5 text-center">
                  <item.icon className="mx-auto h-4 w-4 aui-accent" />
                  <p className="aui-text-xs mt-1 font-semibold">{item.label}</p>
                  <p className="aui-text-xs aui-muted">{item.hint}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <section className="aui-card mt-6 p-4 sm:p-5">
          <h2 className="aui-text-lg font-semibold">Detail produk</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="aui-text-xs font-semibold uppercase tracking-wide opacity-50">
                Deskripsi
              </p>
              <p className="aui-text-sm aui-muted mt-1 leading-relaxed">
                {simple
                  ? `${product.shortDescription} Dibuat oleh ${product.seller} di ${product.location}.`
                  : product.description}
              </p>
            </div>
            <div>
              <p className="aui-text-xs font-semibold uppercase tracking-wide opacity-50">
                Informasi tambahan
              </p>
              <dl className="mt-1 space-y-1.5">
                {[
                  ["Kategori", product.category],
                  ["Penjual", product.seller],
                  ["Lokasi", product.location],
                  ["Berat", "250–500 gram"],
                  ["Pengiriman", "Dari Banyuwangi, 1–3 hari kerja"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3">
                    <dt className="aui-text-xs aui-muted">{label}</dt>
                    <dd className="aui-text-xs text-right font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="aui-text-xl font-semibold">Anda mungkin juga suka</h2>
            <Link
              href={`/shop${demo}`}
              className="aui-text-xs inline-flex items-center gap-1 font-semibold aui-accent hover:underline"
            >
              <ArrowLeft className="h-3 w-3" /> Semua produk
            </Link>
          </div>
          <div className="mt-3 grid gap-[var(--aui-gap)] sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                spec={spec}
                demoKey={state.demoKey}
                sessionId={state.sessionId}
              />
            ))}
          </div>
        </section>
      </div>
    </StoreShell>
  );
}
