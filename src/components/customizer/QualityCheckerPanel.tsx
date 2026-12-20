"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, Sparkles } from "lucide-react";
import { useStudioStore } from "@/store/useStudioStore";
import { GarmentConfig } from "@/types/studio";
import { assessDesignQuality } from "@/lib/quality/checker";
import type { AiServiceStatus } from "@/lib/ai/service";

export function QualityCheckerPanel({ garment }: { garment: GarmentConfig }) {
  const { layers, pricingSettings } = useStudioStore();
  const [aiStatus, setAiStatus] = useState<AiServiceStatus | null>(null);

  useEffect(() => {
    fetch("/api/ai/status")
      .then((r) => r.json())
      .then((d) => setAiStatus(d.status))
      .catch(() => setAiStatus(null));
  }, []);

  const summary = useMemo(
    () => assessDesignQuality(garment, layers, pricingSettings ?? undefined),
    [garment, layers, pricingSettings]
  );

  const badgeStyles = {
    good: "border-emerald-500/40 bg-emerald-950/40 text-emerald-300",
    warning: "border-amber-500/40 bg-amber-950/40 text-amber-300",
    low: "border-red-500/40 bg-red-950/40 text-red-300",
  };

  const badgeLabel = {
    good: "Good",
    warning: "Warning",
    low: "Low Quality",
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] tracking-[0.2em] text-[#A5A5A5] uppercase">
          Artwork Quality Assessment
        </span>
        {summary.layers.length > 0 && (
          <span
            className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
              badgeStyles[summary.overallStatus]
            }`}
          >
            {summary.overallStatus === "good" && <CheckCircle2 className="h-3 w-3" />}
            {summary.overallStatus === "warning" && <AlertTriangle className="h-3 w-3" />}
            {summary.overallStatus === "low" && <ShieldAlert className="h-3 w-3" />}
            {badgeLabel[summary.overallStatus]}
          </span>
        )}
      </div>

      {summary.layers.length === 0 ? (
        <div className="rounded-lg border border-white/10 bg-[#111111] p-4 text-xs text-[#8E8E8E]">
          Upload and place artwork to run automatic resolution, boundary, and transparency checks.
        </div>
      ) : (
        <div className="space-y-2.5">
          {summary.layers.map((rep) => (
            <div
              key={rep.layerId}
              className="rounded-lg border border-white/10 bg-[#111111] p-3 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="truncate font-semibold text-white">{rep.artworkName}</p>
                <span
                  className={`shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                    badgeStyles[rep.status]
                  }`}
                >
                  {badgeLabel[rep.status]}
                </span>
              </div>

              <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-[10px] text-[#A5A5A5]">
                <div>
                  Effective PPI:{" "}
                  <span className="text-white">{rep.minEffectivePpi} PPI</span>
                </div>
                <div>
                  Print Size:{" "}
                  <span className="text-white">
                    {rep.widthCm}×{rep.heightCm} cm
                  </span>
                </div>
                <div>
                  Transparency:{" "}
                  <span className={rep.hasTransparency ? "text-emerald-400" : "text-amber-300"}>
                    {rep.hasTransparency ? "Detected" : "Opaque"}
                  </span>
                </div>
                <div>
                  Bounds:{" "}
                  <span className={rep.outOfBounds ? "text-amber-300" : "text-emerald-400"}>
                    {rep.outOfBounds ? "Near/Over Edge" : "Within Zone"}
                  </span>
                </div>
              </div>

              {rep.issues.length > 0 && (
                <ul className="mt-2.5 space-y-1 border-t border-white/10 pt-2">
                  {rep.issues.map((issue, idx) => (
                    <li
                      key={`${issue.code}_${idx}`}
                      className={`text-[11px] leading-snug ${
                        issue.severity === "low" ? "text-red-300" : "text-amber-200"
                      }`}
                    >
                      • {issue.message}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Honest Print & DPI Note */}
      <div className="flex items-start gap-2 rounded-lg border border-white/10 bg-[#101010] p-3 text-[11px] leading-relaxed text-[#9A9A9A]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D2A45D]" />
        <span>
          Thresholds: {summary.recommendedPpi} PPI recommended, {summary.warningPpi} PPI minimum.
          DPI metadata alone does not guarantee print sharpness—source blur, compression artifacts,
          and fine line thickness are reviewed before final production. Original artwork is never
          modified automatically.
        </span>
      </div>

      {/* Optional Local AI Assist Status */}
      <div className="rounded-lg border border-white/10 bg-[#111111] p-3">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-[#D2A45D] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Optional Local AI Assist
          </span>
          <span
            className={`font-mono text-[9px] uppercase ${
              aiStatus?.online ? "text-emerald-400" : "text-[#7A7A7A]"
            }`}
          >
            {aiStatus?.online ? "Online" : "Offline / Optional"}
          </span>
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[#8E8E8E]">
          {aiStatus?.message ||
            "Optional AI service for background removal and upscaling is offline. All manual tools remain 100% functional."}
        </p>
      </div>
    </div>
  );
}
