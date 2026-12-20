"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Box, Loader2, Package } from "lucide-react";
import { StudioNav } from "@/components/StudioNav";
import { OrderRecord } from "@/types/studio";

const STATUS_BADGES: Record<OrderRecord["status"], string> = {
  pending_review: "border-amber-500/40 bg-amber-950/40 text-amber-300",
  confirmed: "border-sky-500/40 bg-sky-950/40 text-sky-300",
  in_production: "border-purple-500/40 bg-purple-950/40 text-purple-300",
  completed: "border-emerald-500/40 bg-emerald-950/40 text-emerald-300",
  cancelled: "border-red-500/40 bg-red-950/40 text-red-300",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((d) => setOrders(d.orders || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <StudioNav />
      <main className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-[0.26em] text-[#D2A45D] uppercase">
              Submitted Configurations
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold uppercase">
              ORDER HISTORY.
            </h1>
          </div>
          <Link
            href="/customizer"
            className="inline-flex items-center gap-2 rounded-md bg-[#D2A45D] px-5 py-3 text-xs font-bold tracking-[0.18em] text-[#080808] uppercase"
          >
            <Box className="h-4 w-4" />
            Create New Order
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24 text-sm text-[#A5A5A5]">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#D2A45D]" />
            Loading your orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="mt-12 rounded-xl border border-white/10 bg-[#151515] p-12 text-center">
            <Package className="mx-auto h-10 w-10 text-[#D2A45D]" />
            <h2 className="mt-4 font-display text-xl font-bold uppercase">No Orders Yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#A5A5A5]">
              Orders submitted from your browser session appear here with their design snapshot
              and server-calculated price breakdown.
            </p>
            <Link
              href="/customizer"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#D2A45D] px-6 py-3 text-xs font-bold tracking-[0.18em] text-[#080808] uppercase"
            >
              Launch 3D Studio
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {orders.map((order) => (
              <article
                key={order.id}
                className="grid grid-cols-1 gap-5 rounded-xl border border-white/10 bg-[#151515] p-5 md:grid-cols-12"
              >
                <div className="flex items-center justify-center rounded-lg bg-[#0B0B0B] p-2 md:col-span-2">
                  {order.previewImageUrl ? (
                    <img
                      src={order.previewImageUrl}
                      alt={order.orderNumber}
                      className="max-h-32 object-contain"
                    />
                  ) : (
                    <Package className="h-8 w-8 text-[#3A3A3A]" />
                  )}
                </div>

                <div className="space-y-1.5 md:col-span-7">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-[#D2A45D]">
                      {order.orderNumber}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[10px] uppercase ${
                        STATUS_BADGES[order.status]
                      }`}
                    >
                      {order.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-white">
                    {order.garmentName}
                  </h2>
                  <p className="text-xs text-[#A5A5A5]">
                    {order.colorName} · Size {order.size} · Quantity {order.quantity} ·{" "}
                    {order.layers.length} artwork layer(s)
                  </p>
                  <p className="font-mono text-[10px] text-[#7A7A7A]">
                    Submitted {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>

                <div className="flex flex-col justify-between border-t border-white/10 pt-3 md:col-span-3 md:items-end md:border-t-0 md:pt-0">
                  <div className="md:text-right">
                    <p className="font-mono text-[10px] text-[#8E8E8E] uppercase">
                      Server Total
                    </p>
                    <p className="font-display text-2xl font-extrabold text-[#D2A45D]">
                      {order.pricingSnapshot.configured &&
                      order.pricingSnapshot.grandTotal !== null
                        ? `${order.pricingSnapshot.currency} ${order.pricingSnapshot.grandTotal.toFixed(
                            2
                          )}`
                        : "Quote"}
                    </p>
                  </div>
                  {order.designId && (
                    <Link
                      href={`/customizer?design=${encodeURIComponent(order.designId)}`}
                      className="mt-3 inline-flex items-center justify-center rounded border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase hover:border-[#D2A45D] hover:text-[#D2A45D]"
                    >
                      Open Design Snapshot
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
