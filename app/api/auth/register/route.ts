import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Restaurant } from "@/lib/models/Restaurant";
import { User } from "@/lib/models/User";
import { signToken } from "@/lib/jwt";
import { setAuthCookie } from "@/lib/auth-cookie";
import { isReservedSlug } from "@/lib/restaurant-urls";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, restaurantName, restaurantSlug, tagline } =
      await req.json();

    if (!name || !email || !password || !restaurantName) {
      return NextResponse.json({ error: "Tous les champs sont requis." }, { status: 400 });
    }

    await connectDB();

    const slug = (restaurantSlug || restaurantName)
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");

    if (!slug || slug.length < 2) {
      return NextResponse.json({ error: "Nom de restaurant invalide." }, { status: 400 });
    }

    if (isReservedSlug(slug)) {
      return NextResponse.json(
        { error: "Ce nom d'URL est réservé. Choisissez un autre nom de restaurant." },
        { status: 400 },
      );
    }

    const existingSlug = await Restaurant.findOne({ slug });
    if (existingSlug) {
      return NextResponse.json(
        { error: "Ce nom de restaurant est déjà pris. Choisissez un autre slug." },
        { status: 409 },
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Temporarily create owner with a placeholder restaurantId
    const tempOwner = new User({
      restaurantId: new (await import("mongoose")).default.Types.ObjectId(),
      name,
      email,
      passwordHash,
      role: "OWNER",
      assignedZoneIds: [],
    });

    const restaurant = await Restaurant.create({
      name: restaurantName,
      slug,
      tagline: tagline || "",
      ownerId: tempOwner._id,
      plan: "FREE",
      planStartedAt: new Date(),
    });

    tempOwner.restaurantId = restaurant._id;
    await tempOwner.save();

    const token = await signToken({
      userId: String(tempOwner._id),
      restaurantId: String(restaurant._id),
      role: "OWNER",
      name,
    });

    const res = NextResponse.json({
      ok: true,
      restaurant: { id: restaurant._id, name: restaurant.name, slug: restaurant.slug },
      user: { id: tempOwner._id, name, email, role: "OWNER" },
    });

    setAuthCookie(res, token);

    return res;
  } catch (err) {
    console.error("[register]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
