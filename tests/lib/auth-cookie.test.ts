import { describe, it, expect } from "vitest";
import {
  AUTH_COOKIE,
  LEGACY_AUTH_COOKIES,
  readAuthCookie,
  authCookieOptions,
} from "@/lib/auth-cookie";

describe("readAuthCookie", () => {
  it("reads hive_token first", () => {
    const cookies = {
      get: (name: string) => {
        if (name === AUTH_COOKIE) return { value: "new-token" };
        if (name === LEGACY_AUTH_COOKIES[0]) return { value: "mesa-token" };
        if (name === LEGACY_AUTH_COOKIES[1]) return { value: "old-token" };
        return undefined;
      },
    };
    expect(readAuthCookie(cookies)).toBe("new-token");
  });

  it("falls back to legacy mesa_token then casino_token", () => {
    expect(readAuthCookie({
      get: (name: string) => name === "mesa_token" ? { value: "mesa" } : undefined,
    })).toBe("mesa");
    expect(readAuthCookie({
      get: (name: string) => name === "casino_token" ? { value: "legacy" } : undefined,
    })).toBe("legacy");
  });

  it("returns undefined when no cookie", () => {
    expect(readAuthCookie({ get: () => undefined })).toBeUndefined();
  });
});

describe("authCookieOptions", () => {
  it("sets httpOnly and path", () => {
    const opts = authCookieOptions();
    expect(opts.httpOnly).toBe(true);
    expect(opts.path).toBe("/");
    expect(opts.sameSite).toBe("lax");
  });
});
