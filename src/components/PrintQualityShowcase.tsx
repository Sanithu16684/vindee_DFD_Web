"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Eye, Layers, MoveHorizontal, Sparkles } from "lucide-react";

export function PrintQualityShowcase() {
  const [sliderPos, setSliderPos] = useState(50);

  return (
    <section
      id="print-quality"
      className="relative border-t border-white/10 bg-[#080808] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs tracking-[0.26em] text-[#D2A45D] uppercase">
              Macro Visual Inspection
            </p>
            <h2 className="mt-3 font-display text-4xl leading-[0.96] font-extrabold tracking-tight text-white uppercase sm:text-5xl lg:text-6xl">
              DETAIL YOU CAN SEE UP CLOSE.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[#A5A5A5]">
              Inspect how vibrant DTF ink layers sit cleanly across both dark charcoal and warm
              cream cotton textures — preserving sharp outlines, fine gradients, and expressive
              artwork detail.
            </p>
          </div>
        </div>

        {/* Interactive Before/After Macro Comparison */}
        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="relative aspect-[16/10] w-full overflow-hidden border border-white/15 bg-[#151515] select-none">
              {/* Base Layer: Macro Print on Light Cream Fabric */}
              <video
                src="/media/macro-fabric.mp4"
                autoPlay
                loop
                muted
                playsInline
                className="h-full w-full object-cover"
              />

              {/* Clipped Overlay Layer: DTF Heat-Transfer on Dark Charcoal Fabric */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              >
                <video
                  src="/media/dtf-transfer.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Divider Line & Handle */}
              <div
                className="pointer-events-none absolute top-0 bottom-0 z-20 w-[2px] bg-[#D2A45D] shadow-[0_0_20px_rgba(210,164,93,0.9)]"
                style={{ left: `${sliderPos}%` }}
              >
                <div className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#D2A45D] bg-[#080808] text-[#D2A45D] shadow-xl">
                  <MoveHorizontal className="h-5 w-5" />
                </div>
              </div>

              {/* Labels */}
              <div className="pointer-events-none absolute top-4 left-4 z-10 border border-white/15 bg-[#080808]/80 px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] text-white uppercase backdrop-blur-md">
                Dark Garment DTF Detail
              </div>
              <div className="pointer-events-none absolute top-4 right-4 z-10 border border-white/15 bg-[#080808]/80 px-3 py-1.5 font-mono text-[10px] tracking-[0.2em] text-[#D2A45D] uppercase backdrop-blur-md">
                Light Knit Macro Edge
              </div>

              {/* Accessible Range Input Overlay */}
              <input
                type="range"
                min={5}
                max={95}
                value={sliderPos}
                onChange={(e) => setSliderPos(Number(e.target.value))}
                aria-label="Compare dark garment DTF print and light fabric macro detail"
                className="absolute inset-0 z-30 h-full w-full cursor-ew-resize touch-none opacity-0"
              />
            </div>

            <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-[#A5A5A5]">
              <span>Drag slider to compare dark vs. light fabric print appearance</span>
              <span className="text-[#D2A45D]">{sliderPos}%</span>
            </div>
          </div>

          {/* Right Highlight Cards */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-4">
            {[
              {
                icon: Sparkles,
                title: "Crisp Graphic Details",
                body: "Fine illustrations, typography, and multi-tone color splatters translate with clean visual clarity.",
              },
              {
                icon: Layers,
                title: "Natural Fabric Texture",
                body: "Macro inspection shows the knit grain alongside smooth, well-defined graphic edges.",
              },
              {
                icon: Eye,
                title: "Vibrant Print Appearance",
                body: "Strong color contrast across both dark studio tones and light cream apparel bases.",
              },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, x: 18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.1 }}
                  className="flex flex-1 flex-col justify-center border border-white/10 bg-[#151515] p-6"
                >
                  <div className="mb-3 flex h-9 w-9 items-center justify-center border border-[#D2A45D]/30 bg-[#080808] text-[#D2A45D]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white uppercase">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A5A5A5]">{item.body}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
