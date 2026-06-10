import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";
import { getRestaurantAuth } from "@/lib/jwt";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getRestaurantAuth(req);
    const { id } = await params;
    const body = await req.json();
    await connectDB();
    const allowed = ["name", "phone", "role", "assignedZoneIds", "isActive"];
    const update: Record<string, unknown> = {};
    for (const k of allowed) {
      if (body[k] !== undefined) update[k] = body[k];
    }
    const user = await User.findOneAndUpdate(
      { _id: id, restaurantId: auth.restaurantId },
      update,
      { new: true },
    ).select("-passwordHash");
    if (!user) return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
    return NextResponse.json(user);
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getRestaurantAuth(req);
    const { id } = await params;
    await connectDB();
    await User.findOneAndUpdate(
      { _id: id, restaurantId: auth.restaurantId },
      { isActive: false },
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
