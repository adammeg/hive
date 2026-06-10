import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";
import { Restaurant } from "@/lib/models/Restaurant";
import { signToken } from "@/lib/jwt";
import { setAuthCookie } from "@/lib/auth-cookie";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email et mot de passe requis." }, { status: 400 });
    }

    await connectDB();

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return NextResponse.json({ error: "Identifiants incorrects." }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Identifiants incorrects." }, { status: 401 });
    }

    if (!user.isActive) {
      return NextResponse.json({ error: "Compte désactivé." }, { status: 403 });
    }

    await User.updateOne({ _id: user._id }, { lastLoginAt: new Date() });

    const restaurant = await Restaurant.findById(user.restaurantId);

    const token = await signToken({
      userId: String(user._id),
      restaurantId: String(user.restaurantId),
      role: user.role,
      name: user.name,
    });

    const res = NextResponse.json({
      ok: true,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      restaurant: restaurant
        ? { id: restaurant._id, name: restaurant.name, slug: restaurant.slug }
        : null,
    });

    setAuthCookie(res, token);

    return res;
  } catch (err) {
    console.error("[login]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
