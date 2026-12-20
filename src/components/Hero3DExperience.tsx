"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowUpRight, Sparkles } from "lucide-react";

const StudioScene3D = dynamic(
  () => import("./StudioScene3D").then((m) => m.StudioScene3D),
  { ssr: false }
);

export function Hero3DExperience() {
  const prefersReducedMotion = useReducedMotion();
  const pointerRef = useRef({ x: 0, y: 0 });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, tx: 0, ty: 0 });
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    setIsDesktop(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || !isDesktop) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    pointerRef.current = { x: nx, y: ny };
    setTilt({
      rx: -ny * 6,
      ry: nx * 8,
      tx: nx * 12,
      ty: ny * 8,
    });
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0 };
    setTilt({ rx: 0, ry: 0, tx: 0, ty: 0 });
  };

  return (
    <section
      id="home"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#080808] pt-24 pb-16"
    >
      {/* Subtle studio radial lighting */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background:
            "radial-gradient(circle at 68% 48%, rgba(210,164,93,0.13) 0%, rgba(21,21,21,0.55) 36%, rgba(8,8,8,0.98) 76%)",
        }}
      />

      {/* Lightweight Three.js ambient studio rings & particles (disabled on reduced motion) */}
      {!prefersReducedMotion && <StudioScene3D pointer={pointerRef} />}

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8">
        {/* Left Editorial Typography */}
        <div className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="mb-6 inline-flex items-center gap-2.5 border border-[#D2A45D]/35 bg-[#151515]/80 px-4 py-1.5 backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#D2A45D]" />
            <span className="font-mono text-[11px] tracking-[0.26em] text-[#D2A45D] uppercase">
              WEAR YOUR CREATIVITY.
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-5xl leading-[0.94] font-extrabold tracking-tight text-white uppercase sm:text-6xl xl:text-7xl"
          >
            YOUR DESIGN.
            <br />
            <span className="bg-gradient-to-r from-[#FFFFFF] via-[#F2D399] to-[#D2A45D] bg-clip-text text-transparent">
              YOUR STYLE.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-lg text-base leading-relaxed text-[#A5A5A5] sm:text-lg"
          >
            Premium custom DTF printed T-shirts made to express your identity.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a
              href="#collections"
              className="group inline-flex items-center gap-3 bg-[#D2A45D] px-7 py-4 text-xs font-bold tracking-[0.22em] text-[#080808] uppercase transition hover:bg-[#e5ba78]"
            >
              EXPLORE COLLECTION
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            <a
              href="/customizer"
              className="inline-flex items-center gap-3 border border-white/20 bg-white/5 px-7 py-4 text-xs font-bold tracking-[0.22em] text-white uppercase backdrop-blur-md transition hover:border-[#D2A45D] hover:text-[#D2A45D]"
            >
              CREATE YOUR OWN IN 3D
            </a>
          </motion.div>

          {/* Subtle Brand Pillar Strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6"
          >
            {[
              { k: "DTF PRINT", v: "Direct-to-Film" },
              { k: "CUSTOM", v: "Your Artwork" },
              { k: "APPAREL", v: "Streetwear Cut" },
            ].map((item) => (
              <div key={item.k}>
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#D2A45D] uppercase">
                  {item.k}
                </p>
                <p className="mt-1 text-xs font-medium text-white/90">{item.v}</p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right Floating 3D-Style Rotating Garment */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex items-center justify-center lg:col-span-6"
          style={{ perspective: "1200px" }}
        >
          <div
            className="relative w-full max-w-[540px] transition-transform duration-300 ease-out"
            style={{
              transform: prefersReducedMotion
                ? undefined
                : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translate3d(${tilt.tx}px, ${tilt.ty}px, 0)`,
            }}
          >
            {/* Ambient gold rim aura */}
            <div className="pointer-events-none absolute -inset-6 rounded-full bg-[#D2A45D]/10 blur-3xl" />

            {/* Studio Garment Stage */}
            <motion.div
              animate={
                prefersReducedMotion
                  ? undefined
                  : { y: [-6, 6, -6] }
              }
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0D0D0D] shadow-[0_30px_100px_rgba(0,0,0,0.85)]"
            >
              {/* Soft studio vignette overlay */}
              <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/35" />

              {prefersReducedMotion ? (
                <video
                  src="/media/hero-rotation.mp4#t=0.2"
                  muted
                  playsInline
                  preload="metadata"
                  aria-label="VEE N DEE custom DTF graphic T-shirt in dark studio lighting"
                  className="aspect-[16/10] w-full object-cover sm:aspect-[4/3]"
                />
              ) : (
                <video
                  src="/media/hero-rotation.mp4"
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  className="aspect-[16/10] w-full object-cover sm:aspect-[4/3]"
                />
              )}

              {/* Studio HUD overlay */}
              <div className="absolute right-4 bottom-4 left-4 z-20 flex items-center justify-between border-t border-white/10 pt-3">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.24em] text-[#D2A45D] uppercase">
                    360° Studio Garment View
                  </p>
                  <p className="mt-0.5 text-xs text-white/80">
                    VEE N DEE Custom DTF Showcase
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#080808]/75 px-3 py-1 font-mono text-[10px] tracking-widest text-white/80 uppercase backdrop-blur-md">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#D2A45D]" />
                  Live 3D
                </span>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* Scroll Prompt */}
      <a
        href="#scroll-reveal"
        className="absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-2 text-[#A5A5A5] transition hover:text-[#D2A45D] sm:flex"
      >
        <span className="font-mono text-[10px] tracking-[0.28em] uppercase">
          Scroll to Reveal
        </span>
        <ArrowDown className="h-4 w-4 animate-bounce" />
      </a>
    </section>
  );
}
