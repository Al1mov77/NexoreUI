export const WINTER_ENABLED = true;

export const WINTER_STORAGE_KEY = "nexore_winter_snow";

const EXCLUDED_ROUTE_PREFIXES = [
  "/nexoremake",
  "/templates/preview",
  "/generator",
] as const;

const SUBTLE_DENSITY_PREFIXES = [
  "/docs",
] as const;

export function isWinterFeatureEnabled(): boolean {
  const envOverride = process.env.NEXT_PUBLIC_WINTER_MODE;
  if (envOverride === "false" || envOverride === "0") {
    return false;
  }
  if (envOverride === "true" || envOverride === "1") {
    return true;
  }
  return WINTER_ENABLED;
}

export function isWinterRoute(pathname: string): boolean {
  if (!pathname) return true;
  return !EXCLUDED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export function isSubtleSnowRoute(pathname: string): boolean {
  if (!pathname) return false;
  return SUBTLE_DENSITY_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}
