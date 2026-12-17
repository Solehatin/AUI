export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  reviews: number;
  shortDescription: string;
  description: string;
  emoji: string;
  accent: string;
  seller: string;
  location: string;
}

export const PRODUCTS: readonly Product[] = [
  {
    id: "p-batik-gajah-oling",
    slug: "batik-gajah-oling",
    name: "Batik Gajah Oling",
    category: "Batik",
    price: 285000,
    rating: 4.8,
    reviews: 124,
    shortDescription: "Motif khas Banyuwangi dengan pewarna alami.",
    description:
      "Batik tulis dengan motif Gajah Oling, salah satu ikon budaya Banyuwangi. Dibuat oleh perajin lokal menggunakan pewarna alami dan kain katun primisima. Cocok untuk kemeja, selendang, atau koleksi.",
    emoji: "🧵",
    accent: "#0f766e",
    seller: "Batik Sekar Jagad",
    location: "Banyuwangi",
  },
  {
    id: "p-kopi-ijen",
    slug: "kopi-arabika-ijen",
    name: "Kopi Arabika Ijen",
    category: "Kopi",
    price: 85000,
    rating: 4.9,
    reviews: 312,
    shortDescription: "Arabika single origin dari lereng Gunung Ijen.",
    description:
      "Biji kopi arabika yang ditanam di lereng Gunung Ijen, disangrai medium untuk menghasilkan aroma fruity dan keasaman seimbang. Tersedia dalam kemasan 250 gram biji atau bubuk.",
    emoji: "☕",
    accent: "#92400e",
    seller: "Kopi Ijen Lestari",
    location: "Licin, Banyuwangi",
  },
  {
    id: "p-madu-ijen",
    slug: "madu-hutan-ijen",
    name: "Madu Hutan Ijen",
    category: "Madu",
    price: 120000,
    rating: 4.7,
    reviews: 89,
    shortDescription: "Madu hutan murni dari kawasan Taman Nasional Ijen.",
    description:
      "Madu hutan dipanen secara berkelanjutan oleh kelompok tani hutan. Tekstur kental, aroma floral, dan rasa manis alami. Dikemas dalam botol kaca 500 ml.",
    emoji: "🍯",
    accent: "#b45309",
    seller: "Kelompok Tani Ijen",
    location: "Sempol, Banyuwangi",
  },
  {
    id: "p-keripik-talas",
    slug: "keripik-talas",
    name: "Keripik Talas Pedas",
    category: "Makanan",
    price: 25000,
    rating: 4.6,
    reviews: 201,
    shortDescription: "Renyah, pedas, cocok untuk oleh-oleh.",
    description:
      "Keripik talas yang diiris tipis dan digoreng renyah, dibumbui cabai khas Banyuwangi. Tanpa pengawet, dikemas dalam standing pouch 150 gram.",
    emoji: "🌶️",
    accent: "#b91c1c",
    seller: "Dapur Bu Sri",
    location: "Rogojampi, Banyuwangi",
  },
  {
    id: "p-tas-pandan",
    slug: "tas-anyaman-pandan",
    name: "Tas Anyaman Pandan",
    category: "Kriya",
    price: 165000,
    rating: 4.8,
    reviews: 67,
    shortDescription: "Anyaman tangan dengan motif tradisional.",
    description:
      "Tas anyaman pandan buatan tangan perajin perempuan Banyuwangi. Ringan, kuat, dan dilengkapi lapisan kain batik. Setiap tas memiliki variasi motif yang unik.",
    emoji: "👜",
    accent: "#15803d",
    seller: "Kriya Pandan Asri",
    location: "Glenmore, Banyuwangi",
  },
  {
    id: "p-sambal-bawang",
    slug: "sambal-bawang",
    name: "Sambal Bawang Botol",
    category: "Makanan",
    price: 35000,
    rating: 4.5,
    reviews: 154,
    shortDescription: "Sambal bawang segar dalam botol kaca.",
    description:
      "Sambal bawang dengan cabai merah, bawang putih, dan minyak kelapa. Dibuat dalam batch kecil tanpa pengawet. Cocok untuk nasi, telur, atau lauk sehari-hari.",
    emoji: "🫙",
    accent: "#c2410c",
    seller: "Sambal Mbak Yuni",
    location: "Banyuwangi Kota",
  },
  {
    id: "p-teh-herbal",
    slug: "teh-herbal-banyuwangi",
    name: "Teh Herbal Banyuwangi",
    category: "Minuman",
    price: 45000,
    rating: 4.4,
    reviews: 76,
    shortDescription: "Campuran teh, jahe, dan serai lokal.",
    description:
      "Teh herbal dengan daun teh lokal, jahe emprit, dan serai. Dikemas dalam 20 kantong celup yang praktis. Nikmat diseduh hangat maupun dingin.",
    emoji: "🍵",
    accent: "#4d7c0f",
    seller: "Rumah Herbal Osing",
    location: "Banyuwangi",
  },
  {
    id: "p-souvenir-osing",
    slug: "souvenir-osing",
    name: "Paket Souvenir Osing",
    category: "Souvenir",
    price: 75000,
    rating: 4.6,
    reviews: 58,
    shortDescription: "Paket kecil berisi kopi, madu, dan gantungan kunci.",
    description:
      "Paket souvenir berisi kopi Ijen 50 gram, madu sachet, dan gantungan kunci motif Osing. Cocok untuk oleh-oleh keluarga atau tamu.",
    emoji: "🎁",
    accent: "#7c3aed",
    seller: "Osing Souvenir",
    location: "Banyuwangi",
  },
] as const;

export const PRODUCT_CATEGORIES = Array.from(new Set(PRODUCTS.map((product) => product.category)));

export function getProduct(slug: string) {
  return PRODUCTS.find((product) => product.slug === slug);
}
