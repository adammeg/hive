import { NextRequest, NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-errors";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models/Order";
import { Restaurant } from "@/lib/models/Restaurant";
import { getRestaurantAuth } from "@/lib/jwt";

function startOfDay(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function startOfWeek(d = new Date()) {
  const x = startOfDay(d);
  const day = x.getDay();
  const diff = day === 0 ? 6 : day - 1;
  x.setDate(x.getDate() - diff);
  return x;
}

export async function GET(req: NextRequest) {
  try {
    const auth = await getRestaurantAuth(req);
    await connectDB();

    const restaurant = await Restaurant.findById(auth.restaurantId).select("currency plan");
    const currency = restaurant?.currency ?? "TND";

    const todayStart = startOfDay();
    const weekStart = startOfWeek();

    const billedToday = await Order.find({
      restaurantId: auth.restaurantId,
      status: "BILLED",
      createdAt: { $gte: todayStart },
    });

    const billedWeek = await Order.find({
      restaurantId: auth.restaurantId,
      status: "BILLED",
      createdAt: { $gte: weekStart },
    });

    const allOrdersToday = await Order.countDocuments({
      restaurantId: auth.restaurantId,
      createdAt: { $gte: todayStart },
      status: { $ne: "CANCELLED" },
    });

    const activeNow = await Order.countDocuments({
      restaurantId: auth.restaurantId,
      status: { $nin: ["BILLED", "CANCELLED"] },
    });

    const revenueToday = billedToday.reduce((s, o) => s + o.totalAmount, 0);
    const revenueWeek = billedWeek.reduce((s, o) => s + o.totalAmount, 0);
    const avgTicket = billedToday.length > 0 ? revenueToday / billedToday.length : 0;

    // Top dishes (from billed orders this week)
    const dishMap = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const order of billedWeek) {
      for (const item of order.items) {
        const ex = dishMap.get(item.name) ?? { name: item.name, qty: 0, revenue: 0 };
        ex.qty += item.quantity;
        ex.revenue += item.price * item.quantity;
        dishMap.set(item.name, ex);
      }
    }
    const topDishes = [...dishMap.values()]
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 8);

    // Hourly distribution today
    const hourly = Array.from({ length: 24 }, (_, h) => ({ hour: h, orders: 0, revenue: 0 }));
    for (const order of billedToday) {
      const h = new Date(order.createdAt).getHours();
      hourly[h].orders += 1;
      hourly[h].revenue += order.totalAmount;
    }

    // Last 7 days revenue
    const dailyRevenue: { date: string; revenue: number; orders: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date(todayStart);
      day.setDate(day.getDate() - i);
      const next = new Date(day);
      next.setDate(next.getDate() + 1);
      const dayOrders = await Order.find({
        restaurantId: auth.restaurantId,
        status: "BILLED",
        createdAt: { $gte: day, $lt: next },
      });
      dailyRevenue.push({
        date: day.toISOString().slice(0, 10),
        revenue: dayOrders.reduce((s, o) => s + o.totalAmount, 0),
        orders: dayOrders.length,
      });
    }

    return NextResponse.json({
      currency,
      plan: restaurant?.plan ?? "FREE",
      today: { revenue: revenueToday, orders: allOrdersToday, billed: billedToday.length, avgTicket },
      week: { revenue: revenueWeek, billed: billedWeek.length },
      activeNow,
      topDishes,
      hourly,
      dailyRevenue,
    });
  } catch (err) {
    return handleApiError(err, "api");
  }
}
