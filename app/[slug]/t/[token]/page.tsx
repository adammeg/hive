import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { Restaurant } from "@/lib/models/Restaurant";
import { verifyToken } from "@/lib/jwt";
import CustomerApp from "@/components/customer-app";

interface Props { params: Promise<{ slug: string; token: string }> }

export default async function TablePage({ params }: Props) {
  const { slug, token } = await params;

  try {
    await connectDB();
    const restaurant = await Restaurant.findOne({ slug, isActive: true });
    if (!restaurant) redirect("/");

    let tableId: string | undefined;
    let tableNumber: string | undefined;
    let qrToken: string | undefined;

    try {
      const rawToken = decodeURIComponent(token);
      const decoded = await verifyToken(rawToken);
      tableId     = decoded.role === "CUSTOMER" ? decoded.userId : undefined;
      tableNumber = decoded.name;
      qrToken     = rawToken;
    } catch { /* preview or invalid token — still show app */ }

    return (
      <CustomerApp
        restaurantId={String(restaurant._id)}
        restaurantSlug={slug}
        restaurantName={restaurant.name}
        restaurantTagline={restaurant.tagline}
        restaurantLogo={restaurant.logo || undefined}
        primaryColor={restaurant.brand.primaryColor}
        accentColor={restaurant.brand.accentColor}
        currency={restaurant.currency}
        aiEnabled={restaurant.settings?.aiEnabled !== false}
        tableNumber={tableNumber}
        tableId={tableId}
        qrToken={qrToken}
      />
    );
  } catch (err) {
    console.error("[table/page]", err);
    throw err;
  }
}
