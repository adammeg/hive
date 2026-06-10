import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import { connectDB } from "@/lib/db";
import { MenuItem } from "@/lib/models/MenuItem";
import { getRestaurantAuth } from "@/lib/jwt";

export async function GET(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get("categoryId");
    await connectDB();
    const filter: Record<string, unknown> = { restaurantId: auth.restaurantId };
    if (categoryId) filter.categoryId = categoryId;
    const items = await MenuItem.find(filter)
      .populate("categoryId", "name")
      .sort({ sortOrder: 1, name: 1 });
    return NextResponse.json(items);
  } catch (err) {
    return handleApiError(err, "api");
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    const body = await req.json();
    if (!body.name || !body.categoryId)
      return NextResponse.json({ error: "Nom et catégorie requis." }, { status: 400 });
    await connectDB();
    const item = await MenuItem.create({ ...body, restaurantId: auth.restaurantId });
    return NextResponse.json(item, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
