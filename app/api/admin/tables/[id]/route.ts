import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Table } from "@/lib/models/Table";
import { getRestaurantAuth } from "@/lib/jwt";

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const auth = await getRestaurantAuth(req);
    const { id } = await params;
    await connectDB();
    await Table.findOneAndUpdate(
      { _id: id, restaurantId: auth.restaurantId },
      { isActive: false },
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
