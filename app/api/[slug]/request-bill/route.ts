import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Restaurant } from "@/lib/models/Restaurant";
import { Table } from "@/lib/models/Table";
import { verifyToken } from "@/lib/jwt";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const { tableId, qrToken } = await req.json();

    if (!tableId || !qrToken) {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }

    await connectDB();

    const restaurant = await Restaurant.findOne({ slug, isActive: true });
    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant introuvable." }, { status: 404 });
    }

    let decoded;
    try {
      decoded = await verifyToken(qrToken);
    } catch {
      return NextResponse.json({ error: "QR invalide." }, { status: 401 });
    }

    if (
      decoded.role !== "CUSTOMER" ||
      decoded.userId !== tableId ||
      decoded.restaurantId !== String(restaurant._id)
    ) {
      return NextResponse.json({ error: "Non autorisé." }, { status: 403 });
    }

    const table = await Table.findOneAndUpdate(
      { _id: tableId, restaurantId: restaurant._id, isActive: true },
      { status: "REQUESTING_BILL" },
      { new: true },
    ).populate("zoneId", "name");

    if (!table) {
      return NextResponse.json({ error: "Table introuvable." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, tableNumber: table.tableNumber, status: table.status });
  } catch (err) {
    console.error("[request-bill/POST]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
