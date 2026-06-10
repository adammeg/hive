import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { MenuCategory } from "@/lib/models/MenuCategory";
import { MenuItem } from "@/lib/models/MenuItem";
import { getRestaurantAuth } from "@/lib/jwt";

interface ParsedItem {
  name: string;
  price: number;
  description?: string;
}

interface ParsedCategory {
  name: string;
  items: ParsedItem[];
}

export async function POST(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    const { categories }: { categories: ParsedCategory[] } = await req.json();

    if (!Array.isArray(categories) || categories.length === 0) {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }

    await connectDB();

    let categoryCount = 0;
    let itemCount = 0;

    for (let ci = 0; ci < categories.length; ci++) {
      const cat = categories[ci];
      if (!cat.name?.trim()) continue;

      const slug = cat.name
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");

      let category = await MenuCategory.findOne({
        restaurantId: auth.restaurantId,
        slug,
      });

      if (!category) {
        category = await MenuCategory.create({
          restaurantId: auth.restaurantId,
          name: cat.name.trim(),
          slug,
          sortOrder: ci,
        });
        categoryCount++;
      }

      if (Array.isArray(cat.items)) {
        for (let ii = 0; ii < cat.items.length; ii++) {
          const item = cat.items[ii];
          if (!item.name?.trim()) continue;
          const exists = await MenuItem.findOne({
            restaurantId: auth.restaurantId,
            categoryId: category._id,
            name: item.name.trim(),
          });
          if (!exists) {
            await MenuItem.create({
              restaurantId: auth.restaurantId,
              categoryId: category._id,
              name: item.name.trim(),
              price: Number(item.price) || 0,
              description: item.description || "",
              sortOrder: ii,
            });
            itemCount++;
          }
        }
      }
    }

    return NextResponse.json({ ok: true, categoryCount, itemCount });
  } catch (err) {
    console.error("[menu/import]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
