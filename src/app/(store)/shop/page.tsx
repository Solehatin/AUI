import Link from "next/link";
import { ArrowRight, BadgeCheck, Headphones, Leaf, MapPin, ShieldCheck, Star, Truck } from "lucide-react";
import { CatalogSection } from "@/components/store/catalog-section";
import { GuidancePanel } from "@/components/store/guidance-panel";
import { StoreShell } from "@/components/store/store-shell";
import { PRODUCTS, getProduct } from "@/lib/products";
import { resolveStorefront } from "@/lib/store";
import { mediaHeight } from "@/lib/ui-style";
import { formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Toko Osing — Toko adaptif AUI Research Workbench",
  description:
    "Demo toko e-commerce UMKM Banyuwangi yang menyesuaikan layout, tipografi, warna, dan navigasi berdasarkan profil pengguna.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ demo?: string }>;
}) {
  const params = await searchParams;
  const state = await resolveStorefront(params.demo);
  const { spec, decision } = state;
  const featured = getProduct("kopi-arabika-ijen") ?? PRODUCTS[0];
  const secondary = PRODUCTS.filter((product) => product.id !== featured.id).slice(0, 3);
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
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="aui-text-xs inline-flex items-center gap-1.5 font-bold uppercase tracking-[0.16em] aui-accent">
            <MapPin className="h-3.5 w-3.5" /> Toko Osing · Banyuwangi
          </p>
          <h1 className="aui-text-3xl mt-2 max-w-xl text-balance font-semibold tracking-tight">
            {simple ? "Oleh-oleh khas Banyuwangi." : "Rasa, cerita, dan kriya dari Banyuwangi."}
          </h1>
          <p className="aui-text-base aui-muted mt-3 max-w-lg leading-relaxed">
            {simple
              ? "Pilih produk, masukkan ke keranjang, lalu bayar. Mudah dan cepat."
              : "Kurasi produk UMKM: kopi lereng Ijen, madu hutan, batik tulis, dan kriya perajin perempuan. Setiap pembelian mendukung ekonomi lokal."}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <a
              href="#katalog"
              className="aui-focus aui-bg-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-sm transition hover:opacity-90"
            >
              {simple ? "Mulai belanja" : "Jelajahi katalog"}
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
            <Link
              href={`/cart${state.demoKey ? `?demo=${state.demoKey}` : ""}`}
              className="aui-focus inline-flex items-center gap-1.5 rounded-xl border aui-border px-4 py-2.5 text-xs font-semibold transition hover:opacity-80"
            >
              Lihat keranjang
            </Link>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] aui-muted">
            <span className="inline-flex items-center gap-1">
              <BadgeCheck className="h-3.5 w-3.5 aui-accent" /> 100% UMKM lokal
            </span>
            <span className="inline-flex items-center gap-1">
              <Truck className="h-3.5 w-3.5 aui-accent" /> Dikirim dari Banyuwangi
            </span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5 aui-accent" /> Pembayaran aman
            </span>
          </div>
        </div>

        <div className="aui-card overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b aui-border px-4 py-2.5">
            <p className="aui-text-xs font-semibold uppercase tracking-[0.14em] opacity-60">
              {simple ? "Produk utama" : "Paling dicari minggu ini"}
            </p>
            <span className="aui-bg-accent-soft rounded-full px-2 py-0.5 text-[9px] font-bold">
              {featured.category}
            </span>
          </div>
          <div className="p-4">
            <Link href={`/shop/${featured.slug}${state.demoKey ? `?demo=${state.demoKey}` : ""}`}>
              <div
                className={`flex ${mediaHeight(spec)} items-center justify-center rounded-xl transition hover:scale-[1.01]`}
                style={{
                  background: `linear-gradient(135deg, ${featured.accent}16, ${featured.accent}40)`,
                }}
              >
                <span className="text-7xl">{featured.emoji}</span>
              </div>
            </Link>
            <div className="mt-3 flex items-start justify-between gap-2">
              <div>
                <Link
                  href={`/shop/${featured.slug}${state.demoKey ? `?demo=${state.demoKey}` : ""}`}
                  className="aui-text-lg font-semibold hover:underline"
                >
                  {featured.name}
                </Link>
                <p className="aui-text-xs aui-muted mt-0.5">
                  {featured.seller} · {featured.location}
                </p>
              </div>
              <span className="aui-text-xs inline-flex shrink-0 items-center gap-0.5 font-semibold">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                {featured.rating.toFixed(1)}
                {spec.content === "detailed" ? (
                  <span className="aui-muted font-normal">({featured.reviews})</span>
                ) : null}
              </span>
            </div>
            <p className="aui-text-base mt-3 font-bold">{formatRupiah(featured.price)}</p>
          </div>
          {spec.layout === "hero" ? (
            <div className="grid grid-cols-3 gap-1.5 border-t aui-border p-2">
              {secondary.map((product) => (
                <Link
                  key={product.id}
                  href={`/shop/${product.slug}${state.demoKey ? `?demo=${state.demoKey}` : ""}`}
                  className="rounded-lg p-1.5 transition hover:opacity-80"
                >
                  <div
                    className="flex h-12 items-center justify-center rounded-md"
                    style={{ background: `linear-gradient(135deg, ${product.accent}14, ${product.accent}38)` }}
                  >
                    <span className="text-2xl">{product.emoji}</span>
                  </div>
                  <p className="aui-text-xs mt-1 truncate font-medium">{product.name}</p>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <GuidancePanel guidance={spec.guidance} spec={spec} />

      <div className="mt-8">
        <CatalogSection spec={spec} demoKey={state.demoKey} sessionId={state.sessionId} />
      </div>

      <section className="mt-10 grid gap-2.5 sm:grid-cols-3">
        {[
          {
            icon: Leaf,
            title: simple ? "Produk asli" : "Dari sumbernya langsung",
            text: simple
              ? "Dibuat perajin Banyuwangi."
              : "Bekerja sama dengan kelompok tani dan perajin untuk rantai pasok yang adil.",
          },
          {
            icon: Headphones,
            title: simple ? "Bantuan mudah" : "Pendampingan pembeli",
            text: simple
              ? "Tanya penjual kapan saja."
              : "Tim membantu pemilihan ukuran, pengiriman, dan pertanyaan produk.",
          },
          {
            icon: ShieldCheck,
            title: simple ? "Aman" : "Transaksi terlindungi",
            text: simple
              ? "Data dan pembayaran aman."
              : "Konfirmasi pesanan, pelacakan pengiriman, dan jaminan kualitas produk.",
          },
        ].map((item) => (
          <div key={item.title} className="aui-card p-4">
            <item.icon className="h-5 w-5 aui-accent" />
            <p className="aui-text-sm mt-2 font-semibold">{item.title}</p>
            <p className="aui-text-xs aui-muted mt-1 leading-relaxed">{item.text}</p>
          </div>
        ))}
      </section>
    </StoreShell>
  );
}
