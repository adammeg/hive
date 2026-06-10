"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { safeFetch } from "@/lib/safe-fetch";
import HiveLogo from "@/components/hive-logo";
import { BRAND_NAME } from "@/lib/brand";

const C = { bg: "#08080F", surface: "#0E0E1A", card: "#141422", border: "#1E1E38", indigo: "#6366F1", indigoLt: "#818CF8", text: "#F1F5F9", muted: "#94A3B8", faint: "#3A3A5C", red: "#EF4444", green: "#10B981" };

interface Admin { name: string; email: string }

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    if (pathname === "/super-admin/login") return;
    safeFetch<{ admin: Admin }>("/api/super-auth/me").then(res => {
      if (!res.ok) router.push("/super-admin/login");
      else setAdmin(res.data!.admin);
    });
  }, [pathname, router]);

  useEffect(() => { setNavOpen(false); }, [pathname]);

  if (pathname === "/super-admin/login") return <>{children}</>;

  if (!admin) {
    return (
      <div style={{ minHeight: "100dvh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 32, height: 32, border: `2px solid ${C.red}`, borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      </div>
    );
  }

  const nav = [
    { href: "/super-admin", label: "Vue d'ensemble", icon: "📊" },
    { href: "/super-admin/restaurants", label: "Restaurants", icon: "🏪" },
  ];

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/super-admin/login");
  };

  return (
    <div className="hive-shell" style={{ background: C.bg, color: C.text, fontFamily: "system-ui,sans-serif" }}>
      <div className={`hive-sidebar-backdrop${navOpen ? " open" : ""}`} onClick={() => setNavOpen(false)} aria-hidden />

      <div className="hive-mobile-topbar">
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <HiveLogo size={26} nameSize={15} accent="red" />
          <span style={{ fontSize: 11, color: C.red, fontWeight: 600 }}>Platform</span>
        </span>
        <button type="button" onClick={() => setNavOpen(o => !o)} aria-label="Menu" style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, padding: "8px 12px", fontSize: 18, cursor: "pointer" }}>☰</button>
      </div>

      <aside className={`hive-sidebar${navOpen ? " open" : ""}`}>
        <div style={{ padding: "20px 16px", borderBottom: `1px solid ${C.border}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <HiveLogo size={28} nameSize={15} accent="red" />
            <span style={{ fontWeight: 600, fontSize: 11, color: C.red }}>Platform</span>
          </div>
          <p style={{ fontSize: 12, fontWeight: 600, margin: 0 }}>{admin.name}</p>
          <p style={{ fontSize: 11, color: C.red, margin: "2px 0 0" }}>Super Admin · {BRAND_NAME}</p>
        </div>

        <nav style={{ flex: 1, padding: "12px 8px" }}>
          {nav.map(n => {
            const active = pathname === n.href;
            return (
              <a key={n.href} href={n.href} style={{
                display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8,
                textDecoration: "none", fontSize: 14, marginBottom: 2,
                color: active ? C.indigoLt : C.muted,
                background: active ? `${C.indigo}18` : "transparent",
                fontWeight: active ? 600 : 400,
              }}>
                <span>{n.icon}</span>{n.label}
              </a>
            );
          })}
        </nav>

        <div style={{ padding: "12px 8px 16px", borderTop: `1px solid ${C.border}` }}>
          <button onClick={logout} style={{ width: "100%", padding: "10px 12px", background: "transparent", border: `1px solid ${C.border}`, borderRadius: 8, color: C.muted, cursor: "pointer", fontFamily: "inherit", fontSize: 13, textAlign: "left" }}>
            🚪 Déconnexion
          </button>
        </div>
      </aside>

      <main className="hive-main">{children}</main>
    </div>
  );
}
