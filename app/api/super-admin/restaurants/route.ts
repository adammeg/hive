import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Restaurant } from "@/lib/models/Restaurant";
import { User } from "@/lib/models/User";
import { Order } from "@/lib/models/Order";
import { Table } from "@/lib/models/Table";
import { requireSuperAdmin } from "@/lib/jwt";
import { handleApiError } from "@/lib/api-errors";

export async function GET(req: NextRequest) {
  try {
    await requireSuperAdmin(req);
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim().toLowerCase() ?? "";
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? 20)));

    await connectDB();

    const filter: Record<string, unknown> = {};
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { slug: { $regex: q, $options: "i" } },
      ];
    }

    const [restaurants, total] = await Promise.all([
      Restaurant.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Restaurant.countDocuments(filter),
    ]);

    const enriched = await Promise.all(
      restaurants.map(async (r) => {
        const [owner, staffCount, tableCount, orderCount, revenue] = await Promise.all([
          User.findById(r.ownerId).select("name email"),
          User.countDocuments({ restaurantId: r._id, isActive: true }),
          Table.countDocuments({ restaurantId: r._id, isActive: true }),
          Order.countDocuments({ restaurantId: r._id }),
          Order.aggregate([
            { $match: { restaurantId: r._id, status: "BILLED" } },
            { $group: { _id: null, total: { $sum: "$totalAmount" } } },
          ]),
        ]);
        return {
          ...r.toObject(),
          owner: owner ? { name: owner.name, email: owner.email } : null,
          stats: {
            staff: staffCount,
            tables: tableCount,
            orders: orderCount,
            revenue: revenue[0]?.total ?? 0,
          },
        };
      }),
    );

    return NextResponse.json({
      restaurants: enriched,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    return handleApiError(err, "super-admin/restaurants");
  }
}
