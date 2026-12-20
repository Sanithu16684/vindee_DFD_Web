import { NextRequest, NextResponse } from "next/server";
import { studioDb } from "@/lib/db/store";
import { isAdminAuthenticated } from "@/lib/auth/session";
import { GarmentConfig } from "@/types/studio";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const garment = studioDb.getGarmentById(id);
  if (!garment) {
    return NextResponse.json({ error: "Garment not found." }, { status: 404 });
  }
  return NextResponse.json({ garment });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }
  const { id } = await context.params;
  const existing = studioDb.getGarmentById(id);
  if (!existing) {
    return NextResponse.json({ error: "Garment not found." }, { status: 404 });
  }

  try {
    const patch = (await req.json()) as Partial<GarmentConfig>;
    const updated = studioDb.upsertGarment({
      ...existing,
      ...patch,
      id: existing.id,
      createdAt: existing.createdAt,
    });
    return NextResponse.json({ garment: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update garment." }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }
  const { id } = await context.params;
  const deleted = studioDb.deleteGarment(id);
  if (!deleted) {
    return NextResponse.json({ error: "Garment not found." }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
