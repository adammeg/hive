"use client";
import ErrorFallback from "@/components/error-fallback";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="fr">
      <body>
        <ErrorFallback
          title="Erreur critique"
          message="L'application a rencontré un problème inattendu."
          reset={reset}
        />
      </body>
    </html>
  );
}
