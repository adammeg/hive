import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Table } from "@/lib/models/Table";
import { Restaurant } from "@/lib/models/Restaurant";
import { getRestaurantAuth, signToken } from "@/lib/jwt";
import { checkTableLimit } from "@/lib/plan-limits";
import { generateTableQrDataUrl } from "@/lib/table-qr";

export async function GET(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    const { searchParams } = new URL(req.url);
    const zoneId = searchParams.get("zoneId");
    await connectDB();

    const restaurant = await Restaurant.findById(auth.restaurantId);
    if (!restaurant) return NextResponse.json({ error: "Restaurant introuvable." }, { status: 404 });

    const filter: Record<string, unknown> = {
      restaurantId: auth.restaurantId,
      isActive: true,
    };
    if (zoneId) filter.zoneId = zoneId;

    const tables = await Table.find(filter).populate("zoneId", "name").sort({ tableNumber: 1 });

    const withQr = await Promise.all(
      tables.map(async (table) => {
        const qrCodeUrl = await generateTableQrDataUrl(
          restaurant.slug,
          table.qrToken,
          restaurant.brand.primaryColor,
        );
        return { ...table.toObject(), qrCodeUrl };
      }),
    );

    return NextResponse.json(withQr);
  } catch (err) {
    return handleApiError(err, "api");
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    const { zoneId, tableNumber, capacity } = await req.json();
    if (!zoneId || !tableNumber)
      return NextResponse.json({ error: "Zone et numéro requis." }, { status: 400 });

    await connectDB();

    const limitErr = await checkTableLimit(auth.restaurantId);
    if (limitErr) return NextResponse.json({ error: limitErr }, { status: 403 });

    const restaurant = await Restaurant.findById(auth.restaurantId);
    if (!restaurant) return NextResponse.json({ error: "Restaurant introuvable." }, { status: 404 });

    const tableId = new mongoose.Types.ObjectId();

    const qrToken = await signToken({
      userId: String(tableId),
      restaurantId: auth.restaurantId,
      role: "CUSTOMER",
      name: tableNumber.trim(),
    });

    const qrCodeUrl = await generateTableQrDataUrl(
      restaurant.slug,
      qrToken,
      restaurant.brand.primaryColor,
    );

    const table = await Table.create({
      _id: tableId,
      restaurantId: auth.restaurantId,
      zoneId,
      tableNumber: tableNumber.trim(),
      capacity: capacity || 4,
      qrToken,
      qrCodeUrl,
    });

    return NextResponse.json(table, { status: 201 });
  } catch (err: unknown) {
    if ((err as { code?: number }).code === 11000)
      return NextResponse.json({ error: "Numéro de table déjà utilisé dans cette zone." }, { status: 409 });
    console.error("[tables/POST]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
