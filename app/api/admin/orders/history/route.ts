import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models/Order";
import { getRestaurantAuth } from "@/lib/jwt";

export async function GET(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? 20)));

    await connectDB();

    const filter: Record<string, unknown> = {
      restaurantId: auth.restaurantId,
      status: status ? status : { $in: ["BILLED", "CANCELLED"] },
    };

    if (from || to) {
      filter.createdAt = {};
      if (from) (filter.createdAt as Record<string, Date>).$gte = new Date(from);
      if (to) {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        (filter.createdAt as Record<string, Date>).$lte = end;
      }
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate("zoneId", "name")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Order.countDocuments(filter),
    ]);

    const summary = await Order.aggregate([
      { $match: { restaurantId: auth.restaurantId, status: "BILLED", ...(from || to ? { createdAt: filter.createdAt } : {}) } },
      { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" }, count: { $sum: 1 } } },
    ]);

    return NextResponse.json({
      orders,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      summary: {
        totalRevenue: summary[0]?.totalRevenue ?? 0,
        billedCount: summary[0]?.count ?? 0,
      },
    });
  } catch (err) {
    return handleApiError(err, "api");
  }
}
