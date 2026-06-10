"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { navForRole, ROLE_LABELS } from "@/lib/admin-roles";
import ErrorFallback from "@/components/error-fallback";
import AdminSectionBoundary from "@/components/admin-error-boundary";
import { safeFetch } from "@/lib/safe-fetch";
import { tablePreviewPath } from "@/lib/restaurant-urls";
import HiveLogo from "@/components/hive-logo";

interface AdminUser { name: string; role: string }
interface AdminRestaurant { name: string; slug: string }

const C = { bg: "#08080F", surface: "#0E0E1A", card: "#141422", border: "#1E1E38", indigo: "#6366F1", indigoLt: "#818CF8", text: "#F1F5F9", muted: "#94A3B8", faint: "#3A3A5C" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();
  const [user,       setUser]       = useState<AdminUser | null>(null);
  const [restaurant, setRestaurant] = useState<AdminRestaurant | null>(null);
  const [loadError,  setLoadError]  = useState<string | null>(null);
  const [navOpen,    setNavOpen]    = useState(false);

  useEffect(() => {
    safeFetch<{ user?: AdminUser; restaurant?: AdminRestaurant; error?: string }>("/api/auth/me")
      .then(res => {
        if (!res.ok || !res.data?.user) {
          router.push("/login");
          return;
        }
        setUser(res.data.user);
        setRestaurant(res.data.restaurant ?? null);
      })
      .catch(() => setLoadError("Impossible de charger votre session."));
  }, [router]);

  useEffect(() => { setNavOpen(false); }, [pathname]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  if (loadError) {
    return (
      <ErrorFallback
        title="Session indisponible"
        message={loadError}
        reset={() => { setLoadError(null); window.location.reload(); }}
        homeHref="/login"
        homeLabel="Retour à la connexion"
        variant="admin"
      />
    );
  }

  if (!user) {
    return (
      <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: "16px" }}>
        <div style={{ width: "32px", height: "32px", border: `2px solid ${C.indigo}`, borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      </div>
    );
  }

  return (
    <div className="hive-shell" style={{ fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", background: C.bg, color: C.text }}>

      <div className={`hive-sidebar-backdrop${navOpen ? " open" : ""}`} onClick={() => setNavOpen(false)} aria-hidden />

      <div className="hive-mobile-topbar">
        <HiveLogo size={26} nameSize={16} />
        <button type="button" onClick={() => setNavOpen(o => !o)} aria-label="Menu" style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, padding: "8px 12px", fontSize: 18, cursor: "pointer" }}>☰</button>
      </div>

      <aside className={`hive-sidebar${navOpen ? " open" : ""}`}>
        <div style={{ padding: "20px 16px 16px", borderBottom: `1px solid ${C.border}` }}>
          <div style={{ marginBottom: "16px" }}>
            <HiveLogo size={26} nameSize={16} />
          </div>
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "8px", padding: "10px 12px" }}>
            <p style={{ fontSize: "13px", fontWeight: 600, color: C.text, margin: "0 0 2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{restaurant?.name ?? "—"}</p>
            <p style={{ fontSize: "11px", color: C.indigo, margin: 0 }}>{ROLE_LABELS[user.role as keyof typeof ROLE_LABELS] ?? user.role}</p>
          </div>
        </div>

        <nav style={{ flex: 1, padding: "12px 8px", overflowY: "auto" }}>
          {navForRole(user.role).map(n => {
            const active = pathname === n.href || (n.href !== "/admin" && pathname.startsWith(n.href));
            return (
              <a key={n.href} href={n.href} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", fontSize: "14px", color: active ? C.indigoLt : C.muted, background: active ? `${C.indigo}18` : "transparent", borderRadius: "8px", textDecoration: "none", marginBottom: "2px", transition: "all 0.15s", fontWeight: active ? 600 : 400 }}>
                <span style={{ fontSize: "16px" }}>{n.icon}</span>
                <span>{n.label}</span>
                {n.href === "/admin/orders" && (
                  <span style={{ marginLeft: "auto", width: "8px", height: "8px", background: "#EF4444", borderRadius: "50%", animation: "pulse 2s infinite" }} />
                )}
              </a>
            );
          })}
        </nav>

        <div style={{ padding: "12px 8px 16px", borderTop: `1px solid ${C.border}` }}>
          <a href={tablePreviewPath(restaurant?.slug ?? "")} target="_blank" style={{ display: "flex", alignItems: "center", gap: "8px", padding: "9px 12px", fontSize: "13px", color: C.muted, textDecoration: "none", borderRadius: "8px", marginBottom: "6px" }}>
            <span>↗</span><span>Voir le menu client</span>
          </a>
          <button onClick={logout} style={{ width: "100%", padding: "10px 12px", background: "transparent", border: `1px solid ${C.border}`, borderRadius: "8px", color: C.muted, fontSize: "13px", cursor: "pointer", fontFamily: "inherit", textAlign: "left", display: "flex", gap: "8px", alignItems: "center" }}>
            <span>🚪</span><span>Déconnexion</span>
          </button>
        </div>
      </aside>

      <main className="hive-main">
        <AdminSectionBoundary>{children}</AdminSectionBoundary>
      </main>
    </div>
  );
}
