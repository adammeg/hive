import {
  formatAlcoholForPrompt,
  formatMenuForCompleteMealPrompt,
  RESTAURANT,
} from "@/lib/menu";

export interface DinnerPreferences {
  partySize: number;
  occasion: string;
  craving: string;
  budget?: string | null;
  dietary?: string | null;
}

export const COURSE_SEQUENCE = ["Entrée", "Plat", "Dessert"] as const;

export interface DinnerCourse {
  name: string;
  role: string;
}

export interface DrinkSuggestion {
  name: string;
  type: string;
}

export interface DinnerRecommendation {
  menuTitle: string;
  tagline: string;
  occasionMatch: string;
  courses: DinnerCourse[];
  drinks: DrinkSuggestion[];
  drinksNote: string;
  chefNote: string;
  emoji: string;
}

export function coursesPerTable(partySize: number): number {
  return partySize * COURSE_SEQUENCE.length;
}

export function buildDinnerPrompt(prefs: DinnerPreferences): string {
  const { partySize, occasion, craving, budget, dietary } = prefs;
  const menu = formatMenuForCompleteMealPrompt();
  const alcohol = formatAlcoholForPrompt();
  const totalCourses = coursesPerTable(partySize);

  return `Tu es le maître d'hôtel et conseiller culinaire du ${RESTAURANT.name} à La Goulette (Tunisie) — restaurant maritime raffiné, spécialités de la mer, pâtes fraîches et cuisine tunisienne authentique.

CONTEXTE DU CLIENT :
- Nombre de convives à table : ${partySize}
- Occasion : ${occasion}
- Envie du moment : ${craving}
- Budget : ${budget || "Flexible"}
- Préférences alimentaires : ${dietary || "Aucune restriction"}

RÈGLE ESSENTIELLE — MENU COMPLET PAR PERSONNE :
Chaque convive reçoit un menu en 3 temps : Entrée + Plat + Dessert.
- 1 personne → 3 plats (1 entrée, 1 plat, 1 dessert)
- 2 personnes → 6 plats (2 menus complets)
- ${partySize} personnes → ${totalCourses} plats (${partySize} × entrée + plat + dessert)

Pour chaque convive, choisis :
1. Une ENTRÉE (salades, mer, entrées chaudes)
2. Un PLAT PRINCIPAL (pâtes, poissons, viandes, spécialités tunisiennes)
3. Un DESSERT (uniquement la section desserts)

Les plats doivent provenir du menu officiel ci-dessous (noms EXACTS).
Varie les choix entre les convives tout en respectant l'envie culinaire.

MENU OFFICIEL :
${menu}

BAR & ALCOOLS (exactement ${partySize} boisson(s) — une par convive, noms EXACTS) :
${alcohol}

Compose la recommandation SANS aucun prix ni total.
Le tableau "courses" doit contenir EXACTEMENT ${totalCourses} éléments, dans l'ordre :
Personne 1 : Entrée, Plat, Dessert — puis Personne 2 : Entrée, Plat, Dessert — etc.

Réponds UNIQUEMENT avec un objet JSON valide. Pas de markdown. Tout en français.

Format exact :
{
  "menuTitle": "Titre poétique",
  "tagline": "Phrase d'accroche",
  "occasionMatch": "Pourquoi ces menus conviennent (2 phrases)",
  "courses": [
    { "name": "Salade mechouia", "role": "Personne 1 · Entrée" },
    { "name": "Marmite de moules au safran", "role": "Personne 1 · Plat" },
    { "name": "Tiramisu", "role": "Personne 1 · Dessert" }
  ],
  "drinks": [{ "name": "Magon", "type": "Vin" }],
  "drinksNote": "Pourquoi ces boissons (1-2 phrases)",
  "chefNote": "Conseil du chef",
  "emoji": "⚓"
}`;
}

function courseRole(guestIndex: number, courseIndex: number, partySize: number): string {
  const courseType = COURSE_SEQUENCE[courseIndex];
  if (partySize === 1) return `Votre ${courseType}`;
  return `Personne ${guestIndex + 1} · ${courseType}`;
}

function normalizeCourses(courses: DinnerCourse[], partySize: number): DinnerCourse[] {
  const expected = coursesPerTable(partySize);

  if (courses.length !== expected) {
    throw new Error(
      `Réponse IA invalide : ${expected} plats attendus (${partySize} menus complets), ${courses.length} reçus`,
    );
  }

  return courses.map((course, index) => {
    const guestIndex = Math.floor(index / COURSE_SEQUENCE.length);
    const courseIndex = index % COURSE_SEQUENCE.length;
    return {
      ...course,
      role: courseRole(guestIndex, courseIndex, partySize),
    };
  });
}

function validateDinner(
  parsed: DinnerRecommendation,
  partySize: number,
): DinnerRecommendation {
  if (!parsed.menuTitle || !Array.isArray(parsed.courses)) {
    throw new Error("Réponse IA invalide : champs manquants");
  }

  parsed.courses = normalizeCourses(parsed.courses, partySize);

  if (!Array.isArray(parsed.drinks) || parsed.drinks.length !== partySize) {
    throw new Error(
      `Réponse IA invalide : ${partySize} boisson(s) attendue(s), ${parsed.drinks?.length ?? 0} reçue(s)`,
    );
  }

  return parsed;
}

export function parseDinnerResponse(text: string, partySize: number): DinnerRecommendation {
  const stripped = text.replace(/```json\s*|```\s*/gi, "").trim();

  try {
    return validateDinner(JSON.parse(stripped) as DinnerRecommendation, partySize);
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("Réponse IA invalide")) {
      throw err;
    }
    const match = stripped.match(/\{[\s\S]*\}/);
    if (!match) {
      throw new Error("Réponse IA invalide : JSON introuvable");
    }
    return validateDinner(JSON.parse(match[0]) as DinnerRecommendation, partySize);
  }
}
