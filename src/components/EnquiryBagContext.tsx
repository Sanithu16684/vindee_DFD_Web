"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { BRAND, buildWhatsAppUrl, ProductItem } from "@/config/brand";
import { X, Trash2, Plus, Minus, MessageCircle, ShoppingBag } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export interface BagItem {
  key: string;
  product: ProductItem;
  size: string;
  color: string;
  quantity: number;
}

interface EnquiryBagContextValue {
  items: BagItem[];
  totalCount: number;
  isOpen: boolean;
  openBag: () => void;
  closeBag: () => void;
  addItem: (product: ProductItem, size: string, color: string) => void;
  updateQty: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearBag: () => void;
}

const EnquiryBagContext = createContext<EnquiryBagContextValue | null>(null);

export function EnquiryBagProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<BagItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const openBag = useCallback(() => setIsOpen(true), []);
  const closeBag = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback((product: ProductItem, size: string, color: string) => {
    const key = `${product.id}__${size}__${color}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { key, product, size, color, quantity: 1 }];
    });
    setIsOpen(true);
  }, []);

  const updateQty = useCallback((key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearBag = useCallback(() => setItems([]), []);

  const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);

  const whatsappSummary = () => {
    const lines = items.map(
      (i, idx) =>
        `${idx + 1}. ${i.product.name} | Size: ${i.size} | Color: ${i.color} | Qty: ${i.quantity}`
    );
    return `Hello ${BRAND.name}, I would like to enquire about the following T-shirt order:\n\n${lines.join(
      "\n"
    )}\n\nPlease share availability and pricing.`;
  };

  return (
    <EnquiryBagContext.Provider
      value={{
        items,
        totalCount,
        isOpen,
        openBag,
        closeBag,
        addItem,
        updateQty,
        removeItem,
        clearBag,
      }}
    >
      {children}

      {/* Slide-over Order Enquiry Bag Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeBag}
              className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              aria-label="Order Enquiry Bag"
              className="fixed top-0 right-0 bottom-0 z-50 flex w-full max-w-md flex-col border-l border-white/10 bg-[#0D0D0D] text-white shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
                <div className="flex items-center gap-3">
                  <ShoppingBag className="h-5 w-5 text-[#D2A45D]" />
                  <div>
                    <h2 className="font-display text-base font-bold tracking-wider uppercase">
                      Enquiry Bag
                    </h2>
                    <p className="text-xs text-[#A5A5A5]">
                      {totalCount} {totalCount === 1 ? "item" : "items"} selected
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeBag}
                  aria-label="Close bag"
                  className="rounded-full p-2 text-[#A5A5A5] transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5">
                {items.length === 0 ? (
                  <div className="flex h-full flex-col items-center justify-center text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-[#151515]">
                      <ShoppingBag className="h-6 w-6 text-[#A5A5A5]" />
                    </div>
                    <p className="font-display text-lg font-bold">Your enquiry bag is empty</p>
                    <p className="mt-2 max-w-xs text-sm text-[#A5A5A5]">
                      Explore the collection or start a custom DTF design request to add items here.
                    </p>
                    <a
                      href="#collections"
                      onClick={closeBag}
                      className="mt-6 inline-flex items-center justify-center border border-[#D2A45D] px-6 py-2.5 text-xs font-semibold tracking-[0.2em] text-[#D2A45D] uppercase transition hover:bg-[#D2A45D] hover:text-[#080808]"
                    >
                      Browse Styles
                    </a>
                  </div>
                ) : (
                  <ul className="space-y-4">
                    {items.map((item) => (
                      <li
                        key={item.key}
                        className="flex gap-4 border border-white/10 bg-[#151515] p-3.5"
                      >
                        {item.product.mediaType === "video" ? (
                          <video
                            src={item.product.mediaSrc}
                            muted
                            playsInline
                            preload="metadata"
                            className="h-20 w-16 shrink-0 bg-[#080808] object-cover"
                          />
                        ) : (
                          <img
                            src={item.product.mediaSrc}
                            alt={item.product.name}
                            className="h-20 w-16 shrink-0 bg-[#080808] object-cover"
                          />
                        )}
                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-semibold text-white">
                                {item.product.name}
                              </h3>
                              <p className="mt-0.5 text-xs text-[#A5A5A5]">
                                Size: <span className="text-white">{item.size}</span> · Color:{" "}
                                <span className="text-white">{item.color}</span>
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.key)}
                              aria-label={`Remove ${item.product.name}`}
                              className="text-[#A5A5A5] transition hover:text-red-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center border border-white/15 bg-[#080808]">
                              <button
                                type="button"
                                onClick={() => updateQty(item.key, -1)}
                                aria-label="Decrease quantity"
                                className="px-2.5 py-1 text-[#A5A5A5] hover:text-white"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="px-3 text-xs font-mono">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateQty(item.key, 1)}
                                aria-label="Increase quantity"
                                className="px-2.5 py-1 text-[#A5A5A5] hover:text-white"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="font-mono text-[11px] text-[#D2A45D]">
                              {item.product.priceLabel}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {items.length > 0 && (
                <div className="border-t border-white/10 bg-[#080808] px-6 py-5">
                  <p className="mb-4 text-xs leading-relaxed text-[#A5A5A5]">
                    No online payment is charged here. Submit your selected items directly via
                    WhatsApp or our Custom Order form to confirm pricing and print details.
                  </p>
                  <div className="flex flex-col gap-2.5">
                    <a
                      href={buildWhatsAppUrl(whatsappSummary())}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 bg-[#D2A45D] px-5 py-3.5 text-xs font-bold tracking-[0.2em] text-[#080808] uppercase transition hover:bg-[#e3b977]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Send Enquiry via WhatsApp
                    </a>
                    <a
                      href="#custom-design"
                      onClick={closeBag}
                      className="flex w-full items-center justify-center border border-white/15 px-5 py-3 text-xs font-semibold tracking-[0.2em] text-white uppercase transition hover:border-white/40"
                    >
                      Continue to Custom Form
                    </a>
                  </div>
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </EnquiryBagContext.Provider>
  );
}

export function useEnquiryBag() {
  const ctx = useContext(EnquiryBagContext);
  if (!ctx) {
    throw new Error("useEnquiryBag must be used inside EnquiryBagProvider");
  }
  return ctx;
}
