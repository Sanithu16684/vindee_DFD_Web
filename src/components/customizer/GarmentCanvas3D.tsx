"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls, useProgress } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  AlertTriangle,
  Eye,
  Loader2,
  Maximize2,
  Palette,
  RotateCcw,
  Search,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useStudioStore } from "@/store/useStudioStore";
import { CameraPreset, GarmentConfig } from "@/types/studio";
import { ProceduralGarment } from "./ProceduralGarment";
import { GLBGarment, ModelErrorBoundary } from "./GLBGarment";

interface StudioBackdrop {
  id: string;
  label: string;
  swatch: string;
  canvasColor: string;
  gradient: string;
  isLight: boolean;
}

const STUDIO_BACKDROPS: StudioBackdrop[] = [
  {
    id: "studio-grey",
    label: "Studio Grey",
    swatch: "#34373D",
    canvasColor: "#26292E",
    gradient:
      "radial-gradient(circle at 50% 42%, rgba(92,98,108,0.45) 0%, rgba(38,41,46,0.92) 55%, rgba(18,20,23,1) 100%)",
    isLight: false,
  },
  {
    id: "light-studio",
    label: "Light Studio",
    swatch: "#E6E4DF",
    canvasColor: "#E4E2DC",
    gradient:
      "radial-gradient(circle at 50% 40%, rgba(255,255,255,0.95) 0%, rgba(226,224,218,0.95) 58%, rgba(196,192,184,1) 100%)",
    isLight: true,
  },
  {
    id: "warm-cream",
    label: "Warm Cream",
    swatch: "#F5F2EC",
    canvasColor: "#EFECE4",
    gradient:
      "radial-gradient(circle at 50% 40%, rgba(252,250,245,0.98) 0%, rgba(239,235,225,0.96) 58%, rgba(214,205,188,1) 100%)",
    isLight: true,
  },
  {
    id: "charcoal-slate",
    label: "Charcoal",
    swatch: "#1C1D20",
    canvasColor: "#16171A",
    gradient:
      "radial-gradient(circle at 50% 42%, rgba(56,58,64,0.38) 0%, rgba(22,23,26,0.95) 56%, rgba(10,10,12,1) 100%)",
    isLight: false,
  },
  {
    id: "obsidian-gold",
    label: "Obsidian Gold",
    swatch: "#14110C",
    canvasColor: "#0B0B0B",
    gradient:
      "radial-gradient(circle at 50% 42%, rgba(210,164,93,0.16) 0%, rgba(21,21,21,0.58) 46%, rgba(8,8,8,0.98) 85%)",
    isLight: false,
  },
];

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  front: { pos: [0, 0.15, 2.75], target: [0, 0.05, 0] },
  back: { pos: [0, 0.15, -2.75], target: [0, 0.05, 0] },
  left_sleeve: { pos: [2.6, 0.25, 0.35], target: [0.35, 0.2, 0] },
  right_sleeve: { pos: [-2.6, 0.25, 0.35], target: [-0.35, 0.2, 0] },
  orbit360: { pos: [0, 0.18, 2.85], target: [0, 0.05, 0] },
  closeup: { pos: [0, 0.2, 1.45], target: [0, 0.18, 0.25] },
};

function CameraRig({
  preset,
  resetNonce,
  zoomDelta,
  onZoomConsumed,
  controlsRef,
}: {
  preset: CameraPreset;
  resetNonce: number;
  zoomDelta: number;
  onZoomConsumed: () => void;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS.front.pos));
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.front.target));
  const transitioning = useRef(false);

  useEffect(() => {
    const cfg = CAMERA_PRESETS[preset] ?? CAMERA_PRESETS.front;
    desiredPos.current.set(...cfg.pos);
    desiredTarget.current.set(...cfg.target);
    transitioning.current = true;
  }, [preset, resetNonce]);

  useEffect(() => {
    if (zoomDelta === 0) return;
    const dir = camera.position.clone().sub(controlsRef.current?.target ?? new THREE.Vector3());
    const dist = dir.length();
    const nextDist = Math.max(1.05, Math.min(4.6, dist + zoomDelta));
    dir.normalize().multiplyScalar(nextDist);
    desiredPos.current.copy((controlsRef.current?.target ?? new THREE.Vector3()).clone().add(dir));
    transitioning.current = true;
    onZoomConsumed();
  }, [zoomDelta, camera, controlsRef, onZoomConsumed]);

  useFrame((_, delta) => {
    if (transitioning.current) {
      const t = 1 - Math.exp(-7 * delta);
      camera.position.lerp(desiredPos.current, t);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget.current, t);
        controlsRef.current.update();
      }
      if (camera.position.distanceTo(desiredPos.current) < 0.015) {
        transitioning.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={false}
      enableDamping
      dampingFactor={0.07}
      minDistance={1.05}
      maxDistance={4.6}
      autoRotate={preset === "orbit360"}
      autoRotateSpeed={1.8}
      onStart={() => {
        transitioning.current = false;
      }}
    />
  );
}

function ModelLoadingOverlay({ garmentName }: { garmentName: string }) {
  const { active, progress, item } = useProgress();
  if (!active) return null;

  const pct = Math.max(4, Math.min(100, Math.round(progress)));
  const fileLabel = item ? item.split("/").pop() : "3D Garment";

  return (
    <div
      aria-live="polite"
      className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#080808]/88 px-6 backdrop-blur-md transition-opacity"
    >
      <div className="w-full max-w-xs rounded-xl border border-white/10 bg-[#121212]/95 p-5 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D2A45D]/40 bg-[#080808]">
            <Loader2 className="h-4 w-4 animate-spin text-[#D2A45D]" />
          </div>
          <div className="min-w-0">
            <p className="font-mono text-[10px] tracking-[0.22em] text-[#D2A45D] uppercase">
              Loading 3D Assets
            </p>
            <p className="truncate text-xs font-semibold text-white">{garmentName}</p>
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between font-mono text-[10px] text-[#A5A5A5]">
            <span className="truncate pr-2">{fileLabel}</span>
            <span className="text-[#D2A45D]">{pct}%</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-[#A67C37] via-[#D2A45D] to-[#F3D399] transition-all duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function GarmentCanvas3D({
  garment,
  canvasDomRef,
}: {
  garment: GarmentConfig;
  canvasDomRef: React.MutableRefObject<HTMLCanvasElement | null>;
}) {
  const {
    selectedColorId,
    layers,
    activeZoneKey,
    selectedLayerId,
    cameraPreset,
    cameraResetNonce,
    closeupMode,
    setCameraPreset,
    resetCamera,
    setCloseupMode,
  } = useStudioStore();

  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [zoomDelta, setZoomDelta] = useState(0);
  const [showGuides, setShowGuides] = useState(true);
  const [modelError, setModelError] = useState<string | null>(null);
  const [backdropId, setBackdropId] = useState<string>("studio-grey");

  const activeBackdrop =
    STUDIO_BACKDROPS.find((b) => b.id === backdropId) ?? STUDIO_BACKDROPS[0];

  useEffect(() => {
    setModelError(null);
  }, [garment.id, garment.glbModelPath]);

  const activeColor =
    garment.colors.find((c) => c.id === selectedColorId) ?? garment.colors[0];
  const colorHex = activeColor?.hex ?? "#141414";

  const viewButtons: { id: CameraPreset; label: string }[] = [
    { id: "front", label: "FRONT" },
    { id: "back", label: "BACK" },
    { id: "left_sleeve", label: "LEFT SLEEVE" },
    { id: "right_sleeve", label: "RIGHT SLEEVE" },
    { id: "orbit360", label: "360 VIEW" },
  ];

  return (
    <div
      className="relative flex h-full min-h-[340px] w-full flex-col overflow-hidden rounded-xl border border-white/10 transition-colors duration-300"
      style={{ backgroundColor: activeBackdrop.canvasColor }}
    >
      {/* Studio radial spotlight background */}
      <div
        className="pointer-events-none absolute inset-0 transition-all duration-300"
        style={{ background: activeBackdrop.gradient }}
      />

      {/* Top HUD Bar */}
      <div className="pointer-events-none absolute top-2.5 right-2.5 left-2.5 z-20 flex flex-wrap items-center justify-between gap-1.5 sm:top-3 sm:right-3 sm:left-3 sm:gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div className="hidden items-center gap-2 rounded-lg border border-white/10 bg-[#080808]/80 px-3 py-1.5 backdrop-blur-md sm:flex">
            <span className="h-2 w-2 rounded-full bg-[#D2A45D]" />
            <span className="font-mono text-[10px] tracking-[0.18em] text-white/90 uppercase">
              {garment.glbModelPath && !modelError
                ? "3D Apparel GLB"
                : "Development 3D Model"}
            </span>
          </div>

          {/* Studio Model Background Switcher */}
          <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#080808]/80 px-2 py-1.5 backdrop-blur-md sm:px-2.5">
            <Palette className="h-3.5 w-3.5 text-[#D2A45D]" />
            <span className="hidden font-mono text-[10px] tracking-wider text-[#A5A5A5] uppercase sm:inline">
              Backdrop
            </span>
            <div className="flex items-center gap-1.5 sm:gap-1">
              {STUDIO_BACKDROPS.map((bg) => (
                <button
                  key={bg.id}
                  type="button"
                  title={bg.label}
                  aria-label={`Set studio background to ${bg.label}`}
                  onClick={() => setBackdropId(bg.id)}
                  className={`h-4 w-4 rounded-full border transition ${
                    backdropId === bg.id
                      ? "scale-115 border-[#D2A45D] ring-2 ring-[#D2A45D]/50"
                      : "border-white/30 hover:border-white"
                  }`}
                  style={{ backgroundColor: bg.swatch }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowGuides((v) => !v)}
            title="Toggle print zone guide"
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 font-mono text-[10px] tracking-wider uppercase backdrop-blur-md transition sm:gap-1.5 sm:px-2.5 ${
              showGuides
                ? "border-[#D2A45D]/50 bg-[#D2A45D]/15 text-[#D2A45D]"
                : "border-white/10 bg-[#080808]/80 text-[#A5A5A5] hover:text-white"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Zone Guide</span>
          </button>

          <button
            type="button"
            onClick={() => setCloseupMode(!closeupMode)}
            title="Toggle Close-Up Fabric & Print Inspection"
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 font-mono text-[10px] tracking-wider uppercase backdrop-blur-md transition sm:gap-1.5 sm:px-2.5 ${
              closeupMode
                ? "border-[#D2A45D] bg-[#D2A45D] font-bold text-[#080808]"
                : "border-white/10 bg-[#080808]/80 text-[#A5A5A5] hover:text-white"
            }`}
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Close-Up</span>
          </button>
        </div>
      </div>

      {/* Model Load Error Notice */}
      {modelError && (
        <div className="absolute top-14 right-3 left-3 z-20 flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-950/80 px-3.5 py-2 text-xs text-amber-200 backdrop-blur-md">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            Custom GLB failed to load ({modelError}). Showing built-in 3D garment placeholder.
          </span>
        </div>
      )}

      {/* Live 3D Asset Loader Overlay (tracks GLB download & texture parse progress) */}
      <ModelLoadingOverlay garmentName={garment.name} />

      {/* Three.js / React Three Fiber Canvas */}
      <div className="relative flex-1 touch-none">
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [0, 0.15, 2.75], fov: 38 }}
          gl={{
            antialias: true,
            preserveDrawingBuffer: true,
            powerPreference: "high-performance",
          }}
          onCreated={({ gl }) => {
            canvasDomRef.current = gl.domElement;
          }}
        >
          <ambientLight intensity={activeBackdrop.isLight ? 0.9 : 0.78} />
          <directionalLight
            position={[3.5, 4.5, 4.5]}
            intensity={activeBackdrop.isLight ? 1.65 : 1.55}
            castShadow
            shadow-mapSize={[1024, 1024]}
            color="#FFF7EC"
          />
          <directionalLight position={[-3.5, 2.5, -3.5]} intensity={1.05} color="#DCEBFF" />
          <directionalLight position={[0, -2, 3]} intensity={0.4} color="#D2A45D" />

          <Suspense fallback={null}>
            {garment.glbModelPath && !modelError ? (
              <ModelErrorBoundary onError={(msg) => setModelError(msg)}>
                <GLBGarment
                  modelUrl={garment.glbModelPath}
                  garment={garment}
                  colorHex={colorHex}
                  layers={layers}
                  activeZoneKey={activeZoneKey}
                  selectedLayerId={selectedLayerId}
                  showGuides={showGuides}
                />
              </ModelErrorBoundary>
            ) : (
              <ProceduralGarment
                garment={garment}
                colorHex={colorHex}
                layers={layers}
                activeZoneKey={activeZoneKey}
                selectedLayerId={selectedLayerId}
                showGuides={showGuides}
              />
            )}
          </Suspense>

          <ContactShadows
            position={[0, -0.96, 0]}
            opacity={0.55}
            scale={4.5}
            blur={2.4}
            far={2.2}
          />

          <CameraRig
            preset={cameraPreset}
            resetNonce={cameraResetNonce}
            zoomDelta={zoomDelta}
            onZoomConsumed={() => setZoomDelta(0)}
            controlsRef={controlsRef}
          />
        </Canvas>
      </div>

      {/* Bottom Camera & View Controls */}
      <div className="relative z-20 flex items-center justify-between gap-2 border-t border-white/10 bg-[#101010]/95 px-2.5 py-2 backdrop-blur-md sm:px-3 sm:py-2.5">
        <div className="flex flex-nowrap items-center gap-1 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
          {viewButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setCameraPreset(btn.id)}
              className={`shrink-0 rounded-md px-2.5 py-1.5 font-mono text-[10px] font-semibold tracking-[0.12em] uppercase transition ${
                cameraPreset === btn.id
                  ? "bg-[#D2A45D] text-[#080808]"
                  : "bg-[#191919] text-[#A5A5A5] hover:bg-white/10 hover:text-white"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setZoomDelta(-0.45)}
            aria-label="Zoom in"
            title="Zoom in"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-[#191919] text-[#A5A5A5] transition hover:border-[#D2A45D] hover:text-white"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoomDelta(0.45)}
            aria-label="Zoom out"
            title="Zoom out"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-[#191919] text-[#A5A5A5] transition hover:border-[#D2A45D] hover:text-white"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={resetCamera}
            aria-label="Reset camera"
            title="Reset camera"
            className="inline-flex h-8 items-center gap-1 rounded-md border border-white/10 bg-[#191919] px-2 font-mono text-[10px] text-[#A5A5A5] uppercase transition hover:border-[#D2A45D] hover:text-white sm:px-2.5"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Subtle hint */}
      <div className="pointer-events-none absolute right-3 bottom-14 hidden items-center gap-1.5 font-mono text-[10px] text-[#7A7A7A] sm:flex">
        <Maximize2 className="h-3 w-3" />
        Drag to rotate 360° · Scroll to zoom
      </div>
    </div>
  );
}
