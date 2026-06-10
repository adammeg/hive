import { Restaurant } from "@/lib/models/Restaurant";
import { Table } from "@/lib/models/Table";
import { User } from "@/lib/models/User";
import { getPlan } from "@/lib/plans";

export async function checkTableLimit(restaurantId: string): Promise<string | null> {
  const restaurant = await Restaurant.findById(restaurantId).select("plan");
  const plan = getPlan(restaurant?.plan);
  const count = await Table.countDocuments({ restaurantId, isActive: true });
  if (count >= plan.maxTables) {
    return `Limite atteinte : ${plan.maxTables} tables max (plan ${plan.name}). Passez à un plan supérieur.`;
  }
  return null;
}

export async function checkStaffLimit(restaurantId: string): Promise<string | null> {
  const restaurant = await Restaurant.findById(restaurantId).select("plan");
  const plan = getPlan(restaurant?.plan);
  const count = await User.countDocuments({ restaurantId, isActive: true, role: { $ne: "OWNER" } });
  if (count >= plan.maxStaff) {
    return `Limite atteinte : ${plan.maxStaff} employés max (plan ${plan.name}). Passez à un plan supérieur.`;
  }
  return null;
}
