export type StaffRole = "OWNER" | "MANAGER" | "CASHIER" | "WAITER" | "KITCHEN";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "SERVED"
  | "BILLED"
  | "CANCELLED";

export const ROLE_LABELS: Record<StaffRole, string> = {
  OWNER: "Propriétaire",
  MANAGER: "Gérant",
  CASHIER: "Caisse",
  WAITER: "Serveur",
  KITCHEN: "Cuisine",
};

/** Status columns visible per role */
export function visibleStatuses(role: string): OrderStatus[] {
  switch (role) {
    case "KITCHEN":
      return ["PREPARING"];
    case "WAITER":
      return ["PENDING", "READY"];
    case "CASHIER":
      return ["SERVED"];
    case "OWNER":
    case "MANAGER":
    default:
      return ["PENDING", "PREPARING", "READY", "SERVED"];
  }
}

/** Whether role can advance order to this status */
export function canAdvanceTo(role: string, status: OrderStatus): boolean {
  const map: Record<string, OrderStatus[]> = {
    KITCHEN: ["READY"],
    WAITER: ["PREPARING", "SERVED"],
    CASHIER: ["BILLED"],
    OWNER: ["PREPARING", "READY", "SERVED", "BILLED", "CANCELLED"],
    MANAGER: ["PREPARING", "READY", "SERVED", "BILLED", "CANCELLED"],
  };
  return (map[role] ?? []).includes(status);
}

/** Nav items visible per role */
export function navForRole(role: string) {
  const all = [
    { href: "/admin", label: "Dashboard", icon: "📊", roles: ["OWNER", "MANAGER", "CASHIER", "WAITER", "KITCHEN"] },
    { href: "/admin/orders", label: "Commandes", icon: "🔔", roles: ["OWNER", "MANAGER", "CASHIER", "WAITER", "KITCHEN"] },
    { href: "/admin/menu", label: "Menu", icon: "🍽️", roles: ["OWNER", "MANAGER"] },
    { href: "/admin/zones", label: "Zones & Tables", icon: "🗺️", roles: ["OWNER", "MANAGER"] },
    { href: "/admin/staff", label: "Équipe", icon: "👥", roles: ["OWNER", "MANAGER"] },
    { href: "/admin/feedback", label: "Réclamations", icon: "💬", roles: ["OWNER", "MANAGER"] },
    { href: "/admin/history", label: "Historique", icon: "📜", roles: ["OWNER", "MANAGER", "CASHIER"] },
    { href: "/admin/billing", label: "Abonnement", icon: "💎", roles: ["OWNER"] },
    { href: "/admin/settings", label: "Paramètres", icon: "⚙️", roles: ["OWNER", "MANAGER"] },
  ];
  return all.filter((n) => n.roles.includes(role));
}
