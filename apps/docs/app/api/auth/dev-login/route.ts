import { NextRequest, NextResponse } from "next/server";
import { signSession, AUTH_COOKIE_NAME } from "../../../../lib/google-auth";
import { redeemInviteToken } from "../../../../lib/license-store";

export async function POST(req: NextRequest) {
  if (
    process.env.NODE_ENV !== "development" ||
    process.env.ENABLE_DEV_LOGIN !== "true"
  ) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const body = (await req.json().catch(() => ({}))) as {
      email?: unknown;
      state?: unknown;
    };
    const email = typeof body.email === "string" ? body.email : "";
    const state = typeof body.state === "string" ? body.state : undefined;
    const cleanEmail = email.toLowerCase().trim();

    if (!cleanEmail || !cleanEmail.includes("@")) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    const user = {
      email: cleanEmail,
      name: cleanEmail.split("@")[0] || "Developer",
      sub: `user_${Date.now()}`,
    };

    if (state && state.startsWith("invite:")) {
      const inviteToken = state.replace("invite:", "").trim();
      if (inviteToken) {
        await redeemInviteToken(inviteToken, user.email);
      }
    }

    const token = signSession(user);

    let redirectUrl = "/pricing";
    if (state) {
      if (state.startsWith("invite:")) {
        redirectUrl = "/pricing?claimed=true";
      } else if (state.startsWith("/") && !state.startsWith("//")) {
        redirectUrl = state;
      }
    }

    const res = NextResponse.json({ success: true, redirectUrl });
    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
    });

    return res;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Auth error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
