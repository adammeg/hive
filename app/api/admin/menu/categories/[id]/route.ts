import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { MenuCategory } from "@/lib/models/MenuCategory";
import { MenuItem } from "@/lib/models/MenuItem";
import { getRestaurantAuth } from "@/lib/jwt";
import { slugify } from "@/lib/slugify";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await getRestaurantAuth(req);
    const { id } = await params;
    const body = await req.json();

    await connectDB();

    const category = await MenuCategory.findOne({ _id: id, restaurantId: auth.restaurantId });
    if (!category) {
      return NextResponse.json({ error: "Catégorie introuvable." }, { status: 404 });
    }

    if (body.name?.trim()) {
      const slug = slugify(body.name);
      const dup = await MenuCategory.findOne({
        restaurantId: auth.restaurantId,
        slug,
        _id: { $ne: id },
      });
      if (dup) {
        return NextResponse.json({ error: "Une catégorie avec ce nom existe déjà." }, { status: 409 });
      }
      category.name = body.name.trim();
      category.slug = slug;
    }

    if (body.sortOrder !== undefined) category.sortOrder = Number(body.sortOrder);
    if (body.isActive !== undefined) category.isActive = Boolean(body.isActive);

    await category.save();

    const itemCount = await MenuItem.countDocuments({ categoryId: category._id, isAvailable: true });
    return NextResponse.json({ ...category.toObject(), itemCount });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await getRestaurantAuth(req);
    const { id } = await params;

    await connectDB();

    const category = await MenuCategory.findOne({ _id: id, restaurantId: auth.restaurantId });
    if (!category) {
      return NextResponse.json({ error: "Catégorie introuvable." }, { status: 404 });
    }

    const itemCount = await MenuItem.countDocuments({ categoryId: id });
    if (itemCount > 0) {
      return NextResponse.json(
        { error: `Impossible : ${itemCount} plat(s) dans cette catégorie. Déplacez-les ou supprimez-les d'abord.` },
        { status: 409 },
      );
    }

    await MenuCategory.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
