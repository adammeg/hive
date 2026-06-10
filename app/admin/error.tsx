"use client";
import { useEffect } from "react";
import ErrorFallback from "@/components/error-fallback";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[admin/error]", error);
  }, [error]);

  return (
    <ErrorFallback
      title="Erreur dans le dashboard"
      message="Une section du panneau admin a planté. Vos données sont intactes."
      reset={reset}
      homeHref="/admin"
      homeLabel="Retour au dashboard"
      variant="admin"
    />
  );
}
