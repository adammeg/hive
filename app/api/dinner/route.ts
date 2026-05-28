import { NextResponse } from "next/server";
import {
  buildDinnerPrompt,
  parseDinnerResponse,
  type DinnerPreferences,
} from "@/lib/dinner";
import { chatCompletion } from "@/lib/openrouter";

export async function POST(request: Request) {
  if (!process.env.OPENROUTER_API_KEY) {
    return NextResponse.json(
      {
        error:
          "Clé API OpenRouter non configurée. Créez un fichier .env.local avec OPENROUTER_API_KEY.",
      },
      { status: 500 },
    );
  }

  let body: DinnerPreferences;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  const { partySize, occasion, craving } = body;
  if (!partySize || partySize < 1) {
    return NextResponse.json(
      { error: "Le nombre de convives à table est requis." },
      { status: 400 },
    );
  }
  if (!occasion || !craving) {
    return NextResponse.json(
      { error: "L'occasion et l'envie culinaire sont requises." },
      { status: 400 },
    );
  }

  try {
    const text = await chatCompletion([
      {
        role: "system",
        content: `Tu es maître d'hôtel au Restaurant Le Casino (La Goulette). JSON valide, français. Chaque convive reçoit un menu complet : entrée + plat + dessert. 2 personnes = 6 plats. Jamais de prix.`,
      },
      { role: "user", content: buildDinnerPrompt(body) },
    ], { maxTokens: 2800 });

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
