import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { studioDb } from "@/lib/db/store";
import {
  getCustomerRefReadOnly,
  getOrCreateCustomerRef,
  isAdminAuthenticated,
} from "@/lib/auth/session";
import { calculateAuthoritativePricing } from "@/lib/pricing/engine";
import { objectStorage } from "@/lib/storage/objectStorage";
import { sanitizeText } from "@/lib/sanitize";
import { DesignLayer } from "@/types/studio";

const saveDesignSchema = z.object({
  id: z.string().optional().nullable(),
  name: z.string().min(1).max(120),
  garmentId: z.string().min(1),
  colorId: z.string().min(1),
  size: z.string().min(1),
  styleOption: z.string().default(""),
  quantity: z.number().int().min(1).max(5000).default(1),
  selectedExtras: z.array(z.string()).default([]),
  layers: z.array(z.any()).default([]),
  previewDataUrl: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const scope = req.nextUrl.searchParams.get("scope");
  if (scope === "admin") {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
    }
    return NextResponse.json({ designs: studioDb.listSavedDesigns() });
  }

  const customerRef = await getCustomerRefReadOnly();
  if (!customerRef) {
    return NextResponse.json({ designs: [] });
  }
  return NextResponse.json({ designs: studioDb.listSavedDesigns(customerRef) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = saveDesignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid design payload.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const garment = studioDb.getGarmentById(parsed.data.garmentId);
    if (!garment) {
      return NextResponse.json({ error: "Selected garment does not exist." }, { status: 404 });
    }

    const customerRef = await getOrCreateCustomerRef();
    const layers = parsed.data.layers as DesignLayer[];

    // Optional preview snapshot uploaded from 3D canvas dataURL
    let previewImageUrl: string | null = null;
    if (
      parsed.data.previewDataUrl &&
      parsed.data.previewDataUrl.startsWith("data:image/png;base64,")
    ) {
      const b64 = parsed.data.previewDataUrl.replace(/^data:image\/png;base64,/, "");
      const buf = Buffer.from(b64, "base64");
      if (buf.byteLength <= 5 * 1024 * 1024) {
        const stored = await objectStorage.putObject("previews", "design-preview.png", buf);
        previewImageUrl = stored.url;
      }
    } else if (parsed.data.id) {
      const existing = studioDb.getSavedDesignById(parsed.data.id);
      if (existing && existing.customerRef === customerRef) {
        previewImageUrl = existing.previewImageUrl;
      }
    }

    const settings = studioDb.getPricingSettings();
    const pricingSnapshot = calculateAuthoritativePricing({
      garment,
      layers,
      quantity: parsed.data.quantity,
      selectedExtras: parsed.data.selectedExtras,
      settings,
    });

    const designId =
      parsed.data.id &&
      studioDb.getSavedDesignById(parsed.data.id)?.customerRef === customerRef
        ? parsed.data.id
        : `des_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const saved = studioDb.saveDesign({
      id: designId,
      customerRef,
      name: sanitizeText(parsed.data.name, 120),
      garmentId: garment.id,
      colorId: parsed.data.colorId,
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

    return NextResponse.json({ design: saved }, { status: 201 });
  } catch (err) {
    console.error("Save design error:", err);
    return NextResponse.json({ error: "Failed to save design." }, { status: 500 });
  }
}
