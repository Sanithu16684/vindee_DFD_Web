"use client";

import { create } from "zustand";
import {
  ArtworkAsset,
  CameraPreset,
  DesignLayer,
  GarmentConfig,
  PricingBreakdown,
  PricingSettings,
  PrintZoneConfig,
  SavedDesignRecord,
} from "@/types/studio";

interface StudioSnapshot {
  layers: DesignLayer[];
  selectedLayerId: string | null;
}

interface StudioState {
  garments: GarmentConfig[];
  pricingSettings: PricingSettings | null;
  pricingBreakdown: PricingBreakdown | null;
  pricingLoading: boolean;

  selectedGarmentId: string;
  selectedColorId: string;
  selectedSize: string;
  selectedStyleOption: string;
  quantity: number;
  selectedExtras: string[];

  activeZoneKey: string;
  cameraPreset: CameraPreset;
  cameraResetNonce: number;
  closeupMode: boolean;

  uploadedArtworks: ArtworkAsset[];
  layers: DesignLayer[];
  selectedLayerId: string | null;

  historyPast: StudioSnapshot[];
  historyFuture: StudioSnapshot[];

  zoneCompatibilityWarning: string | null;
  currentDesignId: string | null;
  designName: string;

  // Actions
  hydrateCatalogue: (garments: GarmentConfig[], settings: PricingSettings) => void;
  setPricingBreakdown: (b: PricingBreakdown | null, loading?: boolean) => void;

  selectGarment: (garmentId: string) => void;
  selectColor: (colorId: string) => void;
  selectSize: (size: string) => void;
  selectStyleOption: (opt: string) => void;
  setQuantity: (qty: number) => void;
  toggleExtra: (extraId: string) => void;

  setActiveZone: (zoneKey: string) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  resetCamera: () => void;
  setCloseupMode: (enabled: boolean) => void;
  dismissCompatibilityWarning: () => void;
  setDesignName: (name: string) => void;

  registerArtwork: (asset: ArtworkAsset, autoPlace?: boolean) => void;
  addLayerFromArtwork: (asset: ArtworkAsset, zoneKey?: string) => void;
  selectLayer: (layerId: string | null) => void;
  updateLayer: (layerId: string, patch: Partial<DesignLayer>, recordHistory?: boolean) => void;
  alignSelectedLayer: (alignment: "center" | "left" | "right" | "top" | "bottom" | "middle") => void;
  resetSelectedLayerPlacement: () => void;
  duplicateLayer: (layerId: string) => void;
  deleteLayer: (layerId: string) => void;
  toggleLayerLock: (layerId: string) => void;
  toggleLayerVisibility: (layerId: string) => void;
  moveLayerOrder: (layerId: string, direction: "up" | "down") => void;
  replaceLayerArtwork: (layerId: string, asset: ArtworkAsset) => void;

  undo: () => void;
  redo: () => void;
  loadSavedDesign: (design: SavedDesignRecord) => void;
  setCurrentDesignId: (id: string | null) => void;
}

function clampLayerToZone(layer: DesignLayer, zone: PrintZoneConfig | undefined): DesignLayer {
  if (!zone) return layer;
  const widthCm = Math.max(2, Math.min(zone.maxWidthCm, layer.widthCm));
  const heightCm = Math.max(2, Math.min(zone.maxHeightCm, layer.heightCm));
  const maxOffsetX = Math.max(0, 0.5 - widthCm / (2 * zone.maxWidthCm));
  const maxOffsetY = Math.max(0, 0.5 - heightCm / (2 * zone.maxHeightCm));
  const x = Math.max(-maxOffsetX, Math.min(maxOffsetX, layer.x));
  const y = Math.max(-maxOffsetY, Math.min(maxOffsetY, layer.y));
  return {
    ...layer,
    widthCm: Math.round(widthCm * 10) / 10,
    heightCm: Math.round(heightCm * 10) / 10,
    x: Math.round(x * 1000) / 1000,
    y: Math.round(y * 1000) / 1000,
  };
}

function zoneToCamera(side: PrintZoneConfig["side"]): CameraPreset {
  if (side === "back") return "back";
  if (side === "left_sleeve") return "left_sleeve";
  if (side === "right_sleeve") return "right_sleeve";
  return "front";
}

export const useStudioStore = create<StudioState>((set, get) => ({
  garments: [],
  pricingSettings: null,
  pricingBreakdown: null,
  pricingLoading: false,

  selectedGarmentId: "",
  selectedColorId: "",
  selectedSize: "L",
  selectedStyleOption: "",
  quantity: 1,
  selectedExtras: [],

  activeZoneKey: "front_center",
  cameraPreset: "front",
  cameraResetNonce: 0,
  closeupMode: false,

  uploadedArtworks: [],
  layers: [],
  selectedLayerId: null,

  historyPast: [],
  historyFuture: [],

  zoneCompatibilityWarning: null,
  currentDesignId: null,
  designName: "Untitled Custom Design",

  hydrateCatalogue: (garments, settings) => {
    const state = get();
    const first = garments[0];
    if (!first) {
      set({ garments, pricingSettings: settings });
      return;
    }
    const existing = garments.find((g) => g.id === state.selectedGarmentId) ?? first;
    set({
      garments,
      pricingSettings: settings,
      selectedGarmentId: existing.id,
      selectedColorId: existing.colors.some((c) => c.id === state.selectedColorId)
        ? state.selectedColorId
        : existing.colors[0]?.id ?? "",
      selectedSize: existing.sizes.includes(state.selectedSize)
        ? state.selectedSize
        : existing.sizes[Math.min(2, existing.sizes.length - 1)] ?? existing.sizes[0] ?? "L",
      selectedStyleOption: existing.styleOptions.includes(state.selectedStyleOption)
        ? state.selectedStyleOption
        : existing.styleOptions[0] ?? "",
      activeZoneKey: existing.printZones.some((z) => z.zoneKey === state.activeZoneKey)
        ? state.activeZoneKey
        : existing.printZones[0]?.zoneKey ?? "front_center",
    });
  },

  setPricingBreakdown: (b, loading = false) =>
    set({ pricingBreakdown: b, pricingLoading: loading }),

  selectGarment: (garmentId) => {
    const state = get();
    const target = state.garments.find((g) => g.id === garmentId);
    if (!target) return;

    const supportedKeys = new Set(target.printZones.map((z) => z.zoneKey));
    const unsupportedLayers = state.layers.filter((l) => !supportedKeys.has(l.zoneKey));

    // Clamp compatible layers to the new garment's zone physical max dimensions
    const adjustedLayers = state.layers.map((l) => {
      const zone = target.printZones.find((z) => z.zoneKey === l.zoneKey);
      return zone ? clampLayerToZone(l, zone) : l;
    });

    const warning =
      unsupportedLayers.length > 0
        ? `"${target.name}" does not support print zone(s): ${Array.from(
            new Set(unsupportedLayers.map((l) => l.zoneKey))
          ).join(", ")}. Those layers were preserved in your layer list—reassign or remove them before ordering.`
        : null;

    const nextActiveZone = supportedKeys.has(state.activeZoneKey)
      ? state.activeZoneKey
      : target.printZones[0]?.zoneKey ?? "front_center";

    set({
      selectedGarmentId: target.id,
      selectedColorId: target.colors.some((c) => c.id === state.selectedColorId)
        ? state.selectedColorId
        : target.colors[0]?.id ?? "",
      selectedSize: target.sizes.includes(state.selectedSize)
        ? state.selectedSize
        : target.sizes[0] ?? "L",
      selectedStyleOption: target.styleOptions[0] ?? "",
      activeZoneKey: nextActiveZone,
      layers: adjustedLayers,
      zoneCompatibilityWarning: warning,
    });
  },

  selectColor: (colorId) => set({ selectedColorId: colorId }),
  selectSize: (size) => set({ selectedSize: size }),
  selectStyleOption: (opt) => set({ selectedStyleOption: opt }),
  setQuantity: (qty) => set({ quantity: Math.max(1, Math.min(5000, Math.floor(qty || 1))) }),
  toggleExtra: (extraId) =>
    set((s) => ({
      selectedExtras: s.selectedExtras.includes(extraId)
        ? s.selectedExtras.filter((id) => id !== extraId)
        : [...s.selectedExtras, extraId],
    })),

  setActiveZone: (zoneKey) => {
    const state = get();
    const garment = state.garments.find((g) => g.id === state.selectedGarmentId);
    const zone = garment?.printZones.find((z) => z.zoneKey === zoneKey);
    set({
      activeZoneKey: zoneKey,
      cameraPreset: zone ? zoneToCamera(zone.side) : state.cameraPreset,
      closeupMode: false,
    });
  },

  setCameraPreset: (preset) =>
    set({ cameraPreset: preset, closeupMode: preset === "closeup" }),

  resetCamera: () =>
    set((s) => ({
      cameraPreset: "front",
      closeupMode: false,
      cameraResetNonce: s.cameraResetNonce + 1,
    })),

  setCloseupMode: (enabled) =>
    set((s) => ({
      closeupMode: enabled,
      cameraPreset: enabled ? "closeup" : s.cameraPreset === "closeup" ? "front" : s.cameraPreset,
    })),

  dismissCompatibilityWarning: () => set({ zoneCompatibilityWarning: null }),
  setDesignName: (name) => set({ designName: name }),

  registerArtwork: (asset, autoPlace = true) => {
    set((s) => ({ uploadedArtworks: [asset, ...s.uploadedArtworks] }));
    if (autoPlace) {
      get().addLayerFromArtwork(asset);
    }
  },

  addLayerFromArtwork: (asset, zoneKeyOverride) => {
    const state = get();
    const garment = state.garments.find((g) => g.id === state.selectedGarmentId);
    const zoneKey = zoneKeyOverride || state.activeZoneKey;
    const zone = garment?.printZones.find((z) => z.zoneKey === zoneKey) ?? garment?.printZones[0];
    if (!zone) return;

    const aspect = asset.widthPx / Math.max(1, asset.heightPx);
    let widthCm = Math.min(zone.maxWidthCm * 0.68, 22);
    let heightCm = widthCm / aspect;
    if (heightCm > zone.maxHeightCm * 0.72) {
      heightCm = zone.maxHeightCm * 0.72;
      widthCm = heightCm * aspect;
    }

    const newLayer: DesignLayer = clampLayerToZone(
      {
        id: `layer_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        artworkId: asset.id,
        artworkUrl: asset.rasterPreviewUrl || asset.url,
        artworkName: asset.originalFilename,
        zoneKey: zone.zoneKey,
        x: 0,
        y: 0,
        widthCm: Math.round(widthCm * 10) / 10,
        heightCm: Math.round(heightCm * 10) / 10,
        rotationDeg: 0,
        locked: false,
        visible: true,
        zIndex: state.layers.length + 1,
        sourceWidthPx: asset.widthPx,
        sourceHeightPx: asset.heightPx,
        sourceHasAlpha: asset.hasAlpha,
        sourceMimeType: asset.mimeType,
        sourceDpiMetadata: asset.dpiMetadata,
      },
      zone
    );

    set({
      historyPast: [
        ...state.historyPast.slice(-24),
        { layers: state.layers, selectedLayerId: state.selectedLayerId },
      ],
      historyFuture: [],
      layers: [...state.layers, newLayer],
      selectedLayerId: newLayer.id,
      activeZoneKey: zone.zoneKey,
      cameraPreset: zoneToCamera(zone.side),
    });
  },

  selectLayer: (layerId) => {
    const state = get();
    const found = state.layers.find((l) => l.id === layerId);
    if (found) {
      const garment = state.garments.find((g) => g.id === state.selectedGarmentId);
      const zone = garment?.printZones.find((z) => z.zoneKey === found.zoneKey);
      set({
        selectedLayerId: layerId,
        activeZoneKey: found.zoneKey,
        cameraPreset: zone ? zoneToCamera(zone.side) : state.cameraPreset,
      });
    } else {
      set({ selectedLayerId: null });
    }
  },

  updateLayer: (layerId, patch, recordHistory = true) => {
    const state = get();
    const target = state.layers.find((l) => l.id === layerId);
    if (!target) return;
    if (target.locked && patch.locked === undefined && patch.visible === undefined) return;

    const garment = state.garments.find((g) => g.id === state.selectedGarmentId);
    const nextZoneKey = patch.zoneKey ?? target.zoneKey;
    const zone = garment?.printZones.find((z) => z.zoneKey === nextZoneKey);

    const updated = clampLayerToZone({ ...target, ...patch }, zone);
    const nextLayers = state.layers.map((l) => (l.id === layerId ? updated : l));

    set({
      ...(recordHistory
        ? {
            historyPast: [
              ...state.historyPast.slice(-24),
              { layers: state.layers, selectedLayerId: state.selectedLayerId },
            ],
            historyFuture: [],
          }
        : {}),
      layers: nextLayers,
    });
  },

  alignSelectedLayer: (alignment) => {
    const state = get();
    if (!state.selectedLayerId) return;
    const layer = state.layers.find((l) => l.id === state.selectedLayerId);
    if (!layer || layer.locked) return;
    const garment = state.garments.find((g) => g.id === state.selectedGarmentId);
    const zone = garment?.printZones.find((z) => z.zoneKey === layer.zoneKey);
    if (!zone) return;

    const maxOffsetX = Math.max(0, 0.5 - layer.widthCm / (2 * zone.maxWidthCm));
    const maxOffsetY = Math.max(0, 0.5 - layer.heightCm / (2 * zone.maxHeightCm));

    const patch: Partial<DesignLayer> = {};
    if (alignment === "center") patch.x = 0;
    if (alignment === "middle") patch.y = 0;
    if (alignment === "left") patch.x = -maxOffsetX;
    if (alignment === "right") patch.x = maxOffsetX;
    if (alignment === "top") patch.y = -maxOffsetY;
    if (alignment === "bottom") patch.y = maxOffsetY;

    get().updateLayer(layer.id, patch, true);
  },

  resetSelectedLayerPlacement: () => {
    const state = get();
    if (!state.selectedLayerId) return;
    get().updateLayer(state.selectedLayerId, { x: 0, y: 0, rotationDeg: 0 }, true);
  },

  duplicateLayer: (layerId) => {
    const state = get();
    const src = state.layers.find((l) => l.id === layerId);
    if (!src) return;
    const garment = state.garments.find((g) => g.id === state.selectedGarmentId);
    const zone = garment?.printZones.find((z) => z.zoneKey === src.zoneKey);

    const copy = clampLayerToZone(
      {
        ...src,
        id: `layer_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        x: src.x + 0.05,
        y: src.y + 0.05,
        locked: false,
        zIndex: state.layers.length + 1,
      },
      zone
    );

    set({
      historyPast: [
        ...state.historyPast.slice(-24),
        { layers: state.layers, selectedLayerId: state.selectedLayerId },
      ],
      historyFuture: [],
      layers: [...state.layers, copy],
      selectedLayerId: copy.id,
    });
  },

  deleteLayer: (layerId) => {
    const state = get();
    const nextLayers = state.layers.filter((l) => l.id !== layerId);
    set({
      historyPast: [
        ...state.historyPast.slice(-24),
        { layers: state.layers, selectedLayerId: state.selectedLayerId },
      ],
      historyFuture: [],
      layers: nextLayers,
      selectedLayerId:
        state.selectedLayerId === layerId ? nextLayers[nextLayers.length - 1]?.id ?? null : state.selectedLayerId,
    });
  },

  toggleLayerLock: (layerId) => {
    const target = get().layers.find((l) => l.id === layerId);
    if (!target) return;
    get().updateLayer(layerId, { locked: !target.locked }, false);
  },

  toggleLayerVisibility: (layerId) => {
    const target = get().layers.find((l) => l.id === layerId);
    if (!target) return;
    get().updateLayer(layerId, { visible: !target.visible }, false);
  },

  moveLayerOrder: (layerId, direction) => {
    const state = get();
    const idx = state.layers.findIndex((l) => l.id === layerId);
    if (idx < 0) return;
    const swapIdx = direction === "up" ? idx + 1 : idx - 1;
    if (swapIdx < 0 || swapIdx >= state.layers.length) return;
    const copy = [...state.layers];
    [copy[idx], copy[swapIdx]] = [copy[swapIdx], copy[idx]];
    const normalized = copy.map((l, i) => ({ ...l, zIndex: i + 1 }));
    set({
      historyPast: [
        ...state.historyPast.slice(-24),
        { layers: state.layers, selectedLayerId: state.selectedLayerId },
      ],
      historyFuture: [],
      layers: normalized,
    });
  },

  replaceLayerArtwork: (layerId, asset) => {
    const state = get();
    const target = state.layers.find((l) => l.id === layerId);
    if (!target) return;
    const aspect = asset.widthPx / Math.max(1, asset.heightPx);
    const nextHeight = Math.round((target.widthCm / aspect) * 10) / 10;
    get().updateLayer(
      layerId,
      {
        artworkId: asset.id,
        artworkUrl: asset.rasterPreviewUrl || asset.url,
        artworkName: asset.originalFilename,
        heightCm: nextHeight,
        sourceWidthPx: asset.widthPx,
        sourceHeightPx: asset.heightPx,
        sourceHasAlpha: asset.hasAlpha,
        sourceMimeType: asset.mimeType,
        sourceDpiMetadata: asset.dpiMetadata,
      },
      true
    );
  },

  undo: () => {
    const state = get();
    if (state.historyPast.length === 0) return;
    const prev = state.historyPast[state.historyPast.length - 1];
    set({
      historyPast: state.historyPast.slice(0, -1),
      historyFuture: [
        { layers: state.layers, selectedLayerId: state.selectedLayerId },
        ...state.historyFuture.slice(0, 24),
      ],
      layers: prev.layers,
      selectedLayerId: prev.selectedLayerId,
    });
  },

  redo: () => {
    const state = get();
    if (state.historyFuture.length === 0) return;
    const next = state.historyFuture[0];
    set({
      historyPast: [
        ...state.historyPast.slice(-24),
        { layers: state.layers, selectedLayerId: state.selectedLayerId },
      ],
      historyFuture: state.historyFuture.slice(1),
      layers: next.layers,
      selectedLayerId: next.selectedLayerId,
    });
  },

  loadSavedDesign: (design) => {
    set({
      currentDesignId: design.id,
      designName: design.name,
      selectedGarmentId: design.garmentId,
      selectedColorId: design.colorId,
      selectedSize: design.size,
      selectedStyleOption: design.styleOption || "",
      quantity: design.quantity,
      selectedExtras: design.selectedExtras || [],
      layers: design.layers || [],
      selectedLayerId: design.layers?.[0]?.id ?? null,
      historyPast: [],
      historyFuture: [],
      zoneCompatibilityWarning: null,
    });
  },

  setCurrentDesignId: (id) => set({ currentDesignId: id }),
}));
