import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";
import { getRestaurantAuth } from "@/lib/jwt";
import { checkStaffLimit } from "@/lib/plan-limits";
import bcrypt from "bcryptjs";

export async function GET(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    await connectDB();
    const staff = await User.find({ restaurantId: auth.restaurantId })
      .select("-passwordHash")
      .populate("assignedZoneIds", "name")
      .sort({ role: 1, name: 1 });
    return NextResponse.json(staff);
  } catch (err) {
    return handleApiError(err, "api");
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    const { name, email, phone, role, password, assignedZoneIds } = await req.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: "Tous les champs sont requis." }, { status: 400 });
    }

    await connectDB();

    const limitErr = await checkStaffLimit(auth.restaurantId);
    if (limitErr) return NextResponse.json({ error: limitErr }, { status: 403 });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      restaurantId: auth.restaurantId,
      name,
      email: email.toLowerCase().trim(),
      phone: phone || "",
      passwordHash,
      role,
      assignedZoneIds: assignedZoneIds || [],
    });

    return NextResponse.json(
      { id: user._id, name: user.name, email: user.email, role: user.role },
      { status: 201 },
    );
  } catch (err: unknown) {
    if ((err as { code?: number }).code === 11000)
      return NextResponse.json({ error: "Email déjà utilisé." }, { status: 409 });
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
