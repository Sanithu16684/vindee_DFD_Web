import { NextRequest, NextResponse } from "next/server";
import { studioDb } from "@/lib/db/store";
import { isAdminAuthenticated } from "@/lib/auth/session";
import { sanitizeText } from "@/lib/sanitize";
import { GarmentConfig } from "@/types/studio";

export async function GET(req: NextRequest) {
  const includeInactive = req.nextUrl.searchParams.get("all") === "true";
  const isAdmin = includeInactive ? await isAdminAuthenticated() : false;
  const garments = studioDb.listGarments(includeInactive && isAdmin);
  const pricingSettings = studioDb.getPricingSettings();
  return NextResponse.json({ garments, pricingSettings });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as Partial<GarmentConfig>;
    if (!body.name || !body.category) {
      return NextResponse.json(
        { error: "Garment name and category are required." },
        { status: 400 }
      );
    }

    const id = body.id?.trim() || `garment-${Date.now()}`;
    const slug =
      body.slug?.trim() ||
      sanitizeText(body.name, 80)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

    const created = studioDb.upsertGarment({
      id,
      slug: `${slug}-${Date.now().toString(36).slice(-4)}`,
      name: sanitizeText(body.name, 120),
      category: sanitizeText(body.category, 60),
      description: sanitizeText(body.description || "", 600),
      glbModelPath: body.glbModelPath || null,
      silhouettePreset: body.silhouettePreset || "regular",
      colors:
        Array.isArray(body.colors) && body.colors.length > 0
          ? body.colors
          : [{ id: "black", name: "Black", hex: "#141414" }],
      sizes:
        Array.isArray(body.sizes) && body.sizes.length > 0
          ? body.sizes
          : ["S", "M", "L", "XL"],
      styleOptions: Array.isArray(body.styleOptions) ? body.styleOptions : ["Standard"],
      basePrice:
        body.basePrice === null || body.basePrice === undefined
          ? null
          : Number(body.basePrice),
      currency: body.currency || studioDb.getPricingSettings().currency || "USD",
      materialSettings: body.materialSettings || {
        roughness: 0.86,
        metalness: 0.02,
        bumpScale: 0.018,
        fabricWeave: "jersey",
      },
      printZones: Array.isArray(body.printZones) ? body.printZones : [],
      isSamplePlaceholder: Boolean(body.isSamplePlaceholder ?? false),
      active: Boolean(body.active ?? true),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json({ garment: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid garment payload." }, { status: 400 });
  }
}
