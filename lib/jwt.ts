import { SignJWT, jwtVerify } from "jose";
import { NextRequest } from "next/server";
import { AuthError } from "@/lib/api-errors";
import { readAuthCookie } from "@/lib/auth-cookie";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET ?? "change-me-in-production-please",
);

export interface JWTPayload {
  userId: string;
  restaurantId?: string;
  role: string;
  name: string;
}

export function isSuperAdmin(auth: JWTPayload): boolean {
  return auth.role === "SUPER_ADMIN";
}

export async function requireSuperAdmin(req: NextRequest): Promise<JWTPayload> {
  const auth = await getAuthUser(req);
  if (!isSuperAdmin(auth)) {
    const { ForbiddenError } = await import("@/lib/api-errors");
    throw new ForbiddenError("Accès super-admin requis.");
  }
  return auth;
}

export async function requireRestaurantAuth(req: NextRequest): Promise<JWTPayload & { restaurantId: string }> {
  const auth = await getAuthUser(req);
  if (isSuperAdmin(auth) || !auth.restaurantId) {
    const { ForbiddenError } = await import("@/lib/api-errors");
    throw new ForbiddenError("Compte restaurant requis.");
  }
  return auth as JWTPayload & { restaurantId: string };
}

export async function signToken(payload: JWTPayload): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

export async function verifyToken(token: string): Promise<JWTPayload> {
  const { payload } = await jwtVerify(token, secret);
  return payload as unknown as JWTPayload;
}

export async function getRestaurantAuth(req: NextRequest): Promise<JWTPayload & { restaurantId: string }> {
  return requireRestaurantAuth(req);
}

/** @deprecated Use getRestaurantAuth for tenant routes or requireSuperAdmin for platform routes */
export async function getAuthUser(req: NextRequest): Promise<JWTPayload> {
  const token =
    readAuthCookie(req.cookies) ??
    req.headers.get("authorization")?.replace("Bearer ", "");

  if (!token) throw new AuthError();
  try {
    return await verifyToken(token);
  } catch {
    throw new AuthError();
  }
}
