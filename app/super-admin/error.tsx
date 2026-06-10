"use client";
import { useEffect } from "react";
import ErrorFallback from "@/components/error-fallback";

export default function SuperAdminError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { console.error("[super-admin/error]", error); }, [error]);

  return (
    <ErrorFallback
      title="Erreur plateforme"
      message="Une section du super-admin a planté."
      reset={reset}
      homeHref="/super-admin"
      homeLabel="Retour au dashboard"
      variant="admin"
    />
  );
}
