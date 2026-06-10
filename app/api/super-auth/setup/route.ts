import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { PlatformAdmin } from "@/lib/models/PlatformAdmin";
import { handleApiError, ValidationError } from "@/lib/api-errors";
import bcrypt from "bcryptjs";

/** Bootstrap the first platform admin. Only works when none exist yet. */
export async function POST(req: NextRequest) {
  try {
    const { name, email, password, setupKey } = await req.json();

    if (!name || !email || !password) {
      throw new ValidationError("Nom, email et mot de passe requis.");
    }

    const expectedKey = process.env.SUPER_ADMIN_SETUP_KEY;
    if (!expectedKey || setupKey !== expectedKey) {
      return NextResponse.json({ error: "Clé de setup invalide." }, { status: 403 });
    }

    await connectDB();

    const existing = await PlatformAdmin.countDocuments();
    if (existing > 0) {
      return NextResponse.json(
        { error: "Un super-admin existe déjà. Utilisez la connexion." },
        { status: 409 },
      );
    }

    if (password.length < 8) {
      throw new ValidationError("Mot de passe min. 8 caractères.");
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const admin = await PlatformAdmin.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
    });

    return NextResponse.json({
      ok: true,
      admin: { id: admin._id, name: admin.name, email: admin.email },
      message: "Super-admin créé. Connectez-vous sur /super-admin/login",
    }, { status: 201 });
  } catch (err) {
    return handleApiError(err, "super-auth/setup");
  }
}
