"use client";
import { useEffect, useState, useCallback } from "react";

const C = { card: "#141422", border: "#1E1E38", indigo: "#6366F1", indigoLt: "#818CF8", text: "#F1F5F9", muted: "#94A3B8", faint: "#3A3A5C", green: "#10B981", red: "#EF4444" };

interface OrderItem { name: string; quantity: number; price: number }
interface Order {
  _id: string; tableNumber: string; status: string;
  zoneId: { name: string } | null;
  items: OrderItem[]; totalAmount: number; createdAt: string;
}

export default function HistoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [summary, setSummary] = useState({ totalRevenue: 0, billedCount: 0 });
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (status) params.set("status", status);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    const res = await fetch(`/api/admin/orders/history?${params}`);
    if (res.ok) {
      const d = await res.json();
      setOrders(d.orders);
      setSummary(d.summary);
      setPages(d.pagination.pages);
    }
    setLoading(false);
  }, [page, status, from, to]);

  useEffect(() => { load(); }, [load]);

  const inp: React.CSSProperties = { padding: "10px 12px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "8px", color: C.text, fontSize: "13px", fontFamily: "inherit", outline: "none" };

  return (
    <div className="hive-page-padding" style={{ color: C.text }}>
      <p style={{ fontSize: "11px", letterSpacing: "3px", color: C.indigoLt, textTransform: "uppercase", marginBottom: "6px" }}>Archives</p>
      <h1 style={{ fontSize: "26px", fontWeight: 700, marginBottom: "24px" }}>Historique des commandes</h1>

      {/* Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "24px", maxWidth: "400px" }}>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "10px", padding: "16px" }}>
          <p style={{ fontSize: "11px", color: C.muted, marginBottom: "4px" }}>TOTAL ENCAISSÉ</p>
          <p style={{ fontSize: "22px", fontWeight: 700, color: C.green }}>{summary.totalRevenue.toFixed(2)}</p>
        </div>
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "10px", padding: "16px" }}>
          <p style={{ fontSize: "11px", color: C.muted, marginBottom: "4px" }}>COMMANDES</p>
          <p style={{ fontSize: "22px", fontWeight: 700 }}>{summary.billedCount}</p>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "20px", alignItems: "flex-end" }}>
        <div>
          <label style={{ fontSize: "11px", color: C.muted, display: "block", marginBottom: "4px" }}>Statut</label>
          <select style={{ ...inp, height: "38px" }} value={status} onChange={e => { setStatus(e.target.value); setPage(1); }}>
            <option value="">Tous (encaissés + annulés)</option>
            <option value="BILLED">Encaissées</option>
            <option value="CANCELLED">Annulées</option>
          </select>
        </div>
        <div>
          <label style={{ fontSize: "11px", color: C.muted, display: "block", marginBottom: "4px" }}>Du</label>
          <input type="date" style={inp} value={from} onChange={e => { setFrom(e.target.value); setPage(1); }} />
        </div>
        <div>
          <label style={{ fontSize: "11px", color: C.muted, display: "block", marginBottom: "4px" }}>Au</label>
          <input type="date" style={inp} value={to} onChange={e => { setTo(e.target.value); setPage(1); }} />
        </div>
      </div>

      {/* Table */}
      <div className="hive-table-scroll" style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "12px", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}`, background: "#0E0E1A" }}>
              {["Date", "Table", "Zone", "Plats", "Total", "Statut"].map(h => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: "10px", color: C.indigoLt, letterSpacing: "2px", textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ padding: "40px", textAlign: "center", color: C.faint }}>Chargement…</td></tr>
            ) : orders.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: "40px", textAlign: "center", color: C.faint }}>Aucune commande trouvée.</td></tr>
            ) : orders.map((o, i) => (
              <tr key={o._id} style={{ borderBottom: `1px solid ${C.border}`, background: i % 2 === 0 ? "transparent" : "#0E0E1A44" }}>
                <td style={{ padding: "12px 16px", fontSize: "13px", color: C.muted }}>
                  {new Date(o.createdAt).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                </td>
                <td style={{ padding: "12px 16px", fontWeight: 600 }}>T. {o.tableNumber}</td>
                <td style={{ padding: "12px 16px", fontSize: "13px", color: C.muted }}>{o.zoneId?.name ?? "—"}</td>
                <td style={{ padding: "12px 16px", fontSize: "12px", color: C.muted }}>
                  {o.items.map(it => `${it.quantity}× ${it.name}`).join(", ").slice(0, 60)}{(o.items.map(it => it.name).join("").length > 60) ? "…" : ""}
                </td>
                <td style={{ padding: "12px 16px", color: C.indigoLt, fontWeight: 600 }}>{o.totalAmount.toFixed(2)}</td>
                <td style={{ padding: "12px 16px" }}>
                  <span style={{ padding: "3px 10px", borderRadius: "999px", fontSize: "11px", background: o.status === "BILLED" ? `${C.green}22` : `${C.red}22`, color: o.status === "BILLED" ? C.green : C.red }}>
                    {o.status === "BILLED" ? "Encaissée" : "Annulée"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div style={{ display: "flex", gap: "10px", justifyContent: "center", marginTop: "20px" }}>
          <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} style={{ padding: "8px 16px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "8px", color: C.text, cursor: page <= 1 ? "not-allowed" : "pointer", fontFamily: "inherit" }}>←</button>
          <span style={{ padding: "8px 16px", color: C.muted, fontSize: "13px" }}>{page} / {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} style={{ padding: "8px 16px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "8px", color: C.text, cursor: page >= pages ? "not-allowed" : "pointer", fontFamily: "inherit" }}>→</button>
        </div>
      )}
    </div>
  );
}
