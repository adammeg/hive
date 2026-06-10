"use client";
import { useEffect } from "react";
import ErrorFallback from "@/components/error-fallback";

export default function CustomerTableError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[customer/error]", error);
  }, [error]);

  return (
    <ErrorFallback
      title="Menu indisponible"
      message="Impossible de charger le menu pour le moment. Vérifiez votre connexion et réessayez."
      reset={reset}
      homeHref="/"
      homeLabel="Retour"
      variant="customer"
    />
  );
}
