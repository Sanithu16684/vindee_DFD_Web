"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BrandLogo } from "./BrandLogo";

const CRITICAL_VIDEOS = [
  "/media/hero-rotation.mp4",
  "/media/dtf-transfer.mp4",
  "/media/macro-fabric.mp4",
];

export function StudioPreloader() {
  const prefersReducedMotion = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(10);
  const [statusText, setStatusText] = useState("Initializing VEE N DEE Studio...");

  useEffect(() => {
    if (prefersReducedMotion) {
      setVisible(false);
      return;
    }

    let cancelled = false;
    let completedSteps = 0;
    const totalSteps = CRITICAL_VIDEOS.length + 2; // 3 videos + fonts + window load

    const markStep = (label: string) => {
      if (cancelled) return;
      completedSteps = Math.min(totalSteps, completedSteps + 1);
      const pct = Math.min(100, Math.round((completedSteps / totalSteps) * 100));
      setProgress(pct);
      setStatusText(label);
      if (completedSteps >= totalSteps) {
        setTimeout(() => {
          if (!cancelled) setVisible(false);
        }, 280);
      }
    };

    // Step 1: Fonts
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => markStep("Typography loaded..."));
    } else {
      markStep("Typography loaded...");
    }

    // Step 2: Window load
    if (document.readyState === "complete") {
      markStep("Layout ready...");
    } else {
      const onLoad = () => markStep("Layout ready...");
      window.addEventListener("load", onLoad, { once: true });
    }

    // Steps 3-5: Preload studio video assets (metadata + first playable frame)
    const cleanups: (() => void)[] = [];
    CRITICAL_VIDEOS.forEach((src, idx) => {
      const v = document.createElement("video");
      v.muted = true;
      v.playsInline = true;
      v.preload = "auto";
      v.src = src;

      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        markStep(
          idx === 0
            ? "360° garment studio ready..."
            : idx === 1
            ? "DTF transfer showcase ready..."
            : "Macro fabric detail ready..."
        );
      };

      v.addEventListener("loadeddata", done, { once: true });
      v.addEventListener("canplay", done, { once: true });
      v.addEventListener("error", done, { once: true });
      v.load();

      cleanups.push(() => {
        v.removeEventListener("loadeddata", done);
        v.removeEventListener("canplay", done);
        v.removeEventListener("error", done);
        v.removeAttribute("src");
        v.load();
      });
    });

    // Safety cap so slow connections never stall indefinitely
    const safetyTimer = setTimeout(() => {
      if (!cancelled) {
        setProgress(100);
        setStatusText("Entering Studio...");
        setTimeout(() => {
          if (!cancelled) setVisible(false);
        }, 200);
      }
    }, 4500);

    return () => {
      cancelled = true;
      clearTimeout(safetyTimer);
      cleanups.forEach((fn) => fn());
    };
  }, [prefersReducedMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          aria-live="polite"
          aria-label="Loading VEE N DEE Studio assets"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#080808] px-6 text-white"
        >
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(210,164,93,0.12) 0%, rgba(8,8,8,0.98) 65%)",
            }}
          />

          <div className="relative z-10 flex w-full max-w-xs flex-col items-center">
            <BrandLogo className="scale-110" />

            <div className="mt-8 w-full">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-[#A5A5A5] uppercase">
                <span>Loading Assets</span>
                <span className="text-[#D2A45D]">{progress}%</span>
              </div>
              <div className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#A67C37] via-[#D2A45D] to-[#F3D399]"
                  initial={{ width: "8%" }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                />
              </div>
              <p className="mt-3 text-center font-mono text-[10px] tracking-wider text-[#7A7A7A]">
                {statusText}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
