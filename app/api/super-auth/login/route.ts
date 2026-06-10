import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { PlatformAdmin } from "@/lib/models/PlatformAdmin";
import { signToken } from "@/lib/jwt";
import { setAuthCookie } from "@/lib/auth-cookie";
import { handleApiError } from "@/lib/api-errors";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email et mot de passe requis." }, { status: 400 });
    }

    await connectDB();

    const admin = await PlatformAdmin.findOne({ email: email.toLowerCase().trim() });
    if (!admin) {
      return NextResponse.json({ error: "Identifiants incorrects." }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Identifiants incorrects." }, { status: 401 });
    }

    if (!admin.isActive) {
      return NextResponse.json({ error: "Compte désactivé." }, { status: 403 });
    }

    await PlatformAdmin.updateOne({ _id: admin._id }, { lastLoginAt: new Date() });

    const token = await signToken({
      userId: String(admin._id),
      role: "SUPER_ADMIN",
      name: admin.name,
    });

    const res = NextResponse.json({
      ok: true,
      admin: { id: admin._id, name: admin.name, email: admin.email },
    });

    setAuthCookie(res, token);
    return res;
  } catch (err) {
    return handleApiError(err, "super-auth/login");
  }
}
