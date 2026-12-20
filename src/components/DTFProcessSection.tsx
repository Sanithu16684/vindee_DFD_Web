"use client";

import React from "react";
import { motion } from "framer-motion";
import { FileImage, Film, Flame, Shirt } from "lucide-react";

const DTF_STEPS = [
  {
    step: "01",
    title: "Artwork Preparation",
    icon: FileImage,
    description:
      "Your custom graphic, typography, or illustration is prepared at high resolution with clean edges and accurate color separation for apparel placement.",
    videoSrc: "/media/hero-rotation.mp4#t=0.2",
    accent: "from-[#D2A45D]/20 to-transparent",
  },
  {
    step: "02",
    title: "Film Transfer",
    icon: Film,
    description:
      "The design is printed onto specialized DTF transfer film with rich pigment layers, preserving fine lines, gradients, and vibrant graphic accents.",
    videoSrc: "/media/dtf-transfer.mp4#t=0.4",
    accent: "from-[#38BDF8]/20 to-transparent",
  },
  {
    step: "03",
    title: "Heat Application",
    icon: Flame,
    description:
      "The prepared transfer film is aligned onto the garment and bonded under controlled heat and pressure so the artwork settles cleanly onto the knit.",
    videoSrc: "/media/macro-fabric.mp4#t=1.2",
    accent: "from-[#F97316]/20 to-transparent",
  },
  {
    step: "04",
    title: "Finished Printed T-Shirt",
    icon: Shirt,
    description:
      "Once peeled and finished, the garment reveals bold color definition, crisp detail, and a clean streetwear-ready presentation.",
    videoSrc: "/media/hero-rotation.mp4#t=3.0",
    accent: "from-[#A855F7]/20 to-transparent",
  },
];

export function DTFProcessSection() {
  return (
    <section
      id="dtf-printing"
      className="relative overflow-hidden bg-[#F5F2EC] py-24 text-[#080808] sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-medium tracking-[0.26em] text-[#9A6F2B] uppercase">
              Direct-To-Film Craft
            </p>
            <h2 className="mt-3 font-display text-4xl leading-[0.96] font-extrabold tracking-tight text-[#080808] uppercase sm:text-5xl lg:text-6xl">
              THE ART OF CUSTOM PRINTING.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[#3A3A3A]">
              Direct-to-Film (DTF) printing unlocks full-color creative freedom on both dark and
              light garments — turning intricate graphics, illustrations, and custom branding into
              wearable statements.
            </p>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {DTF_STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, delay: idx * 0.08 }}
                className="group flex flex-col overflow-hidden border border-[#080808]/12 bg-white shadow-sm transition-transform duration-300 hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#151515]">
                  <video
                    src={item.videoSrc}
                    muted
                    playsInline
                    preload="metadata"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-t ${item.accent}`}
                  />
                  <span className="absolute top-3 left-3 bg-[#080808]/85 px-2.5 py-1 font-mono text-[11px] font-semibold tracking-widest text-[#D2A45D]">
                    {item.step}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center border border-[#080808]/10 bg-[#F5F2EC] text-[#080808]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-xl font-bold tracking-tight text-[#080808] uppercase">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#4A4A4A]">
                    {item.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
