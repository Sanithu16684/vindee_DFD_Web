import { NextResponse } from "next/server";
import { checkLocalAiStatus } from "@/lib/ai/service";

export async function GET() {
  const status = await checkLocalAiStatus();
  return NextResponse.json({ status });
}
