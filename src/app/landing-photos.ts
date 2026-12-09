/**
 * Photos of real Philippine small businesses from Wikimedia Commons, used on the landing page.
 * Every one needs its credit shown (CC BY / CC BY-SA); the page renders them from this list.
 * These stores are not Hanapp partners: never caption them as customers or testimonials.
 */
export type LandingPhoto = {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** Where it is, shown on the photo's cardboard caption. */
  place: string;
  author: string;
  license: "CC BY 2.0" | "CC BY-SA 4.0";
  sourceUrl: string;
  /** CSS object-position that keeps the subject in frame when cropped. */
  focus?: string;
};

const LICENSE_URL: Record<LandingPhoto["license"], string> = {
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
};
export const licenseUrl = (p: LandingPhoto) => LICENSE_URL[p.license];

export const PHOTOS = {
  kiosk: {
    src: "/landing/kiosk.jpg",
    width: 1800,
    height: 1371,
    alt: "A customer buying from a small sari-sari kiosk stocked with snacks, sachets and cold drinks",
    place: "JJ Marketplace",
    author: "PaulGorduiz106",
    license: "CC BY-SA 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:A_sari-sari_store_at_JJ_Marketplace_(2023-10-27).jpg",
  },
  storeCat: {
    src: "/landing/store-cat.jpg",
    width: 1800,
    height: 1350,
    alt: "A cat sitting in the grille window of a sari-sari store",
    place: "Sari-sari window",
    author: "Aerous",
    license: "CC BY-SA 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Cat_on_a_sari-sari_store.jpg",
  },
  caviteOwners: {
    src: "/landing/cavite-owners.jpg",
    width: 1600,
    height: 1067,
    alt: "Two women behind the counter of a sari-sari store lined with detergent and snack packs",
    place: "Sari-sari store, Cavite",
    focus: "50% 45%",
    author: "Glen from United States",
    license: "CC BY 2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Sari-Sari_Store_Cavite.jpg",
  },
  plantSeller: {
    src: "/landing/plant-seller.jpg",
    width: 1800,
    height: 1428,
    alt: "A market vendor watering trays of vegetable seedlings for sale",
    place: "Seedling seller, Bulacan",
    focus: "28% 12%",
    author: "FBenjr123",
    license: "CC BY-SA 4.0",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Bulake%C3%B1a_vegetable_market_vendor_watering_vegetable_seedling_for_sale_06.jpg",
  },
  bakery: {
    src: "/landing/bakery.jpg",
    width: 1800,
    height: 1350,
    alt: "Glass cases of fresh bread at a sari-sari bakery hung with snack packs",
    place: "Bakery and sari-sari",
    author: "Zirconaut",
    license: "CC BY-SA 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Sari-Sari_Bakery_Store_Philippines.jpg",
  },
  riceStore: {
    src: "/landing/rice-store.jpg",
    width: 1800,
    height: 1201,
    alt: "Sacks of rice with handwritten price cards at a store counter",
    place: "Sari-sari store, Baao",
    author: "MarvinBikolano",
    license: "CC BY-SA 4.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Sari-sari_store_in_baao.JPG",
  },
  samalStore: {
    src: "/landing/samal-store.jpg",
    width: 1800,
    height: 1350,
    alt: "A neighborhood store with vegetables on the counter and sachets hanging from the roof",
    place: "Neighborhood store, Samal",
    author: "Burgermac from Pornichet, France",
    license: "CC BY 2.0",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Sari-Sari_Store_Samal_Davao.jpg",
  },
} satisfies Record<string, LandingPhoto>;
