import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Restaurant } from "@/lib/models/Restaurant";
import { User } from "@/lib/models/User";
import { Order } from "@/lib/models/Order";
import { requireSuperAdmin } from "@/lib/jwt";
import { handleApiError } from "@/lib/api-errors";

function startOfDay(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export async function GET(req: NextRequest) {
  try {
    await requireSuperAdmin(req);
    await connectDB();

    const todayStart = startOfDay();

    const [
      totalRestaurants,
      activeRestaurants,
      totalUsers,
      totalOrders,
      ordersToday,
      revenueAgg,
      planBreakdown,
    ] = await Promise.all([
      Restaurant.countDocuments(),
      Restaurant.countDocuments({ isActive: true }),
      User.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ createdAt: { $gte: todayStart } }),
      Order.aggregate([
        { $match: { status: "BILLED" } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      Restaurant.aggregate([
        { $group: { _id: "$plan", count: { $sum: 1 } } },
      ]),
    ]);

    const revenueToday = await Order.aggregate([
      { $match: { status: "BILLED", createdAt: { $gte: todayStart } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]);

    return NextResponse.json({
      restaurants: { total: totalRestaurants, active: activeRestaurants, suspended: totalRestaurants - activeRestaurants },
      users: totalUsers,
      orders: { total: totalOrders, today: ordersToday },
      revenue: {
        allTime: revenueAgg[0]?.total ?? 0,
        today: revenueToday[0]?.total ?? 0,
      },
      plans: Object.fromEntries(planBreakdown.map(p => [p._id ?? "FREE", p.count])),
    });
  } catch (err) {
    return handleApiError(err, "super-admin/stats");
  }
}
