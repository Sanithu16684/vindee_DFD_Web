import { GarmentConfig, PricingSettings, PrintZoneConfig } from "@/types/studio";

const NOW = "2026-01-01T00:00:00.000Z";

function createStandardZones(
  garmentId: string,
  preset: "regular" | "oversized" | "hoodie"
): PrintZoneConfig[] {
  const isHoodie = preset === "hoodie";
  const isOversized = preset === "oversized";
  const torsoRadius = isHoodie ? 0.56 : isOversized ? 0.54 : 0.49;
  const frontW = isOversized ? 34 : 30;
  const frontH = isHoodie ? 30 : isOversized ? 44 : 40;
  const frontY = isHoodie ? 0.24 : 0.14;

  const zones: PrintZoneConfig[] = [
    {
      id: `${garmentId}_front_center`,
      garmentId,
      zoneKey: "front_center",
      name: "Front Center",
      side: "front",
      maxWidthCm: frontW,
      maxHeightCm: frontH,
      surface: {
        center: [0, frontY, torsoRadius],
        curveRadius: torsoRadius,
        meshWidth: isOversized ? 0.62 : 0.54,
        meshHeight: isHoodie ? 0.52 : 0.68,
        rotationY: 0,
        uvRect: { uMin: 0.15, uMax: 0.85, vMin: 0.2, vMax: 0.85 },
      },
      pricingMethod: "per_area",
      fixedPrice: 8,
      pricePerSqCm: 0.012,
      pricePerCm: 0.25,
    },
    {
      id: `${garmentId}_left_chest`,
      garmentId,
      zoneKey: "left_chest",
      name: "Left Chest",
      side: "front",
      maxWidthCm: 11,
      maxHeightCm: 11,
      surface: {
        center: [0.17, 0.34, torsoRadius * 0.96],
        curveRadius: torsoRadius,
        meshWidth: 0.2,
        meshHeight: 0.2,
        rotationY: 0.28,
        uvRect: { uMin: 0.56, uMax: 0.78, vMin: 0.62, vMax: 0.82 },
      },
      pricingMethod: "fixed",
      fixedPrice: 4.5,
      pricePerSqCm: 0.015,
      pricePerCm: 0.2,
    },
    {
      id: `${garmentId}_right_chest`,
      garmentId,
      zoneKey: "right_chest",
      name: "Right Chest",
      side: "front",
      maxWidthCm: 11,
      maxHeightCm: 11,
      surface: {
        center: [-0.17, 0.34, torsoRadius * 0.96],
        curveRadius: torsoRadius,
        meshWidth: 0.2,
        meshHeight: 0.2,
        rotationY: -0.28,
        uvRect: { uMin: 0.22, uMax: 0.44, vMin: 0.62, vMax: 0.82 },
      },
      pricingMethod: "fixed",
      fixedPrice: 4.5,
      pricePerSqCm: 0.015,
      pricePerCm: 0.2,
    },
    {
      id: `${garmentId}_full_back`,
      garmentId,
      zoneKey: "full_back",
      name: "Full Back",
      side: "back",
      maxWidthCm: isOversized ? 36 : 32,
      maxHeightCm: isOversized ? 46 : 42,
      surface: {
        center: [0, 0.14, -torsoRadius],
        curveRadius: torsoRadius,
        meshWidth: isOversized ? 0.64 : 0.56,
        meshHeight: 0.72,
        rotationY: Math.PI,
        uvRect: { uMin: 0.14, uMax: 0.86, vMin: 0.16, vMax: 0.86 },
      },
      pricingMethod: "per_area",
      fixedPrice: 10,
      pricePerSqCm: 0.012,
      pricePerCm: 0.28,
    },
    {
      id: `${garmentId}_upper_back`,
      garmentId,
      zoneKey: "upper_back",
      name: "Upper Back",
      side: "back",
      maxWidthCm: 28,
      maxHeightCm: 14,
      surface: {
        center: [0, 0.42, -torsoRadius * 0.97],
        curveRadius: torsoRadius,
        meshWidth: 0.48,
        meshHeight: 0.24,
        rotationY: Math.PI,
        uvRect: { uMin: 0.22, uMax: 0.78, vMin: 0.68, vMax: 0.88 },
      },
      pricingMethod: "fixed",
      fixedPrice: 5.5,
      pricePerSqCm: 0.014,
      pricePerCm: 0.22,
    },
    {
      id: `${garmentId}_left_sleeve`,
      garmentId,
      zoneKey: "left_sleeve",
      name: "Left Sleeve",
      side: "left_sleeve",
      maxWidthCm: 10,
      maxHeightCm: 10,
      surface: {
        center: [isOversized ? 0.86 : 0.77, 0.34, 0],
        curveRadius: 0.22,
        meshWidth: 0.19,
        meshHeight: 0.19,
        rotationY: Math.PI / 2,
        rotationZ: 0.48,
        uvRect: { uMin: 0.2, uMax: 0.8, vMin: 0.2, vMax: 0.8 },
      },
      pricingMethod: "fixed",
      fixedPrice: 4,
      pricePerSqCm: 0.015,
      pricePerCm: 0.2,
    },
    {
      id: `${garmentId}_right_sleeve`,
      garmentId,
      zoneKey: "right_sleeve",
      name: "Right Sleeve",
      side: "right_sleeve",
      maxWidthCm: 10,
      maxHeightCm: 10,
      surface: {
        center: [isOversized ? -0.86 : -0.77, 0.34, 0],
        curveRadius: 0.22,
        meshWidth: 0.19,
        meshHeight: 0.19,
        rotationY: -Math.PI / 2,
        rotationZ: -0.48,
        uvRect: { uMin: 0.2, uMax: 0.8, vMin: 0.2, vMax: 0.8 },
      },
      pricingMethod: "fixed",
      fixedPrice: 4,
      pricePerSqCm: 0.015,
      pricePerCm: 0.2,
    },
  ];

  // Hoodies do not support upper_back (covered by hood) to test zone compatibility warnings
  if (isHoodie) {
    return zones.filter((z) => z.zoneKey !== "upper_back");
  }
  return zones;
}

/**
 * Clearly labelled SAMPLE development catalogue.
 * Replace via /admin or database seed with real Vee N Dee products, colors, sizes, and verified pricing.
 */
export const SEED_GARMENTS: GarmentConfig[] = [
  {
    id: "garment-regular-tee",
    slug: "regular-tshirt-sample",
    name: "Regular Fit T-Shirt (Sample)",
    category: "regular-tshirt",
    description:
      "3D Regular Fit T-Shirt model with front, chest, back, and sleeve print zones. Update product details and verified pricing in Admin.",
    glbModelPath: "/models/regular_fit_tshirt.glb",
    silhouettePreset: "regular",
    colors: [
      { id: "obsidian", name: "Obsidian Black", hex: "#141414" },
      { id: "charcoal", name: "Studio Charcoal", hex: "#2D2F33" },
      { id: "cream", name: "Warm Cream", hex: "#EFEADF" },
      { id: "pure-white", name: "Pure White", hex: "#F7F7F7" },
      { id: "sand-gold", name: "Sand Gold", hex: "#C8A464" },
      { id: "deep-navy", name: "Deep Navy", hex: "#1C2434" },
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    styleOptions: ["Standard Crew Neck", "Ribbed Collar"],
    basePrice: 18,
    currency: "USD",
    materialSettings: {
      roughness: 0.86,
      metalness: 0.02,
      bumpScale: 0.018,
      fabricWeave: "jersey",
    },
    printZones: createStandardZones("garment-regular-tee", "regular"),
    isSamplePlaceholder: true,
    active: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "garment-oversized-tee",
    slug: "oversized-tshirt-sample",
    name: "Oversized Streetwear T-Shirt (Sample)",
    category: "oversized-tshirt",
    description:
      "3D Oversized T-Shirt model configured with expanded streetwear print zones. Update product details & verified pricing in Admin.",
    glbModelPath: "/models/oversized_tshirt.glb",
    silhouettePreset: "oversized",
    colors: [
      { id: "obsidian", name: "Obsidian Black", hex: "#121212" },
      { id: "washed-slate", name: "Washed Slate", hex: "#3A3C40" },
      { id: "bone", name: "Bone Off-White", hex: "#EAE4D8" },
      { id: "forest", name: "Deep Forest", hex: "#1E2D24" },
      { id: "burgundy", name: "Oxblood", hex: "#431C22" },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    styleOptions: ["Drop Shoulder", "Boxy Cut"],
    basePrice: 24,
    currency: "USD",
    materialSettings: {
      roughness: 0.9,
      metalness: 0.02,
      bumpScale: 0.024,
      fabricWeave: "heavyweight",
    },
    printZones: createStandardZones("garment-oversized-tee", "oversized"),
    isSamplePlaceholder: true,
    active: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "garment-studio-hoodie",
    slug: "studio-hoodie-sample",
    name: "Heavyweight Studio Hoodie (Sample)",
    category: "hoodie",
    description:
      "3D Pullover Hoodie model with front, chest, back, and sleeve print zones (Upper Back disabled where hood rests). Update pricing in Admin.",
    glbModelPath: "/models/hoodie.glb",
    silhouettePreset: "hoodie",
    colors: [
      { id: "obsidian", name: "Obsidian Black", hex: "#131313" },
      { id: "heather-grey", name: "Heather Ash", hex: "#6B6E73" },
      { id: "cream", name: "Warm Cream", hex: "#EAE3D5" },
      { id: "espresso", name: "Dark Espresso", hex: "#2C221E" },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    styleOptions: ["Pullover with Pouch", "Heavy Rib Cuffs"],
    basePrice: 42,
    currency: "USD",
    materialSettings: {
      roughness: 0.93,
      metalness: 0.01,
      bumpScale: 0.03,
      fabricWeave: "fleece",
    },
    printZones: createStandardZones("garment-studio-hoodie", "hoodie"),
    isSamplePlaceholder: true,
    active: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export const SEED_PRICING_SETTINGS: PricingSettings = {
  currency: "USD",
  pricingEnabled: true,
  quantityTiers: [
    { minQty: 10, discountPercent: 10, label: "10+ Units (Sample Tier)" },
    { minQty: 25, discountPercent: 18, label: "25+ Units (Sample Tier)" },
    { minQty: 50, discountPercent: 25, label: "50+ Units (Sample Tier)" },
  ],
  extraOptions: [
    { id: "inside-neck-label", name: "Custom Inside Neck Print (Sample)", price: 3.0 },
    { id: "individual-polybag", name: "Individual Fold & Bag (Sample)", price: 1.5 },
  ],
  recommendedPpi: 300,
  warningPpi: 150,
  updatedAt: NOW,
};
