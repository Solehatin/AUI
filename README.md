# AUI Research Workbench

Workbench penelitian untuk framework **Adaptive User Interface (AUI)** pada e-commerce UMKM.
Prototipe ini menghubungkan 17 indikator pengguna, mesin keputusan **Naive Bayes**, sembilan
keluaran adaptasi (OA1–OA9), dan loop evaluasi UX — bukan sekadar mockup tampilan.

Aplikasi berisi dua mode dalam satu basis kode:

| Mode | Tujuan | Mulai dari |
| --- | --- | --- |
| **Responden** | Mengisi profil & preferensi, berbelanja di toko adaptif, memberi feedback UX | `/participate` |
| **Peneliti/Admin** | Mengelola dataset, melatih model, mengubah knowledge base, membaca sesi & evaluasi | `/admin` |

> Prototipe lokal tanpa autentikasi. Jangan dipakai untuk data produksi atau data pribadi sensitif.

### Jalur sederhana: Rekomendasi Wisata Banyuwangi

- **Pengguna:** `/rekomendasi-wisata` atau `/participate` — satu layar berisi **12 indikator input**
  (IP1–IP6, IB1–IB4, IC1–IC2). Preferensi IR1–IR4 output Bayes, bukan input.
- **Engine:** Naive Bayes + framework **4 layer**. `classKey` hasil klasifikasi dipetakan menjadi
  **4 preferensi (IR1–IR4)**; `probabilities` diurutkan untuk **seluruh destinasi katalog Banyuwangi**.
  Halaman publik **menampilkan minimal 3 destinasi paling direkomendasikan** (probabilitas posterior
  terbesar); data hasil tetap menyimpan seluruh peringkat untuk admin. Form wisata memakai
  **12 input**; IB5 tetap tersedia di framework umum tetapi tidak dipakai jalur wisata. Preferensi
  tidak diisi pengguna. Preferensi output juga mengubah tema, font, layout, dan navigasi rekomendasi.
- **Output rekomendasi:** `recommendations[]` berisi seluruh destinasi terurut; halaman publik
  menampilkan 3 teratas. Setiap item berisi nama, lokasi, kategori, `probability`, alasan, tip,
  `imageUrl`, `imageAlt`, `imageSourceUrl`, dan sumber tempat.
  **Navigasi IR4 hasil Bayes + aturan tampilan** tetap tersedia di **setiap kartu** sebagai
  menu ikon ringkas (teks disembunyikan); klik ikon untuk membuka pintasan Ringkasan,
  Info Detail, Itinerary, dan Testimoni. Warna menu mengikuti IR3 dan ukuran teksnya
  mengikuti IR2 (`fontScale`). Foto tempat berasal dari sumber terverifikasi
  (mis. Wikimedia Commons), bukan gambar generate.
- **Detail per destinasi:** satu accordion **Info Detail · Itinerary Terjadwal · Testimoni** per rekomendasi,
  berisi `infoDetail`, **Itinerary Terjadwal** (`time`, `title`, `description`),
  dan **Testimoni** (`author`, `quote`, `role`, `isSample`). Itinerary saat ini contoh prototipe;
  jam/biaya/ketersediaan perlu konfirmasi pengelola. Testimoni bertanda `isSample` **bukan ulasan
  nyata terverifikasi**; testimoni pengguna nyata perlu diisi + diverifikasi admin.
- **Tampilan adaptive:** `buildAdaptiveDisplay()` memakai `applyRuleList()`, `RULE_DEFINITIONS`,
  profil `Senior_Simple`, `Young_Interactive`, `Young_Guided`, `Mature_Efficient`, dan
  `R-SENIOR-COMFORTABLE`. Layout, font, tema, navigasi, kontras, `fontScale`, dan `density`
  disesuaikan per kelompok usia + kondisi. `IP1=">40"` baseline `fontScale=1.25`, `list`,
  `readable`, `high-contrast`, `bottom`, `spacious`, `simple`, `step-by-step`, kontras tinggi.
  Kelompok `18-25`, `26-40`, `>40` didukung; tidak menambah kategori usia baru.
  Output **Tampilan** (`layout`, `density`, `media`, `borderRadius`, komponen),
  **Tulisan** (`fontScale`, `fontFamily`, `content`, `guidance`),
  **Navigasi** (`nav`, shortcut, komponen), dan **Warna** (`theme`, `contrast`) diterapkan tanpa
  blok ringkasan tampilan. `style.fontFamily` mengikuti `fontFamily`; teks rekomendasi memakai
  `highlights[0]` saat `content="simple"` dan `description` saat `content="detailed"`; nama + lokasi
  tidak diulang karena sudah tampil pada judul + area destinasi.
- **Admin:** `/admin/rekomendasi-wisata` — tinjau 12 indikator input + 4 output Bayes +
  rekomendasi terurut + foto, revisi rekomendasi peringkat 1, status (`Baru`, `Diproses`, `Selesai`,
  `Ditolak`), catatan, filter, hapus.
- **Penyimpanan lokal:** `.data/tourism-submissions.json`.
- **Catatan model:** prototipe memakai profil latih kurasi; **bukan model yang terlatih dari data
  responden Banyuwangi nyata** atau klaim akurasi. Data wisata diberi tautan sumber.

---

## 1. Ringkasan framework

Framework terdiri dari empat lapis:

1. **Akuisisi Konteks & Profiling** — profil eksplisit, preferensi, konteks perangkat/jaringan,
   dan perilaku yang direkam otomatis.
2. **Mesin Keputusan & Aturan** — Naive Bayes memilih kelas profil UI; knowledge base
   menyempurnakan token UI melalui aturan berprioritas.
3. **Pengiriman & Eksekusi Adaptasi** — kelas dan aturan diterjemahkan menjadi OA1–OA9:
   layout, tipografi, warna/tema, navigasi, kepadatan, media, komponen, panduan, dan gaya konten.
4. **Evaluasi & Dampak Sistem** — feedback UX (UX1–UX6) dikumpulkan dan menjadi bahan evaluasi
   serta learning loop berikutnya.

### Indikator (17)

| Kategori | Kode | Jumlah |
| --- | --- | --- |
| Profil | IP1–IP6 | 6 |
| Perilaku | IB1–IB5 | 5 |
| Konteks | IC1–IC2 | 2 |
| Preferensi | IR1–IR4 | 4 |

Definisi opsi, kelas, aturan, dan spesifikasi UI berada di
[`src/lib/domain.ts`](src/lib/domain.ts) sehingga dapat dikonfigurasi.

### Kelas profil UI

| Kelas | Prior pakar awal | Karakter tampilan |
| --- | --- | --- |
| `Senior_Simple` | 0,25 | Sederhana, teks besar, kontras tinggi, navigasi linear |
| `Young_Interactive` | 0,35 | Padat, eksploratif, tema gelap, komponen interaktif |
| `Mature_Efficient` | 0,20 | Efisien, breadcrumb, informasi ringkas |
| `Young_Guided` | 0,20 | Ramah pemula, panduan langkah demi langkah, hangat |

Prior pakar dapat diubah di `/admin/knowledge-base` dan dipakai kembali saat pelatihan.

---

## 2. Mesin Naive Bayes

- Data kategorikal dengan **Laplace smoothing** (α = 1 secara default).
- **Prior pakar berbobot** digabung dengan frekuensi kelas data (m-estimate); bobot prior
  dapat diatur saat pelatihan.
- **Stratified k-fold cross-validation** (default 10 lipatan) dengan random seed tetap.
- **Ambang keputusan τ = 0,60**: bila probabilitas tertinggi di bawah ambang, sesi memakai
  UI netral (fallback) agar tidak salah personalisasi.
- Metrik yang disimpan:
  - **Accuracy** dan **macro F1**.
  - **Brier score** (rata-rata squared error seluruh kelas).
  - **Coverage** — proporsi prediksi yang melewati ambang.
  - **Personalization Accuracy (PA)** — proporsi seluruh sesi yang diprediksi benar *dan*
    melewati ambang.
  - **Covered accuracy** — akurasi hanya di antara sesi yang tercakup.
- Model terbaru otomatis menjadi model aktif. Artefak, konfigurasi, dan metrik tersimpan di
  SQLite; prediksi validasi silang disimpan untuk simulasi ambang di Model Lab.
- **Random Forest tidak dijalankan sebagai engine produksi.** Perbandingannya ditampilkan
  sebagai benchmark hasil eksperimen pada paper.

Referensi implementasi: [`src/lib/ml/naive-bayes.ts`](src/lib/ml/naive-bayes.ts).

---

## 3. Dataset

- **Sintetis**: generator dunia Dirichlet dengan dependensi fitur (parameter `s`) dan label
  noise (default 0,10), mengikuti desain eksperimen paper. Dibuat dari `/admin/dataset`.
- **Nyata**: sesi responden tersimpan beserta 17 indikator dan feedback UX. Sesi dengan
  kepuasan ≥ 4 dapat disertakan saat pelatihan sebagai **silver label** (label berasal dari
  prediksi model, bukan anotasi manusia).
- Ekspor CSV (UTF-8 BOM) tersedia untuk dataset dan responden melalui `/api/export/*`.

Data sintetis hanya untuk menguji pipeline. Klaim performa final harus divalidasi pada data
survei responden nyata.

---

## 4. Menjalankan aplikasi

Prasyarat: **Node.js 22+** dan npm.

```bash
# 1. Install dependensi
npm install

# 2. Siapkan environment
copy .env.example .env        # Windows
# cp .env.example .env        # macOS/Linux

# 3. Generate client Prisma, buat skema, lalu seed
npm run db:push
npm run db:seed

# 4. Jalankan
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

Perintah lain:

```bash
npm run build      # build produksi + typecheck
npm run start      # jalankan hasil build
npm run db:studio  # Prisma Studio
npm run lint       # ESLint
npm run test:e2e   # smoke test browser (butuh app berjalan)
```

### Smoke test browser

`scripts/e2e-smoke.mjs` menjalankan alur responden lengkap (wizard → toko → keranjang →
checkout → feedback), membuka panel penjelasan, memeriksa seluruh halaman admin, dan mencoba
keempat mode demo. Script memakai Chrome/Edge yang sudah terpasang melalui `playwright-core`.

```bash
npm run start                       # terminal 1
set BASE_URL=http://localhost:3000  # terminal 2 (PowerShell: $env:BASE_URL="...")
npm run test:e2e
```

Jika browser tidak terdeteksi, set `CHROME_PATH` ke executable Chrome/Edge.

`DATABASE_URL` default `file:./dev.db` (relatif terhadap root proyek, sehingga database berada
di `aui-workbench/dev.db`).

### Reset database

```bash
# Hentikan server, lalu:
npx prisma db push --force-reset
npm run db:seed
```

---

## 5. Alur demo

### Responden

1. `/participate` — persetujuan → profil → preferensi (rating bintang).
2. Sistem menyimpan `Participant`, membuat `Session`, menjalankan klasifikasi NB, dan menulis
   cookie `aui_session` (HttpOnly).
3. `/shop` — katalog adaptif: layout, font, tema, navigasi, kepadatan, dan komponen berubah.
4. Detail produk → keranjang → checkout (simulasi, tanpa pembayaran nyata).
5. `/feedback` — enam pertanyaan UX; tersimpan per sesi.
6. Panel **“Mengapa tampilan ini?”** menampilkan posterior, fitur pendukung, aturan yang
   diterapkan, dan pembanding empat kelas.

### Demo kelas tanpa sesi

Buka `/shop?demo=Senior_Simple`, `?demo=Young_Interactive`, `?demo=Mature_Efficient`, atau
`?demo=Young_Guided`. Mode demo tidak menulis prediksi ke database.

Tanpa cookie dan tanpa parameter demo, toko memakai **UI netral**.

### Peneliti

| Halaman | Isi |
| --- | --- |
| `/admin` | Ringkasan responden, prediksi, dataset, feedback, sesi terbaru, UX outcomes |
| `/admin/dataset` | Generate data sintetis, komposisi label, explorer 17 indikator, responden, ekspor |
| `/admin/model-lab` | Latih ulang NB, simulasi ambang, confusion matrix, metrik per kelas, benchmark NB vs RF |
| `/admin/knowledge-base` | Edit prior/kelas aktif dan aturan knowledge base |
| `/admin/sessions/[id]` | Session replay: profil, timeline, riwayat prediksi, feedback |

---

## 6. Struktur proyek

```
src/
  app/
    (store)/              # /shop, /shop/[slug], /cart, /checkout, /feedback
    admin/                # dashboard peneliti
    api/                  # participants, track, feedback, admin/*, export/*
    participate/          # wizard responden
  components/
    admin/                # form & chart khusus peneliti
    store/                # shell adaptif, katalog, keranjang, checkout, panel keputusan
    participate/          # wizard responden
    ui/                   # primitives & rating
  lib/
    domain.ts             # indikator, kelas, aturan, OA/UX, demo profiles
    classify.ts           # klasifikasi sesi + penjelasan + persistensi prediksi
    store.ts              # resolusi demo / live / netral
    ml/naive-bayes.ts     # training, inference, CV, metrik
    ml/synthetic.ts       # generator data sintetis
    admin-data.ts         # query agregasi dashboard
prisma/
  schema.prisma
  seed.ts
```

Tema adaptif menggunakan CSS variables `[data-aui-theme]` di
[`src/app/globals.css`](src/app/globals.css) dan token di
[`src/lib/ui-style.ts`](src/lib/ui-style.ts).

---

## 7. Batasan & catatan etika

- Aplikasi ini **prototipe penelitian**, bukan toko sebenarnya. Tidak ada pembayaran nyata.
- Tidak ada autentikasi admin; dashboard terbuka bagi siapa pun yang dapat mengakses instance.
- Tidak ada perekaman kamera, mikrofon, atau penginderaan multimodal.
- Responden tidak diminta nama, email, atau nomor telepon; identitas diwakili kode anonim.
- Data tersimpan lokal di SQLite. Ekspor dan hapus data sebelum membagikan perangkat.
- Hasil sintetis bukan bukti performa pada populasi nyata.
- Framework pada slide PPT belum sepenuhnya menspesifikasikan isi tiap kelas/OA; nilai default
  di workbench ini adalah interpretasi yang dapat dikonfigurasi, bukan klaim final.

---

## 8. Troubleshooting

| Gejala | Solusi |
| --- | --- |
| `@prisma/client did not initialize` | `npx prisma generate`, lalu restart server |
| Database kosong / 4 kelas hilang | `npm run db:seed` |
| Perubahan seed tidak muncul | Hentikan server, reset database, seed ulang |
| Cookie sesi lama tidak valid | Hapus cookie `aui_session` atau buka jendela privat |
| Grafik Recharts kosong | Pastikan dataset sudah digenerate dan model sudah dilatih |
