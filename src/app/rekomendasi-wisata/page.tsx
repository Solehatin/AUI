import type { Metadata } from "next";
import { BanyuwangiTourismForm } from "@/components/tourism/banyuwangi-tourism-form";

export const metadata: Metadata = {
  title: "Rekomendasi Wisata Banyuwangi — Naive Bayes",
  description: "Isi 12 indikator; Naive Bayes menghasilkan 4 preferensi + rekomendasi wisata di Banyuwangi melalui framework 4 lapis.",
};

export default function BanyuwangiTourismPage() {
  return <BanyuwangiTourismForm />;
}
