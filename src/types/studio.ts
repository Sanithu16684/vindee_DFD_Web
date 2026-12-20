export type GarmentCategory =
  | "regular-tshirt"
  | "oversized-tshirt"
  | "hoodie"
  | string;

export type SilhouettePreset = "regular" | "oversized" | "hoodie";

export type PrintZoneSide = "front" | "back" | "left_sleeve" | "right_sleeve";

export type PricingMethod = "fixed" | "per_dimension" | "per_area";

export interface GarmentColor {
  id: string;
  name: string;
  hex: string;
}

export interface GarmentMaterialSettings {
  roughness: number;
  metalness: number;
  bumpScale: number;
  fabricWeave: "jersey" | "heavyweight" | "fleece";
}

export interface PrintZoneSurfaceMapping {
  /** Normalized position in garment local space for procedural/decal surface projection */
  center: [number, number, number];
  /** Physical curve radius on torso/sleeve so artwork conforms to 3D geometry */
  curveRadius: number;
  /** Surface width/height in 3D world units */
  meshWidth: number;
  meshHeight: number;
  /** Rotation Y in radians (0 = front, Math.PI = back, ±Math.PI/2 = sleeves) */
  rotationY: number;
  /** Optional tilt Z for sleeves */
  rotationZ?: number;
  /** Optional UV rect for production GLB texture compositing */
  uvRect: { uMin: number; uMax: number; vMin: number; vMax: number };
}

export interface PrintZoneConfig {
  id: string;
  garmentId: string;
  zoneKey: string;
  name: string;
  side: PrintZoneSide;
  maxWidthCm: number;
  maxHeightCm: number;
  surface: PrintZoneSurfaceMapping;
  pricingMethod: PricingMethod;
  fixedPrice: number | null;
  pricePerSqCm: number | null;
  pricePerCm: number | null;
}

export interface GarmentConfig {
  id: string;
  slug: string;
  name: string;
  category: GarmentCategory;
  description: string;
  glbModelPath: string | null;
  silhouettePreset: SilhouettePreset;
  colors: GarmentColor[];
  sizes: string[];
  styleOptions: string[];
  basePrice: number | null;
  currency: string;
  materialSettings: GarmentMaterialSettings;
  printZones: PrintZoneConfig[];
  isSamplePlaceholder: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface QuantityDiscountTier {
  minQty: number;
  discountPercent: number;
  label: string;
}

export interface PricingExtraOption {
  id: string;
  name: string;
  price: number;
}

export interface PricingSettings {
  currency: string;
  pricingEnabled: boolean;
  quantityTiers: QuantityDiscountTier[];
  extraOptions: PricingExtraOption[];
  recommendedPpi: number;
  warningPpi: number;
  updatedAt: string;
}

export interface ArtworkAsset {
  id: string;
  customerRef: string;
  originalFilename: string;
  mimeType: string;
  storageKey: string;
  url: string;
  rasterPreviewUrl?: string;
  fileSizeBytes: number;
  widthPx: number;
  heightPx: number;
  dpiMetadata: number | null;
  hasAlpha: boolean;
  createdAt: string;
}

export interface DesignLayer {
  id: string;
  artworkId: string;
  artworkUrl: string;
  artworkName: string;
  zoneKey: string;
  /** Normalized center X within print zone (-0.5 to 0.5, 0 = centered) */
  x: number;
  /** Normalized center Y within print zone (-0.5 to 0.5, 0 = centered) */
  y: number;
  /** Physical width in cm */
  widthCm: number;
  /** Physical height in cm */
  heightCm: number;
  /** Rotation in degrees (-180 to 180) */
  rotationDeg: number;
  locked: boolean;
  visible: boolean;
  zIndex: number;
  /** Cached pixel metadata for live quality checks */
  sourceWidthPx: number;
  sourceHeightPx: number;
  sourceHasAlpha: boolean;
  sourceMimeType: string;
  sourceDpiMetadata: number | null;
}

export type QualityStatus = "good" | "warning" | "low";

export interface LayerQualityIssue {
  code: string;
  severity: QualityStatus;
  message: string;
}

export interface LayerQualityReport {
  layerId: string;
  artworkName: string;
  zoneKey: string;
  status: QualityStatus;
  effectivePpiX: number;
  effectivePpiY: number;
  minEffectivePpi: number;
  widthCm: number;
  heightCm: number;
  widthIn: number;
  heightIn: number;
  hasTransparency: boolean;
  outOfBounds: boolean;
  issues: LayerQualityIssue[];
}

export interface DesignQualitySummary {
  overallStatus: QualityStatus;
  hasWarnings: boolean;
  hasLowQuality: boolean;
  recommendedPpi: number;
  warningPpi: number;
  layers: LayerQualityReport[];
}

export interface PricingLineItem {
  label: string;
  detail?: string;
  unitAmount: number;
  totalAmount: number;
}

export interface PricingBreakdown {
  configured: boolean;
  currency: string;
  quantity: number;
  garmentUnitPrice: number | null;
  printChargesPerUnit: number;
  extrasPerUnit: number;
  subtotalPerUnit: number | null;
  discountPercent: number;
  discountTierLabel: string | null;
  discountAmountTotal: number;
  grandTotal: number | null;
  lineItems: PricingLineItem[];
  note: string;
}

export interface SavedDesignRecord {
  id: string;
  customerRef: string;
  name: string;
  garmentId: string;
  colorId: string;
  size: string;
  styleOption: string;
  quantity: number;
  selectedExtras: string[];
  layers: DesignLayer[];
  previewImageUrl: string | null;
  pricingSnapshot: PricingBreakdown | null;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus =
  | "pending_review"
  | "confirmed"
  | "in_production"
  | "completed"
  | "cancelled";

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerRef: string;
  customerName: string;
  customerContact: string;
  customerEmail: string;
  notes: string;
  designId: string | null;
  garmentId: string;
  garmentName: string;
  colorId: string;
  colorName: string;
  size: string;
  styleOption: string;
  quantity: number;
  layers: DesignLayer[];
  previewImageUrl: string | null;
  qualityWarningsAcknowledged: boolean;
  qualitySummary: DesignQualitySummary;
  pricingSnapshot: PricingBreakdown;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export type CameraPreset =
  | "front"
  | "back"
  | "left_sleeve"
  | "right_sleeve"
  | "orbit360"
  | "closeup";
