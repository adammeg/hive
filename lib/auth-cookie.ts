/** Current session cookie name */
export const AUTH_COOKIE = "hive_token";

/** Legacy cookies — read/delete for backward compatibility */
export const LEGACY_AUTH_COOKIES = ["mesa_token", "casino_token"] as const;

type CookieStore = {
  get: (name: string) => { value: string } | undefined;
};

export function readAuthCookie(cookies: CookieStore): string | undefined {
  const current = cookies.get(AUTH_COOKIE)?.value;
  if (current) return current;
  for (const name of LEGACY_AUTH_COOKIES) {
    const val = cookies.get(name)?.value;
    if (val) return val;
  }
  return undefined;
}

export function authCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  };
}

type ResponseCookies = {
  delete: (name: string) => void;
  set: (name: string, value: string, options?: ReturnType<typeof authCookieOptions>) => void;
};

export function setAuthCookie(res: { cookies: ResponseCookies }, token: string) {
  res.cookies.set(AUTH_COOKIE, token, authCookieOptions());
  for (const name of LEGACY_AUTH_COOKIES) res.cookies.delete(name);
}

export function clearAuthCookies(res: { cookies: ResponseCookies }) {
  res.cookies.delete(AUTH_COOKIE);
  for (const name of LEGACY_AUTH_COOKIES) res.cookies.delete(name);
}
