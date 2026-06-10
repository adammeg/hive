"use client";
import { useEffect, useState, useCallback } from "react";
import { tablePreviewPath } from "@/lib/restaurant-urls";

const C = { card: "#141422", border: "#1E1E38", indigoLt: "#818CF8", text: "#F1F5F9", muted: "#94A3B8", faint: "#3A3A5C", green: "#10B981", red: "#EF4444" };

interface RestaurantRow {
  _id: string; name: string; slug: string; plan: string; isActive: boolean; createdAt: string;
  owner: { name: string; email: string } | null;
  stats: { staff: number; tables: number; orders: number; revenue: number };
}

export default function SuperRestaurantsPage() {
  const [restaurants, setRestaurants] = useState<RestaurantRow[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (search.trim()) params.set("q", search.trim());
    const res = await fetch(`/api/super-admin/restaurants?${params}`);
    if (res.ok) {
      const d = await res.json();
      setRestaurants(d.restaurants);
      setPages(d.pagination.pages);
    }
    setLoading(false);
  }, [page, search]);

  useEffect(() => { load(); }, [load]);

  const patch = async (id: string, body: Record<string, unknown>) => {
    setUpdating(id);
    await fetch(`/api/super-admin/restaurants/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    await load();
    setUpdating(null);
  };

  const inp: React.CSSProperties = { padding: "10px 14px", background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, fontSize: 13, fontFamily: "inherit", outline: "none", width: "100%", maxWidth: 320, boxSizing: "border-box" };

  return (
    <div className="hive-page-padding" style={{ color: C.text }}>
      <p style={{ fontSize: 11, letterSpacing: "0.2em", color: C.indigoLt, textTransform: "uppercase", marginBottom: 6 }}>Gestion</p>
      <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 20 }}>Restaurants</h1>

      <input
        style={{ ...inp, marginBottom: 20 }}
        placeholder="Rechercher par nom ou slug…"
        value={search}
        onChange={e => { setSearch(e.target.value); setPage(1); }}
      />

      <div className="hive-table-scroll" style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}`, background: "#0E0E1A" }}>
              {["Restaurant", "Propriétaire", "Plan", "Stats", "Statut", "Actions"].map(h => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 10, color: C.indigoLt, letterSpacing: "0.12em", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ padding: 40, textAlign: "center", color: C.faint }}>Chargement…</td></tr>
            ) : restaurants.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: 40, textAlign: "center", color: C.faint }}>Aucun restaurant.</td></tr>
            ) : restaurants.map((r, i) => (
              <tr key={r._id} style={{ borderBottom: `1px solid ${C.border}`, background: i % 2 ? "#0E0E1A44" : "transparent", opacity: updating === r._id ? 0.5 : 1 }}>
                <td style={{ padding: "12px 16px" }}>
                  <p style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>{r.name}</p>
                  <p style={{ margin: "2px 0 0", fontSize: 12, color: C.muted }}>/{r.slug}</p>
                </td>
                <td style={{ padding: "12px 16px", fontSize: 12, color: C.muted }}>
                  {r.owner?.name ?? "—"}<br />
                  <span style={{ fontSize: 11 }}>{r.owner?.email ?? ""}</span>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <select
                    value={r.plan}
                    onChange={e => patch(r._id, { plan: e.target.value })}
                    style={{ ...inp, width: "auto", padding: "6px 10px", fontSize: 12 }}
                  >
                    {["FREE", "STARTER", "PRO"].map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </td>
                <td style={{ padding: "12px 16px", fontSize: 12, color: C.muted }}>
                  {r.stats.tables} tables · {r.stats.orders} cmd<br />
                  {r.stats.revenue.toFixed(0)} CA
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ padding: "3px 10px", borderRadius: 999, fontSize: 11, background: r.isActive ? `${C.green}22` : `${C.red}22`, color: r.isActive ? C.green : C.red }}>
                    {r.isActive ? "Actif" : "Suspendu"}
                  </span>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button type="button" onClick={() => patch(r._id, { isActive: !r.isActive })} style={btn(r.isActive ? C.red : C.green)}>
                      {r.isActive ? "Suspendre" : "Activer"}
                    </button>
                    <a href={tablePreviewPath(r.slug)} target="_blank" style={{ ...btn(C.muted), textDecoration: "none", display: "inline-block" }}>Voir</a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 20 }}>
          <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} style={btn(C.muted)}>←</button>
          <span style={{ padding: "8px 16px", color: C.muted }}>{page} / {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} style={btn(C.muted)}>→</button>
        </div>
      )}
    </div>
  );
}

function btn(color: string): React.CSSProperties {
  return { padding: "6px 12px", background: "transparent", border: `1px solid ${color}55`, borderRadius: 6, color, fontSize: 11, cursor: "pointer", fontFamily: "inherit" };
}
