export type PlanId = "FREE" | "STARTER" | "PRO";

export interface PlanDef {
  id: PlanId;
  name: string;
  price: number;
  currency: string;
  maxTables: number;
  maxStaff: number;
  aiEnabled: boolean;
  features: string[];
}

export const PLANS: Record<PlanId, PlanDef> = {
  FREE: {
    id: "FREE",
    name: "Gratuit",
    price: 0,
    currency: "EUR",
    maxTables: 5,
    maxStaff: 3,
    aiEnabled: true,
    features: ["5 tables", "3 employés", "Menu QR", "Commandes live", "IA recommandation"],
  },
  STARTER: {
    id: "STARTER",
    name: "Starter",
    price: 29,
    currency: "EUR",
    maxTables: 20,
    maxStaff: 10,
    aiEnabled: true,
    features: ["20 tables", "10 employés", "Analytics", "Historique commandes", "Support email"],
  },
  PRO: {
    id: "PRO",
    name: "Pro",
    price: 79,
    currency: "EUR",
    maxTables: 100,
    maxStaff: 50,
    aiEnabled: true,
    features: ["Tables illimitées*", "50 employés", "Multi-zones", "Priorité support", "Tout inclus"],
  },
};

export function getPlan(planId?: string): PlanDef {
  const id = (planId as PlanId) in PLANS ? (planId as PlanId) : "FREE";
  return PLANS[id];
}
