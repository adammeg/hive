import { NextResponse } from "next/server";
import { clearAuthCookies } from "@/lib/auth-cookie";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  clearAuthCookies(res);
  return res;
}
