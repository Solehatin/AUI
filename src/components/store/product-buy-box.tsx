"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Check, Minus, Plus, ShoppingCart, Zap } from "lucide-react";
import { useCart } from "@/components/store/cart-provider";
import type { UISpec } from "@/lib/domain";
import type { Product } from "@/lib/products";
import { trackClick } from "@/lib/track-client";
import { cn, formatRupiah } from "@/lib/utils";

export function ProductBuyBox({
  product,
  spec,
  sessionId,
  demoKey,
}: {
  product: Product;
  spec: UISpec;
  sessionId: string | null;
  demoKey: string | null;
}) {
  const { add } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  function addToCart() {
    add(product.slug, qty);
    setAdded(true);
    trackClick(sessionId, "add_to_cart", pathname);
    window.setTimeout(() => setAdded(false), 1600);
  }

  function buyNow() {
    add(product.slug, qty);
    trackClick(sessionId, "buy_now", pathname);
    router.push(`/cart${demoKey ? `?demo=${demoKey}` : ""}`);
  }

  return (
    <>
      <div className="mt-5 space-y-3">
        <div className="flex items-center gap-2">
          <span className="aui-text-xs font-medium opacity-60">Jumlah</span>
          <div className="inline-flex items-center rounded-xl border aui-border">
            <button
              type="button"
              onClick={() => setQty((value) => Math.max(1, value - 1))}
              className="aui-focus rounded-l-xl px-2.5 py-2 transition hover:opacity-70"
              aria-label="Kurangi jumlah"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-9 text-center text-sm font-semibold">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((value) => Math.min(20, value + 1))}
              className="aui-focus rounded-r-xl px-2.5 py-2 transition hover:opacity-70"
              aria-label="Tambah jumlah"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <span className="aui-text-xs aui-muted">Stok tersedia</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={addToCart}
            className={cn(
              "aui-focus inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition",
              added ? "bg-emerald-700 text-white" : "aui-bg-accent hover:opacity-90",
            )}
          >
            {added ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
            {added ? "Masuk keranjang" : "Tambah ke keranjang"}
          </button>
          <button
            type="button"
            onClick={buyNow}
            className="aui-focus inline-flex items-center justify-center gap-1.5 rounded-xl border aui-border px-4 py-2.5 text-xs font-semibold transition hover:opacity-80"
          >
            <Zap className="h-4 w-4" /> Beli sekarang
          </button>
        </div>
      </div>

      {spec.components.stickyCta ? (
        <div
          className={cn(
            "aui-surface fixed inset-x-0 z-20 border-t aui-border px-4 py-2.5 shadow-[0_-4px_20px_rgba(15,23,42,0.08)]",
            spec.nav === "bottom" ? "bottom-[60px]" : "bottom-0",
          )}
        >
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="aui-text-xs truncate font-semibold">{product.name}</p>
              <p className="aui-text-sm font-bold">{formatRupiah(product.price * qty)}</p>
            </div>
            <button
              type="button"
              onClick={addToCart}
              className="aui-focus aui-bg-accent inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              {added ? <Check className="h-3.5 w-3.5" /> : <ShoppingCart className="h-3.5 w-3.5" />}
              {added ? "Masuk" : "Tambah"}
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
