import {
  DesignLayer,
  GarmentConfig,
  PricingBreakdown,
  PricingLineItem,
  PricingSettings,
  PrintZoneConfig,
} from "@/types/studio";

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function computeZoneCharge(
  zone: PrintZoneConfig,
  layersInZone: DesignLayer[]
): { amount: number | null; detail: string } {
  // Compute bounding physical print area/dimensions across layers in this zone
  const maxWidth = Math.min(
    zone.maxWidthCm,
    Math.max(...layersInZone.map((l) => l.widthCm))
  );
  const maxHeight = Math.min(
    zone.maxHeightCm,
    Math.max(...layersInZone.map((l) => l.heightCm))
  );
  const areaSqCm = round2(maxWidth * maxHeight);

  if (zone.pricingMethod === "fixed") {
    if (zone.fixedPrice === null || zone.fixedPrice === undefined) {
      return { amount: null, detail: "Fixed zone rate not configured" };
    }
    return {
      amount: round2(zone.fixedPrice),
      detail: `Fixed ${zone.name} print rate`,
    };
  }

  if (zone.pricingMethod === "per_dimension") {
    if (zone.pricePerCm === null || zone.pricePerCm === undefined) {
      return { amount: null, detail: "Per-cm rate not configured" };
    }
    const maxDim = Math.max(maxWidth, maxHeight);
    return {
      amount: round2(Math.max(zone.fixedPrice ?? 0, maxDim * zone.pricePerCm)),
      detail: `${round2(maxWidth)} × ${round2(maxHeight)} cm (dimension-based)`,
    };
  }

  // per_area
  if (zone.pricePerSqCm === null || zone.pricePerSqCm === undefined) {
    return { amount: null, detail: "Per-cm² rate not configured" };
  }
  const computed = areaSqCm * zone.pricePerSqCm;
  const floor = zone.fixedPrice ? Math.min(zone.fixedPrice, computed > 0 ? computed : zone.fixedPrice) : 0;
  return {
    amount: round2(Math.max(floor, computed)),
    detail: `${round2(maxWidth)} × ${round2(maxHeight)} cm (${areaSqCm} cm²)`,
  };
}

/**
 * Authoritative Server-Side Pricing Engine.
 * Never trusts client-submitted totals.
 * If pricing is disabled or base/zone rates are null, returns configured=false ("Pricing not configured").
 */
export function calculateAuthoritativePricing(params: {
  garment: GarmentConfig;
  layers: DesignLayer[];
  quantity: number;
  selectedExtras: string[];
  settings: PricingSettings;
}): PricingBreakdown {
  const { garment, layers, selectedExtras, settings } = params;
  const qty = Math.max(1, Math.min(10000, Math.floor(params.quantity || 1)));
  const currency = settings.currency || garment.currency || "USD";

  if (!settings.pricingEnabled || garment.basePrice === null || garment.basePrice === undefined) {
    return {
      configured: false,
      currency,
      quantity: qty,
      garmentUnitPrice: null,
      printChargesPerUnit: 0,
      extrasPerUnit: 0,
      subtotalPerUnit: null,
      discountPercent: 0,
      discountTierLabel: null,
      discountAmountTotal: 0,
      grandTotal: null,
      lineItems: [],
      note: "Pricing not configured for this garment. Submit your configuration to request a custom quotation from Vee N Dee.",
    };
  }

  const lineItems: PricingLineItem[] = [
    {
      label: garment.name,
      detail: garment.isSamplePlaceholder ? "Sample base garment rate" : "Base garment",
      unitAmount: round2(garment.basePrice),
      totalAmount: round2(garment.basePrice * qty),
    },
  ];

  // Group visible layers by print zone
  const visibleLayers = layers.filter((l) => l.visible);
  const byZone = new Map<string, DesignLayer[]>();
  for (const layer of visibleLayers) {
    const arr = byZone.get(layer.zoneKey) ?? [];
    arr.push(layer);
    byZone.set(layer.zoneKey, arr);
  }

  let printChargesPerUnit = 0;
  for (const [zoneKey, zoneLayers] of byZone.entries()) {
    const zone = garment.printZones.find((z) => z.zoneKey === zoneKey);
    if (!zone) continue;
    const charge = computeZoneCharge(zone, zoneLayers);
    if (charge.amount === null) {
      return {
        configured: false,
        currency,
        quantity: qty,
        garmentUnitPrice: garment.basePrice,
        printChargesPerUnit: 0,
        extrasPerUnit: 0,
        subtotalPerUnit: null,
        discountPercent: 0,
        discountTierLabel: null,
        discountAmountTotal: 0,
        grandTotal: null,
        lineItems: [],
        note: `Pricing not configured for print zone "${zone.name}". Request a quotation.`,
      };
    }
    printChargesPerUnit = round2(printChargesPerUnit + charge.amount);
    lineItems.push({
      label: `DTF Print — ${zone.name}`,
      detail: charge.detail,
      unitAmount: charge.amount,
      totalAmount: round2(charge.amount * qty),
    });
  }

  let extrasPerUnit = 0;
  for (const extraId of selectedExtras) {
    const opt = settings.extraOptions.find((e) => e.id === extraId);
    if (!opt) continue;
    extrasPerUnit = round2(extrasPerUnit + opt.price);
    lineItems.push({
      label: opt.name,
      detail: "Configured option",
      unitAmount: round2(opt.price),
      totalAmount: round2(opt.price * qty),
    });
  }

  const subtotalPerUnit = round2(garment.basePrice + printChargesPerUnit + extrasPerUnit);
  const rawTotal = round2(subtotalPerUnit * qty);

  // Best qualifying quantity discount tier
  const sortedTiers = [...settings.quantityTiers].sort((a, b) => b.minQty - a.minQty);
  const matchedTier = sortedTiers.find((t) => qty >= t.minQty) ?? null;
  const discountPercent = matchedTier ? matchedTier.discountPercent : 0;
  const discountAmountTotal = round2((rawTotal * discountPercent) / 100);
  const grandTotal = round2(rawTotal - discountAmountTotal);

  return {
    configured: true,
    currency,
    quantity: qty,
    garmentUnitPrice: round2(garment.basePrice),
    printChargesPerUnit,
    extrasPerUnit,
    subtotalPerUnit,
    discountPercent,
    discountTierLabel: matchedTier?.label ?? null,
    discountAmountTotal,
    grandTotal,
    lineItems,
    note: garment.isSamplePlaceholder
      ? "Calculated using clearly labelled sample development rates. Replace rates in Admin before live sales."
      : "Authoritative server-calculated estimate based on configured Vee N Dee rates.",
  };
}
