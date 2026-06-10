import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Zone } from "@/lib/models/Zone";
import { getRestaurantAuth } from "@/lib/jwt";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getRestaurantAuth(req);
    const { id } = await params;
    const body = await req.json();
    await connectDB();
    const zone = await Zone.findOneAndUpdate(
      { _id: id, restaurantId: auth.restaurantId },
      { name: body.name, description: body.description },
      { new: true },
    );
    if (!zone) return NextResponse.json({ error: "Zone introuvable." }, { status: 404 });
    return NextResponse.json(zone);
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getRestaurantAuth(req);
    const { id } = await params;
    await connectDB();
    await Zone.findOneAndUpdate(
      { _id: id, restaurantId: auth.restaurantId },
      { isActive: false },
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
