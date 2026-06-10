"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const C = { bg: "#08080F", card: "#141422", border: "#1E1E38", indigo: "#6366F1", indigoLt: "#818CF8", text: "#F1F5F9", muted: "#94A3B8", faint: "#3A3A5C", green: "#10B981", amber: "#F59E0B" };

interface Analytics {
  currency: string; plan: string;
  today: { revenue: number; orders: number; billed: number; avgTicket: number };
  week: { revenue: number; billed: number };
  activeNow: number;
  topDishes: { name: string; qty: number; revenue: number }[];
  hourly: { hour: number; orders: number; revenue: number }[];
  dailyRevenue: { date: string; revenue: number; orders: number }[];
}

interface SetupStats { zones: number; tables: number; staff: number; menuItems: number }

export default function AdminDashboard() {
  const router = useRouter();
  const [restaurant, setRestaurant] = useState<{ name: string; slug: string; tagline: string } | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [setup, setSetup] = useState<SetupStats>({ zones: 0, tables: 0, staff: 0, menuItems: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/auth/me").then(r => r.json()),
      fetch("/api/admin/analytics").then(r => r.json()),
      fetch("/api/admin/zones").then(r => r.json()),
      fetch("/api/admin/tables").then(r => r.json()),
      fetch("/api/admin/staff").then(r => r.json()),
      fetch("/api/admin/menu/items").then(r => r.json()),
    ]).then(([me, a, zones, tables, staff, items]) => {
      setRestaurant(me.restaurant);
      if (!a.error) setAnalytics(a);
      setSetup({
        zones: Array.isArray(zones) ? zones.length : 0,
        tables: Array.isArray(tables) ? tables.length : 0,
        staff: Array.isArray(staff) ? staff.length : 0,
        menuItems: Array.isArray(items) ? items.length : 0,
      });
      setLoading(false);
    });
  }, []);

  const cur = analytics?.currency ?? "TND";
  const isSetupComplete = setup.menuItems > 0 && setup.zones > 0 && setup.tables > 0;
  const maxHourly = Math.max(...(analytics?.hourly.map(h => h.orders) ?? [1]), 1);
  const maxDaily = Math.max(...(analytics?.dailyRevenue.map(d => d.revenue) ?? [1]), 1);

  return (
    <div className="hive-page-padding" style={{ color: C.text, paddingBottom: 60 }}>
      <div style={{ marginBottom: "32px" }}>
        <p style={{ fontSize: "11px", letterSpacing: "3px", color: C.indigoLt, textTransform: "uppercase", marginBottom: "6px" }}>Analytics</p>
        <h1 style={{ fontSize: "28px", fontWeight: 700, margin: 0 }}>{restaurant?.name ?? "…"}</h1>
        {restaurant?.tagline && <p style={{ color: C.muted, fontSize: "14px", marginTop: "4px" }}>{restaurant.tagline}</p>}
      </div>

      {!loading && !isSetupComplete && (
        <div style={{ background: `${C.amber}15`, border: `1px solid ${C.amber}44`, borderRadius: "12px", padding: "18px 22px", marginBottom: "28px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
          <div>
            <p style={{ color: C.amber, fontWeight: 700, marginBottom: "4px" }}>⚡ Finalisez la configuration</p>
            <p style={{ color: C.muted, fontSize: "13px" }}>Importez votre menu, créez zones et tables.</p>
          </div>
          <button onClick={() => router.push("/admin/setup")} style={{ padding: "11px 22px", background: C.indigo, border: "none", borderRadius: "8px", color: "#fff", fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>Configurer →</button>
        </div>
      )}

      {/* KPI cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: "14px", marginBottom: "28px" }}>
        {[
          { label: "CA aujourd'hui", value: loading ? "—" : `${analytics?.today.revenue.toFixed(0) ?? 0} ${cur}`, icon: "💰", color: C.green },
          { label: "Commandes actives", value: loading ? "—" : analytics?.activeNow ?? 0, icon: "🔔", color: C.amber },
          { label: "Encaissées", value: loading ? "—" : analytics?.today.billed ?? 0, icon: "✅", color: C.indigoLt },
          { label: "Ticket moyen", value: loading ? "—" : `${analytics?.today.avgTicket.toFixed(1) ?? 0} ${cur}`, icon: "📊", color: C.muted },
          { label: "CA semaine", value: loading ? "—" : `${analytics?.week.revenue.toFixed(0) ?? 0} ${cur}`, icon: "📈", color: C.indigo },
        ].map(k => (
          <div key={k.label} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "12px", padding: "20px" }}>
            <div style={{ fontSize: "22px", marginBottom: "8px" }}>{k.icon}</div>
            <div style={{ fontSize: "22px", fontWeight: 700, color: k.color, marginBottom: "4px" }}>{k.value}</div>
            <div style={{ fontSize: "11px", color: C.muted, letterSpacing: "1px", textTransform: "uppercase" }}>{k.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "28px" }}>
        {/* 7-day chart */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "12px", padding: "20px" }}>
          <p style={{ fontSize: "13px", fontWeight: 700, marginBottom: "16px" }}>Revenus — 7 derniers jours</p>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "6px", height: "120px" }}>
            {(analytics?.dailyRevenue ?? []).map(d => (
              <div key={d.date} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                <div style={{ width: "100%", background: `linear-gradient(180deg,${C.indigo},${C.indigoLt})`, borderRadius: "4px 4px 0 0", height: `${Math.max(4, (d.revenue / maxDaily) * 100)}%`, minHeight: "4px" }} title={`${d.revenue} ${cur}`} />
                <span style={{ fontSize: "9px", color: C.faint }}>{d.date.slice(5)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Hourly today */}
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "12px", padding: "20px" }}>
          <p style={{ fontSize: "13px", fontWeight: 700, marginBottom: "16px" }}>Activité aujourd&apos;hui (par heure)</p>
          <div style={{ display: "flex", alignItems: "flex-end", gap: "2px", height: "120px", overflowX: "auto" }}>
            {(analytics?.hourly ?? []).filter(h => h.hour >= 8 && h.hour <= 23).map(h => (
              <div key={h.hour} style={{ flex: "0 0 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
                <div style={{ width: "12px", background: h.orders > 0 ? C.green : C.faint, borderRadius: "3px 3px 0 0", height: `${Math.max(3, (h.orders / maxHourly) * 100)}%`, minHeight: "3px" }} />
                <span style={{ fontSize: "8px", color: C.faint }}>{h.hour}h</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top dishes */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "12px", padding: "20px", marginBottom: "28px" }}>
        <p style={{ fontSize: "13px", fontWeight: 700, marginBottom: "16px" }}>🏆 Top plats cette semaine</p>
        {(analytics?.topDishes ?? []).length === 0 ? (
          <p style={{ color: C.faint, fontSize: "13px" }}>Pas encore de données — les plats encaissés apparaîtront ici.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {analytics!.topDishes.map((d, i) => (
              <div key={d.name} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "10px 0", borderBottom: i < analytics!.topDishes.length - 1 ? `1px solid ${C.border}` : "none" }}>
                <span style={{ fontSize: "13px", color: C.faint, width: "20px" }}>#{i + 1}</span>
                <span style={{ flex: 1, fontSize: "14px" }}>{d.name}</span>
                <span style={{ fontSize: "12px", color: C.muted }}>{d.qty} vendus</span>
                <span style={{ fontSize: "13px", color: C.indigoLt, fontWeight: 600 }}>{d.revenue.toFixed(0)} {cur}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Setup stats + quick links */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: "12px" }}>
        {[
          { label: "Zones", value: setup.zones, href: "/admin/zones" },
          { label: "Tables", value: setup.tables, href: "/admin/zones" },
          { label: "Menu", value: setup.menuItems, href: "/admin/menu" },
          { label: "Équipe", value: setup.staff, href: "/admin/staff" },
        ].map(s => (
          <a key={s.label} href={s.href} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "10px", padding: "16px", textDecoration: "none", color: C.text }}>
            <div style={{ fontSize: "24px", fontWeight: 700 }}>{loading ? "—" : s.value}</div>
            <div style={{ fontSize: "11px", color: C.muted, marginTop: "4px" }}>{s.label}</div>
          </a>
        ))}
      </div>
    </div>
  );
}
