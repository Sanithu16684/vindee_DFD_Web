import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth/session";
import { objectStorage } from "@/lib/storage/objectStorage";
import { sanitizeFilename } from "@/lib/sanitize";

const MAX_GLB_SIZE_BYTES = 40 * 1024 * 1024; // 40 MB

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Admin authentication required." }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No GLB file provided." }, { status: 400 });
    }

    if (!file.name.toLowerCase().endsWith(".glb")) {
      return NextResponse.json({ error: "Only .glb 3D model files are supported." }, { status: 400 });
    }

    if (file.size > MAX_GLB_SIZE_BYTES) {
      return NextResponse.json({ error: "GLB exceeds maximum size of 40 MB." }, { status: 413 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    // Verify GLB binary magic header: 'glTF' (0x67 0x6C 0x54 0x46)
    if (buffer.length < 12 || buffer.subarray(0, 4).toString("ascii") !== "glTF") {
      return NextResponse.json(
        { error: "Invalid GLB binary header. Please upload a valid binary glTF (.glb) file." },
        { status: 400 }
      );
    }

    const stored = await objectStorage.putObject(
      "models",
      sanitizeFilename(file.name),
      buffer
    );

    return NextResponse.json({ modelUrl: stored.url, key: stored.key }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "GLB upload failed." }, { status: 500 });
  }
}
