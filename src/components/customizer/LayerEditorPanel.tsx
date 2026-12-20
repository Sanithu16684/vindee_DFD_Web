"use client";

import React, { useRef, useState } from "react";
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Link2,
  Lock,
  Redo2,
  RotateCcw,
  Trash2,
  Undo2,
  Unlock,
} from "lucide-react";
import { useStudioStore } from "@/store/useStudioStore";
import { GarmentConfig } from "@/types/studio";
import { cmToInches } from "@/lib/quality/checker";

export function LayerEditorPanel({ garment }: { garment: GarmentConfig }) {
  const {
    layers,
    selectedLayerId,
    activeZoneKey,
    historyPast,
    historyFuture,
    setActiveZone,
    selectLayer,
    updateLayer,
    alignSelectedLayer,
    resetSelectedLayerPlacement,
    duplicateLayer,
    deleteLayer,
    toggleLayerLock,
    toggleLayerVisibility,
    moveLayerOrder,
    undo,
    redo,
  } = useStudioStore();

  const [lockAspect, setLockAspect] = useState(true);
  const padRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const selectedLayer = layers.find((l) => l.id === selectedLayerId) ?? null;
  const activeZone =
    garment.printZones.find(
      (z) => z.zoneKey === (selectedLayer?.zoneKey ?? activeZoneKey)
    ) ?? garment.printZones[0];

  const handlePadPointer = (e: React.PointerEvent<HTMLDivElement>, record: boolean) => {
    if (!selectedLayer || selectedLayer.locked || !activeZone || !padRef.current) return;
    const rect = padRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    updateLayer(selectedLayer.id, { x: nx, y: ny }, record);
  };

  return (
    <div className="space-y-5">
      {/* Undo / Redo Header */}
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] tracking-[0.2em] text-[#A5A5A5] uppercase">
          Print Zone & Layers
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={historyPast.length === 0}
            onClick={undo}
            title="Undo"
            className="flex h-7 w-7 items-center justify-center rounded border border-white/10 bg-[#111111] text-[#A5A5A5] transition hover:border-[#D2A45D] hover:text-white disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={historyFuture.length === 0}
            onClick={redo}
            title="Redo"
            className="flex h-7 w-7 items-center justify-center rounded border border-white/10 bg-[#111111] text-[#A5A5A5] transition hover:border-[#D2A45D] hover:text-white disabled:opacity-35"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Supported Print Zone Selector */}
      <div>
        <p className="mb-2 text-[11px] font-medium text-[#A5A5A5]">Active Print Area</p>
        <div className="grid grid-cols-2 gap-1.5">
          {garment.printZones.map((zone) => {
            const count = layers.filter((l) => l.zoneKey === zone.zoneKey).length;
            const isActive = activeZoneKey === zone.zoneKey;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setActiveZone(zone.zoneKey)}
                className={`flex items-center justify-between rounded-md border px-2.5 py-2 text-left text-[11px] transition ${
                  isActive
                    ? "border-[#D2A45D] bg-[#D2A45D]/15 text-white"
                    : "border-white/10 bg-[#111111] text-[#A5A5A5] hover:border-white/30 hover:text-white"
                }`}
              >
                <span className="truncate font-medium">{zone.name}</span>
                {count > 0 && (
                  <span className="ml-1 rounded bg-[#D2A45D] px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#080808]">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {activeZone && (
          <p className="mt-1.5 font-mono text-[10px] text-[#7A7A7A]">
            Max zone: {activeZone.maxWidthCm} × {activeZone.maxHeightCm} cm (
            {cmToInches(activeZone.maxWidthCm)} × {cmToInches(activeZone.maxHeightCm)} in)
          </p>
        )}
      </div>

      {/* Selected Layer Interactive Placement & Numeric Controls */}
      {selectedLayer && activeZone ? (
        <div className="space-y-4 rounded-lg border border-white/10 bg-[#111111] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">
                {selectedLayer.artworkName}
              </p>
              <p className="font-mono text-[10px] text-[#D2A45D]">
                {selectedLayer.widthCm} × {selectedLayer.heightCm} cm (
                {cmToInches(selectedLayer.widthCm)} × {cmToInches(selectedLayer.heightCm)} in)
              </p>
            </div>
            <button
              type="button"
              onClick={resetSelectedLayerPlacement}
              title="Reset placement"
              className="inline-flex items-center gap-1 rounded border border-white/10 px-2 py-1 font-mono text-[10px] text-[#A5A5A5] hover:border-[#D2A45D] hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>

          {/* Interactive Drag Placement Pad */}
          <div>
            <p className="mb-1.5 font-mono text-[10px] text-[#8E8E8E] uppercase">
              Drag to Position inside {activeZone.name}
            </p>
            <div
              ref={padRef}
              onPointerDown={(e) => {
                draggingRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                handlePadPointer(e, true);
              }}
              onPointerMove={(e) => {
                if (!draggingRef.current) return;
                handlePadPointer(e, false);
              }}
              onPointerUp={() => {
                draggingRef.current = false;
              }}
              className="relative mx-auto w-full max-w-[230px] cursor-crosshair touch-none overflow-hidden rounded border border-dashed border-[#D2A45D]/50 bg-[#080808] select-none"
              style={{
                aspectRatio: `${activeZone.maxWidthCm} / ${activeZone.maxHeightCm}`,
              }}
            >
              {/* Center crosshairs */}
              <div className="pointer-events-none absolute top-0 bottom-0 left-1/2 w-[1px] bg-white/10" />
              <div className="pointer-events-none absolute right-0 left-0 top-1/2 h-[1px] bg-white/10" />

              {/* Artwork Box */}
              <div
                className="pointer-events-none absolute flex items-center justify-center border border-[#D2A45D] bg-[#D2A45D]/10"
                style={{
                  width: `${(selectedLayer.widthCm / activeZone.maxWidthCm) * 100}%`,
                  height: `${(selectedLayer.heightCm / activeZone.maxHeightCm) * 100}%`,
                  left: `${(0.5 + selectedLayer.x) * 100}%`,
                  top: `${(0.5 + selectedLayer.y) * 100}%`,
                  transform: `translate(-50%, -50%) rotate(${selectedLayer.rotationDeg}deg)`,
                }}
              >
                <img
                  src={selectedLayer.artworkUrl}
                  alt=""
                  className="h-full w-full object-contain"
                />
              </div>
            </div>
          </div>

          {/* Alignment Helpers */}
          <div className="grid grid-cols-6 gap-1">
            {[
              { id: "left", icon: AlignStartVertical, title: "Align Left" },
              { id: "center", icon: AlignCenterVertical, title: "Center Horizontal" },
              { id: "right", icon: AlignEndVertical, title: "Align Right" },
              { id: "top", icon: AlignStartHorizontal, title: "Align Top" },
              { id: "middle", icon: AlignCenterHorizontal, title: "Center Vertical" },
              { id: "bottom", icon: AlignEndHorizontal, title: "Align Bottom" },
            ].map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.id}
                  type="button"
                  disabled={selectedLayer.locked}
                  onClick={() =>
                    alignSelectedLayer(
                      btn.id as "center" | "left" | "right" | "top" | "bottom" | "middle"
                    )
                  }
                  title={btn.title}
                  className="flex h-8 items-center justify-center rounded border border-white/10 bg-[#171717] text-[#A5A5A5] transition hover:border-[#D2A45D] hover:text-white disabled:opacity-35"
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>

          {/* Move layer to another print zone */}
          <div>
            <label className="block font-mono text-[10px] text-[#8E8E8E] uppercase">
              Assigned Print Zone
            </label>
            <select
              value={selectedLayer.zoneKey}
              disabled={selectedLayer.locked}
              onChange={(e) => {
                updateLayer(selectedLayer.id, { zoneKey: e.target.value, x: 0, y: 0 }, true);
                setActiveZone(e.target.value);
              }}
              className="mt-1 w-full rounded border border-white/15 bg-[#080808] px-2.5 py-1.5 text-xs text-white focus:border-[#D2A45D] focus:outline-none"
            >
              {garment.printZones.map((z) => (
                <option key={z.id} value={z.zoneKey}>
                  {z.name} (max {z.maxWidthCm}×{z.maxHeightCm} cm)
                </option>
              ))}
            </select>
          </div>

          {/* Numeric Controls: X, Y, Width, Height, Rotation */}
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block font-mono text-[10px] text-[#8E8E8E]">X Offset (cm)</label>
              <input
                type="number"
                step={0.5}
                disabled={selectedLayer.locked}
                value={Math.round(selectedLayer.x * activeZone.maxWidthCm * 10) / 10}
                onChange={(e) =>
                  updateLayer(
                    selectedLayer.id,
                    { x: (Number(e.target.value) || 0) / activeZone.maxWidthCm },
                    true
                  )
                }
                className="mt-1 w-full rounded border border-white/15 bg-[#080808] px-2.5 py-1.5 font-mono text-xs text-white focus:border-[#D2A45D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] text-[#8E8E8E]">Y Offset (cm)</label>
              <input
                type="number"
                step={0.5}
                disabled={selectedLayer.locked}
                value={Math.round(selectedLayer.y * activeZone.maxHeightCm * 10) / 10}
                onChange={(e) =>
                  updateLayer(
                    selectedLayer.id,
                    { y: (Number(e.target.value) || 0) / activeZone.maxHeightCm },
                    true
                  )
                }
                className="mt-1 w-full rounded border border-white/15 bg-[#080808] px-2.5 py-1.5 font-mono text-xs text-white focus:border-[#D2A45D] focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="font-mono text-[10px] text-[#8E8E8E]">Width (cm)</label>
                <button
                  type="button"
                  onClick={() => setLockAspect((v) => !v)}
                  title="Lock aspect ratio"
                  className={`inline-flex items-center gap-0.5 font-mono text-[9px] ${
                    lockAspect ? "text-[#D2A45D]" : "text-[#666]"
                  }`}
                >
                  <Link2 className="h-3 w-3" />
                  Ratio
                </button>
              </div>
              <input
                type="number"
                min={2}
                max={activeZone.maxWidthCm}
                step={0.5}
                disabled={selectedLayer.locked}
                value={selectedLayer.widthCm}
                onChange={(e) => {
                  const nextW = Math.max(2, Number(e.target.value) || 2);
                  const aspect =
                    selectedLayer.sourceWidthPx / Math.max(1, selectedLayer.sourceHeightPx);
                  updateLayer(
                    selectedLayer.id,
                    lockAspect
                      ? { widthCm: nextW, heightCm: Math.round((nextW / aspect) * 10) / 10 }
                      : { widthCm: nextW },
                    true
                  );
                }}
                className="mt-1 w-full rounded border border-white/15 bg-[#080808] px-2.5 py-1.5 font-mono text-xs text-white focus:border-[#D2A45D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] text-[#8E8E8E]">Height (cm)</label>
              <input
                type="number"
                min={2}
                max={activeZone.maxHeightCm}
                step={0.5}
                disabled={selectedLayer.locked}
                value={selectedLayer.heightCm}
                onChange={(e) => {
                  const nextH = Math.max(2, Number(e.target.value) || 2);
                  const aspect =
                    selectedLayer.sourceWidthPx / Math.max(1, selectedLayer.sourceHeightPx);
                  updateLayer(
                    selectedLayer.id,
                    lockAspect
                      ? { heightCm: nextH, widthCm: Math.round(nextH * aspect * 10) / 10 }
                      : { heightCm: nextH },
                    true
                  );
                }}
                className="mt-1 w-full rounded border border-white/15 bg-[#080808] px-2.5 py-1.5 font-mono text-xs text-white focus:border-[#D2A45D] focus:outline-none"
              />
            </div>
          </div>

          {/* Rotation Slider + Numeric */}
          <div>
            <div className="flex items-center justify-between font-mono text-[10px] text-[#8E8E8E]">
              <span>Rotation</span>
              <span className="text-white">{selectedLayer.rotationDeg}°</span>
            </div>
            <input
              type="range"
              min={-180}
              max={180}
              step={1}
              disabled={selectedLayer.locked}
              value={selectedLayer.rotationDeg}
              onChange={(e) =>
                updateLayer(selectedLayer.id, { rotationDeg: Number(e.target.value) }, false)
              }
              className="mt-1.5 w-full accent-[#D2A45D]"
            />
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-white/5 bg-[#111111] p-4 text-center text-xs text-[#8E8E8E]">
          Select or upload an artwork layer to position, resize, and rotate it on the 3D garment.
        </div>
      )}

      {/* Layer Stack List */}
      <div className="space-y-2">
        <p className="font-mono text-[10px] tracking-[0.2em] text-[#A5A5A5] uppercase">
          Layers ({layers.length})
        </p>
        {layers.length === 0 ? (
          <p className="text-xs text-[#6E6E6E]">No artwork layers placed yet.</p>
        ) : (
          <div className="space-y-1.5">
            {[...layers].reverse().map((layer) => {
              const isSelected = layer.id === selectedLayerId;
              const zone = garment.printZones.find((z) => z.zoneKey === layer.zoneKey);
              return (
                <div
                  key={layer.id}
                  onClick={() => selectLayer(layer.id)}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border p-2 transition ${
                    isSelected
                      ? "border-[#D2A45D] bg-[#D2A45D]/10"
                      : "border-white/10 bg-[#111111] hover:border-white/25"
                  }`}
                >
                  <img
                    src={layer.artworkUrl}
                    alt=""
                    className="h-8 w-8 shrink-0 rounded border border-white/10 bg-[#080808] object-contain p-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-white">
                      {layer.artworkName}
                    </p>
                    <p className="font-mono text-[10px] text-[#A5A5A5]">
                      {zone?.name ?? `${layer.zoneKey} (unsupported)`}
                    </p>
                  </div>

                  <div
                    className="flex items-center gap-0.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => moveLayerOrder(layer.id, "up")}
                      title="Bring forward"
                      className="p-1 text-[#A5A5A5] hover:text-white"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLayerOrder(layer.id, "down")}
                      title="Send backward"
                      className="p-1 text-[#A5A5A5] hover:text-white"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleLayerVisibility(layer.id)}
                      title={layer.visible ? "Hide" : "Show"}
                      className="p-1 text-[#A5A5A5] hover:text-white"
                    >
                      {layer.visible ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5 text-[#666]" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleLayerLock(layer.id)}
                      title={layer.locked ? "Unlock" : "Lock"}
                      className="p-1 text-[#A5A5A5] hover:text-white"
                    >
                      {layer.locked ? (
                        <Lock className="h-3.5 w-3.5 text-[#D2A45D]" />
                      ) : (
                        <Unlock className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateLayer(layer.id)}
                      title="Duplicate"
                      className="p-1 text-[#A5A5A5] hover:text-white"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteLayer(layer.id)}
                      title="Delete"
                      className="p-1 text-[#A5A5A5] hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
