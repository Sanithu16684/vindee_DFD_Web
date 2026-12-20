"use client";

import React, { useRef, useState } from "react";
import { AlertCircle, CheckCircle2, ImagePlus, Plus, RefreshCw, Upload } from "lucide-react";
import { useStudioStore } from "@/store/useStudioStore";
import { ArtworkAsset } from "@/types/studio";

const ALLOWED_EXTS = [".png", ".jpg", ".jpeg", ".svg"];
const MAX_SIZE_MB = 15;

export function ArtworkUploader() {
  const {
    uploadedArtworks,
    selectedLayerId,
    registerArtwork,
    addLayerFromArtwork,
    replaceLayerArtwork,
  } = useStudioStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);

  const uploadFile = (file: File, replaceId: string | null) => {
    setError(null);
    const lower = file.name.toLowerCase();
    if (!ALLOWED_EXTS.some((ext) => lower.endsWith(ext))) {
      setError("Unsupported file type. Upload PNG, JPG/JPEG, or SVG.");
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      setError(`File is too large. Maximum allowed size is ${MAX_SIZE_MB} MB.`);
      return;
    }

    setUploading(true);
    setProgress(5);

    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/uploads/artwork");

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setProgress(Math.min(95, Math.round((ev.loaded / ev.total) * 100)));
      }
    };

    xhr.onload = () => {
      setUploading(false);
      setReplaceTargetId(null);
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText) as { artwork: ArtworkAsset };
          setProgress(100);
          if (replaceId) {
            registerArtwork(data.artwork, false);
            replaceLayerArtwork(replaceId, data.artwork);
          } else {
            registerArtwork(data.artwork, true);
          }
          setTimeout(() => setProgress(0), 1200);
        } catch {
          setError("Unexpected response from upload server.");
        }
      } else {
        try {
          const errJson = JSON.parse(xhr.responseText) as { error?: string };
          setError(errJson.error || "Upload failed.");
        } catch {
          setError("Upload failed. Please try again.");
        }
      }
    };

    xhr.onerror = () => {
      setUploading(false);
      setReplaceTargetId(null);
      setError("Network error while uploading artwork.");
    };

    xhr.send(formData);
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    uploadFile(files[0], replaceTargetId);
  };

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => {
          setReplaceTargetId(null);
          fileInputRef.current?.click();
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            setReplaceTargetId(null);
            fileInputRef.current?.click();
          }
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-4 py-6 text-center transition ${
          dragging
            ? "border-[#D2A45D] bg-[#D2A45D]/10"
            : "border-white/20 bg-[#111111] hover:border-[#D2A45D]/70"
        }`}
      >
        <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-full border border-[#D2A45D]/30 bg-[#181818] text-[#D2A45D]">
          <Upload className="h-4 w-4" />
        </div>
        <p className="text-xs font-semibold text-white">
          Drop artwork here or click to browse
        </p>
        <p className="mt-1 font-mono text-[10px] text-[#A5A5A5]">
          PNG (transparent), JPG, or SVG · Max {MAX_SIZE_MB} MB
        </p>
        <p className="mt-1 text-[10px] text-[#7A7A7A]">
          Original file is preserved untouched for print production
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
          className="sr-only"
        />
      </div>

      {/* Upload progress */}
      {uploading && (
        <div className="rounded-md border border-white/10 bg-[#111111] p-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#A5A5A5]">Validating & analyzing resolution...</span>
            <span className="font-mono text-[#D2A45D]">{progress}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-[#D2A45D] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 rounded-md border border-red-500/40 bg-red-950/50 p-3 text-xs text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Replace Selected Layer Action */}
      {selectedLayerId && (
        <button
          type="button"
          onClick={() => {
            setReplaceTargetId(selectedLayerId);
            fileInputRef.current?.click();
          }}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-white/15 bg-[#151515] px-3 py-2 text-[11px] font-medium text-white transition hover:border-[#D2A45D] hover:text-[#D2A45D]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Replace Selected Layer Artwork
        </button>
      )}

      {/* Uploaded Artwork Library */}
      {uploadedArtworks.length > 0 && (
        <div className="space-y-2">
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#A5A5A5] uppercase">
            Session Uploads ({uploadedArtworks.length})
          </p>
          <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
            {uploadedArtworks.map((art) => (
              <div
                key={art.id}
                className="flex items-center gap-3 rounded-lg border border-white/10 bg-[#111111] p-2.5"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded border border-white/10 bg-[repeating-conic-gradient(#1f1f1f_0%_25%,#141414_0%_50%)] bg-[length:10px_10px]">
                  <img
                    src={art.rasterPreviewUrl || art.url}
                    alt={art.originalFilename}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-white">
                    {art.originalFilename}
                  </p>
                  <p className="font-mono text-[10px] text-[#A5A5A5]">
                    {art.widthPx}×{art.heightPx}px ·{" "}
                    {art.hasAlpha ? "Transparent" : "Opaque"}
                    {art.dpiMetadata ? ` · ${art.dpiMetadata} DPI meta` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => addLayerFromArtwork(art)}
                  title="Place onto active print zone"
                  className="inline-flex shrink-0 items-center gap-1 rounded bg-[#D2A45D]/15 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-[#D2A45D] uppercase transition hover:bg-[#D2A45D] hover:text-[#080808]"
                >
                  <Plus className="h-3 w-3" />
                  Add
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {uploadedArtworks.length === 0 && (
        <div className="flex items-center gap-2 rounded-md border border-white/5 bg-[#101010] px-3 py-2.5 text-[11px] text-[#8E8E8E]">
          <ImagePlus className="h-4 w-4 shrink-0 text-[#D2A45D]" />
          <span>Upload any PNG, JPG, or SVG to see it wrapped live on the 3D garment.</span>
        </div>
      )}

      {progress === 100 && !uploading && (
        <div className="flex items-center gap-2 text-[11px] text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Artwork validated and placed on active print zone.
        </div>
      )}
    </div>
  );
}
