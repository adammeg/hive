import { describe, it, expect } from "vitest";
import { isSuperAdmin } from "@/lib/jwt";

describe("isSuperAdmin", () => {
  it("returns true for SUPER_ADMIN role", () => {
    expect(isSuperAdmin({ userId: "1", role: "SUPER_ADMIN", name: "Admin" })).toBe(true);
  });

  it("returns false for restaurant roles", () => {
    expect(isSuperAdmin({ userId: "1", role: "OWNER", name: "Owner", restaurantId: "r1" })).toBe(false);
  });
});
