import { NextResponse } from "next/server";
import {
  buildCocktailPrompt,
  parseCocktailResponse,
  type CocktailPreferences,
} from "@/lib/cocktail";
import { chatCompletion } from "@/lib/openrouter";

export async function POST(request: Request) {
  if (!process.env.OPENROUTER_API_KEY) {
    return NextResponse.json(
      { error: "Clé API OpenRouter non configurée. Créez un fichier .env.local avec OPENROUTER_API_KEY." },
      { status: 500 },
    );
  }

  let body: CocktailPreferences;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  const { mood, spirit } = body;
  if (!mood || !spirit) {
    return NextResponse.json(
      { error: "L'humeur et le spiritueux sont requis." },
      { status: 400 },
    );
  }

  try {
    const text = await chatCompletion([
      {
        role: "system",
        content:
          "Tu es mixologue au bar Wet Flamingo. Tu réponds uniquement en JSON valide, en français, sans texte autour.",
      },
      { role: "user", content: buildCocktailPrompt(body) },
    ]);

    const cocktail = parseCocktailResponse(text);
    return NextResponse.json(cocktail);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur inconnue";
    console.error("[api/cocktail]", message, err);

    const detail =
      process.env.NODE_ENV === "development" ? message : "Impossible de générer le cocktail.";

    return NextResponse.json({ error: detail }, { status: 500 });
  }
}
