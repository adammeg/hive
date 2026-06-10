import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Restaurant } from "@/lib/models/Restaurant";
import { Table } from "@/lib/models/Table";
import { Order } from "@/lib/models/Order";
import { Feedback } from "@/lib/models/Feedback";
import { verifyToken } from "@/lib/jwt";

const VALID_TYPES = ["COMPLAINT", "SUGGESTION", "COMPLIMENT"] as const;

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const { tableId, qrToken, type, message, rating, orderId } = await req.json();

    if (!tableId || !qrToken || !type || !message?.trim()) {
      return NextResponse.json({ error: "Données invalides." }, { status: 400 });
    }

    if (!VALID_TYPES.includes(type)) {
      return NextResponse.json({ error: "Type invalide." }, { status: 400 });
    }

    if (message.trim().length < 5) {
      return NextResponse.json({ error: "Message trop court (min. 5 caractères)." }, { status: 400 });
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

    const table = await Table.findOne({ _id: tableId, restaurantId: restaurant._id, isActive: true });
    if (!table) {
      return NextResponse.json({ error: "Table introuvable." }, { status: 404 });
    }

    if (orderId) {
      const order = await Order.findOne({
        _id: orderId,
        restaurantId: restaurant._id,
        tableId,
      });
      if (!order) {
        return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
      }
    }

    const feedback = await Feedback.create({
      restaurantId: restaurant._id,
      tableId,
      tableNumber: table.tableNumber,
      orderId: orderId || undefined,
      type,
      message: message.trim(),
      rating: rating ? Math.min(5, Math.max(1, Number(rating))) : undefined,
    });

    return NextResponse.json({ ok: true, feedbackId: feedback._id });
  } catch (err) {
    console.error("[feedback/POST]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
