export const TOURISM_FRAMEWORK_LAYERS = [
  {
    number: "01",
    title: "Akuisisi Konteks & Profiling",
    description: "Kumpulkan 12 indikator; Preferensi IR1–IR4 dihasilkan klasifikasi Bayes.",
  },
  {
    number: "02",
    title: "Mesin Keputusan & Aturan",
    description: "Naive Bayes memilih kelas; `classKey` dipetakan ke 4 preferensi.",
  },
  {
    number: "03",
    title: "Pengiriman & Eksekusi Adaptasi",
    description: "Kelas terpilih menghasilkan seluruh destinasi katalog yang diperingkat berdasarkan posterior Bayes.",
  },
  {
    number: "04",
    title: "Evaluasi & Dampak Sistem",
    description: "Admin meninjau, menyunting, memproses, atau menolak hasil pengguna.",
  },
] as const;
