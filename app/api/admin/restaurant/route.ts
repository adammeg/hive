import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import { connectDB } from "@/lib/db";
import { Restaurant } from "@/lib/models/Restaurant";
import { getRestaurantAuth } from "@/lib/jwt";

export async function GET(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    await connectDB();
    const restaurant = await Restaurant.findById(auth.restaurantId);
    return NextResponse.json(restaurant);
  } catch (err) {
    return handleApiError(err, "api");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    const body = await req.json();
    await connectDB();
    const allowed = ["name", "description", "tagline", "logo", "brand", "settings", "currency"];
    const update: Record<string, unknown> = {};
    for (const k of allowed) {
      if (body[k] !== undefined) update[k] = body[k];
    }
    const restaurant = await Restaurant.findByIdAndUpdate(auth.restaurantId, update, {
      new: true,
    });
    return NextResponse.json(restaurant);
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
