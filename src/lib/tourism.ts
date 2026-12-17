import "server-only";

import {
  INDICATORS,
  INDICATOR_MAP,
  TOURISM_INPUT_INDICATORS,
  type FeatureVector,
  type IndicatorCategory,
} from "./domain";
import { predictNaiveBayes, trainNaiveBayes, type NBModel } from "./ml/naive-bayes";

export const TOURISM_CATEGORIES = [
  "Profil",
  "Perilaku",
  "Konteks",
  "Preferensi",
] as const satisfies readonly IndicatorCategory[];

/** Empat output preferensi yang dipetakan dari `classKey` hasil Naive Bayes. */
export const TOURISM_DERIVED_PREFERENCE_INDICATORS = INDICATORS.filter(
  (indicator) => indicator.category === "Preferensi",
);

export type TourismDerivedPreferences = Record<"IR1" | "IR2" | "IR3" | "IR4", string>;

export const TOURISM_MODEL_VERSION = "banyuwangi-naive-bayes-curated-v6";

export interface TourismItineraryItem {
  /** Contoh waktu dalam jadwal prototipe, bukan jam resmi. */
  time: string;
  title: string;
  description: string;
}

export interface TourismTestimonial {
  author: string;
  quote: string;
  role?: string;
  /** `true` = contoh prototipe, bukan testimoni pengguna nyata yang diverifikasi. */
  isSample?: boolean;
}

export interface TourismDestination {
  key: string;
  name: string;
  area: string;
  category: string;
  description: string;
  highlights: readonly string[];
  practicalTip: string;
  sourceUrl: string;
  /** Informasi detail tempat; bagian operasional tetap perlu dikonfirmasi. */
  infoDetail: string;
  /** Contoh itinerary terjadwal; perlu dikonfirmasi pengelola sebelum digunakan. */
  itinerary: readonly TourismItineraryItem[];
  /** Testimoni per destinasi; entri sample tidak dianggap ulasan nyata. */
  testimonials: readonly TourismTestimonial[];
  /** Foto tempat, bukan gambar hasil generate. */
  imageUrl: string;
  imageAlt: string;
  /** Halaman sumber/lisensi gambar. */
  imageSourceUrl: string;
  profile?: Record<string, string>;
}

export type PublicTourismDestination = Omit<TourismDestination, "profile">;

export interface TourismRecommendationItem extends PublicTourismDestination {
  /** Kelas output Naive Bayes. */
  classKey: string;
  className: string;
  /** Probabilitas posterior untuk kelas ini. */
  probability: number;
  /** Teks rekomendasi siap tampilkan. */
  recommendation: string;
  /** Peringkat mulai dari 1. */
  rank: number;
}

/**
 * Kelas keluaran Naive Bayes. Hanya tempat yang tercatat di sumber Banyuwangi.
 * `profile` adalah profil latih contoh/prototipe, bukan klaim survei pengguna Banyuwangi.
 */
export const BANYUWANGI_DESTINATIONS: readonly TourismDestination[] = [
  {
    key: "kawah_ijen",
    name: "Kawah Ijen",
    area: "Banyuwangi",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/0/07/Blue_fire_of_Ijen%2C_Kawah_Ijen%2C_Java%2C_Indonesia%2C_20220821_0432_9580.jpg",
    imageAlt: "Foto api biru di Kawah Ijen Banyuwangi",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Blue_fire_of_Ijen,_Kawah_Ijen,_Java,_Indonesia,_20220821_0432_9580.jpg",
    category: "Alam & vulkanologi",
    description: "Kawah vulkanik dengan danau kawah, pemandangan sunrise, dan fenomena api biru pada kondisi tertentu.",
    highlights: ["Api biru (blue fire)", "Danau kawah hijau toska", "Sunrise di kawah"],
    practicalTip: "Periksa izin, kebugaran, kondisi gunung, dan informasi keselamatan sebelum mendaki; fenomena api biru tidak dijamin setiap kali.",
    sourceUrl: "https://visitbanyuwangi.id/wisata-banyuwangi-2026",
    infoDetail:
      "Kawah Ijen memiliki danau kawah, pemandangan gunung, danau kawah berwarna hijau toska, serta kawasan pertambangan belerang. Fenomena api biru muncul pada kondisi tertentu, biasanya di cek pada malam hari; bukan fenomena yang dijamin. Kunjungan umum memerlukan izin, kebugaran, pemantauan kondisi gunung, dan pengamanan karbon dioksida; periksa pengumuman pengelola terbaru.",
    itinerary: [
      { time: "00:30", title: "Kumpul di pintu masuk", description: "Contoh check-in, pembagian pemandu, peralatan, dan pemeriksaan kondisi." },
      { time: "01:30", title: "Mendaki menuju kawah", description: "Contoh perjalanan menuju rim kawah; tempo disesuaikan kondisi pengunjung." },
      { time: "04:00", title: "Cek fenomena api biru", description: "Contoh observasi pada kondisi mendukung; api biru tidak dijamin." },
      { time: "05:30", title: "Sunrise & panorama", description: "Contoh observasi pemandangan pagi di kawah." },
      { time: "06:30", title: "Kembali", description: "Contoh perjalanan turun + evaluasi kunjungan." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin melihat persiapan keselamatan dan konfirmasi kondisi gunung sebelum memutuskan.", isSample: true },
    ],
    profile: {
      IP1: "26-40",
      IP3: "S1",
      IP4: "3-5 juta",
      IP5: "Tinggi",
      IP6: "Lama",
      IB1: "Tinggi",
      IB2: "Lama",
      IB3: "Sering",
      IB4: "Banyak",
      IC1: "Mobile",
      IC2: "Sedang",
      IR1: "Hero",
      IR2: "Sedang",
      IR3: "Kontras tinggi",
      IR4: "Atas",
    },
  },
  {
    key: "pantai_pulau_merah",
    name: "Pantai Pulau Merah",
    area: "Kecamatan Pesanggaran, Banyuwangi",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/e/e3/Pantai_Pulau_Merah.jpg",
    imageAlt: "Foto Pantai Pulau Merah Banyuwangi",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Pantai_Pulau_Merah.jpg",
    category: "Pantai & surfing",
    description: "Pantai berpasir kemerahan di Pulau Merah, dikenal untuk sunset, snorkeling, dan surfing.",
    highlights: ["Sunset", "Surfing", "Snorkeling"],
    practicalTip: "Pilih kondisi ombak yang sesuai; pemula perlu instruktur dan perlengkapan aman.",
    sourceUrl: "https://yukbanyuwangi.banyuwangi-airport.com/pusat-informasi",
    infoDetail:
      "Pantai Pulau Merah (Pulo Merah) berada di Kecamatan Pesanggaran dengan pantai berpasir kemerahan. Selain sunset, destinasi ini tercatat untuk surfing dan snorkeling. Kondisi ombak, arus, snorkeling spot, transport perahu, jam akses, dan ketentuan pengunjung perlu dikonfirmasi; pemula memerlukan instruktur serta perlengkapan aman.",
    itinerary: [
      { time: "15:00", title: "Tiba di Pantai Pulau Merah", description: "Contoh check-in, transport, dan pengamanan diri." },
      { time: "16:30", title: "Aktivitas pantai", description: "Contoh surfing/snorkeling bila kondisi ombak dan arus memungkinkan." },
      { time: "17:30", title: "Menunggu sunset", description: "Contoh observasi matahari terbenam di pantai." },
      { time: "18:30", title: "Pulang", description: "Contoh pulang + evaluasi kunjungan." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin tahu kondisi ombak dan jadwal transport sebelum memilih surfing atau snorkeling.", isSample: true },
    ],
    profile: {
      IP1: "18-25",
      IP3: "SMA/SMK",
      IP4: "1-3 juta",
      IP5: "Sedang",
      IP6: "Baru",
      IB1: "Tinggi",
      IB2: "Sedang",
      IB3: "Kadang",
      IB4: "Sedang",
      IC1: "Mobile",
      IC2: "Cepat",
      IR1: "Hero",
      IR2: "Sedang",
      IR3: "Hangat",
      IR4: "Bawah",
    },
  },
  {
    key: "pantai_plengkung_g_land",
    name: "Pantai Plengkung (G-Land)",
    area: "Taman Nasional Alas Purwo, Kecamatan Tegaldlimo, Banyuwangi",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/2/25/GLand_Banyuwangi_1.jpg",
    imageAlt: "Foto Pantai Plengkung G-Land Banyuwangi",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:GLand_Banyuwangi_1.jpg",
    category: "Pantai & surfing",
    description: "Pantai di kawasan Alas Purwo, dikenal dengan ombak kelas dunia dan G-Land.",
    highlights: ["Surfing kelas dunia", "Pantai berombak", "Kawasan Alas Purwo"],
    practicalTip: "Gunakan papan surf dan perlengkapan yang sesuai; pertimbangkan musim angin serta keselamatan.",
    sourceUrl: "https://www.indonesia.travel/id/id/travel-ideas/adventure/tempat-wisata-banyuwangi",
    infoDetail:
      "Pantai Plengkung, dikenal sebagai G-Land, berada di kawasan Taman Nasional Alas Purwo dan tercatat memiliki ombak kelas dunia untuk surfing. Destinasi ini populer di kalangan peselancar; musim angin, ketinggian ombak, level peselancar, zonasi taman nasional, transport, dan kebutuhan perizinan harus dikonfirmasi.",
    itinerary: [
      { time: "07:00", title: "Kumpul + cek kondisi ombak", description: "Contoh pemeriksaan musim angin, ketinggian ombak, peralatan, dan level pengunjung." },
      { time: "09:00", title: "Sesi surfing", description: "Contoh sesi surfing bila kondisi ombak memungkinkan." },
      { time: "12:00", title: "Istirahat + makan", description: "Contoh jeda di lokasi atau lokasi kumpul pengelola." },
      { time: "14:00", title: "Sesi lanjutan / pulang", description: "Contoh penutupan kondisional + perjalanan kembali." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin konfirmasi kondisi ombak, pemandu, transport, dan perizinan sebelum menjadwalkan sesi.", isSample: true },
    ],
    profile: {
      IP1: "18-25",
      IP3: "S1",
      IP4: "3-5 juta",
      IP5: "Tinggi",
      IP6: "Lama",
      IB1: "Tinggi",
      IB2: "Lama",
      IB3: "Sering",
      IB4: "Banyak",
      IC1: "Mobile",
      IC2: "Cepat",
      IR1: "Hero",
      IR2: "Sedang",
      IR3: "Gelap",
      IR4: "Atas",
    },
  },
  {
    key: "taman_nasional_baluran",
    name: "Taman Nasional Baluran",
    area: "Situbondo, di perbatasan Banyuwangi; akses dari Banyuwangi",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/b/b4/Golden_hour_at_bekol_savannah.jpg",
    imageAlt: "Foto savana Bekol di Taman Nasional Baluran",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Golden_hour_at_bekol_savannah.jpg",
    category: "Alam & satwa",
    description: "Kawasan konservasi savana dengan satwa liar; area Savana Sadengan menawarkan menara pandang.",
    highlights: ["Savana Sadengan", "Banteng dan rusa", "Menara pandang satwa"],
    practicalTip: "Ikuti petugas taman, jaga jarak aman, dan jangan mengganggu satwa liar.",
    sourceUrl: "https://yukbanyuwangi.banyuwangi-airport.com/pusat-informasi",
    infoDetail:
      "Taman Nasional Baluran, juga dikenal sebagai Africa van Java, memiliki konservasi savana dan satwa liar. Area Savana Sadengan menawarkan pengamatan banteng, rusa, dan satwa lain dari menara pandang; Bekol menyediakan pemandangan savana. Lokasi berada di Situbondo di perbatasan Banyuwangi, dengan akses dari Banyuwangi; jam, tiket, pemandu, zonasi, dan transport perlu dikonfirmasi.",
    itinerary: [
      { time: "06:30", title: "Berangkat + check-in", description: "Contoh check-in + pengamanan diri di pintu masuk." },
      { time: "08:30", title: "Savana Sadengan", description: "Contoh pengamatan satwa dari menara pandang dengan jarak aman." },
      { time: "10:30", title: "Bekol & savana", description: "Contoh kunjungan area savana + pemandangan." },
      { time: "12:00", title: "Makan + pulang", description: "Contoh jeda makan + perjalanan kembali." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin jadwal pagi, pemandu, rute aman, dan informasi satwa terkini.", isSample: true },
    ],
    profile: {
      IP1: "26-40",
      IP3: "S1",
      IP5: "Tinggi",
      IP6: "Baru",
      IB1: "Sedang",
      IB2: "Sedang",
      IB3: "Kadang",
      IB4: "Sedang",
      IC1: "Mobile",
      IC2: "Sedang",
      IR1: "Grid",
      IR2: "Sedang",
      IR3: "Terang",
      IR4: "Atas",
    },
  },
  {
    key: "taman_nasional_alas_purwo",
    name: "Taman Nasional Alas Purwo",
    area: "Kecamatan Tegaldlimo, Banyuwangi",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/7/78/Alas_Purwo_2005.jpg",
    imageAlt: "Foto kawasan Taman Nasional Alas Purwo",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Alas_Purwo_2005.jpg",
    category: "Alam & konservasi",
    description: "Taman nasional berisi ekosistem hutan dan savana; di kawasannya terdapat Pantai Plengkung (G-Land).",
    highlights: ["Hutan dan savana", "Satwa liar", "Pantai Plengkung (G-Land)"],
    practicalTip: "Gunakan jasa pemandu, patuhi zonasi, dan siapkan perlengkapan hiking.",
    sourceUrl: "https://www.indonesia.travel/id/id/travel-ideas/adventure/tempat-wisata-banyuwangi",
    infoDetail:
      "Taman Nasional Alas Purwo berisi ekosistem hutan dan savana serta satwa liar. Jalur menuju Pantai Plengkung (G-Land) berada di kawasannya; pengunjung disarankan memakai pemandu, mematuhi zonasi, dan menyiapkan perlengkapan hiking. Jam operasional, tiket, rute aktif, kondisi jalur, izin, transport, dan ketentuan kawasan perlu dikonfirmasi.",
    itinerary: [
      { time: "06:30", title: "Kumpul + perizinan", description: "Contoh check-in, peralatan, pengamanan diri, dan briefing pemandu." },
      { time: "08:00", title: "Hiking + eksplorasi", description: "Contoh kunjungan hutan/savana pada rute yang diizinkan." },
      { time: "10:30", title: "Observasi + istirahat", description: "Contoh pengamatan alam + jeda." },
      { time: "12:30", title: "Pulang", description: "Contoh turun rute + evaluasi kunjungan." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin rute aktif, pemandu, perizinan, kondisi jalur, dan transport yang jelas.", isSample: true },
    ],
    profile: {
      IP1: "26-40",
      IP3: "S1",
      IP4: "3-5 juta",
      IP5: "Tinggi",
      IP6: "Lama",
      IB1: "Sedang",
      IB2: "Lama",
      IB3: "Sering",
      IB4: "Banyak",
      IC1: "Mobile",
      IC2: "Sedang",
      IR1: "Grid",
      IR2: "Sedang",
      IR3: "Terang",
      IR4: "Breadcrumb",
    },
  },
  {
    key: "de_djawatan",
    name: "De Djawatan",
    area: "Desa Benculuk, Kecamatan Cluring, Banyuwangi",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/0/08/De_Djawatan_Benculuk_Forest%2C_Banyuwangi.jpg",
    imageAlt: "Foto hutan dan pohon besar di De Djawatan Banyuwangi",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:De_Djawatan_Benculuk_Forest,_Banyuwangi.jpg",
    category: "Hutan wisata",
    description: "Kawasan hutan dengan pohon trembesi raksasa dan pepohonan epifit; suasana rimbun kerap dibandingkan hutan fantasi.",
    highlights: ["Pohon trembesi raksasa", "Pepohonan epifit", "Fotografi alam"],
    practicalTip: "Gunakan sepatu nyaman dan patuhi penunjuk jalur; konfirmasi tiket serta jadwal kunjungan.",
    sourceUrl: "https://perhutani.co.id/de-djawatan-daya-tarik-harga-tiket-jam-buka-dan-rute",
    infoDetail:
      "De Djawatan adalah kawasan hutan wisata di Desa Benculuk, Kecamatan Cluring. Hutan ditumbuhi pohon trembesi raksasa berumur puluhan hingga ratusan tahun + pepohonan epifit; suasana rimbun kerap dibandingkan hutan fantasi. Sebagian sumber menyebut sekitar 805 pohon trembesi. Tiket, jam buka, rute aktif, parkir, toilet, pemandu, dan ketentuan pengelola perlu dikonfirmasi.",
    itinerary: [
      { time: "08:00", title: "Tiba + check-in", description: "Contoh check-in + peralatan." },
      { time: "08:30", title: "Masuk jalur hutan", description: "Contoh berjalan menurut penunjuk jalur." },
      { time: "10:30", title: "Pohon trembesi + epifit", description: "Contoh observasi pohon raksasa + tumbuhan epifit + foto." },
      { time: "11:30", title: "Istirahat", description: "Contoh jeda + sharing kunjungan." },
      { time: "12:00", title: "Pulang", description: "Contoh keluar jalur + pulang." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin jam buka, harga, rute, parkir, dan kondisi jalur yang pasti.", isSample: true },
    ],
    profile: {
      IP1: "18-25",
      IP3: "SMA/SMK",
      IP4: "1-3 juta",
      IP5: "Sedang",
      IP6: "Baru",
      IB1: "Tinggi",
      IB2: "Sedang",
      IB3: "Kadang",
      IB4: "Sedang",
      IC1: "Mobile",
      IC2: "Sedang",
      IR1: "Grid",
      IR2: "Sedang",
      IR3: "Hangat",
      IR4: "Bawah",
    },
  },
  {
    key: "desa_wisata_osing_kemiren",
    name: "Desa Wisata Osing Kemiren",
    area: "Kemiren, Banyuwangi",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/5/50/Aktivitas_Suku_Osing_Kemiren.jpg",
    imageAlt: "Foto aktivitas masyarakat Suku Osing di Kemiren",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Aktivitas_Suku_Osing_Kemiren.jpg",
    category: "Wisata budaya",
    description: "Desa wisata yang memperlihatkan kehidupan dan budaya masyarakat Osing.",
    highlights: ["Budaya Osing", "Kampung tradisional", "Pengalaman pedesaan"],
    practicalTip: "Hormati adat dan privasi warga; konfirmasi kegiatan budaya kepada pengelola.",
    sourceUrl: "https://injourney.id/media-publication/article/10-destinasi-banyuwangi-yang-wajib-dikunjungi-saat-liburan",
    infoDetail:
      "Desa Wisata Osing Kemiren memperlihatkan kehidupan + budaya masyarakat Suku Osing di kawasan tradisional. Kemiren disebut sebagai desa adat; informasi umum menyebut kegiatan seperti Barong Kemiren, Angklung Paglak, Barong Ider Bumi, dan kuliner/kerajinan lokal. Kegiatan, jadwal, biaya, transport, ketentuan privasi, dan adat yang berlaku harus dikonfirmasi pengelola + warga.",
    itinerary: [
      { time: "08:00", title: "Tiba di Kemiren", description: "Contoh check-in + kenalan dengan pengelola." },
      { time: "09:00", title: "Desa + budaya Osing", description: "Contoh kunjungan kawasan desa + pengenalan adat yang diizinkan." },
      { time: "10:30", title: "Kegiatan budaya", description: "Contoh kegiatan tradisional bila dijadwalkan + diizinkan, mis. Barong Kemiren." },
      { time: "11:30", title: "Makan / kerajinan", description: "Contoh jeda + kunjungan kuliner/kerajinan yang diizinkan." },
      { time: "12:30", title: "Pulang", description: "Contoh pulang + evaluasi kunjungan." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin jadwal kegiatan, informasi adat, izin foto, transport, dan harga dari pengelola.", isSample: true },
    ],
    profile: {
      IP1: "18-25",
      IP3: "SMA/SMK",
      IP4: "<1 juta",
      IP5: "Sedang",
      IP6: "Baru",
      IB1: "Rendah",
      IB2: "Cepat",
      IB3: "Sering",
      IB4: "Rendah",
      IC1: "Mobile",
      IC2: "Baik",
      IR1: "Grid",
      IR2: "Sedang",
      IR3: "Hangat",
      IR4: "Bawah",
    },
  },
  {
    key: "pantai_teluk_hijau",
    name: "Pantai Teluk Hijau",
    area: "Dusun Krajan, Desa Sarongan, Kecamatan Pesanggaran, Banyuwangi",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/a/ae/Teluk_Hijau_Beach%2C_Banyuwangi.jpg",
    imageAlt: "Foto pantai dan pasir di Pantai Teluk Hijau Banyuwangi",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Teluk_Hijau_Beach,_Banyuwangi.jpg",
    category: "Pantai",
    description: "Pantai di Banyuwangi dengan pasir putih, laut berwarna hijau, batu karang, dan suasana alam di pesisir selatan.",
    highlights: ["Pasir putih", "Laut hijau", "Batu karang"],
    practicalTip: "Periksa kondisi laut dan akses jalan; beberapa rute mengharuskan perahu.",
    sourceUrl: "https://discoverbanyuwangi.com/pantai-teluk-hijau",
    infoDetail:
      "Pantai Teluk Hijau (Green Bay) di Banyuwangi memiliki pasir putih, laut berwarna hijau, batu karang besar, dan pemandangan pesisir. Lokasi dalam katalog ini menyebut Dusun Krajan, Desa Sarongan, Kecamatan Pesanggaran; sebagian sumber menempatkannya di kawasan Taman Nasional Meru Betiri. Rute perahu/darat, jam akses, kondisi air + arus, tiket, transport, dan ketentuan kawasan perlu dikonfirmasi.",
    itinerary: [
      { time: "07:00", title: "Berangkat", description: "Contoh check-in + pengamanan diri." },
      { time: "09:00", title: "Menuju Teluk Hijau", description: "Contoh perjalanan darat + perahu bila diperlukan + kondisi memungkinkan." },
      { time: "10:30", title: "Pantai + batu karang", description: "Contoh observasi pasir, laut, dan batu karang dengan tepi aman." },
      { time: "11:30", title: "Snorkeling opsional", description: "Contoh aktivitas hanya bila kondisi air, arus, peralatan, dan pengawasan memungkinkan." },
      { time: "12:30", title: "Pulang", description: "Contoh perjalanan kembali + evaluasi." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin konfirmasi rute perahu/darat, kondisi laut, transport, dan ketentuan snorkeling.", isSample: true },
    ],
    profile: {
      IP1: "18-25",
      IP3: "S1",
      IP4: "1-3 juta",
      IP5: "Tinggi",
      IP6: "Baru",
      IB1: "Sedang",
      IB2: "Sedang",
      IB3: "Sering",
      IB4: "Sedang",
      IC1: "Mobile",
      IC2: "Baik",
      IR1: "Hero",
      IR2: "Sedang",
      IR3: "Terang",
      IR4: "Atas",
    },
  },
  {
    key: "pantai_boom_marina",
    name: "Pantai Boom (Marina Boom)",
    area: "Kelurahan Kampung Mandar, Kecamatan Banyuwangi, Banyuwangi",
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Sunset_marina_boom_banyuwangi.jpg?width=1280",
    imageAlt: "Foto senja di Pantai Boom/Marina Boom Banyuwangi",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Sunset_marina_boom_banyuwangi.jpg",
    category: "Pantai kota",
    description: "Pantai tepi kota Banyuwangi dengan kawasan Marina Boom, promenade, dan pemandangan Selat Bali.",
    highlights: ["Sunrise/senja Selat Bali", "Marina Boom", "Akses mudah dari kota"],
    practicalTip: "Cocok untuk kunjungan singkat; cek jam operasional kawasan dan kondisi cuaca pesisir.",
    sourceUrl: "https://www.indonesia.travel/gb/en/destination/java/east-java/banyuwangi/",
    infoDetail:
      "Pantai Boom berada dekat pusat Kota Banyuwangi dan dikenal sebagai ruang publik pesisir dengan kawasan Marina Boom. Pengunjung biasanya menikmati pemandangan Selat Bali, suasana pagi/senja, dan akses yang relatif mudah dari kota. Fasilitas, jam buka, tarif area tertentu, dan agenda kegiatan perlu dikonfirmasi pengelola setempat.",
    itinerary: [
      { time: "06:00", title: "Tiba di Pantai Boom", description: "Contoh menikmati suasana pagi dan panorama Selat Bali." },
      { time: "07:00", title: "Jalan di promenade", description: "Contoh menikmati area Marina Boom dan spot foto." },
      { time: "08:00", title: "Kuliner lokal", description: "Contoh sarapan/UMKM sekitar bila tersedia." },
      { time: "09:00", title: "Selesai", description: "Contoh lanjut ke destinasi kota lain." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin info parkir, jam buka, dan aktivitas yang tersedia di Marina Boom.", isSample: true },
    ],
    profile: {
      IP1: "18-25",
      IP3: "SMA/SMK",
      IP4: "<1 juta",
      IP5: "Tinggi",
      IP6: "Baru",
      IB1: "Rendah",
      IB2: "Cepat",
      IB3: "Sering",
      IB4: "Rendah",
      IC1: "Mobile",
      IC2: "Baik",
      IR1: "Grid",
      IR2: "Ringkas",
      IR3: "Terang",
      IR4: "Bawah",
    },
  },
  {
    key: "bangsring_underwater",
    name: "Bangsring Underwater (Bunder)",
    area: "Dusun Bangsring, Desa Bangsring, Kecamatan Wongsorejo, Banyuwangi",
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Bangsring_Banyuwangi.jpg?width=1280",
    imageAlt: "Foto kawasan Bangsring Banyuwangi",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Bangsring_Banyuwangi.jpg",
    category: "Bahari & konservasi",
    description: "Kawasan wisata bahari Bangsring dengan aktivitas snorkeling, rumah apung, dan konservasi laut.",
    highlights: ["Snorkeling", "Rumah apung", "Konservasi hiu/ikan"],
    practicalTip: "Gunakan operator resmi; ikuti aturan konservasi dan keselamatan laut.",
    sourceUrl: "https://bangsringunderwater.com/",
    infoDetail:
      "Bangsring Underwater (Bunder) di Bangsring, Wongsorejo, dikenal sebagai destinasi wisata bahari berbasis konservasi. Aktivitas yang umum ditawarkan antara lain snorkeling dan kunjungan rumah apung. Paket, harga, jadwal kapal, dan aturan interaksi satwa laut dapat berubah dan perlu dikonfirmasi pengelola resmi.",
    itinerary: [
      { time: "08:00", title: "Registrasi", description: "Contoh check-in dan briefing keselamatan." },
      { time: "09:00", title: "Snorkeling / rumah apung", description: "Contoh aktivitas laut sesuai kondisi cuaca." },
      { time: "11:00", title: "Edukasi konservasi", description: "Contoh pengenalan program konservasi setempat." },
      { time: "12:00", title: "Selesai", description: "Contoh kembali ke darat." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin konfirmasi paket snorkeling, perlengkapan, dan aturan konservasi.", isSample: true },
    ],
    profile: {
      IP1: "18-25",
      IP3: "S1",
      IP4: "1-3 juta",
      IP5: "Tinggi",
      IP6: "Baru",
      IB1: "Sedang",
      IB2: "Sedang",
      IB3: "Sering",
      IB4: "Sedang",
      IC1: "Mobile",
      IC2: "Baik",
      IR1: "Hero",
      IR2: "Sedang",
      IR3: "Terang",
      IR4: "Atas",
    },
  },
  {
    key: "pulau_tabuhan",
    name: "Pulau Tabuhan",
    area: "Perairan Bangsring, Kecamatan Wongsorejo, Banyuwangi",
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Pulau_Tabuhan_Banyuwangi.jpg?width=1280",
    imageAlt: "Foto Pulau Tabuhan Banyuwangi",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Pulau_Tabuhan_Banyuwangi.jpg",
    category: "Pulau & bahari",
    description: "Pulau kecil tak berpenghuni di Selat Bali yang populer untuk snorkeling, diving, dan wisata bahari.",
    highlights: ["Pulau tak berpenghuni", "Snorkeling/diving", "Air laut jernih (kondisional)"],
    practicalTip: "Berangkat dengan operator kapal resmi dan cek cuaca/ombak Selat Bali.",
    sourceUrl: "https://id.wikipedia.org/wiki/Pulau_Tabuhan",
    infoDetail:
      "Pulau Tabuhan berada di perairan Selat Bali dekat Bangsring, Wongsorejo. Pulau ini dikenal sebagai destinasi bahari untuk snorkeling, diving, dan kegiatan pantai. Karena tidak berpenghuni, fasilitas terbatas; kebutuhan logistik, izin, keselamatan, dan transportasi laut harus dipersiapkan bersama operator.",
    itinerary: [
      { time: "07:00", title: "Berangkat dari Bangsring", description: "Contoh penyeberangan dengan kapal sesuai kondisi laut." },
      { time: "08:00", title: "Eksplorasi pulau", description: "Contoh menikmati pantai dan area pasir." },
      { time: "09:30", title: "Snorkeling", description: "Contoh aktivitas bahari bila aman." },
      { time: "12:00", title: "Kembali", description: "Contoh kembali ke dermaga." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya perlu info sewa kapal, perlengkapan snorkeling, dan kondisi ombak.", isSample: true },
    ],
    profile: {
      IP1: "26-40",
      IP3: "S1",
      IP4: "3-7 juta",
      IP5: "Tinggi",
      IP6: "Lama",
      IB1: "Sedang",
      IB2: "Sedang",
      IB3: "Jarang",
      IB4: "Sedang",
      IC1: "Mobile",
      IC2: "Sedang",
      IR1: "Hero",
      IR2: "Sedang",
      IR3: "Terang",
      IR4: "Atas",
    },
  },
  {
    key: "grand_watudodol",
    name: "Grand Watudodol (GWD)",
    area: "Ketapang, Kecamatan Kalipuro, Banyuwangi",
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Watu_dodol.jpg?width=1280",
    imageAlt: "Foto kawasan Watudodol Banyuwangi",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Watu_dodol.jpg",
    category: "Pantai & ikon kota",
    description: "Kawasan wisata pesisir dekat Pelabuhan Ketapang dengan ikon batu besar, patung gandrung, dan panorama Selat Bali.",
    highlights: ["Ikon Watudodol", "Dekat Pelabuhan Ketapang", "Spot foto pesisir"],
    practicalTip: "Mudah dijangkau dari jalur Banyuwangi–Ketapang; perhatikan lalu lintas.",
    sourceUrl: "https://id.wikipedia.org/wiki/Pantai_Watudodol",
    infoDetail:
      "Grand Watudodol berada di sisi Selat Bali, tidak jauh dari Pelabuhan Ketapang. Kawasan ini dikenal dengan ikon batu dan ruang publik pesisir yang sering dipakai untuk singgah atau menikmati panorama laut. Ketersediaan fasilitas, event, dan tarif area tertentu perlu dikonfirmasi pengelola.",
    itinerary: [
      { time: "15:30", title: "Tiba di GWD", description: "Contoh singgah saat perjalanan Ketapang–Banyuwangi." },
      { time: "16:00", title: "Jelajah spot foto", description: "Contoh melihat ikon pesisir dan panorama Selat Bali." },
      { time: "17:30", title: "Senja", description: "Contoh menikmati senja bila cuaca mendukung." },
      { time: "18:00", title: "Selesai", description: "Contoh lanjut perjalanan." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin tahu area parkir, toilet, dan spot terbaik saat senja.", isSample: true },
    ],
    profile: {
      IP1: "26-40",
      IP3: "SMA/SMK",
      IP4: "1-3 juta",
      IP5: "Sedang",
      IP6: "Baru",
      IB1: "Rendah",
      IB2: "Cepat",
      IB3: "Kadang",
      IB4: "Rendah",
      IC1: "Mobile",
      IC2: "Baik",
      IR1: "Grid",
      IR2: "Ringkas",
      IR3: "Terang",
      IR4: "Bawah",
    },
  },
  {
    key: "air_terjun_jagir",
    name: "Air Terjun Jagir",
    area: "Desa Kampung Anyar, Kecamatan Glagah, Banyuwangi",
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Air_Terjun_Jagir_Banyuwangi1.jpg?width=1280",
    imageAlt: "Foto Air Terjun Jagir Banyuwangi",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Air_Terjun_Jagir_Banyuwangi1.jpg",
    category: "Air terjun",
    description: "Air terjun kembar di kawasan Kampung Anyar dengan suasana hutan dan akses relatif dekat dari kota.",
    highlights: ["Air terjun kembar", "Suasana sejuk", "Dekat dari kota"],
    practicalTip: "Gunakan alas kaki anti licin dan cek debit air saat musim hujan.",
    sourceUrl: "https://id.wikipedia.org/wiki/Air_Terjun_Jagir",
    infoDetail:
      "Air Terjun Jagir berada di Kampung Anyar, Glagah, Banyuwangi. Dikenal sebagai air terjun dengan aliran yang terbagi dan suasana alam yang sejuk. Akses relatif mudah dibanding air terjun pegunungan yang lebih jauh. Jam kunjung, keamanan jalur, dan kondisi debit air sebaiknya dikonfirmasi sebelum datang.",
    itinerary: [
      { time: "08:00", title: "Tiba di area parkir", description: "Contoh berjalan menuju air terjun." },
      { time: "08:30", title: "Menikmati air terjun", description: "Contoh foto dan menikmati suasana." },
      { time: "10:00", title: "Istirahat", description: "Contoh kuliner lokal di sekitar area." },
      { time: "11:00", title: "Pulang", description: "Contoh kembali ke kota." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin info kondisi jalur dan keamanan saat hujan.", isSample: true },
    ],
    profile: {
      IP1: "18-25",
      IP3: "SMA/SMK",
      IP4: "<1 juta",
      IP5: "Sedang",
      IP6: "Baru",
      IB1: "Rendah",
      IB2: "Cepat",
      IB3: "Kadang",
      IB4: "Rendah",
      IC1: "Mobile",
      IC2: "Sedang",
      IR1: "Grid",
      IR2: "Sedang",
      IR3: "Terang",
      IR4: "Bawah",
    },
  },
  {
    key: "air_terjun_telunjuk_raung",
    name: "Air Terjun Telunjuk Raung",
    area: "Sumber Asih, Desa Sumberarum, Kecamatan Songgon, Banyuwangi",
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Adventurous_journey_to_Telunjuk_Raung_waterfall.jpg?width=1280",
    imageAlt: "Foto perjalanan menuju Air Terjun Telunjuk Raung Banyuwangi",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Adventurous_journey_to_Telunjuk_Raung_waterfall.jpg",
    category: "Air terjun",
    description: "Air terjun di kaki Gunung Raung dengan aliran ramping dan suasana alam pegunungan yang sejuk.",
    highlights: ["Kaki Gunung Raung", "Suasana sejuk", "Trekking ringan-sedang"],
    practicalTip: "Cek cuaca pegunungan; jalur bisa licin saat hujan.",
    sourceUrl: "https://banyuwangitourism.com/destination/telunjuk-raung",
    infoDetail:
      "Air Terjun Telunjuk Raung berada di Sumberarum, Songgon, Banyuwangi, di kawasan kaki Gunung Raung. Air terjun ini dikenal dengan aliran yang jatuh lurus dan suasana alam yang masih asri. Pengunjung perlu menyesuaikan kondisi fisik dengan jalur menuju lokasi serta memantau cuaca.",
    itinerary: [
      { time: "08:00", title: "Tiba di area parkir", description: "Contoh briefing singkat dan mulai berjalan." },
      { time: "08:30", title: "Trekking ke air terjun", description: "Contoh menyusuri jalur alam." },
      { time: "09:30", title: "Menikmati air terjun", description: "Contoh istirahat dan foto." },
      { time: "11:00", title: "Kembali", description: "Contoh kembali ke parkir." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin tahu tingkat kesulitan jalur dan fasilitas dasar di lokasi.", isSample: true },
    ],
    profile: {
      IP1: "18-25",
      IP3: "S1",
      IP4: "<1 juta",
      IP5: "Sedang",
      IP6: "Baru",
      IB1: "Sedang",
      IB2: "Lama",
      IB3: "Kadang",
      IB4: "Sedang",
      IC1: "Mobile",
      IC2: "Lemah",
      IR1: "List",
      IR2: "Sedang",
      IR3: "Hangat",
      IR4: "Bawah",
    },
  },
  {
    key: "air_terjun_lider",
    name: "Air Terjun Lider",
    area: "Sumberarum, Kecamatan Songgon, Banyuwangi",
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Adventurous_journey_to_Telunjuk_Raung_waterfall.jpg?width=1280",
    imageAlt: "Foto jalur alam menuju air terjun di kawasan Songgon Banyuwangi (foto representatif kawasan)",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Adventurous_journey_to_Telunjuk_Raung_waterfall.jpg",
    category: "Air terjun",
    description: "Air terjun tinggi di kawasan hutan Songgon dengan jalur trekking yang menantang dan suasana alami.",
    highlights: ["Air terjun tinggi", "Trekking alam", "Suasana hutan"],
    practicalTip: "Butuh fisik cukup; gunakan pemandu lokal dan hindari saat debit tinggi.",
    sourceUrl: "https://banyuwangitourism.com/destination/air-terjun-lider",
    infoDetail:
      "Air Terjun Lider berada di Sumberarum, Songgon, Banyuwangi. Destinasi ini dikenal dengan air terjun tinggi dan jalur trekking menyusuri sungai/hutan. Karena medan cukup menantang, pengunjung disarankan mempersiapkan fisik, alas kaki yang sesuai, dan memantau kondisi cuaca.",
    itinerary: [
      { time: "07:30", title: "Tiba di pos", description: "Contoh registrasi dan persiapan trekking." },
      { time: "08:00", title: "Trekking", description: "Contoh perjalanan menuju air terjun dengan medan alam." },
      { time: "09:30", title: "Area air terjun", description: "Contoh menikmati panorama dan istirahat." },
      { time: "11:30", title: "Kembali", description: "Contoh kembali ke pos." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin info durasi trekking, pemandu, dan tingkat kesulitan jalur.", isSample: true },
    ],
    profile: {
      IP1: "18-25",
      IP3: "S1",
      IP4: "<1 juta",
      IP5: "Sedang",
      IP6: "Lama",
      IB1: "Tinggi",
      IB2: "Lama",
      IB3: "Jarang",
      IB4: "Tinggi",
      IC1: "Mobile",
      IC2: "Lemah",
      IR1: "List",
      IR2: "Besar",
      IR3: "Kontras tinggi",
      IR4: "Atas",
    },
  },
  {
    key: "pantai_wedi_ireng",
    name: "Pantai Wedi Ireng",
    area: "Dusun Pancer, Desa Sumberagung, Kecamatan Pesanggaran, Banyuwangi",
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Wedi_ireng_3,_righ_side.jpg?width=1280",
    imageAlt: "Foto Pantai Wedi Ireng Banyuwangi",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Wedi_ireng_3,_righ_side.jpg",
    category: "Pantai",
    description: "Pantai tersembunyi dengan perpaduan pasir putih dan pasir gelap, berjarak tidak jauh dari Pulau Merah.",
    highlights: ["Pasir putih-hitam", "Suasana tenang", "Dekat Pulau Merah"],
    practicalTip: "Akses bisa lewat jalur darat/laut tergantung kondisi; cek rute lokal.",
    sourceUrl: "https://en.wikipedia.org/wiki/Wedi_Ireng_Beach",
    infoDetail:
      "Pantai Wedi Ireng berada di Pancer, Pesanggaran, Banyuwangi. Nama Wedi Ireng merujuk pada pasir gelap yang muncul pada lapisan tertentu. Pantai ini relatif lebih tenang dibanding destinasi besar di sekitarnya. Akses, kondisi ombak, dan ketersediaan perahu lokal perlu dikonfirmasi sebelum berkunjung.",
    itinerary: [
      { time: "08:00", title: "Berangkat", description: "Contoh menuju Pancer dan lanjut ke Wedi Ireng." },
      { time: "09:30", title: "Tiba di pantai", description: "Contoh menikmati pantai dan panorama." },
      { time: "11:00", title: "Santai/foto", description: "Contoh aktivitas ringan di tepi pantai." },
      { time: "12:30", title: "Kembali", description: "Contoh kembali ke titik awal." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin konfirmasi rute paling aman dan opsi perahu dari Pancer.", isSample: true },
    ],
    profile: {
      IP1: "26-40",
      IP3: "S1",
      IP4: "1-3 juta",
      IP5: "Sedang",
      IP6: "Lama",
      IB1: "Rendah",
      IB2: "Lama",
      IB3: "Jarang",
      IB4: "Sedang",
      IC1: "Mobile",
      IC2: "Lemah",
      IR1: "Hero",
      IR2: "Sedang",
      IR3: "Hangat",
      IR4: "Atas",
    },
  },
  {
    key: "pantai_rajegwesi",
    name: "Pantai Rajegwesi",
    area: "Desa Sarongan, Kecamatan Pesanggaran, Banyuwangi",
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Batu_Beach,_Banyuwangi,_East_Java,_Indonesia.jpg?width=1280",
    imageAlt: "Foto pantai batu di pesisir selatan Banyuwangi dekat kawasan Meru Betiri",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Batu_Beach,_Banyuwangi,_East_Java,_Indonesia.jpg",
    category: "Pantai",
    description: "Pantai teluk berpasir cokelat di kawasan Meru Betiri dengan suasana alami dan nuansa perkampungan nelayan.",
    highlights: ["Teluk alami", "Nuansa nelayan", "Gerbang ke Meru Betiri"],
    practicalTip: "Jalan menuju lokasi cukup jauh; siapkan kendaraan dan logistik.",
    sourceUrl: "https://discoveryourindonesia.com/best-beaches-banyuwangi/",
    infoDetail:
      "Pantai Rajegwesi terletak di Sarongan, Pesanggaran, dan dikenal sebagai salah satu pintu wisata di kawasan Meru Betiri. Pantai ini memiliki karakter pasir gelap/cokelat dan suasana yang relatif tenang. Akses memerlukan perjalanan darat yang cukup panjang; kondisi jalan dan fasilitas perlu dicek sebelum berangkat.",
    itinerary: [
      { time: "07:00", title: "Perjalanan ke Rajegwesi", description: "Contoh perjalanan darat dari Banyuwangi." },
      { time: "10:00", title: "Tiba di pantai", description: "Contoh menikmati teluk dan suasana pesisir." },
      { time: "12:00", title: "Istirahat", description: "Contoh makan dan istirahat." },
      { time: "13:00", title: "Eksplorasi sekitar", description: "Contoh melihat area nelayan/perbukitan sekitar." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya perlu info kondisi jalan, penginapan terdekat, dan keamanan berenang.", isSample: true },
    ],
    profile: {
      IP1: "26-40",
      IP3: "SMA/SMK",
      IP4: "1-3 juta",
      IP5: "Rendah",
      IP6: "Lama",
      IB1: "Rendah",
      IB2: "Lama",
      IB3: "Jarang",
      IB4: "Rendah",
      IC1: "Mobile",
      IC2: "Lemah",
      IR1: "List",
      IR2: "Besar",
      IR3: "Hangat",
      IR4: "Bawah",
    },
  },
  {
    key: "pantai_sukamade",
    name: "Pantai Sukamade",
    area: "Dusun Sukamade, Desa Sarongan, Kecamatan Pesanggaran, Banyuwangi",
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Pantai_Sukamade.jpg?width=1280",
    imageAlt: "Foto Pantai Sukamade Banyuwangi",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Pantai_Sukamade.jpg",
    category: "Pantai & konservasi",
    description: "Pantai di kawasan TN Meru Betiri yang terkenal dengan konservasi penyu dan pengalaman alam terpencil.",
    highlights: ["Konservasi penyu", "Alam terpencil", "Kawasan Meru Betiri"],
    practicalTip: "Akses medan berat; gunakan jeep/transport lokal dan ikuti aturan kawasan konservasi.",
    sourceUrl: "https://merubetiri.id/",
    infoDetail:
      "Pantai Sukamade berada di kawasan Taman Nasional Meru Betiri dan dikenal dengan kegiatan konservasi penyu. Kunjungan biasanya memerlukan perencanaan transportasi dan waktu lebih panjang karena medan. Jadwal pelepasan/peneluran penyu, izin masuk, dan aturan kunjungan wajib mengikuti ketentuan pengelola TN Meru Betiri.",
    itinerary: [
      { time: "06:00", title: "Perjalanan ke Sukamade", description: "Contoh perjalanan dengan kendaraan yang sesuai medan." },
      { time: "12:00", title: "Tiba dan check-in", description: "Contoh registrasi sesuai ketentuan kawasan." },
      { time: "15:00", title: "Eksplorasi pantai", description: "Contoh menikmati pantai dengan menjaga jarak dari satwa." },
      { time: "20:00", title: "Edukasi penyu", description: "Contoh mengikuti program penyu bila tersedia dan sesuai aturan." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin konfirmasi izin, transport, dan jadwal kegiatan konservasi penyu.", isSample: true },
    ],
    profile: {
      IP1: "26-40",
      IP3: "S1",
      IP4: "3-7 juta",
      IP5: "Rendah",
      IP6: "Lama",
      IB1: "Tinggi",
      IB2: "Lama",
      IB3: "Jarang",
      IB4: "Tinggi",
      IC1: "Mobile",
      IC2: "Lemah",
      IR1: "List",
      IR2: "Besar",
      IR3: "Kontras tinggi",
      IR4: "Atas",
    },
  },
  {
    key: "pantai_cacalan",
    name: "Pantai Cacalan",
    area: "Lingkungan Sukowidi, Kelurahan Klatak, Kecamatan Kalipuro, Banyuwangi",
    imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Bangsring_Banyuwangi.jpg?width=1280",
    imageAlt: "Foto pesisir Banyuwangi di kawasan utara kota",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Bangsring_Banyuwangi.jpg",
    category: "Pantai",
    description: "Pantai dekat kota Banyuwangi dengan panorama Selat Bali, kuliner pesisir, dan aktivitas keluarga.",
    highlights: ["Dekat kota", "Panorama Selat Bali", "Kuliner & keluarga"],
    practicalTip: "Nyaman untuk kunjungan sore; cek fasilitas dan kebersihan area saat datang.",
    sourceUrl: "https://jadesta.kemenparekraf.go.id/desa/pantai_cacalan_banyuwangi",
    infoDetail:
      "Pantai Cacalan berada di Klatak, Kalipuro, tidak jauh dari pusat Banyuwangi. Destinasi ini dikelola bersama komunitas lokal dan menawarkan suasana pantai untuk rekreasi keluarga, kuliner, serta menikmati pemandangan Selat Bali. Jam buka, tarif, dan ketersediaan wahana dapat berubah.",
    itinerary: [
      { time: "15:30", title: "Tiba di pantai", description: "Contoh datang sore untuk suasana lebih nyaman." },
      { time: "16:00", title: "Santai di pantai", description: "Contoh menikmati angin pantai dan panorama." },
      { time: "17:30", title: "Kuliner", description: "Contoh mencoba kuliner lokal." },
      { time: "18:00", title: "Selesai", description: "Contoh pulang." },
    ],
    testimonials: [
      { author: "Contoh responden", role: "Prototipe · bukan ulasan nyata", quote: "Saya ingin info fasilitas keluarga, parkir, dan pilihan kuliner.", isSample: true },
    ],
    profile: {
      IP1: "26-40",
      IP3: "SMA/SMK",
      IP4: "1-3 juta",
      IP5: "Sedang",
      IP6: "Baru",
      IB1: "Rendah",
      IB2: "Cepat",
      IB3: "Sering",
      IB4: "Rendah",
      IC1: "Mobile",
      IC2: "Baik",
      IR1: "Grid",
      IR2: "Ringkas",
      IR3: "Terang",
      IR4: "Bawah",
    },
  },
] as const;

const DESTINATION_MAP = new Map(BANYUWANGI_DESTINATIONS.map((destination) => [destination.key, destination]));

/** 12 fitur aktif jalur Banyuwangi; Preferensi output tidak ikut klasifikasi. */
const BANYUWANGI_FEATURES = TOURISM_INPUT_INDICATORS.map((indicator) => indicator.code);

/** Nilai profil latih yang tidak ditimpa profil kelas. */
const DEFAULT_PROFILE: Record<string, string> = {
  IP1: "26-40",
  IP2: "Laki-laki",
  IP3: "S1",
  IP4: "1-3 juta",
  IP5: "Sedang",
  IP6: "Baru",
  IB1: "Sedang",
  IB2: "Sedang",
  IB3: "Kadang",
  IB4: "Sedang",
  IC1: "Mobile",
  IC2: "Sedang",
  IR1: "Grid",
  IR2: "Sedang",
  IR3: "Terang",
  IR4: "Atas",
};

function completeProfile(overrides: Record<string, string> = {}): FeatureVector {
  return Object.fromEntries(
    INDICATORS.map((indicator) => [
      indicator.code,
      overrides[indicator.code] ?? DEFAULT_PROFILE[indicator.code] ?? indicator.options[0] ?? "",
    ]),
  );
}

function makeTrainingRecords() {
  return BANYUWANGI_DESTINATIONS.map((destination) => ({
    features: completeProfile(destination.profile as Record<string, string> | undefined),
    label: destination.key,
  }));
}

let cachedModel: NBModel | null = null;

export function getBanyuwangiBayesModel(): NBModel {
  if (cachedModel) return cachedModel;

  const model = trainNaiveBayes(makeTrainingRecords(), {
    classes: BANYUWANGI_DESTINATIONS.map((destination) => destination.key),
    features: BANYUWANGI_FEATURES,
    alpha: 1,
    priorWeight: 1,
    priors: Object.fromEntries(
      BANYUWANGI_DESTINATIONS.map((destination) => [destination.key, 1 / BANYUWANGI_DESTINATIONS.length]),
    ),
  });

  // Semua nilai valid tiap indikator dikenali; nilai yang tidak punya count memakai Laplace smoothing.
  for (const indicator of INDICATORS.filter((item) => BANYUWANGI_FEATURES.includes(item.code))) {
    model.featureVocab[indicator.code] = [...indicator.options];
  }

  cachedModel = model;
  return model;
}

export interface TourismRecommendationResult {
  classKey: string;
  className: string;
  recommendation: string;
  destination: PublicTourismDestination;
  /** Seluruh destinasi katalog, terurut posterior Naive Bayes. */
  recommendations: TourismRecommendationItem[];
  /** Jumlah destinasi yang ditampilkan; seluruh katalog diurutkan posterior Naive Bayes. */
  recommendationCount: number;
  /** IR1–IR4 diturunkan dari `classKey` klasifikasi Naive Bayes. */
  derivedIndicators: TourismDerivedPreferences;
  confidence: number;
  probabilities: Record<string, number>;
  explanation: Array<{
    feature: string;
    label: string;
    value: string;
    pmi: number;
    likelihood: number;
    direction: "mendukung" | "menolak";
  }>;
  observedFeatures: number;
  totalFeatures: number;
  modelVersion: string;
}

/** Validasi 12 indikator input; Preferensi tidak diterima. */
export function validateTourismFeatures(raw: unknown): { ok: true; value: FeatureVector } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const source = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const value: FeatureVector = {};

  for (const indicator of TOURISM_INPUT_INDICATORS) {
    const selected = source[indicator.code];
    if (typeof selected !== "string" || selected.trim() === "") {
      errors.push(`${indicator.code} (${indicator.label}) wajib diisi.`);
      value[indicator.code] = null;
      continue;
    }
    if (!indicator.options.includes(selected)) {
      errors.push(`${indicator.code} (${indicator.label}) tidak memiliki pilihan "${selected}".`);
      value[indicator.code] = null;
      continue;
    }
    value[indicator.code] = selected;
  }

  return errors.length === 0 ? { ok: true, value } : { ok: false, errors };
}

function derivedPreferencesForClass(classKey: string): TourismDerivedPreferences {
  const destination = DESTINATION_MAP.get(classKey);
  const profile = completeProfile((destination?.profile ?? {}) as Record<string, string>);
  return {
    IR1: String(profile.IR1 ?? DEFAULT_PROFILE.IR1),
    IR2: String(profile.IR2 ?? DEFAULT_PROFILE.IR2),
    IR3: String(profile.IR3 ?? DEFAULT_PROFILE.IR3),
    IR4: String(profile.IR4 ?? DEFAULT_PROFILE.IR4),
  };
}

function toPublicDestination(destination: TourismDestination): PublicTourismDestination {
  return {
    key: destination.key,
    name: destination.name,
    area: destination.area,
    category: destination.category,
    description: destination.description,
    highlights: [...destination.highlights],
    practicalTip: destination.practicalTip,
    sourceUrl: destination.sourceUrl,
    infoDetail: destination.infoDetail,
    itinerary: destination.itinerary.map((item) => ({ ...item })),
    testimonials: destination.testimonials.map((item) => ({ ...item })),
    imageUrl: destination.imageUrl,
    imageAlt: destination.imageAlt,
    imageSourceUrl: destination.imageSourceUrl,
  };
}

function recommendationText(destination: TourismDestination): string {
  return (
    `Rekomendasi wisata Banyuwangi: ${destination.name}. ${destination.description} ` +
    `Lokasi: ${destination.area}.`
  );
}

/** Proses 12 indikator dengan Naive Bayes; hasilkan 4 preferensi + seluruh destinasi wisata Banyuwangi terurut posterior. */
export function recommendBanyuwangi(features: FeatureVector): TourismRecommendationResult {
  const prediction = predictNaiveBayes(getBanyuwangiBayesModel(), features, 0);
  const fallback = BANYUWANGI_DESTINATIONS[0];
  const destination = DESTINATION_MAP.get(prediction.classKey) ?? fallback;

  // Seluruh destinasi katalog diurutkan berdasarkan posterior Bayes, bukan dipotong.
  const recommendations: TourismRecommendationItem[] = Object.entries(prediction.probabilities)
    .sort((a, b) => b[1] - a[1])
    .flatMap(([classKey, probability], index) => {
      const item = DESTINATION_MAP.get(classKey);
      if (!item) return [];
      return [{
        ...toPublicDestination(item),
        classKey,
        className: item.name,
        probability,
        recommendation: recommendationText(item),
        rank: index + 1,
      }];
    });

  if (recommendations.length === 0) {
    recommendations.push({
      ...toPublicDestination(destination),
      classKey: destination.key,
      className: destination.name,
      probability: prediction.confidence,
      recommendation: recommendationText(destination),
      rank: 1,
    });
  }

  return {
    classKey: destination.key,
    className: destination.name,
    recommendation: recommendationText(destination),
    destination: toPublicDestination(destination),
    recommendations,
    recommendationCount: recommendations.length,
    derivedIndicators: derivedPreferencesForClass(destination.key),
    confidence: prediction.confidence,
    probabilities: prediction.probabilities,
    explanation: prediction.explanation.map((item) => ({
      ...item,
      label: INDICATOR_MAP[item.feature]?.label ?? item.feature,
    })),
    observedFeatures: prediction.observedFeatures,
    totalFeatures: BANYUWANGI_FEATURES.length,
    modelVersion: TOURISM_MODEL_VERSION,
  };
}
