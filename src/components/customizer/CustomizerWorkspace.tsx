"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Layers,
  Loader2,
  ShieldCheck,
  Shirt,
  Upload,
  X,
} from "lucide-react";
import { useStudioStore } from "@/store/useStudioStore";
import { ArtworkUploader } from "./ArtworkUploader";
import { LayerEditorPanel } from "./LayerEditorPanel";
import { QualityCheckerPanel } from "./QualityCheckerPanel";
import { PricingOrderPanel } from "./PricingOrderPanel";

const GarmentCanvas3D = dynamic(
  () => import("./GarmentCanvas3D").then((m) => m.GarmentCanvas3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full min-h-[460px] items-center justify-center rounded-xl border border-white/10 bg-[#0B0B0B] text-xs text-[#A5A5A5]">
        <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#D2A45D]" />
        Initializing 3D Studio Viewport...
      </div>
    ),
  }
);

type LeftTab = "garment" | "artwork" | "layers" | "quality";

export function CustomizerWorkspace() {
  const searchParams = useSearchParams();
  const canvasDomRef = useRef<HTMLCanvasElement | null>(null);
  const [activeTab, setActiveTab] = useState<LeftTab>("garment");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const {
    garments,
    selectedGarmentId,
    selectedColorId,
    selectedSize,
    selectedStyleOption,
    zoneCompatibilityWarning,
    hydrateCatalogue,
    selectGarment,
    selectColor,
    selectSize,
    selectStyleOption,
    dismissCompatibilityWarning,
    loadSavedDesign,
  } = useStudioStore();

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const res = await fetch("/api/garments");
        if (!res.ok) throw new Error("Failed to load garment catalogue.");
        const data = await res.json();
        if (cancelled) return;
        hydrateCatalogue(data.garments, data.pricingSettings);

        const garmentParam = searchParams.get("garment");
        if (garmentParam) {
          selectGarment(garmentParam);
        }

        const designParam = searchParams.get("design");
        if (designParam) {
          const dRes = await fetch(`/api/designs/${encodeURIComponent(designParam)}`);
          if (dRes.ok) {
            const dData = await dRes.json();
            if (!cancelled && dData.design) {
              loadSavedDesign(dData.design);
              setActiveTab("layers");
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : "Failed to initialize studio.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    init();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentGarment =
    garments.find((g) => g.id === selectedGarmentId) ?? garments[0] ?? null;

  if (loading) {
    return (
      <div className="flex min-h-[75vh] items-center justify-center text-sm text-[#A5A5A5]">
        <Loader2 className="mr-2.5 h-5 w-5 animate-spin text-[#D2A45D]" />
        Loading Vee N Dee 3D Studio...
      </div>
    );
  }

  if (loadError || !currentGarment) {
    return (
      <div className="mx-auto max-w-lg py-24 text-center">
        <p className="font-display text-xl font-bold text-white uppercase">
          Studio Unavailable
        </p>
        <p className="mt-2 text-sm text-[#A5A5A5]">
          {loadError || "No active garments are configured in the catalogue."}
        </p>
      </div>
    );
  }

  const tabs: { id: LeftTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "garment", label: "Garment", icon: Shirt },
    { id: "artwork", label: "Artwork", icon: Upload },
    { id: "layers", label: "Edit", icon: Layers },
    { id: "quality", label: "Quality", icon: ShieldCheck },
  ];

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6">
      {/* Zone compatibility warning banner when switching garments */}
      {zoneCompatibilityWarning && (
        <div className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-amber-500/40 bg-amber-950/50 px-4 py-3 text-xs text-amber-200">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <span>{zoneCompatibilityWarning}</span>
          </div>
          <button
            type="button"
            onClick={dismissCompatibilityWarning}
            className="text-amber-300 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 pb-8 lg:grid-cols-12 lg:gap-5 lg:pb-0">
        {/* CENTER (FIRST ON MOBILE): Interactive 3D Garment Viewer */}
        <section
          aria-label="3D Garment Preview"
          className="order-1 h-[54vh] min-h-[360px] max-h-[520px] lg:order-2 lg:col-span-6 lg:h-[calc(100vh-115px)] lg:max-h-none"
        >
          <GarmentCanvas3D garment={currentGarment} canvasDomRef={canvasDomRef} />
        </section>

        {/* LEFT SIDEBAR (SECOND ON MOBILE): Garment, Artwork, Layers & Quality */}
        <aside className="order-2 flex flex-col rounded-xl border border-white/10 bg-[#151515] lg:order-1 lg:col-span-3">
          <div className="grid grid-cols-4 border-b border-white/10 p-1.5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg py-2 font-mono text-[10px] uppercase transition ${
                    active
                      ? "bg-[#D2A45D] font-bold text-[#080808]"
                      : "text-[#A5A5A5] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex-1 p-4 lg:max-h-[calc(100vh-195px)] lg:overflow-y-auto">
            {activeTab === "garment" && (
              <div className="space-y-5">
                {/* Garment Model Picker */}
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] text-[#A5A5A5] uppercase">
                    Select Apparel
                  </p>
                  <div className="mt-2 space-y-2">
                    {garments.map((g) => {
                      const selected = g.id === currentGarment.id;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => selectGarment(g.id)}
                          className={`w-full rounded-lg border p-3 text-left transition ${
                            selected
                              ? "border-[#D2A45D] bg-[#D2A45D]/12"
                              : "border-white/10 bg-[#111111] hover:border-white/30"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-white">{g.name}</span>
                            <span className="font-mono text-[10px] text-[#D2A45D]">
                              {g.basePrice !== null
                                ? `${g.currency} ${g.basePrice}`
                                : "Quote"}
                            </span>
                          </div>
                          <p className="mt-1 font-mono text-[10px] text-[#8E8E8E]">
                            {g.printZones.length} print zones · {g.sizes.length} sizes
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Color Swatches */}
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] text-[#A5A5A5] uppercase">
                    Color:{" "}
                    <span className="text-white">
                      {currentGarment.colors.find((c) => c.id === selectedColorId)?.name}
                    </span>
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2.5">
                    {currentGarment.colors.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => selectColor(c.id)}
                        title={c.name}
                        aria-label={`Color ${c.name}`}
                        className={`h-8 w-8 rounded-full border-2 transition ${
                          selectedColorId === c.id
                            ? "scale-110 border-[#D2A45D] ring-2 ring-[#D2A45D]/40"
                            : "border-white/25 hover:border-white"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* Size Selector */}
                <div>
                  <p className="font-mono text-[10px] tracking-[0.2em] text-[#A5A5A5] uppercase">
                    Size
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {currentGarment.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => selectSize(size)}
                        className={`min-w-10 rounded border px-2.5 py-1.5 font-mono text-xs transition ${
                          selectedSize === size
                            ? "border-[#D2A45D] bg-[#D2A45D] font-bold text-[#080808]"
                            : "border-white/15 bg-[#111111] text-[#A5A5A5] hover:border-white/40 hover:text-white"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Style Options */}
                {currentGarment.styleOptions.length > 0 && (
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.2em] text-[#A5A5A5] uppercase">
                      Style Option
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {currentGarment.styleOptions.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => selectStyleOption(opt)}
                          className={`rounded border px-3 py-1.5 text-xs transition ${
                            selectedStyleOption === opt
                              ? "border-[#D2A45D] bg-[#D2A45D]/15 text-white"
                              : "border-white/10 bg-[#111111] text-[#A5A5A5] hover:text-white"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {currentGarment.isSamplePlaceholder && (
                  <p className="rounded border border-white/10 bg-[#101010] p-3 text-[11px] leading-relaxed text-[#8E8E8E]">
                    Sample development garment. Replace products, colors, sizes, GLB models, and
                    pricing in the Admin Dashboard.
                  </p>
                )}
              </div>
            )}

            {activeTab === "artwork" && <ArtworkUploader />}
            {activeTab === "layers" && <LayerEditorPanel garment={currentGarment} />}
            {activeTab === "quality" && <QualityCheckerPanel garment={currentGarment} />}
          </div>
        </aside>

        {/* RIGHT SIDEBAR (THIRD ON MOBILE): Live Pricing, Save Design & Order Submission */}
        <aside className="order-3 rounded-xl border border-white/10 bg-[#151515] p-4 lg:col-span-3 lg:max-h-[calc(100vh-115px)] lg:overflow-y-auto">
          <PricingOrderPanel garment={currentGarment} canvasDomRef={canvasDomRef} />
        </aside>
      </div>
    </div>
  );
}
