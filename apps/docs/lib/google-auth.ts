import crypto from "crypto";
import { cookies } from "next/headers";
import {
  getLicensesByEmail,
  redeemInviteToken,
  getLicenseDetailsByKey,
  getMemberLicenseByEmail,
} from "./license-store";

export interface AuthUser {
  email: string;
  name: string;
  avatar?: string;
  sub: string;
}

export interface UserProStatus {
  user: AuthUser;
  isPro: boolean;
  role: "owner" | "member" | "free";
  licenseKey?: string;
  invites?: Array<{
    token: string;
    status: "available" | "redeemed" | "revoked";
    redeemedByEmail?: string;
    inviteUrl: string;
  }>;
}

const AUTH_COOKIE_NAME = "nexore_session";

const devSecretStore = globalThis as unknown as {
  __nexore_dev_session_secret?: string;
};

function getSessionSecret(): string | null {
  const configured = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;
  if (configured && configured.trim().length >= 16) {
    return configured.trim();
  }
  if (process.env.NODE_ENV !== "production") {
    if (!devSecretStore.__nexore_dev_session_secret) {
      devSecretStore.__nexore_dev_session_secret = crypto
        .randomBytes(32)
        .toString("hex");
    }
    return devSecretStore.__nexore_dev_session_secret;
  }
  return null;
}

export function signSession(payload: AuthUser): string {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("AUTH_SECRET is not configured");
  }
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", secret)
    .update(data)
    .digest("base64url");
  return `${data}.${signature}`;
}

export function verifySession(token: string): AuthUser | null {
  try {
    const secret = getSessionSecret();
    if (!secret) return null;
    const [data, signature] = token.split(".");
    if (!data || !signature) return null;
    const expected = crypto
      .createHmac("sha256", secret)
      .update(data)
      .digest("base64url");
    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);
    if (
      sigBuf.length !== expBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expBuf)
    ) {
      return null;
    }
    return JSON.parse(
      Buffer.from(data, "base64url").toString("utf8"),
    ) as AuthUser;
  } catch {
    return null;
  }
}

function resolveSiteUrl(origin?: string): string {
  if (
    origin &&
    (origin.includes("localhost") || origin.includes("127.0.0.1"))
  ) {
    return origin;
  }
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  }
  return "https://www.nexoreui.com";
}

export function getGoogleOAuthUrl(state?: string, origin?: string): string {
  const clientId = process.env.GOOGLE_CLIENT_ID || "";
  const siteUrl = resolveSiteUrl(origin);
  const redirectUri = `${siteUrl}/api/auth/callback/google`;

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "select_account",
    state: state || "",
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeGoogleCode(
  code: string,
  origin?: string,
): Promise<AuthUser | null> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  const siteUrl = resolveSiteUrl(origin);
  const redirectUri = `${siteUrl}/api/auth/callback/google`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) return null;
  const tokenData = await tokenRes.json();
  const accessToken = tokenData.access_token;

  const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!userRes.ok) return null;
  const googleUser = await userRes.json();

  return {
    email: (googleUser.email || "").toLowerCase().trim(),
    name: googleUser.name || googleUser.given_name || "Nexore Developer",
    avatar: googleUser.picture,
    sub: googleUser.sub,
  };
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!sessionCookie) return null;
  return verifySession(sessionCookie);
}

export async function getUserProStatus(user: AuthUser): Promise<UserProStatus> {
  const email = user.email.toLowerCase().trim();
  const siteUrl = "https://www.nexoreui.com";

  // Check 1: Owner of Pro license
  const licenses = await getLicensesByEmail(email);
  const activeLicense = licenses.find((l) => l.license.status === "active");

  if (activeLicense) {
    return {
      user,
      isPro: true,
      role: "owner",
      licenseKey: activeLicense.license.licenseKey,
      invites: (activeLicense.invites || []).map((inv) => ({
        token: inv.token,
        status: inv.status,
        redeemedByEmail: inv.redeemedByEmail,
        inviteUrl: `${siteUrl}/invite/${inv.token}`,
      })),
    };
  }

  // Check 2: Member who redeemed a team seat invite link
  const memberLicense = await getMemberLicenseByEmail(email);
  if (memberLicense) {
    return {
      user,
      isPro: true,
      role: "member",
      licenseKey: memberLicense.licenseKey,
    };
  }

  return {
    user,
    isPro: false,
    role: "free",
  };
}

export { AUTH_COOKIE_NAME };
