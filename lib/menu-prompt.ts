export interface MenuItemRow {
  name: string;
  categoryName: string;
  tags?: string[];
}

const ENTREE_RE = /entrée|entree|salade|soupe|hors.d.oeuvre|starter|apéritif|aperitif/i;
const DESSERT_RE = /dessert|pâtisserie|patisserie|glace|sweet|gateau|gâteau/i;
const ALCOHOL_RE = /bar|alcool|vin|bière|biere|cocktail|spiritueux|boisson|champagne|whisky|vodka|digestif/i;

function classify(categoryName: string): "entree" | "plat" | "dessert" | "alcohol" {
  if (ALCOHOL_RE.test(categoryName)) return "alcohol";
  if (DESSERT_RE.test(categoryName)) return "dessert";
  if (ENTREE_RE.test(categoryName)) return "entree";
  return "plat";
}

export function buildMenuPromptFromItems(items: MenuItemRow[]): {
  completeMeal: string;
  alcohol: string;
  flat: string;
} {
  const entrees: string[] = [];
  const plats: string[] = [];
  const desserts: string[] = [];
  const alcohols: string[] = [];

  for (const item of items) {
    const line = `- ${item.name}`;
    const kind = classify(item.categoryName);
    if (kind === "entree") entrees.push(line);
    else if (kind === "dessert") desserts.push(line);
    else if (kind === "alcohol") alcohols.push(line);
    else plats.push(line);
  }

  const list = (arr: string[]) => arr.join("\n") || "- (aucun)";

  const completeMeal = `ENTRÉES (pour commencer) :\n${list(entrees)}\n\nPLATS PRINCIPAUX :\n${list(plats)}\n\nDESSERTS :\n${list(desserts)}`;
  const alcohol =
    alcohols.length > 0
      ? alcohols.join("\n")
      : "- (aucune boisson listée — suggérez des accords génériques : vin blanc, eau, bière locale)";

  const flat = items.map((i) => `- ${i.name} [${i.categoryName}]`).join("\n");

  return { completeMeal, alcohol, flat };
}
