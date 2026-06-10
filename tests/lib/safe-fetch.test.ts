import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { safeFetch } from "@/lib/safe-fetch";

describe("safeFetch", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns ok result on success", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ items: [1, 2] }),
    } as Response);

    const res = await safeFetch<{ items: number[] }>("/api/test");
    expect(res.ok).toBe(true);
    expect(res.data?.items).toEqual([1, 2]);
    expect(res.error).toBeNull();
  });

  it("returns error message from API body", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({ error: "Données invalides." }),
    } as Response);

    const res = await safeFetch("/api/test");
    expect(res.ok).toBe(false);
    expect(res.error).toBe("Données invalides.");
    expect(res.status).toBe(400);
  });

  it("never throws on network failure", async () => {
    vi.mocked(fetch).mockRejectedValue(new Error("Network down"));

    const res = await safeFetch("/api/test");
    expect(res.ok).toBe(false);
    expect(res.status).toBe(0);
    expect(res.error).toContain("réseau");
  });
});
