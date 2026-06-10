import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import { connectDB } from "@/lib/db";
import { MenuCategory } from "@/lib/models/MenuCategory";
import { MenuItem } from "@/lib/models/MenuItem";
import { getRestaurantAuth } from "@/lib/jwt";
import { slugify } from "@/lib/slugify";

export async function GET(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    await connectDB();
    const categories = await MenuCategory.find({
      restaurantId: auth.restaurantId,
      isActive: true,
    }).sort({ sortOrder: 1 });

    const withCounts = await Promise.all(
      categories.map(async (cat) => {
        const count = await MenuItem.countDocuments({
          categoryId: cat._id,
          isAvailable: true,
        });
        return { ...cat.toObject(), itemCount: count };
      }),
    );

    return NextResponse.json(withCounts);
  } catch (err) {
    return handleApiError(err, "api");
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    const { name, sortOrder } = await req.json();

    if (!name?.trim()) {
      return NextResponse.json({ error: "Nom requis." }, { status: 400 });
    }

    await connectDB();

    const slug = slugify(name);
    const exists = await MenuCategory.findOne({ restaurantId: auth.restaurantId, slug });
    if (exists) {
      return NextResponse.json({ error: "Une catégorie avec ce nom existe déjà." }, { status: 409 });
    }

    let order = sortOrder;
    if (order === undefined || order === null) {
      const last = await MenuCategory.findOne({ restaurantId: auth.restaurantId })
        .sort({ sortOrder: -1 })
        .select("sortOrder");
      order = (last?.sortOrder ?? -1) + 1;
    }

    const category = await MenuCategory.create({
      restaurantId: auth.restaurantId,
      name: name.trim(),
      slug,
      sortOrder: order,
    });

    return NextResponse.json({ ...category.toObject(), itemCount: 0 }, { status: 201 });
  } catch (err) {
    console.error("[menu/categories POST]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
