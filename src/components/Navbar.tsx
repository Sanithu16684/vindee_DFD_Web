"use client";

import React, { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "./BrandLogo";
import { useEnquiryBag } from "./EnquiryBagContext";

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "3D Studio", href: "/customizer" },
  { label: "Products", href: "/products" },
  { label: "Collections", href: "#collections" },
  { label: "DTF Printing", href: "#dtf-printing" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalCount, openBag } = useEnquiryBag();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-40 transition-all duration-500 ${
        scrolled
          ? "border-b border-white/10 bg-[#080808]/80 backdrop-blur-xl py-3.5"
          : "bg-gradient-to-b from-[#080808]/85 to-transparent py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#home" aria-label="VEE N DEE Home">
          <BrandLogo />
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative text-xs font-medium tracking-[0.18em] text-[#A5A5A5] uppercase transition-colors hover:text-white after:absolute after:-bottom-1 after:left-0 after:h-[1px] after:w-0 after:bg-[#D2A45D] after:transition-all hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={openBag}
            aria-label="Open enquiry bag"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:border-[#D2A45D] hover:text-[#D2A45D]"
          >
            <ShoppingBag className="h-4 w-4" />
            {totalCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D2A45D] px-1 font-mono text-[10px] font-bold text-[#080808]">
                {totalCount}
              </span>
            )}
          </button>

          <a
            href="#custom-design"
            className="hidden items-center justify-center bg-[#D2A45D] px-5 py-2.5 text-xs font-bold tracking-[0.2em] text-[#080808] uppercase transition hover:bg-[#e5ba78] sm:inline-flex"
          >
            Order Now
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center border border-white/15 bg-white/5 text-white lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-white/10 bg-[#080808]/95 backdrop-blur-xl lg:hidden"
          >
            <nav className="flex flex-col space-y-1 px-6 py-6">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-white/5 py-3.5 font-display text-lg font-bold tracking-wider text-white uppercase transition hover:text-[#D2A45D]"
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#custom-design"
                onClick={() => setMobileOpen(false)}
                className="mt-4 flex items-center justify-center bg-[#D2A45D] py-3.5 text-xs font-bold tracking-[0.22em] text-[#080808] uppercase"
              >
                Order Now
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
