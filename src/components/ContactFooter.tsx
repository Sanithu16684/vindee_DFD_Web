"use client";

import React from "react";
import { ArrowUpRight, Facebook, Instagram, MapPin, MessageCircle, Phone } from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/config/brand";
import { BrandLogo } from "./BrandLogo";

export function ContactFooter() {
  const generalInquiry = `Hello ${BRAND.name}, I would like to enquire about custom DTF T-shirt printing.`;

  return (
    <footer
      id="contact"
      className="relative border-t border-white/10 bg-[#080808] pt-24 pb-12 text-white"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Top CTA Banner */}
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-16 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.26em] text-[#D2A45D] uppercase">
              Connect With {BRAND.name}
            </p>
            <h2 className="mt-3 font-display text-4xl leading-[0.95] font-extrabold tracking-tight uppercase sm:text-5xl lg:text-6xl">
              READY TO PRINT
              <br />
              <span className="text-[#D2A45D]">YOUR VISION?</span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={buildWhatsAppUrl(generalInquiry)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 bg-[#D2A45D] px-7 py-4 text-xs font-bold tracking-[0.22em] text-[#080808] uppercase transition hover:bg-[#e5ba78]"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Enquiry
            </a>
            <a
              href="#custom-design"
              className="inline-flex items-center gap-2 border border-white/20 px-7 py-4 text-xs font-bold tracking-[0.22em] text-white uppercase transition hover:border-[#D2A45D] hover:text-[#D2A45D]"
            >
              Start Custom Order
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Contact Channels Grid */}
        <div className="grid grid-cols-1 gap-10 py-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <BrandLogo />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#A5A5A5]">
              {BRAND.taglinePrimary} {BRAND.taglineSecondary} Custom DTF T-shirt printing and
              expressive streetwear apparel.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#D2A45D] uppercase">
              Navigation
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-[#A5A5A5]">
              {[
                { label: "Home", href: "#home" },
                { label: "Scroll Reveal", href: "#scroll-reveal" },
                { label: "DTF Printing", href: "#dtf-printing" },
                { label: "Collections", href: "#collections" },
                { label: "Custom Design", href: "#custom-design" },
                { label: "About", href: "#about" },
              ].map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="transition hover:text-white">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#D2A45D] uppercase">
              Verified Channels
            </p>
            <ul className="mt-4 space-y-3 text-sm text-[#A5A5A5]">
              <li className="flex items-center gap-3">
                <MessageCircle className="h-4 w-4 shrink-0 text-[#D2A45D]" />
                <a
                  href={buildWhatsAppUrl(generalInquiry)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-white"
                >
                  WhatsApp:{" "}
                  {BRAND.contact.whatsappNumber
                    ? `+${BRAND.contact.whatsappNumber}`
                    : "Open WhatsApp Enquiry"}
                </a>
              </li>

              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#D2A45D]" />
                <span>{BRAND.contact.telephoneDisplay}</span>
              </li>

              <li className="flex items-center gap-3">
                <Facebook className="h-4 w-4 shrink-0 text-[#D2A45D]" />
                {BRAND.contact.facebookUrl ? (
                  <a
                    href={BRAND.contact.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-white"
                  >
                    VEE N DEE on Facebook
                  </a>
                ) : (
                  <span>Facebook page link to be added in brand config</span>
                )}
              </li>

              {BRAND.contact.instagramUrl && (
                <li className="flex items-center gap-3">
                  <Instagram className="h-4 w-4 shrink-0 text-[#D2A45D]" />
                  <a
                    href={BRAND.contact.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition hover:text-white"
                  >
                    VEE N DEE on Instagram
                  </a>
                </li>
              )}

              {BRAND.contact.address && (
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D2A45D]" />
                  <span>{BRAND.contact.address}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#6E6E6E] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#A5A5A5] uppercase">
            {BRAND.taglinePrimary}
          </p>
        </div>
      </div>
    </footer>
  );
}
