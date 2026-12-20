"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "./BrandLogo";
import { Box, FolderHeart, Home, Package, ShieldCheck, Shirt } from "lucide-react";

const STUDIO_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/customizer", label: "3D Studio", icon: Box },
  { href: "/products", label: "Products", icon: Shirt },
  { href: "/designs", label: "Saved Designs", icon: FolderHeart },
  { href: "/orders", label: "Orders", icon: Package },
];

export function StudioNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#080808]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="Vee N Dee Home">
          <BrandLogo />
        </Link>

        <nav aria-label="Studio Navigation" className="hidden items-center gap-1 md:flex">
          {STUDIO_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium tracking-[0.14em] uppercase transition ${
                  active
                    ? "bg-[#D2A45D]/15 text-[#D2A45D] ring-1 ring-[#D2A45D]/40"
                    : "text-[#A5A5A5] hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/customizer"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#D2A45D] px-3.5 py-2 text-[11px] font-bold tracking-[0.16em] text-[#080808] uppercase transition hover:bg-[#e3b874] md:hidden"
          >
            <Box className="h-3.5 w-3.5" />
            Studio
          </Link>
          <Link
            href="/admin"
            title="Admin Dashboard"
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-[11px] font-medium tracking-[0.14em] uppercase transition ${
              pathname.startsWith("/admin")
                ? "border-[#D2A45D] bg-[#D2A45D]/15 text-[#D2A45D]"
                : "border-white/10 bg-[#151515] text-[#A5A5A5] hover:border-white/30 hover:text-white"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Admin</span>
          </Link>
        </div>
      </div>

      {/* Compact mobile sub-nav */}
      <div className="flex items-center gap-1 overflow-x-auto border-t border-white/5 px-3 py-1.5 md:hidden">
        {STUDIO_LINKS.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 rounded px-2.5 py-1 text-[11px] font-medium tracking-wider uppercase ${
                active ? "bg-[#D2A45D]/20 text-[#D2A45D]" : "text-[#A5A5A5]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
