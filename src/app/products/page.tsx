"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Box, Info, Loader2 } from "lucide-react";
import { StudioNav } from "@/components/StudioNav";
import { GarmentConfig } from "@/types/studio";

export default function ProductsPage() {
  const [garments, setGarments] = useState<GarmentConfig[]>([]);
  const [category, setCategory] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/garments")
      .then((r) => r.json())
      .then((d) => setGarments(d.garments || []))
      .finally(() => setLoading(false));
  }, []);

  const categories = ["all", ...Array.from(new Set(garments.map((g) => g.category)))];
  const filtered =
    category === "all" ? garments : garments.filter((g) => g.category === category);

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <StudioNav />
      <main className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.26em] text-[#D2A45D] uppercase">
              Configurable 3D Apparel Catalogue
            </p>
            <h1 className="mt-2 font-display text-4xl font-extrabold uppercase sm:text-5xl">
              SELECT YOUR CANVAS.
            </h1>
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-[#D2A45D]/30 bg-[#151515] px-4 py-3 text-xs text-[#A5A5A5] lg:max-w-md">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D2A45D]" />
            <span>
              Catalogue is 100% data-driven. Sample development garments are clearly labelled and
              can be replaced or expanded anytime in the Admin Dashboard.
            </span>
          </div>
        </div>

        {/* Category Filter */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-white/10 pb-4">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md px-4 py-2 font-mono text-xs uppercase transition ${
                category === cat
                  ? "bg-[#D2A45D] font-bold text-[#080808]"
                  : "border border-white/10 bg-[#151515] text-[#A5A5A5] hover:text-white"
              }`}
            >
              {cat.replace(/-/g, " ")}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24 text-sm text-[#A5A5A5]">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#D2A45D]" />
            Loading catalogue...
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((garment) => (
              <article
                key={garment.id}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#151515] p-6 transition hover:border-[#D2A45D]/50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded border border-white/15 bg-[#080808] px-2.5 py-1 font-mono text-[10px] tracking-wider text-[#D2A45D] uppercase">
                      {garment.category.replace(/-/g, " ")}
                    </span>
                    <span className="font-mono text-xs font-semibold text-white">
                      {garment.basePrice !== null
                        ? `${garment.currency} ${garment.basePrice.toFixed(2)}`
                        : "Pricing Not Configured"}
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-2xl font-bold text-white">
                    {garment.name}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#A5A5A5]">
                    {garment.description}
                  </p>

                  {/* Colors */}
                  <div className="mt-5">
                    <p className="font-mono text-[10px] tracking-widest text-[#8E8E8E] uppercase">
                      Available Colors ({garment.colors.length})
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {garment.colors.map((c) => (
                        <span
                          key={c.id}
                          title={c.name}
                          className="h-5 w-5 rounded-full border border-white/25"
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Supported Print Zones */}
                  <div className="mt-4">
                    <p className="font-mono text-[10px] tracking-widest text-[#8E8E8E] uppercase">
                      Supported Print Zones
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {garment.printZones.map((z) => (
                        <span
                          key={z.id}
                          className="rounded border border-white/10 bg-[#0D0D0D] px-2 py-0.5 font-mono text-[10px] text-[#A5A5A5]"
                        >
                          {z.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-6 border-t border-white/10 pt-4">
                  <Link
                    href={`/customizer?garment=${encodeURIComponent(garment.id)}`}
                    className="flex w-full items-center justify-center gap-2 rounded-md bg-[#D2A45D] px-4 py-3 text-xs font-bold tracking-[0.18em] text-[#080808] uppercase transition hover:bg-[#e5ba78]"
                  >
                    <Box className="h-4 w-4" />
                    Customize in 3D
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
