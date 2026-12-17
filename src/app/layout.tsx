import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AUI Research Workbench — Framework UI Adaptif UMKM",
  description:
    "Workbench penelitian untuk framework User Interface adaptif pada e-commerce UMKM: 17 indikator, klasifikasi Naive Bayes, toko adaptif, dan dashboard peneliti.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className="min-h-screen bg-slate-50 text-slate-900 antialiased"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
