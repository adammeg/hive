import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Restaurant } from "@/lib/models/Restaurant";
import { Order } from "@/lib/models/Order";
import { verifyToken } from "@/lib/jwt";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string; id: string }> },
) {
  try {
    const { slug, id } = await params;
    const qrToken = req.nextUrl.searchParams.get("qrToken");

    if (!qrToken) {
      return NextResponse.json({ error: "Token requis." }, { status: 400 });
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

    if (decoded.restaurantId !== String(restaurant._id) || decoded.role !== "CUSTOMER") {
      return NextResponse.json({ error: "Non autorisé." }, { status: 403 });
    }

    const order = await Order.findOne({
      _id: id,
      restaurantId: restaurant._id,
      tableId: decoded.userId,
    }).select("status totalAmount tableNumber createdAt updatedAt items.name items.quantity");

    if (!order) {
      return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
    }

    return NextResponse.json(order);
  } catch (err) {
    console.error("[orders/id]", err);
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
