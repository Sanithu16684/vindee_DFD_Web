import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { studioDb } from "@/lib/db/store";
import {
  getCustomerRefReadOnly,
  getOrCreateCustomerRef,
  isAdminAuthenticated,
} from "@/lib/auth/session";
import { calculateAuthoritativePricing } from "@/lib/pricing/engine";
import { assessDesignQuality } from "@/lib/quality/checker";
import { objectStorage } from "@/lib/storage/objectStorage";
import { sanitizeText } from "@/lib/sanitize";
import { DesignLayer } from "@/types/studio";

const createOrderSchema = z.object({
  customerName: z.string().min(2).max(120),
  customerContact: z.string().min(5).max(80),
  customerEmail: z.string().email().optional().or(z.literal("")),
  notes: z.string().max(1000).optional().default(""),
  designId: z.string().optional().nullable(),
  designName: z.string().max(120).optional(),
  garmentId: z.string().min(1),
  colorId: z.string().min(1),
  size: z.string().min(1),
  styleOption: z.string().optional().default(""),
  quantity: z.number().int().min(1).max(5000),
  selectedExtras: z.array(z.string()).default([]),
  layers: z.array(z.any()).default([]),
  qualityWarningsAcknowledged: z.boolean().default(false),
  previewDataUrl: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const scope = req.nextUrl.searchParams.get("scope");
  if (scope === "admin") {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }
    return NextResponse.json({ orders: studioDb.listOrders() });
  }

  const customerRef = await getCustomerRefReadOnly();
  if (!customerRef) {
    return NextResponse.json({ orders: [] });
  }
  return NextResponse.json({ orders: studioDb.listOrders(customerRef) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required order fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const garment = studioDb.getGarmentById(parsed.data.garmentId);
    if (!garment || !garment.active) {
      return NextResponse.json(
        { error: "Selected garment is not currently available." },
        { status: 400 }
      );
    }

    const colorObj = garment.colors.find((c) => c.id === parsed.data.colorId);
    if (!colorObj) {
      return NextResponse.json(
        { error: "Selected color is not available for this garment." },
        { status: 400 }
      );
    }

    if (!garment.sizes.includes(parsed.data.size)) {
      return NextResponse.json(
        { error: "Selected size is not available for this garment." },
        { status: 400 }
      );
    }

    const layers = parsed.data.layers as DesignLayer[];
    const settings = studioDb.getPricingSettings();

    // Step 2: Authoritative server-side quality assessment & pricing calculation
    const qualitySummary = assessDesignQuality(garment, layers, settings);
    if (
      (qualitySummary.hasLowQuality || qualitySummary.hasWarnings) &&
      !parsed.data.qualityWarningsAcknowledged
    ) {
      return NextResponse.json(
        {
          error:
            "Please review and acknowledge the artwork quality warnings before submitting your order.",
          qualitySummary,
        },
        { status: 422 }
      );
    }

    const pricingSnapshot = calculateAuthoritativePricing({
      garment,
      layers,
      quantity: parsed.data.quantity,
      selectedExtras: parsed.data.selectedExtras,
      settings,
    });

    const customerRef = await getOrCreateCustomerRef();

    let previewImageUrl: string | null = null;
    if (
      parsed.data.previewDataUrl &&
      parsed.data.previewDataUrl.startsWith("data:image/png;base64,")
    ) {
      const b64 = parsed.data.previewDataUrl.replace(/^data:image\/png;base64,/, "");
      const buf = Buffer.from(b64, "base64");
      if (buf.byteLength <= 5 * 1024 * 1024) {
        const stored = await objectStorage.putObject("previews", "order-preview.png", buf);
        previewImageUrl = stored.url;
      }
    }

    // Save final design snapshot automatically
    const savedDesign = studioDb.saveDesign({
      id: parsed.data.designId || `des_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      customerRef,
      name: sanitizeText(parsed.data.designName || `${garment.name} Order`, 120),
      garmentId: garment.id,
      colorId: colorObj.id,
      size: parsed.data.size,
      styleOption: sanitizeText(parsed.data.styleOption, 80),
      quantity: parsed.data.quantity,
      selectedExtras: parsed.data.selectedExtras,
      layers,
      previewImageUrl,
      pricingSnapshot,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const orderNumber = `VND-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const order = studioDb.createOrder({
      id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      orderNumber,
      customerRef,
      customerName: sanitizeText(parsed.data.customerName, 120),
      customerContact: sanitizeText(parsed.data.customerContact, 80),
      customerEmail: sanitizeText(parsed.data.customerEmail || "", 120),
      notes: sanitizeText(parsed.data.notes || "", 1000),
      designId: savedDesign.id,
      garmentId: garment.id,
      garmentName: garment.name,
      colorId: colorObj.id,
      colorName: colorObj.name,
      size: parsed.data.size,
      styleOption: sanitizeText(parsed.data.styleOption, 80),
      quantity: parsed.data.quantity,
      layers,
      previewImageUrl,
      qualityWarningsAcknowledged: parsed.data.qualityWarningsAcknowledged,
      qualitySummary,
      pricingSnapshot,
      status: "pending_review",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json({ error: "Failed to create order." }, { status: 500 });
  }
}
