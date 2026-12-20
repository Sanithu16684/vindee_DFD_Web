"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Info, Plus, ShoppingBag } from "lucide-react";
import {
  COLLECTION_CATEGORIES,
  CollectionCategory,
  ProductItem,
  SAMPLE_PRODUCTS,
} from "@/config/brand";
import { useEnquiryBag } from "./EnquiryBagContext";

function ProductCard({ product }: { product: ProductItem }) {
  const { addItem } = useEnquiryBag();
  const [selectedSize, setSelectedSize] = useState(product.sizes[1] || product.sizes[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors[0].name);
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45 }}
      className="group flex flex-col overflow-hidden border border-white/10 bg-[#151515] transition hover:border-[#D2A45D]/50"
    >
      {/* Media */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#080808]">
        {product.mediaType === "video" ? (
          <video
            src={product.mediaSrc}
            muted
            loop
            playsInline
            preload="metadata"
            onMouseEnter={(e) => {
              e.currentTarget.play().catch(() => {});
            }}
            onMouseLeave={(e) => {
              e.currentTarget.pause();
            }}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <img
            src={product.mediaSrc}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080808]/80 via-transparent to-transparent" />

        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
          <span className="border border-white/15 bg-[#080808]/80 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] text-[#D2A45D] uppercase backdrop-blur-md">
            {product.badge || product.category}
          </span>
        </div>

        <span className="absolute right-3 bottom-3 bg-[#080808]/80 px-2.5 py-1 font-mono text-[11px] text-white backdrop-blur-md">
          {product.priceLabel}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-6">
        <p className="font-mono text-[10px] tracking-[0.22em] text-[#A5A5A5] uppercase">
          {product.category}
        </p>
        <h3 className="mt-1.5 font-display text-xl font-bold text-white">{product.name}</h3>
        <p className="mt-2.5 text-sm leading-relaxed text-[#A5A5A5]">{product.details}</p>

        {/* Color Picker */}
        <div className="mt-5">
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#A5A5A5] uppercase">
            Color: <span className="text-white">{selectedColor}</span>
          </p>
          <div className="mt-2 flex items-center gap-2.5">
            {product.colors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setSelectedColor(c.name)}
                title={c.name}
                aria-label={`Select color ${c.name}`}
                className={`h-6 w-6 rounded-full border transition ${
                  selectedColor === c.name
                    ? "scale-110 border-[#D2A45D] ring-2 ring-[#D2A45D]/40"
                    : "border-white/25 hover:border-white"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>

        {/* Size Picker */}
        <div className="mt-4">
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#A5A5A5] uppercase">
            Size
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                className={`min-w-9 border px-2.5 py-1 font-mono text-[11px] transition ${
                  selectedSize === size
                    ? "border-[#D2A45D] bg-[#D2A45D] font-bold text-[#080808]"
                    : "border-white/15 bg-[#080808] text-[#A5A5A5] hover:border-white/40 hover:text-white"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>

        {/* Optional Details Toggle */}
        {expanded && (
          <div className="mt-4 border-t border-white/10 pt-3 text-xs leading-relaxed text-[#A5A5A5]">
            Printed with VEE N DEE custom DTF printing. Sample showcase item — confirm garment
            availability and verified pricing directly when submitting your enquiry.
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex items-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => addItem(product, selectedSize, selectedColor)}
            className="flex flex-1 items-center justify-center gap-2 bg-[#D2A45D] px-4 py-3 text-xs font-bold tracking-[0.18em] text-[#080808] uppercase transition hover:bg-[#e5ba78]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add to Enquiry
          </button>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label="Toggle product details"
            className="flex h-[42px] w-[42px] items-center justify-center border border-white/15 bg-[#080808] text-[#A5A5A5] transition hover:border-[#D2A45D] hover:text-[#D2A45D]"
          >
            <Plus className={`h-4 w-4 transition-transform ${expanded ? "rotate-45" : ""}`} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function ShopCollections() {
  const [activeCategory, setActiveCategory] = useState<CollectionCategory>("All");

  const filtered =
    activeCategory === "All"
      ? SAMPLE_PRODUCTS
      : SAMPLE_PRODUCTS.filter((p) => p.category === activeCategory);

  return (
    <section
      id="collections"
      className="relative border-t border-white/10 bg-[#080808] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.26em] text-[#D2A45D] uppercase">
              Curated Apparel
            </p>
            <h2 className="mt-3 font-display text-4xl leading-[0.96] font-extrabold tracking-tight text-white uppercase sm:text-5xl lg:text-6xl">
              SHOP COLLECTIONS.
            </h2>
          </div>

          <div className="flex items-start gap-2.5 border border-[#D2A45D]/30 bg-[#151515] px-4 py-3 text-xs text-[#A5A5A5] lg:max-w-md">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D2A45D]" />
            <span>
              <strong className="text-white">Sample Showcase:</strong> Items below are clearly
              marked placeholders featuring supplied studio visuals until official VEE N DEE
              inventory and verified pricing are added.
            </span>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Collection categories"
          className="mt-10 flex flex-wrap gap-2 border-b border-white/10 pb-5"
        >
          {COLLECTION_CATEGORIES.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2 text-xs font-semibold tracking-[0.16em] uppercase transition ${
                  active
                    ? "bg-[#D2A45D] text-[#080808]"
                    : "border border-white/10 bg-[#151515] text-[#A5A5A5] hover:border-white/30 hover:text-white"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
