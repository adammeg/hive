import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Feedback } from "@/lib/models/Feedback";
import { getRestaurantAuth } from "@/lib/jwt";

const VALID_STATUS = ["OPEN", "REVIEWED", "RESOLVED"] as const;

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const auth = await getRestaurantAuth(req);
    const { id } = await params;
    const { status, adminNote } = await req.json();

    await connectDB();

    const feedback = await Feedback.findOne({ _id: id, restaurantId: auth.restaurantId });
    if (!feedback) {
      return NextResponse.json({ error: "Réclamation introuvable." }, { status: 404 });
    }

    if (status !== undefined) {
      if (!VALID_STATUS.includes(status)) {
        return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
      }
      feedback.status = status;
    }

    if (adminNote !== undefined) feedback.adminNote = String(adminNote).trim();

    await feedback.save();
    return NextResponse.json(feedback);
  } catch {
    return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
  }
}
