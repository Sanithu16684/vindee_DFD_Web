import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { invokeLocalAiAction } from "@/lib/ai/service";

const aiRequestSchema = z.object({
  action: z.enum([
    "remove_background",
    "upscale",
    "quality_assist",
    "placement_recommend",
  ]),
  artworkUrl: z.string().min(1),
  zoneKey: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = aiRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid AI action request." }, { status: 400 });
    }
    const result = await invokeLocalAiAction(parsed.data);
    return NextResponse.json(result, { status: result.ok ? 200 : 503 });
  } catch {
    return NextResponse.json({ error: "AI request failed." }, { status: 500 });
  }
}
