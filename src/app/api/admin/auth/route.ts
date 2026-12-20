import { NextRequest, NextResponse } from "next/server";
import {
  clearAdminSessionCookie,
  createAdminSessionCookie,
  getAdminPassword,
  isAdminAuthenticated,
  isUsingDefaultAdminPassword,
} from "@/lib/auth/session";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    usingDefaultDevPassword: isUsingDefaultAdminPassword(),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { password?: string };
    const provided = (body.password || "").trim();
    if (!provided || provided !== getAdminPassword()) {
      return NextResponse.json({ error: "Invalid admin credentials." }, { status: 401 });
    }
    await createAdminSessionCookie();
    return NextResponse.json({ authenticated: true });
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 400 });
  }
}

export async function DELETE() {
  await clearAdminSessionCookie();
  return NextResponse.json({ authenticated: false });
}
