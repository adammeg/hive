import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Restaurant } from "@/lib/models/Restaurant";
import { MenuCategory } from "@/lib/models/MenuCategory";
import { MenuItem } from "@/lib/models/MenuItem";
import { handleApiError } from "@/lib/api-errors";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    await connectDB();

    const restaurant = await Restaurant.findOne({ slug, isActive: true }).select(
      "name tagline brand currency logo settings",
    );
    if (!restaurant) return NextResponse.json({ error: "Restaurant introuvable." }, { status: 404 });

    const categories = await MenuCategory.find({
      restaurantId: restaurant._id,
      isActive: true,
    }).sort({ sortOrder: 1 });

    const items = await MenuItem.find({
      restaurantId: restaurant._id,
      isAvailable: true,
    }).sort({ sortOrder: 1, name: 1 });

    return NextResponse.json({ restaurant, categories, items });
  } catch (err) {
    return handleApiError(err, "menu");
  }
}
