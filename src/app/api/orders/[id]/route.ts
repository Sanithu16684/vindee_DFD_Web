import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { studioDb } from "@/lib/db/store";
import { isAdminAuthenticated } from "@/lib/auth/session";
import { OrderStatus } from "@/types/studio";

const statusSchema = z.object({
  status: z.enum([
    "pending_review",
    "confirmed",
    "in_production",
    "completed",
    "cancelled",
  ]),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const body = await req.json();
    const parsed = statusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
    }
    const updated = studioDb.updateOrderStatus(id, parsed.data.status as OrderStatus);
    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update order status." }, { status: 400 });
  }
}
