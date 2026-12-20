"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Layers, Sparkles } from "lucide-react";

const TOTAL_FRAMES = 180;

function framePath(index: number) {
  const clamped = Math.max(1, Math.min(TOTAL_FRAMES, index));
  return `/frames/frame_${String(clamped).padStart(3, "0")}.jpg`;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

interface StageMeta {
  index: string;
  range: string;
  label: string;
  headline: string;
  subcopy: string;
}

const STAGES: StageMeta[] = [
  {
    index: "01",
    range: "0–20%",
    label: "Final Product Form",
    headline: "MORE THAN A T-SHIRT.",
    subcopy: "Studio-cut silhouette paired with crisp, high-contrast DTF graphic presence.",
  },
  {
    index: "02",
    range: "20–40%",
    label: "360° Rotation & Fabric Detail",
    headline: "MORE THAN A T-SHIRT.",
    subcopy: "Every angle reveals the drape, matte studio texture, and sharp graphic placement.",
  },
  {
    index: "03",
    range: "40–65%",
    label: "Conceptual Exploded Layers",
    headline: "YOUR DESIGN. YOUR IDENTITY.",
    subcopy:
      "A conceptual visual breakdown separating garment base, custom graphic artwork, and transfer layer.",
  },
  {
    index: "04",
    range: "65–85%",
    label: "Printing-Reveal Alignment",
    headline: "YOUR DESIGN. YOUR IDENTITY.",
    subcopy: "Artwork visually aligns onto the garment for a unified custom finish.",
  },
  {
    index: "05",
    range: "85–100%",
    label: "Hero Return",
    headline: "MADE TO STAND OUT.",
    subcopy: "Complete, expressive custom apparel crafted for your personal style.",
  },
];

function getStageIndex(progress: number): number {
  if (progress < 0.2) return 0;
  if (progress < 0.4) return 1;
  if (progress < 0.65) return 2;
  if (progress < 0.85) return 3;
  return 4;
}

type FrameSource = HTMLImageElement | ImageBitmap | HTMLCanvasElement;

function getSourceDimensions(src: FrameSource): { w: number; h: number } {
  if (src instanceof HTMLImageElement) {
    return { w: src.naturalWidth || 1280, h: src.naturalHeight || 720 };
  }
  return { w: src.width || 1280, h: src.height || 720 };
}

export function ScrollRevealCanvas() {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // High-density 180-frame memory buffer for synchronous 60/120fps Canvas scrubbing
  const framesRef = useRef<(FrameSource | null)[]>(
    Array.from({ length: TOTAL_FRAMES }, () => null)
  );
  const loadedCountRef = useRef(0);

  // Separate target scroll progress & spring-damped smoothed progress for silky inertia
  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const lastDrawnProgressRef = useRef(-1);
  const lastDrawnCountRef = useRef(-1);
  const activeStageRef = useRef(0);
  const lastPctRef = useRef(0);

  const [activeStage, setActiveStage] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [bufferPct, setBufferPct] = useState(0);

  // 2-Pass High-Density Frame Loader:
  // 1) Checks for optional EZGIF static frames in /public/frames/
  // 2) Otherwise pre-decodes 180 crisp frames directly from /media/hero-rotation.mp4
  //    into GPU-backed ImageBitmaps (Pass 1: 30 keyframes immediately; Pass 2: all 180 frames)
  useEffect(() => {
    if (prefersReducedMotion) return;
    let cancelled = false;
    const createdBitmaps: ImageBitmap[] = [];

    const captureVideoToFrame = async (video: HTMLVideoElement): Promise<FrameSource> => {
      const maxW = 1280;
      const vw = video.videoWidth || 1280;
      const vh = video.videoHeight || 720;
      const scale = vw > maxW ? maxW / vw : 1;
      const targetW = Math.round(vw * scale);
      const targetH = Math.round(vh * scale);

      if (typeof createImageBitmap === "function") {
        const bmp = await createImageBitmap(video, {
          resizeWidth: targetW,
          resizeHeight: targetH,
          resizeQuality: "high",
        });
        createdBitmaps.push(bmp);
        return bmp;
      }

      const off = document.createElement("canvas");
      off.width = targetW;
      off.height = targetH;
      const octx = off.getContext("2d");
      octx?.drawImage(video, 0, 0, targetW, targetH);
      return off;
    };

    const seekVideo = (video: HTMLVideoElement, time: number) =>
      new Promise<void>((resolve) => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          video.removeEventListener("seeked", finish);
          clearTimeout(timer);
          resolve();
        };
        const timer = setTimeout(finish, 450);
        video.addEventListener("seeked", finish, { once: true });
        try {
          video.currentTime = time;
        } catch {
          finish();
        }
      });

    const decodeFromVideo = async () => {
      const video = document.createElement("video");
      video.src = "/media/hero-rotation.mp4";
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      video.crossOrigin = "anonymous";

      await new Promise<void>((resolve) => {
        if (video.readyState >= 1) return resolve();
        video.addEventListener("loadedmetadata", () => resolve(), { once: true });
        video.addEventListener("error", () => resolve(), { once: true });
        video.load();
      });

      if (cancelled || !video.duration || !isFinite(video.duration)) {
        video.removeAttribute("src");
        video.load();
        return;
      }

      const duration = video.duration;

      // Build 2-pass extraction order:
      // Pass 1: every 6th frame (30 keyframes) for instant smooth scrubbing
      // Pass 2: every 2nd frame (60 more) for high smoothness
      // Pass 3: remaining odd frames (full 180 frames)
      const order: number[] = [];
      const seen = new Set<number>();
      const pushPass = (step: number) => {
        for (let i = 0; i < TOTAL_FRAMES; i += step) {
          if (!seen.has(i)) {
            seen.add(i);
            order.push(i);
          }
        }
      };
      pushPass(6);
      if (!seen.has(TOTAL_FRAMES - 1)) {
        seen.add(TOTAL_FRAMES - 1);
        order.push(TOTAL_FRAMES - 1);
      }
      pushPass(2);
      pushPass(1);

      for (const idx of order) {
        if (cancelled) break;
        const t = (idx / (TOTAL_FRAMES - 1)) * Math.max(0.05, duration - 0.02);
        await seekVideo(video, t);
        if (cancelled) break;
        try {
          const frame = await captureVideoToFrame(video);
          if (!cancelled) {
            framesRef.current[idx] = frame;
            loadedCountRef.current += 1;
            const pct = Math.round((loadedCountRef.current / TOTAL_FRAMES) * 100);
            if (loadedCountRef.current % 6 === 0 || loadedCountRef.current === TOTAL_FRAMES) {
              setBufferPct(pct);
            }
          }
        } catch {
          // Skip frame if decode temporarily busy
        }
      }

      video.pause();
      video.removeAttribute("src");
      video.load();
    };

    const loadStaticSequence = async (firstImg: HTMLImageElement) => {
      framesRef.current[0] = firstImg;
      loadedCountRef.current = 1;

      const loadOne = (idx: number) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.decoding = "async";
          img.src = framePath(idx + 1);
          img.onload = () => {
            if (!cancelled) {
              framesRef.current[idx] = img;
              loadedCountRef.current += 1;
              if (loadedCountRef.current % 8 === 0 || loadedCountRef.current === TOTAL_FRAMES) {
                setBufferPct(Math.round((loadedCountRef.current / TOTAL_FRAMES) * 100));
              }
            }
            resolve();
          };
          img.onerror = () => resolve();
        });

      const pass1: number[] = [];
      for (let i = 6; i < TOTAL_FRAMES; i += 6) pass1.push(i);
      pass1.push(TOTAL_FRAMES - 1);
      await Promise.all(pass1.map(loadOne));

      const rest: number[] = [];
      for (let i = 1; i < TOTAL_FRAMES; i++) {
        if (!pass1.includes(i)) rest.push(i);
      }
      for (let i = 0; i < rest.length && !cancelled; i += 10) {
        await Promise.all(rest.slice(i, i + 10).map(loadOne));
      }
    };

    // Probe for optional static /frames/frame_001.jpg; otherwise pre-decode 180 frames from video
    const probe = new Image();
    probe.src = framePath(1);
    probe.onload = () => {
      if (!cancelled) loadStaticSequence(probe);
    };
    probe.onerror = () => {
      if (!cancelled) decodeFromVideo();
    };

    return () => {
      cancelled = true;
      for (const bmp of createdBitmaps) {
        try {
          bmp.close();
        } catch {
          // ignore
        }
      }
    };
  }, [prefersReducedMotion]);

  // Continuous 60/120fps damped animation loop + sub-frame cross-fade blending
  useEffect(() => {
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const updateTargetFromScroll = () => {
      const rect = container.getBoundingClientRect();
      const scrollable = Math.max(1, container.offsetHeight - window.innerHeight);
      targetProgressRef.current = clamp01(-rect.top / scrollable);
    };

    const findBracketingFrames = (
      floatIdx: number
    ): { a: FrameSource | null; b: FrameSource | null; blend: number } => {
      const frames = framesRef.current;
      const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, floatIdx));
      const lowTarget = Math.floor(clamped);
      const highTarget = Math.min(TOTAL_FRAMES - 1, lowTarget + 1);

      let lowIdx = -1;
      for (let i = lowTarget; i >= 0; i--) {
        if (frames[i]) {
          lowIdx = i;
          break;
        }
      }
      let highIdx = -1;
      for (let i = highTarget; i < TOTAL_FRAMES; i++) {
        if (frames[i]) {
          highIdx = i;
          break;
        }
      }

      if (lowIdx === -1 && highIdx === -1) return { a: null, b: null, blend: 0 };
      if (lowIdx === -1) return { a: frames[highIdx], b: null, blend: 0 };
      if (highIdx === -1 || lowIdx === highIdx) return { a: frames[lowIdx], b: null, blend: 0 };

      const blend = clamp01((clamped - lowIdx) / (highIdx - lowIdx));
      return { a: frames[lowIdx], b: frames[highIdx], blend };
    };

    const drawSourceCover = (
      src: FrameSource,
      w: number,
      h: number,
      scale: number,
      shiftX: number,
      alpha: number
    ) => {
      const { w: srcW, h: srcH } = getSourceDimensions(src);
      const imgAspect = srcW / srcH;
      const canvasAspect = w / h;
      let drawW = w;
      let drawH = h;

      if (canvasAspect < 0.85) {
        // Portrait mobile: keep the full T-shirt & graphic cleanly framed without side-cropping
        drawW = w * 1.15;
        drawH = drawW / imgAspect;
      } else if (canvasAspect > imgAspect) {
        drawW = w;
        drawH = w / imgAspect;
      } else {
        drawH = h;
        drawW = h * imgAspect;
      }

      drawW *= scale;
      drawH *= scale;

      const baseX = (w - drawW) / 2 + shiftX;
      const baseY = (h - drawH) / 2;

      ctx.globalAlpha = alpha;
      ctx.drawImage(src, baseX, baseY, drawW, drawH);
      return { baseX, baseY, drawW, drawH };
    };

    const renderFrame = (p: number) => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.floor(rect.width * dpr));
      const targetH = Math.max(1, Math.floor(rect.height * dpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const w = canvas.width;
      const h = canvas.height;

      ctx.globalAlpha = 1;
      ctx.fillStyle = "#080808";
      ctx.fillRect(0, 0, w, h);

      // Smooth continuous frame progression across the full 0..1 scroll range
      // so every scroll increment delivers high frame density without dead zones
      const frameFloat = p * (TOTAL_FRAMES - 1);
      const { a, b, blend } = findBracketingFrames(frameFloat);

      const detailZoom = smoothstep(0.18, 0.34, p) * (1 - smoothstep(0.38, 0.46, p));
      const explodeAmount =
        smoothstep(0.4, 0.52, p) * (1 - smoothstep(0.66, 0.82, p));
      const alignFlash =
        smoothstep(0.68, 0.78, p) * (1 - smoothstep(0.79, 0.88, p));

      if (a) {
        const scale = 1 + detailZoom * 0.12 - explodeAmount * 0.06;
        const garmentShiftX = -explodeAmount * w * 0.055;
        const baseOpacity = 1 - explodeAmount * 0.18;

        // Layer 1: Base Garment Silhouette with silky sub-frame cross-fade interpolation
        ctx.save();
        const layout = drawSourceCover(a, w, h, scale, garmentShiftX, baseOpacity);
        if (b && blend > 0.01) {
          drawSourceCover(b, w, h, scale, garmentShiftX, baseOpacity * blend);
        }
        ctx.restore();

        // Layer 2 & 3: Conceptual Exploded Artwork & Transfer Film Planes (40-80%)
        if (explodeAmount > 0.01) {
          const cx = w * 0.5;
          const cy = h * 0.5;
          const boxW = Math.min(w * 0.34, h * 0.42);
          const boxH = boxW * 1.18;

          // Conceptual alignment vectors
          ctx.save();
          ctx.strokeStyle = `rgba(210, 164, 93, ${explodeAmount * 0.48})`;
          ctx.lineWidth = Math.max(1, dpr);
          ctx.setLineDash([6 * dpr, 6 * dpr]);
          const corners = [
            [-boxW * 0.48, -boxH * 0.42],
            [boxW * 0.48, -boxH * 0.42],
            [-boxW * 0.48, boxH * 0.42],
            [boxW * 0.48, boxH * 0.42],
          ];
          for (const [ox, oy] of corners) {
            ctx.beginPath();
            ctx.moveTo(cx + ox - explodeAmount * w * 0.055, cy + oy);
            ctx.lineTo(
              cx + ox + explodeAmount * w * 0.11,
              cy + oy - explodeAmount * h * 0.03
            );
            ctx.stroke();
          }
          ctx.restore();

          // Separated Graphic Artwork Layer
          ctx.save();
          const artShiftX = explodeAmount * w * 0.045;
          const artShiftY = -explodeAmount * h * 0.015;
          ctx.translate(artShiftX, artShiftY);
          ctx.beginPath();
          ctx.rect(cx - boxW * 0.5, cy - boxH * 0.5, boxW, boxH);
          ctx.clip();
          ctx.filter = "contrast(1.18) saturate(1.28)";
          ctx.globalAlpha = explodeAmount * 0.92;
          ctx.drawImage(
            a,
            layout.baseX - garmentShiftX,
            layout.baseY,
            layout.drawW,
            layout.drawH
          );
          if (b && blend > 0.01) {
            ctx.globalAlpha = explodeAmount * 0.92 * blend;
            ctx.drawImage(
              b,
              layout.baseX - garmentShiftX,
              layout.baseY,
              layout.drawW,
              layout.drawH
            );
          }
          ctx.restore();

          // Artwork registration outline
          ctx.save();
          ctx.strokeStyle = `rgba(210, 164, 93, ${explodeAmount * 0.85})`;
          ctx.lineWidth = 1.5 * dpr;
          ctx.strokeRect(
            cx - boxW * 0.5 + artShiftX,
            cy - boxH * 0.5 + artShiftY,
            boxW,
            boxH
          );
          ctx.fillStyle = `rgba(210, 164, 93, ${explodeAmount * 0.95})`;
          ctx.font = `600 ${10 * dpr}px monospace`;
          ctx.fillText(
            "GRAPHIC ARTWORK LAYER",
            cx - boxW * 0.5 + artShiftX + 8 * dpr,
            cy - boxH * 0.5 + artShiftY - 8 * dpr
          );
          ctx.restore();

          // Translucent Conceptual Transfer Film Plane
          ctx.save();
          const filmShiftX = explodeAmount * w * 0.11;
          const filmShiftY = -explodeAmount * h * 0.03;
          const fx = cx - boxW * 0.48 + filmShiftX;
          const fy = cy - boxH * 0.48 + filmShiftY;
          const fw = boxW * 0.96;
          const fh = boxH * 0.96;

          const sheen = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
          sheen.addColorStop(0, `rgba(255, 255, 255, ${explodeAmount * 0.14})`);
          sheen.addColorStop(0.5, `rgba(210, 164, 93, ${explodeAmount * 0.08})`);
          sheen.addColorStop(1, `rgba(120, 210, 255, ${explodeAmount * 0.12})`);
          ctx.fillStyle = sheen;
          ctx.fillRect(fx, fy, fw, fh);

          ctx.strokeStyle = `rgba(255, 255, 255, ${explodeAmount * 0.45})`;
          ctx.lineWidth = 1 * dpr;
          ctx.strokeRect(fx, fy, fw, fh);

          ctx.fillStyle = `rgba(255, 255, 255, ${explodeAmount * 0.82})`;
          ctx.font = `600 ${10 * dpr}px monospace`;
          ctx.fillText("TRANSFER LAYER", fx + 8 * dpr, fy + fh + 16 * dpr);
          ctx.restore();
        }

        // Stage 4: Warm gold printing-reveal alignment glow (65-85%)
        if (alignFlash > 0.01) {
          ctx.save();
          const scanY = h * (0.22 + ((p - 0.65) / 0.2) * 0.56);
          const glow = ctx.createLinearGradient(0, scanY - 70 * dpr, 0, scanY + 70 * dpr);
          glow.addColorStop(0, "rgba(210, 164, 93, 0)");
          glow.addColorStop(0.5, `rgba(210, 164, 93, ${alignFlash * 0.34})`);
          glow.addColorStop(1, "rgba(210, 164, 93, 0)");
          ctx.fillStyle = glow;
          ctx.fillRect(0, scanY - 70 * dpr, w, 140 * dpr);

          ctx.fillStyle = `rgba(255, 232, 185, ${alignFlash * 0.85})`;
          ctx.fillRect(w * 0.2, scanY, w * 0.6, 1.5 * dpr);
          ctx.restore();
        }
      }

      // Studio edge vignette
      ctx.globalAlpha = 1;
      const vignette = ctx.createRadialGradient(
        w * 0.5,
        h * 0.5,
        Math.min(w, h) * 0.22,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.72
      );
      vignette.addColorStop(0, "rgba(8,8,8,0)");
      vignette.addColorStop(1, "rgba(8,8,8,0.82)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);
    };

    updateTargetFromScroll();
    smoothProgressRef.current = targetProgressRef.current;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Frame-rate-independent exponential smoothing (silky inertia on mouse wheel & touch)
      const target = targetProgressRef.current;
      const current = smoothProgressRef.current;
      const alpha = 1 - Math.exp(-10 * dt);
      const next = Math.abs(target - current) < 0.00015 ? target : current + (target - current) * alpha;
      smoothProgressRef.current = next;

      const stage = getStageIndex(next);
      if (stage !== activeStageRef.current) {
        activeStageRef.current = stage;
        setActiveStage(stage);
      }

      const pct = Math.round(next * 100);
      if (pct !== lastPctRef.current) {
        lastPctRef.current = pct;
        setProgressPct(pct);
      }

      // Only redraw when smoothed progress or loaded frame count changed
      if (
        Math.abs(next - lastDrawnProgressRef.current) > 0.00008 ||
        loadedCountRef.current !== lastDrawnCountRef.current
      ) {
        lastDrawnProgressRef.current = next;
        lastDrawnCountRef.current = loadedCountRef.current;
        renderFrame(next);
      }

      rafId = requestAnimationFrame(tick);
    };

    const onResize = () => {
      updateTargetFromScroll();
      lastDrawnProgressRef.current = -1;
    };

    window.addEventListener("scroll", updateTargetFromScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateTargetFromScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return (
      <section
        id="scroll-reveal"
        className="border-y border-white/10 bg-[#080808] px-5 py-24 sm:px-8"
      >
        <div className="mx-auto max-w-7xl">
          <p className="font-mono text-xs tracking-[0.26em] text-[#D2A45D] uppercase">
            Signature Showcase
          </p>
          <h2 className="mt-3 font-display text-4xl font-extrabold uppercase sm:text-5xl">
            MORE THAN A T-SHIRT.
          </h2>
          <p className="mt-4 max-w-2xl text-[#A5A5A5]">
            Reduced motion is enabled. Explore the conceptual garment and print stages below.
          </p>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                time: "0.2",
                title: "MORE THAN A T-SHIRT.",
                desc: "Final product form with crisp studio streetwear silhouette.",
              },
              {
                time: "1.6",
                title: "YOUR DESIGN. YOUR IDENTITY.",
                desc: "Conceptual breakdown of garment, artwork, and transfer layer alignment.",
              },
              {
                time: "3.1",
                title: "MADE TO STAND OUT.",
                desc: "Complete custom DTF T-shirt finished to express your personal style.",
              },
            ].map((card) => (
              <div
                key={card.title}
                className="overflow-hidden border border-white/10 bg-[#151515]"
              >
                <video
                  src={`/media/hero-rotation.mp4#t=${card.time}`}
                  muted
                  playsInline
                  preload="metadata"
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="p-6">
                  <h3 className="font-display text-lg font-bold uppercase">{card.title}</h3>
                  <p className="mt-2 text-sm text-[#A5A5A5]">{card.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const stage = STAGES[activeStage];

  return (
    <section
      id="scroll-reveal"
      ref={containerRef}
      className="relative h-[400vh] w-full bg-[#080808]"
      aria-label="Scroll-linked T-shirt reveal experience"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <canvas ref={canvasRef} className="block h-full w-full" />

        <div className="pointer-events-none absolute inset-0 z-10 mx-auto flex max-w-7xl flex-col justify-between px-5 pt-24 pb-10 sm:px-8">
          <div className="flex items-start justify-between gap-4">
            <div className="inline-flex items-center gap-3 border border-white/15 bg-[#080808]/75 px-4 py-2 backdrop-blur-md">
              <Layers className="h-4 w-4 text-[#D2A45D]" />
              <div>
                <p className="font-mono text-[10px] tracking-[0.24em] text-[#D2A45D] uppercase">
                  Stage {stage.index} · {stage.range}
                </p>
                <p className="text-xs font-medium text-white">{stage.label}</p>
              </div>
            </div>

            <div className="hidden items-center gap-2 border border-white/10 bg-[#080808]/75 px-3.5 py-2 font-mono text-[11px] text-[#A5A5A5] backdrop-blur-md sm:flex">
              <Sparkles className="h-3.5 w-3.5 text-[#D2A45D]" />
              <span>SCROLL</span>
              <span className="text-white">{String(progressPct).padStart(2, "0")}%</span>
              {bufferPct < 100 && (
                <span className="ml-1 border-l border-white/15 pl-2 text-[10px] text-[#D2A45D]">
                  HD {bufferPct}%
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h2
                key={stage.headline}
                className="font-display text-4xl leading-[0.95] font-extrabold tracking-tight text-white uppercase drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)] sm:text-6xl lg:text-7xl"
              >
                {stage.headline}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                {stage.subcopy}
              </p>
              {activeStage === 2 && (
                <p className="mt-2 font-mono text-[10px] tracking-[0.16em] text-[#D2A45D]/90 uppercase">
                  * Conceptual visual layer breakdown — illustrative animation, not a literal
                  DTF manufacturing demonstration.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2 lg:col-span-4 lg:items-end">
              <div className="flex w-full max-w-xs items-center gap-1.5">
                {STAGES.map((s, idx) => (
                  <div key={s.index} className="h-1 flex-1 overflow-hidden bg-white/15">
                    <div
                      className="h-full bg-[#D2A45D] transition-all duration-200"
                      style={{
                        width: idx <= activeStage ? "100%" : "0%",
                        opacity: idx === activeStage ? 1 : idx < activeStage ? 0.55 : 0,
                      }}
                    />
                  </div>
                ))}
              </div>
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#A5A5A5] uppercase">
                Scroll to explore all 5 stages
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
