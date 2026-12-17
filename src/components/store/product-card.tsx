"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, Plus, Star } from "lucide-react";
import { useCart } from "@/components/store/cart-provider";
import type { UISpec } from "@/lib/domain";
import type { Product } from "@/lib/products";
import { trackClick } from "@/lib/track-client";
import { mediaHeight } from "@/lib/ui-style";
import { cn, formatRupiah } from "@/lib/utils";

export function ProductCard({
  product,
  spec,
  demoKey,
  sessionId,
}: {
  product: Product;
  spec: UISpec;
  demoKey: string | null;
  sessionId: string | null;
}) {
  const { add } = useCart();
  const pathname = usePathname();
  const [added, setAdded] = useState(false);
  const horizontal = spec.layout === "list";
  const href = `/shop/${product.slug}${demoKey ? `?demo=${demoKey}` : ""}`;

  function handleAdd() {
    add(product.slug);
    setAdded(true);
    trackClick(sessionId, "quick_add", pathname);
    window.setTimeout(() => setAdded(false), 1400);
  }

  return (
    <article
      className={cn(
        "aui-card aui-transition group relative flex overflow-hidden",
        horizontal ? "flex-row" : "flex-col",
      )}
    >
      <Link
        href={href}
        onClick={() => trackClick(sessionId, "product_view", pathname)}
        className={cn(
          "relative block shrink-0 overflow-hidden",
          horizontal ? "w-28 sm:w-36" : "w-full",
        )}
        aria-label={`Lihat ${product.name}`}
      >
        <div
          className={cn(
            "flex items-center justify-center transition duration-500 group-hover:scale-[1.02]",
            horizontal ? "h-full min-h-28" : mediaHeight(spec),
          )}
          style={{
            background: `linear-gradient(135deg, ${product.accent}14, ${product.accent}38)`,
          }}
        >
          <span className={cn(horizontal ? "text-4xl" : "text-6xl")}>{product.emoji}</span>
        </div>
        {!horizontal && product.rating >= 4.8 ? (
          <span className="aui-surface absolute left-2 top-2 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide shadow-sm">
            Favorit
          </span>
        ) : null}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="aui-text-xs aui-muted uppercase tracking-wide">{product.category}</p>
            <Link href={href} className="aui-text-base block truncate font-semibold leading-snug hover:underline">
              {product.name}
            </Link>
          </div>
          <span
            className="aui-text-xs inline-flex shrink-0 items-center gap-0.5 font-semibold"
            title={spec.components.tooltips ? `Rating ${product.rating} dari ${product.reviews} ulasan` : undefined}
          >
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        {spec.content === "detailed" ? (
          <p className={cn("aui-text-sm aui-muted mt-1.5 leading-relaxed", horizontal ? "line-clamp-3" : "line-clamp-2")}>
            {product.shortDescription}
          </p>
        ) : null}

        {spec.content === "detailed" ? (
          <p className="aui-text-xs aui-muted mt-1.5 truncate opacity-70">
            {product.seller} · {product.location}
          </p>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <span className="aui-text-base font-bold">{formatRupiah(product.price)}</span>
          {spec.components.quickAdd ? (
            <button
              type="button"
              onClick={handleAdd}
              className={cn(
                "aui-focus aui-transition inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition",
                added ? "bg-emerald-700 text-white" : "aui-bg-accent hover:opacity-90",
              )}
              aria-label={`Tambah ${product.name} ke keranjang`}
            >
              {added ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {added ? "Masuk" : "Tambah"}
            </button>
          ) : (
            <Link
              href={href}
              className="aui-text-xs font-semibold underline underline-offset-2 hover:opacity-70"
            >
              Lihat
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
