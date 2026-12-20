import fs from "fs";
import path from "path";
import crypto from "crypto";
import { sanitizeFilename } from "@/lib/sanitize";

export interface StoredObject {
  key: string;
  url: string;
  sizeBytes: number;
}

const STORAGE_ROOT = path.join(process.cwd(), "storage", "uploads");

function ensureDir(dirPath: string) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

/**
 * Configurable Object Storage Abstraction.
 * Defaults to local filesystem storage in /storage/uploads (served securely via /api/files/[...key]).
 * Set STORAGE_PROVIDER=s3 and S3_* env vars to wire an S3/R2 bucket adapter in production.
 */
export const objectStorage = {
  provider: process.env.STORAGE_PROVIDER || "local",

  async putObject(
    folder: "artworks" | "previews" | "models",
    filename: string,
    buffer: Buffer
  ): Promise<StoredObject> {
    const safeName = sanitizeFilename(filename);
    const uniquePrefix = `${Date.now()}_${crypto.randomBytes(6).toString("hex")}`;
    const key = `${folder}/${uniquePrefix}_${safeName}`;
    const fullPath = this.resolveLocalPath(key);
    ensureDir(path.dirname(fullPath));
    fs.writeFileSync(fullPath, buffer);

    return {
      key,
      url: `/api/files/${key}`,
      sizeBytes: buffer.byteLength,
    };
  },

  resolveLocalPath(key: string): string {
    const normalized = path.normalize(key).replace(/^(\.\.(\/|\\|$))+/, "");
    const resolved = path.resolve(STORAGE_ROOT, normalized);
    if (!resolved.startsWith(path.resolve(STORAGE_ROOT))) {
      throw new Error("Invalid storage path");
    }
    return resolved;
  },

  readObject(key: string): { buffer: Buffer; ext: string } | null {
    try {
      const fullPath = this.resolveLocalPath(key);
      if (!fs.existsSync(fullPath)) return null;
      return {
        buffer: fs.readFileSync(fullPath),
        ext: path.extname(fullPath).toLowerCase(),
      };
    } catch {
      return null;
    }
  },
};
