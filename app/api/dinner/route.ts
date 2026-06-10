import { NextResponse } from "next/server";
import {
  buildDinnerPrompt,
  parseDinnerResponse,
  type DinnerPreferences,
} from "@/lib/dinner";
import { buildMenuPromptFromItems } from "@/lib/menu-prompt";
import { connectDB } from "@/lib/db";
import { Restaurant } from "@/lib/models/Restaurant";
import { MenuCategory } from "@/lib/models/MenuCategory";
import { MenuItem } from "@/lib/models/MenuItem";
import { chatCompletion } from "@/lib/openrouter";

export async function POST(request: Request) {
  if (!process.env.OPENROUTER_API_KEY) {
    return NextResponse.json(
      { error: "Clé API OpenRouter non configurée." },
      { status: 500 },
    );
  }

  let body: DinnerPreferences & { restaurantSlug?: string; restaurantId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  const { partySize, occasion, craving, restaurantSlug, restaurantId } = body;
  if (!partySize || partySize < 1) {
    return NextResponse.json({ error: "Le nombre de convives est requis." }, { status: 400 });
  }
  if (!occasion || !craving) {
    return NextResponse.json({ error: "L'occasion et l'envie culinaire sont requises." }, { status: 400 });
  }
  if (!restaurantSlug && !restaurantId) {
    return NextResponse.json({ error: "Restaurant requis." }, { status: 400 });
  }

  try {
    await connectDB();

    const restaurant = restaurantSlug
      ? await Restaurant.findOne({ slug: restaurantSlug, isActive: true })
      : await Restaurant.findById(restaurantId);

    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant introuvable." }, { status: 404 });
    }

    if (!restaurant.settings?.aiEnabled) {
      return NextResponse.json({ error: "Recommandation IA désactivée pour ce restaurant." }, { status: 403 });
    }

    const categories = await MenuCategory.find({
      restaurantId: restaurant._id,
      isActive: true,
    });
    const catMap = new Map(categories.map((c) => [String(c._id), c.name]));

    const items = await MenuItem.find({
      restaurantId: restaurant._id,
      isAvailable: true,
    });

    if (items.length === 0) {
      return NextResponse.json(
        { error: "Aucun plat disponible. Importez d'abord votre menu." },
        { status: 422 },
      );
    }

    const rows = items.map((i) => ({
      name: i.name,
      categoryName: catMap.get(String(i.categoryId)) ?? "Autre",
      tags: i.tags,
    }));

    const prompts = buildMenuPromptFromItems(rows);

    const text = await chatCompletion(
      [
        {
          role: "system",
          content: `Tu es maître d'hôtel au ${restaurant.name}. JSON valide, français. Chaque convive reçoit un menu complet : entrée + plat + dessert. Jamais de prix. Utilise UNIQUEMENT les plats du menu fourni (noms exacts).`,
        },
        {
          role: "user",
          content: buildDinnerPrompt(body, {
            restaurantName: restaurant.name,
            tagline: restaurant.tagline,
            menuPrompt: prompts.completeMeal,
            alcoholPrompt: prompts.alcohol,
          }),
        },
      ],
      { maxTokens: 2800 },
    );

    const dinner = parseDinnerResponse(text, partySize);
    return NextResponse.json(dinner);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur inconnue";
    console.error("[api/dinner]", message, err);
    const detail =
      process.env.NODE_ENV === "development" ? message : "Impossible de générer le menu.";
    return NextResponse.json({ error: detail }, { status: 500 });
  }
}
