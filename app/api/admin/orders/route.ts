import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models/Order";
import { User } from "@/lib/models/User";
import { getRestaurantAuth } from "@/lib/jwt";
import { visibleStatuses } from "@/lib/admin-roles";

export async function GET(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    const { searchParams } = new URL(req.url);
    const since = searchParams.get("since");

    await connectDB();

    const user = await User.findById(auth.userId).select("role assignedZoneIds");
    const role = user?.role ?? auth.role;

    const filter: Record<string, unknown> = { restaurantId: auth.restaurantId };

    const statuses = visibleStatuses(role);
    filter.status = { $in: statuses };

    // Waiters only see their assigned zones
    if (role === "WAITER" && user?.assignedZoneIds?.length) {
      filter.zoneId = { $in: user.assignedZoneIds };
    }

    if (since) filter.updatedAt = { $gt: new Date(since) };

    const orders = await Order.find(filter)
      .populate("zoneId", "name")
      .sort({ createdAt: -1 })
      .limit(100);

    return NextResponse.json({ orders, role, zoneIds: user?.assignedZoneIds ?? [] });
  } catch (err) {
    return handleApiError(err, "api");
  }
}
