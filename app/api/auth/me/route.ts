import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";
import { Restaurant } from "@/lib/models/Restaurant";
import { getRestaurantAuth } from "@/lib/jwt";

export async function GET(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    await connectDB();

    const user = await User.findById(auth.userId).select("-passwordHash");
    const restaurant = await Restaurant.findById(auth.restaurantId);

    if (!user) {
      return NextResponse.json({ error: "Utilisateur introuvable." }, { status: 404 });
    }

    return NextResponse.json({ user, restaurant });
  } catch (err) {
    return handleApiError(err, "api");
  }
}
