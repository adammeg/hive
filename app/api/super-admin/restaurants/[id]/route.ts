import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Restaurant } from "@/lib/models/Restaurant";
import { requireSuperAdmin } from "@/lib/jwt";
import { handleApiError, NotFoundError, ValidationError } from "@/lib/api-errors";
import type { PlanId } from "@/lib/plans";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireSuperAdmin(req);
    const { id } = await params;
    const body = await req.json();

    await connectDB();

    const restaurant = await Restaurant.findById(id);
    if (!restaurant) throw new NotFoundError("Restaurant introuvable.");

    if (body.isActive !== undefined) restaurant.isActive = Boolean(body.isActive);

    if (body.plan !== undefined) {
      const plans: PlanId[] = ["FREE", "STARTER", "PRO"];
      if (!plans.includes(body.plan)) throw new ValidationError("Plan invalide.");
      restaurant.plan = body.plan;
      restaurant.planStartedAt = new Date();
    }

    await restaurant.save();

    return NextResponse.json({ ok: true, restaurant });
  } catch (err) {
    return handleApiError(err, "super-admin/restaurants/[id]");
  }
}
