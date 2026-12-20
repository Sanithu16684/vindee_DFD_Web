"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Briefcase, Calendar, MessageCircle, Shield, Users } from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/config/brand";

const BULK_USE_CASES = [
  {
    icon: Briefcase,
    title: "Corporate T-Shirts",
    desc: "Clean logo placement and consistent branding for company apparel and staff uniforms.",
  },
  {
    icon: Calendar,
    title: "Event T-Shirts",
    desc: "Custom graphic tees for concerts, launches, festivals, workshops, and brand activations.",
  },
  {
    icon: Shield,
    title: "Team T-Shirts",
    desc: "Unified designs for clubs, sports crews, creative collectives, and university societies.",
  },
  {
    icon: Users,
    title: "Group & Business Orders",
    desc: "Coordinated custom apparel tailored to your sizing mix, artwork, and project timeline.",
  },
];

export function BulkOrderSection() {
  const bulkMessage = `Hello ${BRAND.name}, I would like to request a quote for a bulk custom DTF T-shirt order (Corporate / Event / Team / Group apparel). Please let me know available options and pricing.`;

  return (
    <section
      id="bulk-orders"
      className="relative border-t border-white/10 bg-[#080808] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="overflow-hidden border border-white/10 bg-gradient-to-br from-[#151515] via-[#101010] to-[#080808] p-8 sm:p-12 lg:p-16">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs tracking-[0.26em] text-[#D2A45D] uppercase">
                Group & Commercial Apparel
              </p>
              <h2 className="mt-3 font-display text-4xl leading-[0.96] font-extrabold tracking-tight text-white uppercase sm:text-5xl">
                BULK & TEAM ORDERS.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#A5A5A5]">
                Outfitting a crew, company, event, or brand drop? Reach out to discuss custom DTF
                printing options for multi-piece and custom business apparel orders.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={buildWhatsAppUrl(bulkMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 bg-[#D2A45D] px-6 py-4 text-xs font-bold tracking-[0.2em] text-[#080808] uppercase transition hover:bg-[#e5ba78]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Request a Quote
                </a>
                <a
                  href="#custom-design"
                  className="inline-flex items-center gap-2 border border-white/20 px-6 py-4 text-xs font-bold tracking-[0.2em] text-white uppercase transition hover:border-[#D2A45D] hover:text-[#D2A45D]"
                >
                  Custom Brief
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
              <p className="mt-4 font-mono text-[10px] tracking-[0.16em] text-[#7A7A7A] uppercase">
                * Subject to verified service availability and custom quote confirmation.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {BULK_USE_CASES.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: idx * 0.08 }}
                    className="border border-white/10 bg-[#080808]/80 p-6 transition hover:border-[#D2A45D]/40"
                  >
                    <div className="mb-4 flex h-10 w-10 items-center justify-center border border-[#D2A45D]/30 bg-[#151515] text-[#D2A45D]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-white uppercase">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A5A5A5]">{item.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
