import {
  DesignLayer,
  DesignQualitySummary,
  GarmentConfig,
  LayerQualityIssue,
  LayerQualityReport,
  PricingSettings,
  PrintZoneConfig,
  QualityStatus,
} from "@/types/studio";

export const CM_PER_INCH = 2.54;

export function cmToInches(cm: number): number {
  return Math.round((cm / CM_PER_INCH) * 100) / 100;
}

export function isLayerOutOfBounds(layer: DesignLayer, zone: PrintZoneConfig): boolean {
  const halfW = layer.widthCm / 2;
  const halfH = layer.heightCm / 2;
  const centerXCm = layer.x * zone.maxWidthCm;
  const centerYCm = layer.y * zone.maxHeightCm;

  const rad = (Math.abs(layer.rotationDeg) * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));
  const rotHalfW = halfW * cos + halfH * sin;
  const rotHalfH = halfW * sin + halfH * cos;

  const limitX = zone.maxWidthCm / 2 + 0.15;
  const limitY = zone.maxHeightCm / 2 + 0.15;

  return (
    centerXCm - rotHalfW < -limitX ||
    centerXCm + rotHalfW > limitX ||
    centerYCm - rotHalfH < -limitY ||
    centerYCm + rotHalfH > limitY
  );
}

export function assessLayerQuality(
  layer: DesignLayer,
  zone: PrintZoneConfig | undefined,
  recommendedPpi = 300,
  warningPpi = 150
): LayerQualityReport {
  const widthIn = Math.max(0.1, layer.widthCm / CM_PER_INCH);
  const heightIn = Math.max(0.1, layer.heightCm / CM_PER_INCH);

  const isSvg = layer.sourceMimeType === "image/svg+xml";
  const effectivePpiX = isSvg ? 600 : Math.round(layer.sourceWidthPx / widthIn);
  const effectivePpiY = isSvg ? 600 : Math.round(layer.sourceHeightPx / heightIn);
  const minEffectivePpi = Math.min(effectivePpiX, effectivePpiY);

  const issues: LayerQualityIssue[] = [];

  if (!zone) {
    issues.push({
      code: "UNSUPPORTED_ZONE",
      severity: "low",
      message: `Print zone "${layer.zoneKey}" is not supported on the selected garment.`,
    });
  }

  const outOfBounds = zone ? isLayerOutOfBounds(layer, zone) : false;
  if (outOfBounds && zone) {
    issues.push({
      code: "OUT_OF_BOUNDS",
      severity: "warning",
      message: `Artwork extends near or beyond the ${zone.name} print boundary (${zone.maxWidthCm} × ${zone.maxHeightCm} cm).`,
    });
  }

  if (!isSvg) {
    if (minEffectivePpi < warningPpi) {
      issues.push({
        code: "LOW_RESOLUTION",
        severity: "low",
        message: `Effective print resolution is ${minEffectivePpi} PPI (below ${warningPpi} PPI minimum). Reduce print size or upload a higher-resolution file.`,
      });
    } else if (minEffectivePpi < recommendedPpi) {
      issues.push({
        code: "MODERATE_RESOLUTION",
        severity: "warning",
        message: `Effective print resolution is ${minEffectivePpi} PPI (${recommendedPpi} PPI recommended for sharpest DTF detail).`,
      });
    }

    if (layer.sourceWidthPx < 600 || layer.sourceHeightPx < 600) {
      issues.push({
        code: "SMALL_PIXEL_DIMENSIONS",
        severity: minEffectivePpi < warningPpi ? "low" : "warning",
        message: `Source image is ${layer.sourceWidthPx} × ${layer.sourceHeightPx} px. Small source files may look soft when enlarged.`,
      });
    }

    const sourceAspect = layer.sourceWidthPx / Math.max(1, layer.sourceHeightPx);
    const placedAspect = layer.widthCm / Math.max(0.1, layer.heightCm);
    const aspectDiff = Math.abs(sourceAspect - placedAspect) / Math.max(0.01, sourceAspect);
    if (aspectDiff > 0.12) {
      issues.push({
        code: "ASPECT_DISTORTION",
        severity: "warning",
        message: "Artwork proportions differ noticeably from the original image aspect ratio.",
      });
    }
  }

  if (!layer.sourceHasAlpha && !isSvg) {
    issues.push({
      code: "NO_TRANSPARENCY",
      severity: "warning",
      message:
        "No transparent background detected (solid rectangular background will print unless removed).",
    });
  }

  let status: QualityStatus = "good";
  if (issues.some((i) => i.severity === "low")) {
    status = "low";
  } else if (issues.some((i) => i.severity === "warning")) {
    status = "warning";
  }

  return {
    layerId: layer.id,
    artworkName: layer.artworkName,
    zoneKey: layer.zoneKey,
    status,
    effectivePpiX,
    effectivePpiY,
    minEffectivePpi,
    widthCm: Math.round(layer.widthCm * 10) / 10,
    heightCm: Math.round(layer.heightCm * 10) / 10,
    widthIn: cmToInches(layer.widthCm),
    heightIn: cmToInches(layer.heightCm),
    hasTransparency: layer.sourceHasAlpha || isSvg,
    outOfBounds,
    issues,
  };
}

export function assessDesignQuality(
  garment: GarmentConfig,
  layers: DesignLayer[],
  settings?: Pick<PricingSettings, "recommendedPpi" | "warningPpi">
): DesignQualitySummary {
  const recommendedPpi = settings?.recommendedPpi ?? 300;
  const warningPpi = settings?.warningPpi ?? 150;

  const visibleLayers = layers.filter((l) => l.visible);
  const reports = visibleLayers.map((layer) => {
    const zone = garment.printZones.find((z) => z.zoneKey === layer.zoneKey);
    return assessLayerQuality(layer, zone, recommendedPpi, warningPpi);
  });

  const hasLowQuality = reports.some((r) => r.status === "low");
  const hasWarnings = reports.some((r) => r.status === "warning");
  const overallStatus: QualityStatus = hasLowQuality
    ? "low"
    : hasWarnings
    ? "warning"
    : "good";

  return {
    overallStatus,
    hasWarnings,
    hasLowQuality,
    recommendedPpi,
    warningPpi,
    layers: reports,
  };
}
