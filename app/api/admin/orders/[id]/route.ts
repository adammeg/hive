import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models/Order";
import { User } from "@/lib/models/User";
import { getRestaurantAuth } from "@/lib/jwt";
import { canAdvanceTo, type OrderStatus } from "@/lib/admin-roles";
import { syncTableOnOrderStatus } from "@/lib/order-table-sync";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await getRestaurantAuth(req);
    const { id } = await params;
    const { status } = await req.json();

    const VALID: OrderStatus[] = [
      "CONFIRMED", "PREPARING", "READY", "SERVED", "BILLED", "CANCELLED",
    ];
    if (!VALID.includes(status)) {
      return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
    }

    await connectDB();

    const user = await User.findById(auth.userId).select("role assignedZoneIds");
    const role = user?.role ?? auth.role;

    if (!canAdvanceTo(role, status)) {
      return NextResponse.json({ error: "Action non autorisée pour votre rôle." }, { status: 403 });
    }

    const existing = await Order.findOne({ _id: id, restaurantId: auth.restaurantId });
    if (!existing) {
      return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
    }

    // Waiter zone check
    if (role === "WAITER" && user?.assignedZoneIds?.length) {
      const zoneStr = String(existing.zoneId);
      const allowed = user.assignedZoneIds.map(String);
      if (!allowed.includes(zoneStr)) {
        return NextResponse.json({ error: "Zone non assignée." }, { status: 403 });
      }
    }

    const order = await Order.findOneAndUpdate(
      { _id: id, restaurantId: auth.restaurantId },
      { status },
      { new: true },
    ).populate("zoneId", "name");

    if (!order) {
      return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
    }

    await syncTableOnOrderStatus(String(order.tableId), status);

    return NextResponse.json(order);
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
