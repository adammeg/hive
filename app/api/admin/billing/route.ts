import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import { connectDB } from "@/lib/db";
import { Restaurant } from "@/lib/models/Restaurant";
import { Table } from "@/lib/models/Table";
import { User } from "@/lib/models/User";
import { getRestaurantAuth } from "@/lib/jwt";
import { PLANS, getPlan, type PlanId } from "@/lib/plans";

export async function GET(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    await connectDB();

    const restaurant = await Restaurant.findById(auth.restaurantId);
    if (!restaurant) return NextResponse.json({ error: "Introuvable." }, { status: 404 });

    const [tableCount, staffCount] = await Promise.all([
      Table.countDocuments({ restaurantId: auth.restaurantId, isActive: true }),
      User.countDocuments({ restaurantId: auth.restaurantId, isActive: true, role: { $ne: "OWNER" } }),
    ]);

    const plan = getPlan(restaurant.plan);

    return NextResponse.json({
      currentPlan: plan,
      planStartedAt: restaurant.planStartedAt,
      usage: { tables: tableCount, staff: staffCount },
      plans: Object.values(PLANS),
    });
  } catch (err) {
    return handleApiError(err, "api");
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    const { plan } = await req.json() as { plan: PlanId };

    if (!plan || !(plan in PLANS)) {
      return NextResponse.json({ error: "Plan invalide." }, { status: 400 });
    }

    await connectDB();

    const user = await User.findById(auth.userId);
    if (!user || user.role !== "OWNER") {
      return NextResponse.json({ error: "Seul le propriétaire peut changer de plan." }, { status: 403 });
    }

    const restaurant = await Restaurant.findByIdAndUpdate(
      auth.restaurantId,
      { plan, planStartedAt: new Date() },
      { new: true },
    );

    return NextResponse.json({
      ok: true,
      plan: getPlan(restaurant?.plan),
      message: `Plan ${getPlan(plan).name} activé.`,
    });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
