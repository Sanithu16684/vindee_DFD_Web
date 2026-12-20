import { NextRequest, NextResponse } from "next/server";
import { studioDb } from "@/lib/db/store";
import { getCustomerRefReadOnly, isAdminAuthenticated } from "@/lib/auth/session";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const design = studioDb.getSavedDesignById(id);
  if (!design) {
    return NextResponse.json({ error: "Design not found." }, { status: 404 });
  }

  const customerRef = await getCustomerRefReadOnly();
  const isAdmin = await isAdminAuthenticated();
  if (!isAdmin && design.customerRef !== customerRef) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  return NextResponse.json({ design });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const customerRef = await getCustomerRefReadOnly();
  if (!customerRef) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const deleted = studioDb.deleteSavedDesign(id, customerRef);
  if (!deleted) {
    return NextResponse.json({ error: "Design not found." }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}
