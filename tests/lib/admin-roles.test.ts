import { describe, it, expect } from "vitest";
import { visibleStatuses, canAdvanceTo, navForRole } from "@/lib/admin-roles";

describe("visibleStatuses", () => {
  it("kitchen sees only PREPARING", () => {
    expect(visibleStatuses("KITCHEN")).toEqual(["PREPARING"]);
  });

  it("waiter sees PENDING and READY", () => {
    expect(visibleStatuses("WAITER")).toEqual(["PENDING", "READY"]);
  });

  it("cashier sees SERVED only", () => {
    expect(visibleStatuses("CASHIER")).toEqual(["SERVED"]);
  });

  it("owner sees full pipeline", () => {
    expect(visibleStatuses("OWNER")).toEqual(["PENDING", "PREPARING", "READY", "SERVED"]);
  });
});

describe("canAdvanceTo", () => {
  it("kitchen can mark READY", () => {
    expect(canAdvanceTo("KITCHEN", "READY")).toBe(true);
    expect(canAdvanceTo("KITCHEN", "BILLED")).toBe(false);
  });

  it("cashier can bill", () => {
    expect(canAdvanceTo("CASHIER", "BILLED")).toBe(true);
  });

  it("owner can cancel", () => {
    expect(canAdvanceTo("OWNER", "CANCELLED")).toBe(true);
  });

  it("unknown role cannot advance", () => {
    expect(canAdvanceTo("UNKNOWN", "READY")).toBe(false);
  });
});

describe("navForRole", () => {
  it("owner sees billing", () => {
    expect(navForRole("OWNER").some(n => n.href === "/admin/billing")).toBe(true);
  });

  it("waiter cannot see menu management", () => {
    expect(navForRole("WAITER").some(n => n.href === "/admin/menu")).toBe(false);
  });

  it("cashier sees history but not billing", () => {
    const nav = navForRole("CASHIER");
    expect(nav.some(n => n.href === "/admin/history")).toBe(true);
    expect(nav.some(n => n.href === "/admin/billing")).toBe(false);
  });
});
