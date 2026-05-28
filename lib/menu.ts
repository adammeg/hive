export interface MenuItem {
  name: string;
  price: number;
  category: string;
  tags: string[];
}

export const RESTAURANT = {
  name: "Restaurant Le Casino",
  tagline: "La Goulette · mer, tradition & raffinement",
  location: "Emplacement du légendaire casino de La Goulette",
  description:
    "Cuisine du chef entre le port de La Goulette, Carthage et Sidi Bou Saïd — hymne à l'amour et à la joie de vivre.",
};

export const MENU_CATEGORIES = [
  "Entrées & salades",
  "Mer & poissons",
  "Pâtes fraîches",
  "Poissons & crustacés",
  "Viandes",
  "Spécialités tunisiennes",
  "Desserts",
] as const;

export const MENU_ITEMS: MenuItem[] = [
  // Entrées & salades
  { name: "Salade Tunisienne", price: 18, category: "Entrées & salades", tags: ["léger", "tunisien", "frais"] },
  { name: "Salade Niçoise", price: 18, category: "Entrées & salades", tags: ["léger", "méditerranéen", "frais"] },
  { name: "Salade César au parmesan", price: 32, category: "Entrées & salades", tags: ["classique", "fromage"] },
  { name: "Salade mechouia", price: 18, category: "Entrées & salades", tags: ["tunisien", "grillé", "léger"] },
  { name: "Carpaccio de boeuf au parmesan", price: 34, category: "Entrées & salades", tags: ["viande", "raffiné"] },
  { name: "Salade de fruits de mer", price: 42, category: "Entrées & salades", tags: ["mer", "frais"] },
  { name: "Saumon fumé de Norvège", price: 49, category: "Entrées & salades", tags: ["mer", "raffiné"] },
  { name: "Salade de poulpe", price: 48, category: "Entrées & salades", tags: ["mer", "tunisien"] },
  { name: "Assiette de boutargue", price: 49, category: "Entrées & salades", tags: ["mer", "raffiné", "tunisien"] },
  { name: "Carpaccio de Mérou", price: 34, category: "Entrées & salades", tags: ["mer", "raffiné"] },
  { name: "Carpaccio de poulpe", price: 38, category: "Entrées & salades", tags: ["mer", "raffiné"] },
  { name: "Huître", price: 6, category: "Entrées & salades", tags: ["mer", "léger"] },
  { name: "Brik au choix", price: 12, category: "Entrées & salades", tags: ["tunisien", "léger"] },
  // Mer & poissons (entrées chaudes)
  { name: "Soupe de poisson", price: 16, category: "Mer & poissons", tags: ["mer", "réconfortant", "tunisien"] },
  { name: "Bisque de crevette", price: 18, category: "Mer & poissons", tags: ["mer", "crémeux"] },
  { name: "Calamar doré", price: 18, category: "Mer & poissons", tags: ["mer", "croustillant"] },
  { name: "Bigorneaux", price: 36, category: "Mer & poissons", tags: ["mer", "authentique"] },
  { name: "Croquette de chevrette", price: 38, category: "Mer & poissons", tags: ["mer", "croustillant"] },
  { name: "Chevrette à l'ail", price: 38, category: "Mer & poissons", tags: ["mer", "ail"] },
  { name: "Seiche grillé", price: 38, category: "Mer & poissons", tags: ["mer", "grillé"] },
  { name: "Friture de Rouget", price: 34, category: "Mer & poissons", tags: ["mer", "croustillant"] },
  { name: "Coeurs d'artichauts gratinés aux chevrettes", price: 39, category: "Mer & poissons", tags: ["mer", "gratin"] },
  { name: "Poulpe grillé / Provençale", price: 48, category: "Mer & poissons", tags: ["mer", "grillé", "tunisien"] },
  { name: "Oeufs de seiche grillés / sautés", price: 59, category: "Mer & poissons", tags: ["mer", "raffiné"] },
  { name: "Friture mixte", price: 44, category: "Mer & poissons", tags: ["mer", "partage"] },
  { name: "Clovisses", price: 36, category: "Mer & poissons", tags: ["mer", "coquillage"] },
  { name: "Plat Calamar", price: 42, category: "Mer & poissons", tags: ["mer"] },
  { name: "Sardines grillées", price: 24, category: "Mer & poissons", tags: ["mer", "grillé", "tunisien"] },
  // Pâtes fraîches
  { name: "Spaghetti puttanesca", price: 34, category: "Pâtes fraîches", tags: ["pâtes", "méditerranéen"] },
  { name: "Spaghetti Bolognaise", price: 36, category: "Pâtes fraîches", tags: ["pâtes", "viande"] },
  { name: "Spaghetti aux fruits de mer", price: 49, category: "Pâtes fraîches", tags: ["pâtes", "mer"] },
  { name: "Spaghetti à la boutargue", price: 52, category: "Pâtes fraîches", tags: ["pâtes", "mer", "raffiné"] },
  { name: "Penne mare e monti", price: 38, category: "Pâtes fraîches", tags: ["pâtes", "mer", "terre"] },
  { name: "Penne 4 fromages", price: 48, category: "Pâtes fraîches", tags: ["pâtes", "fromage"] },
  { name: "Fell au pavé de poisson", price: 39, category: "Pâtes fraîches", tags: ["pâtes", "mer", "tunisien"] },
  { name: "Tagliatelles au saumon", price: 49, category: "Pâtes fraîches", tags: ["pâtes", "mer"] },
  { name: "Tagliatelles aux champignons frais (sauce blanche)", price: 36, category: "Pâtes fraîches", tags: ["pâtes", "végétarien"] },
  { name: "Risotto aux 4 fromages", price: 48, category: "Pâtes fraîches", tags: ["pâtes", "fromage", "crémeux"] },
  { name: "Risotto aux fruits de mer", price: 49, category: "Pâtes fraîches", tags: ["pâtes", "mer"] },
  { name: "Spaghetti Moules", price: 32, category: "Pâtes fraîches", tags: ["pâtes", "mer", "coquillage"] },
  { name: "Fell aux Boulettes", price: 38, category: "Pâtes fraîches", tags: ["pâtes", "viande", "tunisien"] },
  { name: "Fell au Mérou", price: 49, category: "Pâtes fraîches", tags: ["pâtes", "mer", "tunisien"] },
  { name: "Riz sauté au poulet et légumes", price: 32, category: "Pâtes fraîches", tags: ["léger", "volaille"] },
  { name: "Spaghetti Vongole", price: 39, category: "Pâtes fraîches", tags: ["pâtes", "mer", "coquillage"] },
  { name: "Tortellini à la viande", price: 38, category: "Pâtes fraîches", tags: ["pâtes", "viande", "frais"] },
  { name: "Tortellini à l'encre de seiche", price: 39, category: "Pâtes fraîches", tags: ["pâtes", "mer", "frais"] },
  { name: "Cannelloni viande hâchée et fromage", price: 38, category: "Pâtes fraîches", tags: ["pâtes", "viande", "frais"] },
  { name: "Rigatoni Truffe et poulet", price: 39, category: "Pâtes fraîches", tags: ["pâtes", "raffiné"] },
  { name: "Ravioli au Saumon", price: 36, category: "Pâtes fraîches", tags: ["pâtes", "mer", "frais"] },
  { name: "Ravioli au choix (Viande / Ricotta Épinard / 4 Fromages)", price: 34, category: "Pâtes fraîches", tags: ["pâtes", "frais"] },
  // Poissons & crustacés
  { name: "Marmite de moules à la crème de fromage", price: 40, category: "Poissons & crustacés", tags: ["mer", "coquillage", "spécialité"] },
  { name: "Marmite de moules Napolitane (sauce rouge piquante)", price: 38, category: "Poissons & crustacés", tags: ["mer", "coquillage", "épicé"] },
  { name: "Marmite de moules au safran", price: 38, category: "Poissons & crustacés", tags: ["mer", "coquillage", "spécialité"] },
  { name: "Marmite de moules à la Sicilienne", price: 38, category: "Poissons & crustacés", tags: ["mer", "coquillage", "spécialité"] },
  { name: "Marmite de moules au curry", price: 38, category: "Poissons & crustacés", tags: ["mer", "coquillage", "épicé"] },
  { name: "Marmite de moules sautées au vin blanc", price: 38, category: "Poissons & crustacés", tags: ["mer", "coquillage", "spécialité"] },
  { name: "Daurade grillée/au four (100g)", price: 12, category: "Poissons & crustacés", tags: ["mer", "grillé", "léger"] },
  { name: "Complet Daurade", price: 48, category: "Poissons & crustacés", tags: ["mer", "grillé"] },
  { name: "Sole meunière ou grillée", price: 15, category: "Poissons & crustacés", tags: ["mer", "raffiné"] },
  { name: "Rouget de roche grillé (100g)", price: 16, category: "Poissons & crustacés", tags: ["mer", "grillé"] },
  { name: "Filet de daurade farci au saumon", price: 28, category: "Poissons & crustacés", tags: ["mer", "raffiné"] },
  { name: "Crevettes royales grillées (100g)", price: 24, category: "Poissons & crustacés", tags: ["mer", "crustacé"] },
  { name: "Crevettes royales aux gingembre", price: 26, category: "Poissons & crustacés", tags: ["mer", "crustacé", "exotique"] },
  { name: "Langouste (100g)", price: 28, category: "Poissons & crustacés", tags: ["mer", "raffiné", "festif"] },
  { name: "Filet de lotte alla siciliana", price: 49, category: "Poissons & crustacés", tags: ["mer", "raffiné"] },
  { name: "Filet de saint pierre alla genovese", price: 56, category: "Poissons & crustacés", tags: ["mer", "raffiné"] },
  { name: "Loup de mer grillé/au four (100g)", price: 16, category: "Poissons & crustacés", tags: ["mer", "grillé"] },
  { name: "Complet Loup", price: 52, category: "Poissons & crustacés", tags: ["mer", "grillé"] },
  { name: "Poisson du jour (100g)", price: 16, category: "Poissons & crustacés", tags: ["mer", "du jour"] },
  // Viandes
  { name: "Escalope grillé", price: 36, category: "Viandes", tags: ["viande", "classique"] },
  { name: "Escalope Milanaise", price: 36, category: "Viandes", tags: ["viande", "croustillant"] },
  { name: "Escalope à la crème et aux champignons", price: 39, category: "Viandes", tags: ["viande", "crémeux"] },
  { name: "Filet aux champignons frais", price: 66, category: "Viandes", tags: ["viande", "raffiné"] },
  { name: "Filet mignon au sauce poivre vert", price: 64, category: "Viandes", tags: ["viande", "raffiné"] },
  { name: "Filet 4 fromages", price: 68, category: "Viandes", tags: ["viande", "raffiné", "fromage"] },
  { name: "Filet grillé", price: 60, category: "Viandes", tags: ["viande", "raffiné"] },
  { name: "Souris d'agneau", price: 72, category: "Viandes", tags: ["viande", "raffiné", "festif"] },
  // Spécialités tunisiennes
  { name: "Merguez maison", price: 35, category: "Spécialités tunisiennes", tags: ["tunisien", "épicé", "viande"] },
  { name: "Akoud", price: 42, category: "Spécialités tunisiennes", tags: ["tunisien", "mer"] },
  { name: "Madfouna", price: 39, category: "Spécialités tunisiennes", tags: ["tunisien", "tradition"] },
  { name: "Ojja Merguez", price: 35, category: "Spécialités tunisiennes", tags: ["tunisien", "épicé"] },
  { name: "Kammounia boeuf", price: 39, category: "Spécialités tunisiennes", tags: ["tunisien", "viande"] },
  { name: "Kammounia poulpes", price: 44, category: "Spécialités tunisiennes", tags: ["tunisien", "mer"] },
  { name: "Couscous au poisson (Dimanche)", price: 55, category: "Spécialités tunisiennes", tags: ["tunisien", "mer", "tradition"] },
  { name: "Ojja aux fruits de mer", price: 39, category: "Spécialités tunisiennes", tags: ["tunisien", "mer"] },
  // Desserts
  { name: "Tiramisu", price: 19, category: "Desserts", tags: ["dessert", "italien"] },
  { name: "Fondant au chocolat", price: 18, category: "Desserts", tags: ["dessert", "chocolat"] },
  { name: "Assiette de fruits de saison", price: 32, category: "Desserts", tags: ["dessert", "léger", "frais"] },
  { name: "Assiette de fromage", price: 45, category: "Desserts", tags: ["dessert", "fromage"] },
  { name: "Coupe de glace", price: 7, category: "Desserts", tags: ["dessert", "léger"] },
];

export const ALCOHOL_ITEMS: { name: string; type: string }[] = [
  // Vins tunisiens & internationaux
  { name: "Magon", type: "Vin" },
  { name: "Magon 1/2", type: "Vin" },
  { name: "Magon signature", type: "Vin" },
  { name: "Vieux Magon", type: "Vin" },
  { name: "Magnifique", type: "Vin" },
  { name: "Vieux Magnifique", type: "Vin" },
  { name: "Jour & Nuit", type: "Vin" },
  { name: "Jour & Nuit 1/2", type: "Vin" },
  { name: "Selian", type: "Vin" },
  { name: "Désir", type: "Vin" },
  { name: "GIOIA", type: "Vin" },
  { name: "Muscat", type: "Vin" },
  { name: "Muscat 50", type: "Vin" },
  { name: "Chardonnay", type: "Vin" },
  { name: "Verdejo", type: "Vin" },
  { name: "K Rouge", type: "Vin" },
  { name: "Drink Pink", type: "Vin" },
  { name: "Shadrapa", type: "Vin" },
  { name: "Kuribis", type: "Vin" },
  { name: "Soltane", type: "Vin" },
  { name: "The Mad Cat", type: "Vin" },
  { name: "Crazy", type: "Vin" },
  { name: "Champagne", type: "Vin" },
  // Bières & apéritifs
  { name: "Bière Celtia", type: "Bière" },
  { name: "Becks / Heineken", type: "Bière" },
  { name: "Amstel", type: "Bière" },
  { name: "Ricard / Pastis", type: "Apéritif" },
  { name: "Martini Blanc / Rouge", type: "Apéritif" },
  { name: "Get 27", type: "Apéritif" },
  { name: "Tibarine", type: "Apéritif" },
  // Cocktails & spiritueux
  { name: "Mojito", type: "Cocktail" },
  { name: "Tequila", type: "Spiritueux" },
  { name: "Limoncello", type: "Spiritueux" },
  { name: "Cognac", type: "Spiritueux" },
  { name: "Baileys", type: "Spiritueux" },
  { name: "Vodka Absolut", type: "Spiritueux" },
  { name: "Grey Goose", type: "Spiritueux" },
  { name: "JW Red Label", type: "Whisky" },
  { name: "JW Black Label", type: "Whisky" },
  { name: "JW Double Black", type: "Whisky" },
  { name: "Jack Daniel's", type: "Whisky" },
  { name: "Chivas Regal", type: "Whisky" },
  { name: "Gin Gordon", type: "Gin" },
  { name: "Belvedere", type: "Vodka" },
];

export function formatMenuForPrompt(): string {
  return MENU_ITEMS.map((item) => `- ${item.name} [${item.category}]`).join("\n");
}

const ENTREE_CATEGORIES = new Set(["Entrées & salades", "Mer & poissons"]);

export function formatMenuForCompleteMealPrompt(): string {
  const entrees = MENU_ITEMS.filter((i) => ENTREE_CATEGORIES.has(i.category));
  const plats = MENU_ITEMS.filter(
    (i) => !ENTREE_CATEGORIES.has(i.category) && i.category !== "Desserts",
  );
  const desserts = MENU_ITEMS.filter((i) => i.category === "Desserts");

  const list = (items: MenuItem[]) => items.map((i) => `- ${i.name}`).join("\n");

  return `ENTRÉES (pour commencer) :\n${list(entrees)}\n\nPLATS PRINCIPAUX :\n${list(plats)}\n\nDESSERTS :\n${list(desserts)}`;
}

export function formatAlcoholForPrompt(): string {
  return ALCOHOL_ITEMS.map((item) => `- ${item.name} [${item.type}]`).join("\n");
}

export function findMenuItem(name: string): MenuItem | undefined {
  const normalized = name.trim().toLowerCase();
  return MENU_ITEMS.find((item) => item.name.toLowerCase() === normalized);
}
