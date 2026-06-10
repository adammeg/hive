import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { MenuItem } from "@/lib/models/MenuItem";
import { getRestaurantAuth } from "@/lib/jwt";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getRestaurantAuth(req);
    const { id } = await params;
    const body = await req.json();
    await connectDB();
    const item = await MenuItem.findOneAndUpdate(
      { _id: id, restaurantId: auth.restaurantId },
      body,
      { new: true },
    );
    if (!item) return NextResponse.json({ error: "Plat introuvable." }, { status: 404 });
    return NextResponse.json(item);
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getRestaurantAuth(req);
    const { id } = await params;
    await connectDB();
    await MenuItem.findOneAndDelete({ _id: id, restaurantId: auth.restaurantId });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
