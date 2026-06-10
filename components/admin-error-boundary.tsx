"use client";
import ErrorBoundary from "@/components/error-boundary";

export default function AdminSectionBoundary({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary
      title="Erreur dans cette section"
      message="Un composant du dashboard a planté. Réessayez ou revenez au menu."
      homeHref="/admin"
      variant="admin"
    >
      {children}
    </ErrorBoundary>
  );
}
