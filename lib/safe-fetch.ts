export interface SafeFetchResult<T> {
  ok: boolean;
  data: T | null;
  error: string | null;
  status: number;
}

/**
 * Client-side fetch that never throws — returns a result object instead.
 * Prevents unhandled promise rejections from crashing UI flows.
 */
export async function safeFetch<T = unknown>(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<SafeFetchResult<T>> {
  try {
    const res = await fetch(input, init);
    let data: T | null = null;

    try {
      data = (await res.json()) as T;
    } catch {
      data = null;
    }

    if (!res.ok) {
      const msg =
        data && typeof data === "object" && "error" in data && typeof (data as { error: unknown }).error === "string"
          ? (data as { error: string }).error
          : `Erreur ${res.status}`;
      return { ok: false, data, error: msg, status: res.status };
    }

    return { ok: true, data, error: null, status: res.status };
  } catch {
    return { ok: false, data: null, error: "Erreur réseau — vérifiez votre connexion.", status: 0 };
  }
}
