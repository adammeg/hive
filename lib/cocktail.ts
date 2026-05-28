export interface CocktailPreferences {
  mood: string;
  spirit: string;
  sweetness?: string | null;
  serving?: string | null;
}

export interface CocktailRecommendation {
  name: string;
  tagline: string;
  moodMatch: string;
  ingredients: string[];
  steps: string[];
  glassType: string;
  garnish: string;
  emoji: string;
}

export function buildCocktailPrompt(prefs: CocktailPreferences): string {
  const { mood, spirit, sweetness, serving } = prefs;

  return `Tu es le mixologue en chef du bar Wet Flamingo — bar tropical chic, ambiance flamingo, créations audacieuses et raffinées.

Un client a les préférences suivantes :
- Humeur : ${mood}
- Spiritueux préféré : ${spirit}
- Profil sucré : ${sweetness || "Sans préférence"}
- Style de service : ${serving || "Sans préférence"}

Crée une recommandation de cocktail signature, dans l'esprit Wet Flamingo (tropical, élégant, mémorable).

Réponds UNIQUEMENT avec un objet JSON valide. Pas de markdown, pas de backticks, pas de texte avant ou après. Tout le contenu textuel doit être en français.

Format exact :
{
  "name": "Nom du cocktail",
  "tagline": "Une phrase poétique",
  "moodMatch": "Pourquoi ce cocktail correspond à l'humeur (1-2 phrases)",
  "ingredients": ["30 ml rhum", "15 ml jus de citron vert"],
  "steps": ["Étape 1", "Étape 2", "Étape 3"],
  "glassType": "Coupe",
  "garnish": "Tranche de citron vert",
  "emoji": "🍹"
}`;
}

function validateCocktail(parsed: CocktailRecommendation): CocktailRecommendation {
  if (!parsed.name || !Array.isArray(parsed.ingredients) || parsed.ingredients.length === 0) {
    throw new Error("Réponse IA invalide : champs manquants");
  }
  return parsed;
}

export function parseCocktailResponse(text: string): CocktailRecommendation {
  const stripped = text.replace(/```json\s*|```\s*/gi, "").trim();

  try {
    return validateCocktail(JSON.parse(stripped) as CocktailRecommendation);
  } catch {
    const match = stripped.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new Error("Réponse IA invalide : JSON introuvable");
    }
    return validateCocktail(JSON.parse(match[0]) as CocktailRecommendation);
  }
}
