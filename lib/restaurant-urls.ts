/** Slugs that cannot be used as restaurant paths (conflict with app routes). */
export const RESERVED_SLUGS = new Set([
  "admin",
  "login",
  "register",
  "super-admin",
  "api",
  "r",
  "_next",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
]);

export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.has(slug.toLowerCase());
}

/** Customer table path — e.g. /le-basilic/t/TOKEN */
export function tableCustomerPath(slug: string, token: string): string {
  return `/${slug}/t/${encodeURIComponent(token)}`;
}

/** Preview menu without a real QR token */
export function tablePreviewPath(slug: string): string {
  return `/${slug}/t/preview`;
}

/** Restaurant public root */
export function restaurantPublicPath(slug: string): string {
  return `/${slug}`;
}

export function tableCustomerUrl(slug: string, token: string, baseUrl?: string): string {
  const base = (baseUrl ?? process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/$/, "");
  return `${base}${tableCustomerPath(slug, token)}`;
}

/** Public API base for a tenant — e.g. /api/le-basilic/menu */
export function restaurantApiPath(slug: string, segment = ""): string {
  const suffix = segment ? (segment.startsWith("/") ? segment : `/${segment}`) : "";
  return `/api/${slug}${suffix}`;
}
