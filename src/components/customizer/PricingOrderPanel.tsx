"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Loader2,
  ShoppingBag,
  X,
} from "lucide-react";
import { useStudioStore } from "@/store/useStudioStore";
import { GarmentConfig, OrderRecord } from "@/types/studio";
import { assessDesignQuality } from "@/lib/quality/checker";

export function PricingOrderPanel({
  garment,
  canvasDomRef,
}: {
  garment: GarmentConfig;
  canvasDomRef: React.MutableRefObject<HTMLCanvasElement | null>;
}) {
  const {
    selectedColorId,
    selectedSize,
    selectedStyleOption,
    quantity,
    selectedExtras,
    layers,
    pricingSettings,
    pricingBreakdown,
    pricingLoading,
    currentDesignId,
    designName,
    setQuantity,
    toggleExtra,
    setPricingBreakdown,
    setDesignName,
    setCurrentDesignId,
  } = useStudioStore();

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerContact, setCustomerContact] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [ackWarnings, setAckWarnings] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  const qualitySummary = useMemo(
    () => assessDesignQuality(garment, layers, pricingSettings ?? undefined),
    [garment, layers, pricingSettings]
  );

  // Debounced authoritative server-side pricing calculation
  useEffect(() => {
    let cancelled = false;
    setPricingBreakdown(pricingBreakdown, true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/pricing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            garmentId: garment.id,
            quantity,
            selectedExtras,
            layers,
          }),
        });
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) {
          setPricingBreakdown(data.breakdown, false);
        }
      } catch {
        if (!cancelled) setPricingBreakdown(null, false);
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [garment.id, quantity, selectedExtras, layers]);

  const captureCanvasPreview = (): string | null => {
    try {
      const dom = canvasDomRef.current;
      if (!dom) return null;
      return dom.toDataURL("image/png");
    } catch {
      return null;
    }
  };

  const handleSaveDesign = async () => {
    setSaving(true);
    setSaveMessage(null);
    try {
      const previewDataUrl = captureCanvasPreview();
      const res = await fetch("/api/designs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: currentDesignId,
          name: designName || `${garment.name} Design`,
          garmentId: garment.id,
          colorId: selectedColorId,
          size: selectedSize,
          styleOption: selectedStyleOption,
          quantity,
          selectedExtras,
          layers,
          previewDataUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSaveMessage(data.error || "Failed to save design.");
      } else {
        setCurrentDesignId(data.design.id);
        setSaveMessage("Saved to your designs.");
      }
    } catch {
      setSaveMessage("Network error saving design.");
    } finally {
      setSaving(false);
    }
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError(null);
    setSubmittingOrder(true);
    try {
      const previewDataUrl = captureCanvasPreview();
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerContact,
          customerEmail,
          notes,
          designId: currentDesignId,
          designName,
          garmentId: garment.id,
          colorId: selectedColorId,
          size: selectedSize,
          styleOption: selectedStyleOption,
          quantity,
          selectedExtras,
          layers,
          qualityWarningsAcknowledged:
            ackWarnings || (!qualitySummary.hasWarnings && !qualitySummary.hasLowQuality),
          previewDataUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrderError(data.error || "Could not submit order.");
      } else {
        setConfirmedOrder(data.order);
      }
    } catch {
      setOrderError("Network error while submitting order.");
    } finally {
      setSubmittingOrder(false);
    }
  };

  const activeColor = garment.colors.find((c) => c.id === selectedColorId);

  return (
    <div className="space-y-4">
      {/* Design Name */}
      <div>
        <label className="block font-mono text-[10px] tracking-[0.2em] text-[#A5A5A5] uppercase">
          Design Name
        </label>
        <input
          type="text"
          value={designName}
          onChange={(e) => setDesignName(e.target.value)}
          placeholder="My Custom Tee"
          className="mt-1.5 w-full rounded-md border border-white/15 bg-[#111111] px-3 py-2 text-xs text-white focus:border-[#D2A45D] focus:outline-none"
        />
      </div>

      {/* Quantity & Configured Extras */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block font-mono text-[10px] tracking-[0.2em] text-[#A5A5A5] uppercase">
            Quantity
          </label>
          <input
            type="number"
            min={1}
            max={5000}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="mt-1.5 w-full rounded-md border border-white/15 bg-[#111111] px-3 py-2 font-mono text-xs text-white focus:border-[#D2A45D] focus:outline-none"
          />
        </div>
        <div className="flex flex-col justify-end">
          {pricingSettings && pricingSettings.quantityTiers.length > 0 && (
            <p className="font-mono text-[10px] text-[#A5A5A5]">
              Bulk tiers from {pricingSettings.quantityTiers[0].minQty}+ pcs
            </p>
          )}
        </div>
      </div>

      {pricingSettings && pricingSettings.extraOptions.length > 0 && (
        <div className="space-y-1.5">
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#A5A5A5] uppercase">
            Optional Extras
          </p>
          {pricingSettings.extraOptions.map((opt) => {
            const checked = selectedExtras.includes(opt.id);
            return (
              <label
                key={opt.id}
                className="flex cursor-pointer items-center justify-between rounded-md border border-white/10 bg-[#111111] px-3 py-2 text-xs"
              >
                <span className="flex items-center gap-2 text-white">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleExtra(opt.id)}
                    className="accent-[#D2A45D]"
                  />
                  {opt.name}
                </span>
                <span className="font-mono text-[11px] text-[#D2A45D]">
                  +{pricingSettings.currency} {opt.price.toFixed(2)}
                </span>
              </label>
            );
          })}
        </div>
      )}

      {/* Server-Calculated Pricing Breakdown */}
      <div className="rounded-lg border border-white/10 bg-[#111111] p-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#D2A45D] uppercase">
            Server Price Estimate
          </span>
          {pricingLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D2A45D]" />}
        </div>

        {!pricingBreakdown || !pricingBreakdown.configured ? (
          <div className="mt-3 space-y-1.5">
            <p className="font-display text-sm font-bold text-white uppercase">
              Pricing Not Configured — Request Quotation
            </p>
            <p className="text-[11px] leading-relaxed text-[#9A9A9A]">
              {pricingBreakdown?.note ||
                "Submit your configuration below to receive a verified custom quote from Vee N Dee."}
            </p>
          </div>
        ) : (
          <div className="mt-3 space-y-2 text-xs">
            {pricingBreakdown.lineItems.map((item, idx) => (
              <div key={`${item.label}_${idx}`} className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-white">{item.label}</p>
                  {item.detail && (
                    <p className="font-mono text-[10px] text-[#7A7A7A]">{item.detail}</p>
                  )}
                </div>
                <span className="shrink-0 font-mono text-white">
                  {pricingBreakdown.currency} {item.unitAmount.toFixed(2)}
                </span>
              </div>
            ))}

            {pricingBreakdown.discountPercent > 0 && (
              <div className="flex items-center justify-between border-t border-white/10 pt-2 text-emerald-400">
                <span>
                  {pricingBreakdown.discountTierLabel} (-{pricingBreakdown.discountPercent}%)
                </span>
                <span className="font-mono">
                  -{pricingBreakdown.currency} {pricingBreakdown.discountAmountTotal.toFixed(2)}
                </span>
              </div>
            )}

            <div className="flex items-baseline justify-between border-t border-white/15 pt-3">
              <div>
                <p className="font-mono text-[10px] text-[#A5A5A5] uppercase">
                  Total ({pricingBreakdown.quantity} pcs)
                </p>
                {pricingBreakdown.subtotalPerUnit !== null && (
                  <p className="font-mono text-[10px] text-[#7A7A7A]">
                    {pricingBreakdown.currency} {pricingBreakdown.subtotalPerUnit.toFixed(2)} / unit
                    before tier discount
                  </p>
                )}
              </div>
              <p className="font-display text-2xl font-extrabold text-[#D2A45D]">
                {pricingBreakdown.currency} {pricingBreakdown.grandTotal?.toFixed(2)}
              </p>
            </div>
            <p className="pt-1 text-[10px] leading-relaxed text-[#7A7A7A]">
              {pricingBreakdown.note}
            </p>
          </div>
        )}
      </div>

      {/* Primary Actions */}
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => {
            setConfirmedOrder(null);
            setOrderError(null);
            setAckWarnings(false);
            setOrderModalOpen(true);
          }}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-[#D2A45D] px-4 py-3.5 text-xs font-bold tracking-[0.2em] text-[#080808] uppercase transition hover:bg-[#e5ba78]"
        >
          <ShoppingBag className="h-4 w-4" />
          Review & Submit Order
        </button>

        <button
          type="button"
          disabled={saving}
          onClick={handleSaveDesign}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-white/15 bg-[#151515] px-4 py-2.5 text-xs font-semibold tracking-[0.16em] text-white uppercase transition hover:border-[#D2A45D] hover:text-[#D2A45D] disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Bookmark className="h-3.5 w-3.5" />
          )}
          {currentDesignId ? "Update Saved Design" : "Save Design"}
        </button>

        {saveMessage && (
          <div className="flex items-center justify-between text-[11px] text-[#D2A45D]">
            <span>{saveMessage}</span>
            <Link href="/designs" className="underline hover:text-white">
              View Saved
            </Link>
          </div>
        )}
      </div>

      {/* Order Submission Modal */}
      {orderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-white/15 bg-[#0F0F0F] p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#D2A45D] uppercase">
                  Vee N Dee Order Configuration
                </p>
                <h3 className="mt-1 font-display text-xl font-bold uppercase">
                  {confirmedOrder ? "Order Confirmed" : "Confirm & Submit Order"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOrderModalOpen(false)}
                className="rounded-full p-1.5 text-[#A5A5A5] hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {confirmedOrder ? (
              <div className="space-y-4 py-5">
                <div className="flex items-center gap-3 rounded-lg border border-emerald-500/30 bg-emerald-950/30 p-4">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-400" />
                  <div>
                    <p className="font-mono text-xs text-emerald-300">
                      Order #{confirmedOrder.orderNumber}
                    </p>
                    <p className="text-xs text-white/80">
                      Your custom design snapshot and authoritative server pricing have been
                      recorded for Vee N Dee review.
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 rounded-lg border border-white/10 bg-[#151515] p-4 text-xs">
                  <p>
                    <span className="text-[#A5A5A5]">Garment:</span> {confirmedOrder.garmentName}
                  </p>
                  <p>
                    <span className="text-[#A5A5A5]">Variant:</span> {confirmedOrder.colorName} ·
                    Size {confirmedOrder.size} · Qty {confirmedOrder.quantity}
                  </p>
                  <p>
                    <span className="text-[#A5A5A5]">Server Total:</span>{" "}
                    <span className="font-mono font-bold text-[#D2A45D]">
                      {confirmedOrder.pricingSnapshot.configured &&
                      confirmedOrder.pricingSnapshot.grandTotal !== null
                        ? `${confirmedOrder.pricingSnapshot.currency} ${confirmedOrder.pricingSnapshot.grandTotal.toFixed(
                            2
                          )}`
                        : "Quotation Requested"}
                    </span>
                  </p>
                  <p className="pt-2 text-[11px] text-[#8E8E8E]">
                    Note: Online payment processing and automated shipping are not connected yet.
                    Vee N Dee will verify your artwork and confirm payment & delivery directly.
                  </p>
                </div>

                <div className="flex gap-2.5 pt-2">
                  <Link
                    href="/orders"
                    className="flex-1 rounded-md bg-[#D2A45D] py-3 text-center text-xs font-bold tracking-[0.18em] text-[#080808] uppercase"
                  >
                    View Order History
                  </Link>
                  <button
                    type="button"
                    onClick={() => setOrderModalOpen(false)}
                    className="rounded-md border border-white/15 px-5 py-3 text-xs font-semibold uppercase"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="mt-4 space-y-4">
                <div className="rounded-lg border border-white/10 bg-[#151515] p-3.5 text-xs">
                  <p className="font-semibold text-white">{garment.name}</p>
                  <p className="mt-1 text-[#A5A5A5]">
                    {activeColor?.name} · Size {selectedSize} · Qty {quantity} ·{" "}
                    {layers.filter((l) => l.visible).length} print layer(s)
                  </p>
                  <p className="mt-1.5 font-mono text-[#D2A45D]">
                    {pricingBreakdown?.configured && pricingBreakdown.grandTotal !== null
                      ? `Authoritative Estimate: ${pricingBreakdown.currency} ${pricingBreakdown.grandTotal.toFixed(
                          2
                        )}`
                      : "Pricing not configured — Quotation will be sent"}
                  </p>
                </div>

                {(qualitySummary.hasWarnings || qualitySummary.hasLowQuality) && (
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-950/30 p-3 text-xs text-amber-200">
                    <input
                      type="checkbox"
                      required
                      checked={ackWarnings}
                      onChange={(e) => setAckWarnings(e.target.checked)}
                      className="mt-0.5 accent-[#D2A45D]"
                    />
                    <span>
                      <strong className="inline-flex items-center gap-1 text-amber-300">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Quality Warning Acknowledgement:
                      </strong>{" "}
                      I understand my artwork triggered print quality warnings (resolution,
                      transparency, or boundary) and want to proceed with review.
                    </span>
                  </label>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block font-mono text-[10px] text-[#A5A5A5] uppercase">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="mt-1 w-full rounded border border-white/15 bg-[#151515] px-3 py-2 text-xs text-white focus:border-[#D2A45D] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-[#A5A5A5] uppercase">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerContact}
                      onChange={(e) => setCustomerContact(e.target.value)}
                      className="mt-1 w-full rounded border border-white/15 bg-[#151515] px-3 py-2 text-xs text-white focus:border-[#D2A45D] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-[#A5A5A5] uppercase">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="mt-1 w-full rounded border border-white/15 bg-[#151515] px-3 py-2 text-xs text-white focus:border-[#D2A45D] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-[#A5A5A5] uppercase">
                    Special Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Deadlines, sizing breakdown, or special instructions..."
                    className="mt-1 w-full rounded border border-white/15 bg-[#151515] px-3 py-2 text-xs text-white focus:border-[#D2A45D] focus:outline-none"
                  />
                </div>

                {orderError && (
                  <p className="rounded border border-red-500/40 bg-red-950/50 p-2.5 text-xs text-red-200">
                    {orderError}
                  </p>
                )}

                <p className="text-[10px] text-[#7A7A7A]">
                  Submitting creates an order record for manual review by Vee N Dee. No online
                  payment is charged on this form.
                </p>

                <button
                  type="submit"
                  disabled={submittingOrder}
                  className="flex w-full items-center justify-center gap-2 rounded-md bg-[#D2A45D] py-3.5 text-xs font-bold tracking-[0.2em] text-[#080808] uppercase transition hover:bg-[#e5ba78] disabled:opacity-50"
                >
                  {submittingOrder && <Loader2 className="h-4 w-4 animate-spin" />}
                  Submit Order Configuration
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
