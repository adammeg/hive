import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import { connectDB } from "@/lib/db";
import { Table } from "@/lib/models/Table";
import { getRestaurantAuth } from "@/lib/jwt";

export async function GET(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    await connectDB();

    const tables = await Table.find({
      restaurantId: auth.restaurantId,
      isActive: true,
      status: "REQUESTING_BILL",
    })
      .populate("zoneId", "name")
      .sort({ updatedAt: -1 });

    return NextResponse.json(tables);
  } catch (err) {
    return handleApiError(err, "api");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    const { tableId, action } = await req.json();

    if (!tableId || action !== "cleared") {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }

    await connectDB();

    const table = await Table.findOneAndUpdate(
      { _id: tableId, restaurantId: auth.restaurantId, status: "REQUESTING_BILL" },
      { status: "EMPTY" },
      { new: true },
    );

    if (!table) {
      return NextResponse.json({ error: "Table introuvable." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
