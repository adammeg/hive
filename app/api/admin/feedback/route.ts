import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import { connectDB } from "@/lib/db";
import { Feedback } from "@/lib/models/Feedback";
import { getRestaurantAuth } from "@/lib/jwt";

export async function GET(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const type = searchParams.get("type");
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? 20)));

    await connectDB();

    const filter: Record<string, unknown> = { restaurantId: auth.restaurantId };
    if (status) filter.status = status;
    if (type) filter.type = type;

    const [items, total, openCount] = await Promise.all([
      Feedback.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Feedback.countDocuments(filter),
      Feedback.countDocuments({ restaurantId: auth.restaurantId, status: "OPEN" }),
    ]);

    return NextResponse.json({
      feedback: items,
      openCount,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    return handleApiError(err, "api");
  }
}
