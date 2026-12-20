"use client";

import React from "react";
import { motion } from "framer-motion";
import { BrandLogo } from "./BrandLogo";

export function BrandStorySection() {
  return (
    <section
      id="about"
      className="relative border-t border-white/10 bg-[#151515] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Visual Composition using supplied macro & transfer clips */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65 }}
            className="relative lg:col-span-6"
          >
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-8 overflow-hidden border border-white/10 bg-[#080808]">
                <video
                  src="/media/dtf-transfer.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
              <div className="col-span-4 flex flex-col justify-between gap-4">
                <div className="overflow-hidden border border-white/10 bg-[#080808]">
                  <video
                    src="/media/macro-fabric.mp4"
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="aspect-square w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-end border border-[#D2A45D]/30 bg-[#080808] p-4">
                  <p className="font-mono text-[10px] tracking-[0.24em] text-[#D2A45D] uppercase">
                    Philosophy
                  </p>
                  <p className="mt-2 font-display text-sm font-bold leading-snug text-white uppercase">
                    WEAR YOUR CREATIVITY.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Authentic Brand Story — zero fabricated dates, awards, or locations */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <BrandLogo className="mb-6" />

            <p className="font-mono text-xs tracking-[0.26em] text-[#D2A45D] uppercase">
              Brand Identity
            </p>
            <h2 className="mt-3 font-display text-4xl leading-[0.96] font-extrabold tracking-tight text-white uppercase sm:text-5xl">
              YOUR DESIGN.
              <br />
              YOUR STYLE.
            </h2>

            <div className="mt-6 space-y-4 text-base leading-relaxed text-[#A5A5A5]">
              <p>
                <strong className="text-white">VEE N DEE</strong> is a dedicated DTF T-shirt
                printing and custom apparel studio built around one clear idea: what you wear
                should reflect who you are.
              </p>
              <p>
                Whether you are choosing a bold graphic streetwear piece or bringing your own
                original artwork to life, VEE N DEE bridges creative expression with professional
                Direct-to-Film printing — turning personal ideas into wearable identity.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/10 pt-8 sm:grid-cols-3">
              {[
                { label: "Focus", value: "Custom DTF Printing" },
                { label: "Identity", value: "Modern Streetwear" },
                { label: "Promise", value: "Wear Your Creativity" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-mono text-[10px] tracking-[0.22em] text-[#D2A45D] uppercase">
                    {stat.label}
                  </p>
                  <p className="mt-1 font-display text-sm font-bold text-white uppercase">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
