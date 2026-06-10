import { describe, it, expect } from "vitest";
import { getPlan, PLANS } from "@/lib/plans";

describe("getPlan", () => {
  it("returns FREE for undefined", () => {
    expect(getPlan(undefined).id).toBe("FREE");
  });

  it("returns FREE for invalid plan id", () => {
    expect(getPlan("INVALID").id).toBe("FREE");
  });

  it("returns correct plan for valid ids", () => {
    expect(getPlan("STARTER").maxTables).toBe(20);
    expect(getPlan("PRO").maxStaff).toBe(50);
  });

  it("all plans have required fields", () => {
    for (const plan of Object.values(PLANS)) {
      expect(plan.maxTables).toBeGreaterThan(0);
      expect(plan.maxStaff).toBeGreaterThan(0);
      expect(plan.features.length).toBeGreaterThan(0);
    }
  });
});
