"use client";

import { useState } from "react";
import { CheckCircle2, CreditCard, Info, ShoppingCart, Sparkles, Store, X } from "lucide-react";
import type { Guidance, UISpec } from "@/lib/domain";

export function GuidancePanel({ guidance, spec }: { guidance: Guidance; spec: UISpec }) {
  const [dismissed, setDismissed] = useState(false);
  if (guidance === "none" || dismissed) return null;

  const steps = [
    { icon: Store, label: "Pilih produk", text: "Ketuk kartu produk untuk melihat detail." },
    { icon: ShoppingCart, label: "Masukkan keranjang", text: "Gunakan tombol Tambah atau +." },
    { icon: CreditCard, label: "Periksa & bayar", text: "Buka keranjang, lalu lanjut ke checkout." },
  ];

  if (guidance === "tips") {
    return (
      <div className="aui-card mt-5 flex items-start gap-2.5 px-4 py-3">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 aui-accent" />
        <div className="min-w-0 flex-1">
          <p className="aui-text-sm font-semibold">Tips belanja</p>
          <p className="aui-text-xs aui-muted mt-0.5 leading-relaxed">
            {spec.content === "simple"
              ? "Gunakan tombol Tambah untuk memasukkan produk. Keranjang ada di bagian atas."
              : "Simpan produk favorit dengan tombol Tambah, lalu bandingkan di keranjang sebelum checkout."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="aui-focus rounded-lg p-1 opacity-50 hover:opacity-100"
          aria-label="Tutup tips"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="aui-card mt-5 overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b aui-border px-4 py-2.5">
        <p className="aui-text-sm inline-flex items-center gap-1.5 font-semibold">
          <Info className="h-4 w-4 aui-accent" /> Panduan belanja
        </p>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="aui-focus rounded-lg p-1 opacity-50 hover:opacity-100"
          aria-label="Tutup panduan"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="grid gap-2 p-3 sm:grid-cols-3">
        {steps.map((step, index) => (
          <div key={step.label} className="flex items-start gap-2 rounded-xl px-2 py-2">
            <div className="aui-bg-accent-soft flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold">
              {index + 1}
            </div>
            <div>
              <p className="aui-text-xs font-semibold">{step.label}</p>
              <p className="aui-text-xs aui-muted mt-0.5 leading-relaxed">{step.text}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="border-t aui-border px-4 py-2">
        <p className="aui-text-xs aui-muted inline-flex items-center gap-1">
          <CheckCircle2 className="h-3 w-3" /> Butuh bantuan? Hubungi penjual lewat halaman produk.
        </p>
      </div>
    </div>
  );
}
