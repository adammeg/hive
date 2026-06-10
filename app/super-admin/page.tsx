"use client";
import { useEffect, useState } from "react";

const C = { card: "#141422", border: "#1E1E38", indigoLt: "#818CF8", text: "#F1F5F9", muted: "#94A3B8", green: "#10B981", red: "#EF4444", amber: "#F59E0B" };

interface Stats {
  restaurants: { total: number; active: number; suspended: number };
  users: number;
  orders: { total: number; today: number };
  revenue: { allTime: number; today: number };
  plans: Record<string, number>;
}

export default function SuperAdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/super-admin/stats")
      .then(r => r.json())
      .then(d => { setStats(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="hive-page-padding" style={{ color: C.text }}>
      <p style={{ fontSize: 11, letterSpacing: "0.2em", color: C.indigoLt, textTransform: "uppercase", marginBottom: 6 }}>Plateforme</p>
      <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 28 }}>Vue d&apos;ensemble</h1>

      {loading ? (
        <p style={{ color: C.muted }}>Chargement…</p>
      ) : stats && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 14, marginBottom: 28 }}>
            {[
              { label: "Restaurants", value: stats.restaurants.total, sub: `${stats.restaurants.active} actifs`, color: C.indigoLt },
              { label: "Utilisateurs", value: stats.users, sub: "tous tenants", color: C.text },
              { label: "Commandes", value: stats.orders.total, sub: `${stats.orders.today} aujourd'hui`, color: C.amber },
              { label: "CA total", value: `${stats.revenue.allTime.toFixed(0)}`, sub: `${stats.revenue.today.toFixed(0)} aujourd'hui`, color: C.green },
            ].map(k => (
              <div key={k.label} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
                <p style={{ fontSize: 11, color: C.muted, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.08em" }}>{k.label}</p>
                <p style={{ fontSize: 28, fontWeight: 800, color: k.color, margin: "0 0 4px" }}>{k.value}</p>
                <p style={{ fontSize: 12, color: C.muted, margin: 0 }}>{k.sub}</p>
              </div>
            ))}
          </div>

          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20 }}>
            <p style={{ fontSize: 14, fontWeight: 700, marginBottom: 16 }}>Répartition des plans</p>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              {Object.entries(stats.plans).map(([plan, count]) => (
                <div key={plan} style={{ padding: "12px 20px", background: "#0E0E1A", borderRadius: 10, border: `1px solid ${C.border}` }}>
                  <span style={{ fontSize: 12, color: C.muted }}>{plan}</span>
                  <p style={{ fontSize: 22, fontWeight: 700, margin: "4px 0 0" }}>{count}</p>
                </div>
              ))}
            </div>
            {stats.restaurants.suspended > 0 && (
              <p style={{ marginTop: 16, fontSize: 13, color: C.red }}>⚠️ {stats.restaurants.suspended} restaurant(s) suspendu(s)</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
