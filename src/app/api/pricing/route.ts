import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { studioDb } from "@/lib/db/store";
import { calculateAuthoritativePricing } from "@/lib/pricing/engine";
import { isAdminAuthenticated } from "@/lib/auth/session";
import { DesignLayer, PricingSettings } from "@/types/studio";

const priceRequestSchema = z.object({
  garmentId: z.string().min(1),
  quantity: z.number().int().min(1).max(10000),
  selectedExtras: z.array(z.string()).default([]),
  layers: z.array(z.any()).default([]),
});

export async function GET() {
  return NextResponse.json({ pricingSettings: studioDb.getPricingSettings() });
}

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = priceRequestSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid pricing calculation request.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const garment = studioDb.getGarmentById(parsed.data.garmentId);
    if (!garment) {
      return NextResponse.json({ error: "Garment not found." }, { status: 404 });
    }

    const settings = studioDb.getPricingSettings();
    const breakdown = calculateAuthoritativePricing({
      garment,
      layers: parsed.data.layers as DesignLayer[],
      quantity: parsed.data.quantity,
      selectedExtras: parsed.data.selectedExtras,
      settings,
    });

    return NextResponse.json({ breakdown });
  } catch {
    return NextResponse.json({ error: "Pricing calculation failed." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }
  try {
    const patch = (await req.json()) as Partial<PricingSettings>;
    const current = studioDb.getPricingSettings();
    const updated = studioDb.updatePricingSettings({
      ...current,
      ...patch,
    });
    return NextResponse.json({ pricingSettings: updated });
  } catch {
    return NextResponse.json({ error: "Invalid pricing settings payload." }, { status: 400 });
  }
}
