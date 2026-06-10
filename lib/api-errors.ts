import { NextResponse } from "next/server";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number = 500,
    public code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export class AuthError extends ApiError {
  constructor(message = "Non autorisé.") {
    super(message, 401, "UNAUTHORIZED");
    this.name = "AuthError";
  }
}

export class ForbiddenError extends ApiError {
  constructor(message = "Accès refusé.") {
    super(message, 403, "FORBIDDEN");
    this.name = "ForbiddenError";
  }
}

export class NotFoundError extends ApiError {
  constructor(message = "Introuvable.") {
    super(message, 404, "NOT_FOUND");
    this.name = "NotFoundError";
  }
}

export class ValidationError extends ApiError {
  constructor(message = "Données invalides.") {
    super(message, 400, "VALIDATION");
    this.name = "ValidationError";
  }
}

/** Map thrown errors to a safe JSON response — never leaks stack traces to clients. */
export function handleApiError(err: unknown, logTag?: string): NextResponse {
  if (logTag) console.error(`[${logTag}]`, err);

  if (err instanceof ApiError) {
    return NextResponse.json({ error: err.message, code: err.code }, { status: err.status });
  }

  if (err instanceof Error && err.message === "Unauthorized") {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  return NextResponse.json({ error: "Erreur serveur." }, { status: 500 });
}

/** Wrap an API route handler so unexpected throws become JSON 500 instead of crashing. */
export function withApiHandler<T extends unknown[]>(
  logTag: string,
  handler: (...args: T) => Promise<NextResponse>,
): (...args: T) => Promise<NextResponse> {
  return async (...args: T) => {
    try {
      return await handler(...args);
    } catch (err) {
      return handleApiError(err, logTag);
    }
  };
}
