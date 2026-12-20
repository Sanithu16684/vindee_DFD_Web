import { NextRequest, NextResponse } from "next/server";
import sharp, { type Metadata } from "sharp";
import { objectStorage } from "@/lib/storage/objectStorage";
import { studioDb } from "@/lib/db/store";
import { getOrCreateCustomerRef } from "@/lib/auth/session";
import { sanitizeFilename, sanitizeSvgContent } from "@/lib/sanitize";
import { ArtworkAsset } from "@/types/studio";

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB
const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/svg+xml",
]);

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No artwork file provided." }, { status: 400 });
    }

    if (file.size === 0) {
      return NextResponse.json({ error: "Uploaded file is empty." }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File exceeds maximum allowed size of 15 MB." },
        { status: 413 }
      );
    }

    const ext = file.name.toLowerCase().split(".").pop() || "";
    const mime =
      file.type ||
      (ext === "png"
        ? "image/png"
        : ext === "jpg" || ext === "jpeg"
        ? "image/jpeg"
        : ext === "svg"
        ? "image/svg+xml"
        : "");

    if (!ALLOWED_MIME_TYPES.has(mime)) {
      return NextResponse.json(
        { error: "Unsupported file format. Please upload PNG, JPG/JPEG, or SVG." },
        { status: 400 }
      );
    }

    const customerRef = await getOrCreateCustomerRef();
    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const safeOriginalName = sanitizeFilename(file.name);

    let widthPx = 0;
    let heightPx = 0;
    let dpiMetadata: number | null = null;
    let hasAlpha = false;
    let storedOriginalKey = "";
    let storedOriginalUrl = "";
    let rasterPreviewUrl: string | undefined;

    if (mime === "image/svg+xml") {
      const rawText = rawBuffer.toString("utf-8");
      const { safe, sanitized, reason } = sanitizeSvgContent(rawText);
      if (!safe) {
        return NextResponse.json(
          { error: reason || "SVG failed security validation." },
          { status: 400 }
        );
      }

      // Store sanitized SVG original untouched
      const originalStored = await objectStorage.putObject(
        "artworks",
        safeOriginalName,
        Buffer.from(sanitized, "utf-8")
      );
      storedOriginalKey = originalStored.key;
      storedOriginalUrl = originalStored.url;

      // Rasterize high-res PNG preview via sharp for reliable WebGL CanvasTexture rendering
      const rasterBuffer = await sharp(Buffer.from(sanitized, "utf-8"), { density: 300 })
        .png()
        .toBuffer();
      const meta = await sharp(rasterBuffer).metadata();
      widthPx = meta.width || 1200;
      heightPx = meta.height || 1200;
      dpiMetadata = 300;
      hasAlpha = true;

      const rasterStored = await objectStorage.putObject(
        "previews",
        `${safeOriginalName}.png`,
        rasterBuffer
      );
      rasterPreviewUrl = rasterStored.url;
    } else {
      // Validate actual image binary with Sharp (prevents disguised non-image files)
      let meta: Metadata;
      try {
        meta = await sharp(rawBuffer).metadata();
      } catch {
        return NextResponse.json(
          { error: "File could not be decoded as a valid PNG or JPEG image." },
          { status: 400 }
        );
      }

      if (!meta.width || !meta.height) {
        return NextResponse.json(
          { error: "Could not read image dimensions." },
          { status: 400 }
        );
      }

      widthPx = meta.width;
      heightPx = meta.height;
      dpiMetadata = typeof meta.density === "number" && meta.density > 0 ? Math.round(meta.density) : null;
      hasAlpha = Boolean(meta.hasAlpha);

      // Store original uploaded file completely unchanged
      const originalStored = await objectStorage.putObject(
        "artworks",
        safeOriginalName,
        rawBuffer
      );
      storedOriginalKey = originalStored.key;
      storedOriginalUrl = originalStored.url;
    }

    const asset: ArtworkAsset = studioDb.createArtwork({
      id: `art_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      customerRef,
      originalFilename: safeOriginalName,
      mimeType: mime === "image/jpg" ? "image/jpeg" : mime,
      storageKey: storedOriginalKey,
      url: storedOriginalUrl,
      rasterPreviewUrl,
      fileSizeBytes: file.size,
      widthPx,
      heightPx,
      dpiMetadata,
      hasAlpha,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ artwork: asset }, { status: 201 });
  } catch (err) {
    console.error("Artwork upload error:", err);
    return NextResponse.json(
      { error: "Failed to process artwork upload." },
      { status: 500 }
    );
  }
}
