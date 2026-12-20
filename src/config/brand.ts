export interface BrandConfig {
  name: string;
  taglinePrimary: string;
  taglineSecondary: string;
  industry: string;
  contact: {
    /** Set your verified WhatsApp number in international format without '+' (e.g. "94771234567"). Leave empty until verified. */
    whatsappNumber: string;
    /** Display phone number once verified by the business. */
    telephoneDisplay: string;
    /** Verified Facebook page URL. */
    facebookUrl: string;
    /** Verified Instagram profile URL (leave empty if not applicable). */
    instagramUrl: string;
    /** Verified studio / business address (leave empty if not supplied). */
    address: string;
  };
}

export const BRAND: BrandConfig = {
  name: "VEE N DEE",
  taglinePrimary: "YOUR DESIGN. YOUR STYLE.",
  taglineSecondary: "WEAR YOUR CREATIVITY.",
  industry: "DTF T-Shirt Printing & Custom Apparel",
  contact: {
    whatsappNumber: "",
    telephoneDisplay: "Contact number to be added",
    facebookUrl: "",
    instagramUrl: "",
    address: "",
  },
};

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  const digits = BRAND.contact.whatsappNumber.replace(/\D/g, "");
  if (digits.length > 0) {
    return `https://wa.me/${digits}?text=${encoded}`;
  }
  // Functional WhatsApp share link when business number is not yet configured
  return `https://wa.me/?text=${encoded}`;
}

export type CollectionCategory =
  | "All"
  | "New Arrivals"
  | "Graphic T-Shirts"
  | "Custom T-Shirts"
  | "Oversized T-Shirts"
  | "Personalized Designs";

export interface ProductItem {
  id: string;
  name: string;
  category: Exclude<CollectionCategory, "All">;
  isPlaceholder: boolean;
  priceLabel: string;
  sizes: string[];
  colors: { name: string; hex: string }[];
  details: string;
  mediaType: "image" | "video";
  mediaSrc: string;
  posterSrc?: string;
  badge?: string;
}

/**
 * Sample Showcase Items — clearly identified placeholders until real VEE N DEE
 * inventory, product photography, and verified pricing are supplied.
 */
export const SAMPLE_PRODUCTS: ProductItem[] = [
  {
    id: "vnd-sample-01",
    name: "Discipline / Destiny Graphic Tee",
    category: "Graphic T-Shirts",
    isPlaceholder: true,
    priceLabel: "Enquire for Price",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Obsidian Black", hex: "#121212" },
      { name: "Charcoal", hex: "#2A2A2A" },
    ],
    details:
      "Sample showcase featuring bold Japanese-inspired streetwear DTF graphic artwork on a matte black silhouette.",
    mediaType: "video",
    mediaSrc: "/media/hero-rotation.mp4#t=0.2",
    badge: "Sample Showcase",
  },
  {
    id: "vnd-sample-02",
    name: "Chromatic Wolf DTF Tee",
    category: "New Arrivals",
    isPlaceholder: true,
    priceLabel: "Enquire for Price",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Heather Charcoal", hex: "#2E2F31" },
      { name: "Jet Black", hex: "#0D0D0D" },
    ],
    details:
      "Sample showcase highlighting multi-color DTF heat-transfer artwork with fine splatter gradients on dark cotton.",
    mediaType: "video",
    mediaSrc: "/media/dtf-transfer.mp4#t=0.5",
    badge: "Sample Showcase",
  },
  {
    id: "vnd-sample-03",
    name: "Prism Ornate Streetwear Tee",
    category: "Oversized T-Shirts",
    isPlaceholder: true,
    priceLabel: "Enquire for Price",
    sizes: ["M", "L", "XL", "XXL"],
    colors: [
      { name: "Warm Cream", hex: "#EAE3D5" },
      { name: "Bone White", hex: "#F5F2EC" },
    ],
    details:
      "Sample showcase demonstrating sharp edge definition and vivid pigment saturation on cream knit fabric.",
    mediaType: "video",
    mediaSrc: "/media/macro-fabric.mp4#t=0.8",
    badge: "Sample Showcase",
  },
  {
    id: "vnd-sample-04",
    name: "Discipline Back-Print Oversized Tee",
    category: "Oversized T-Shirts",
    isPlaceholder: true,
    priceLabel: "Enquire for Price",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Matte Black", hex: "#141414" },
      { name: "Off White", hex: "#F5F2EC" },
    ],
    details:
      "Sample showcase featuring full-back statement typography and layered red/white DTF illustration.",
    mediaType: "video",
    mediaSrc: "/media/hero-rotation.mp4#t=3.0",
    badge: "Sample Showcase",
  },
  {
    id: "vnd-sample-05",
    name: "Your Custom Artwork Tee",
    category: "Custom T-Shirts",
    isPlaceholder: true,
    priceLabel: "Custom Quote",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Obsidian Black", hex: "#111111" },
      { name: "Warm Cream", hex: "#F5F2EC" },
      { name: "Slate Grey", hex: "#3A3A3A" },
      { name: "Sand Gold", hex: "#D2A45D" },
    ],
    details:
      "Upload your own illustration, logo, or graphic idea. Printed to order via VEE N DEE custom DTF printing.",
    mediaType: "video",
    mediaSrc: "/media/hero-rotation.mp4#t=1.2",
    badge: "Custom Order",
  },
  {
    id: "vnd-sample-06",
    name: "Personalized Streetwear Edition",
    category: "Personalized Designs",
    isPlaceholder: true,
    priceLabel: "Custom Quote",
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Matte Black", hex: "#111111" },
      { name: "Heather Charcoal", hex: "#2E2F31" },
      { name: "Warm Cream", hex: "#F5F2EC" },
    ],
    details:
      "One-of-one personalized T-shirt tailored with custom names, dates, artwork, or graphic concepts.",
    mediaType: "video",
    mediaSrc: "/media/dtf-transfer.mp4#t=2.0",
    badge: "Personalized",
  },
];

export const COLLECTION_CATEGORIES: CollectionCategory[] = [
  "All",
  "New Arrivals",
  "Graphic T-Shirts",
  "Custom T-Shirts",
  "Oversized T-Shirts",
  "Personalized Designs",
];
