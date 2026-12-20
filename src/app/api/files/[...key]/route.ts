import { NextRequest, NextResponse } from "next/server";
import { objectStorage } from "@/lib/storage/objectStorage";

const MIME_MAP: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".glb": "model/gltf-binary",
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ key: string[] }> }
) {
  const { key } = await context.params;
  const joined = key.join("/");
  const obj = objectStorage.readObject(joined);
  if (!obj) {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }

  const contentType = MIME_MAP[obj.ext] || "application/octet-stream";
  const headers: Record<string, string> = {
    "Content-Type": contentType,
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };

  if (obj.ext === ".svg") {
    headers["Content-Security-Policy"] = "default-src 'none'; sandbox";
  }

  return new NextResponse(new Uint8Array(obj.buffer), {
    status: 200,
    headers,
  });
}
