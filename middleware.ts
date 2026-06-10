import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { readAuthCookie, clearAuthCookies } from "@/lib/auth-cookie";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "change-me-in-production-please",
);

async function getRole(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return (payload.role as string) ?? null;
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = readAuthCookie(req.cookies);

  // ── Super-admin routes ──
  if (pathname.startsWith("/super-admin")) {
    if (pathname === "/super-admin/login") {
      return NextResponse.next();
    }

    if (!token) {
      return NextResponse.redirect(new URL("/super-admin/login", req.url));
    }

    const role = await getRole(token);
    if (role !== "SUPER_ADMIN") {
      const res = NextResponse.redirect(new URL("/super-admin/login", req.url));
      if (role !== null) clearAuthCookies(res);
      return res;
    }

    return NextResponse.next();
  }

  // ── Restaurant admin routes ──
  if (pathname.startsWith("/admin")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    const role = await getRole(token);
    if (role === "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/super-admin", req.url));
    }
    if (!role) {
      const res = NextResponse.redirect(new URL("/login", req.url));
      clearAuthCookies(res);
      return res;
    }

    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/super-admin/:path*"],
};
