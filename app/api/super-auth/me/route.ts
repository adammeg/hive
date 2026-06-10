import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { PlatformAdmin } from "@/lib/models/PlatformAdmin";
import { requireSuperAdmin } from "@/lib/jwt";
import { handleApiError } from "@/lib/api-errors";

export async function GET(req: NextRequest) {
  try {
    const auth = await requireSuperAdmin(req);
    await connectDB();

    const admin = await PlatformAdmin.findById(auth.userId).select("-passwordHash");
    if (!admin) {
      return NextResponse.json({ error: "Admin introuvable." }, { status: 404 });
    }

    return NextResponse.json({ admin, role: "SUPER_ADMIN" });
  } catch (err) {
    return handleApiError(err, "super-auth/me");
  }
}
