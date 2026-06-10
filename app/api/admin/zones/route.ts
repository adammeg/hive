import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import { connectDB } from "@/lib/db";
import { Zone } from "@/lib/models/Zone";
import { getRestaurantAuth } from "@/lib/jwt";

export async function GET(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    await connectDB();
    const zones = await Zone.find({ restaurantId: auth.restaurantId, isActive: true }).sort({
      sortOrder: 1,
      name: 1,
    });
    return NextResponse.json(zones);
  } catch (err) {
    return handleApiError(err, "api");
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    const { name, description } = await req.json();
    if (!name) return NextResponse.json({ error: "Nom requis." }, { status: 400 });
    await connectDB();
    const count = await Zone.countDocuments({ restaurantId: auth.restaurantId });
    const zone = await Zone.create({
      restaurantId: auth.restaurantId,
      name: name.trim(),
      description: description || "",
      sortOrder: count,
    });
    return NextResponse.json(zone, { status: 201 });
  } catch (err: unknown) {
    if ((err as { code?: number }).code === 11000)
      return NextResponse.json({ error: "Zone déjà existante." }, { status: 409 });
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
