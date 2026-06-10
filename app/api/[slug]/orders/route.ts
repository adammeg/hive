import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Restaurant } from "@/lib/models/Restaurant";
import { Table } from "@/lib/models/Table";
import { MenuItem } from "@/lib/models/MenuItem";
import { Order } from "@/lib/models/Order";
import { verifyToken } from "@/lib/jwt";

interface CartItem {
  menuItemId?: string;
  name: string;
  price: number;
  quantity: number;
  note?: string;
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const { tableId, qrToken, items, customerNote } = await req.json();

    if (!tableId || !qrToken || !Array.isArray(items) || items.length === 0) {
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
      return NextResponse.json({ error: "QR code invalide ou expiré." }, { status: 401 });
    }

    if (
      decoded.role !== "CUSTOMER" ||
      decoded.userId !== tableId ||
      decoded.restaurantId !== String(restaurant._id)
    ) {
      return NextResponse.json({ error: "QR code non autorisé pour cette table." }, { status: 403 });
    }

    const table = await Table.findOne({
      _id: tableId,
      restaurantId: restaurant._id,
      isActive: true,
    });
    if (!table) {
      return NextResponse.json({ error: "Table introuvable." }, { status: 404 });
    }

    const validatedItems: CartItem[] = [];

    for (const item of items as CartItem[]) {
      if (!item.name?.trim() || !item.quantity || item.quantity < 1) {
        return NextResponse.json({ error: "Article invalide dans le panier." }, { status: 400 });
      }

      let dbItem = null;

      if (item.menuItemId && mongoose.Types.ObjectId.isValid(item.menuItemId)) {
        dbItem = await MenuItem.findOne({
          _id: item.menuItemId,
          restaurantId: restaurant._id,
          isAvailable: true,
        });
      }

      if (!dbItem) {
        dbItem = await MenuItem.findOne({
          restaurantId: restaurant._id,
          isAvailable: true,
          name: { $regex: new RegExp(`^${item.name.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
        });
      }

      if (!dbItem) {
        return NextResponse.json(
          { error: `Plat introuvable ou indisponible : ${item.name}` },
          { status: 400 },
        );
      }

      validatedItems.push({
        menuItemId: String(dbItem._id),
        name: dbItem.name,
        price: dbItem.price,
        quantity: item.quantity,
        note: item.note || "",
      });
    }

    const totalAmount = validatedItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const order = await Order.create({
      restaurantId: restaurant._id,
      tableId: table._id,
      tableNumber: table.tableNumber,
      zoneId: table.zoneId,
      items: validatedItems.map((i) => ({
        menuItemId: i.menuItemId,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
        note: i.note || "",
      })),
      status: "PENDING",
      totalAmount,
      customerNote: customerNote || "",
    });

    await Table.updateOne({ _id: table._id }, { status: "ORDERING" });

    return NextResponse.json(
      { orderId: String(order._id), status: order.status, totalAmount },
      { status: 201 },
    );
  } catch (err) {
    console.error("[orders/POST]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
