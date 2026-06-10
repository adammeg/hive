import { describe, it, expect } from "vitest";
import {
  isReservedSlug,
  tableCustomerPath,
  tablePreviewPath,
  restaurantApiPath,
  tableCustomerUrl,
} from "@/lib/restaurant-urls";

describe("restaurant-urls", () => {
  it("blocks reserved slugs", () => {
    expect(isReservedSlug("admin")).toBe(true);
    expect(isReservedSlug("login")).toBe(true);
    expect(isReservedSlug("le-basilic")).toBe(false);
  });

  it("builds customer table paths", () => {
    expect(tableCustomerPath("le-basilic", "abc123")).toBe("/le-basilic/t/abc123");
    expect(tablePreviewPath("le-basilic")).toBe("/le-basilic/t/preview");
  });

  it("builds full table URLs", () => {
    expect(tableCustomerUrl("cafe-du-port", "tok", "https://hive.app"))
      .toBe("https://hive.app/cafe-du-port/t/tok");
  });

  it("builds tenant API paths", () => {
    expect(restaurantApiPath("le-basilic", "menu")).toBe("/api/le-basilic/menu");
    expect(restaurantApiPath("le-basilic", "/orders")).toBe("/api/le-basilic/orders");
  });
});
