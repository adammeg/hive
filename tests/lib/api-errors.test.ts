import { describe, it, expect } from "vitest";
import {
  ApiError,
  AuthError,
  NotFoundError,
  ValidationError,
  handleApiError,
} from "@/lib/api-errors";

describe("handleApiError", () => {
  it("maps AuthError to 401", async () => {
    const res = handleApiError(new AuthError("Session expirée"));
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "Session expirée", code: "UNAUTHORIZED" });
  });

  it("maps NotFoundError to 404", async () => {
    const res = handleApiError(new NotFoundError("Table introuvable"));
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: "Table introuvable", code: "NOT_FOUND" });
  });

  it("maps ValidationError to 400", async () => {
    const res = handleApiError(new ValidationError());
    expect(res.status).toBe(400);
  });

  it("maps legacy Unauthorized message to 401", async () => {
    const res = handleApiError(new Error("Unauthorized"));
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "Non autorisé." });
  });

  it("maps unknown errors to 500 without leaking details", async () => {
    const res = handleApiError(new Error("secret db password"));
    expect(res.status).toBe(500);
    const body = await res.json();
    expect(body.error).toBe("Erreur serveur.");
    expect(JSON.stringify(body)).not.toContain("password");
  });

  it("preserves custom ApiError status", async () => {
    const res = handleApiError(new ApiError("Quota dépassé", 429, "RATE_LIMIT"));
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ error: "Quota dépassé", code: "RATE_LIMIT" });
  });
});
