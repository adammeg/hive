import { describe, it, expect } from "vitest";
import { slugify } from "@/lib/slugify";

describe("slugify", () => {
  it("lowercases and replaces spaces with hyphens", () => {
    expect(slugify("Entrées Chaudes")).toBe("entres-chaudes");
  });

  it("strips special characters", () => {
    expect(slugify("Plats du Jour!")).toBe("plats-du-jour");
  });

  it("trims whitespace", () => {
    expect(slugify("  Desserts  ")).toBe("desserts");
  });

  it("preserves hyphen-only slugs", () => {
    expect(slugify("---")).toBe("---");
  });
});
