import * as THREE from "three";
import { DesignLayer, PrintZoneConfig } from "@/types/studio";

const imageCache = new Map<string, Promise<HTMLImageElement>>();

function loadArtworkImage(url: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(url);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = (err) => {
      imageCache.delete(url);
      reject(err);
    };
    img.src = url;
  });

  imageCache.set(url, promise);
  return promise;
}

/**
 * Composites all visible artwork layers belonging to a specific print zone
 * onto a crisp 2D HTML5 Canvas and uploads it into a Three.js CanvasTexture.
 * Preserves transparent backgrounds and never alters original uploaded files.
 */
export async function compositeZoneCanvas(params: {
  canvas: HTMLCanvasElement;
  zone: PrintZoneConfig;
  layers: DesignLayer[];
  isActiveZone: boolean;
  selectedLayerId: string | null;
  showGuide: boolean;
}): Promise<boolean> {
  const { canvas, zone, layers, isActiveZone, selectedLayerId, showGuide } = params;
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  const baseSize = 1024;
  const aspect = zone.maxWidthCm / Math.max(1, zone.maxHeightCm);
  const targetW = aspect >= 1 ? baseSize : Math.round(baseSize * aspect);
  const targetH = aspect >= 1 ? Math.round(baseSize / aspect) : baseSize;

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  ctx.clearRect(0, 0, targetW, targetH);

  // Subtle print-zone boundary guide when user is editing this zone
  if (showGuide && isActiveZone) {
    ctx.save();
    ctx.strokeStyle = "rgba(210, 164, 93, 0.55)";
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
    ctx.strokeRect(4, 4, targetW - 8, targetH - 8);
    ctx.restore();
  }

  const sorted = [...layers]
    .filter((l) => l.visible && l.zoneKey === zone.zoneKey)
    .sort((a, b) => a.zIndex - b.zIndex);

  for (const layer of sorted) {
    try {
      const img = await loadArtworkImage(layer.artworkUrl);
      const pxW = (layer.widthCm / zone.maxWidthCm) * targetW;
      const pxH = (layer.heightCm / zone.maxHeightCm) * targetH;
      const cx = (0.5 + layer.x) * targetW;
      const cy = (0.5 + layer.y) * targetH;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((layer.rotationDeg * Math.PI) / 180);
      ctx.drawImage(img, -pxW / 2, -pxH / 2, pxW, pxH);

      // Subtle selection outline on active layer
      if (showGuide && layer.id === selectedLayerId) {
        ctx.strokeStyle = "#D2A45D";
        ctx.lineWidth = 3;
        ctx.setLineDash([]);
        ctx.strokeRect(-pxW / 2, -pxH / 2, pxW, pxH);
      }
      ctx.restore();
    } catch {
      // Skip layer if image failed to load
    }
  }

  return sorted.length > 0 || (showGuide && isActiveZone);
}

/**
 * Generates a tileable procedural woven cotton fabric bump/roughness map
 * so studio lights catch realistic textile grain in close-up inspection mode.
 */
export function createFabricNormalTexture(
  weave: "jersey" | "heavyweight" | "fleece"
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, size, size);

    const step = weave === "fleece" ? 6 : weave === "heavyweight" ? 4 : 3;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const alt = ((x / step + y / step) % 2 === 0 ? 1 : -1) * (weave === "fleece" ? 26 : 16);
        const v = Math.max(0, Math.min(255, 128 + alt));
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, step - 1, step - 1);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(14, 14);
  texture.needsUpdate = true;
  return texture;
}
