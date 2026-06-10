"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { visibleStatuses, canAdvanceTo, ROLE_LABELS, type OrderStatus } from "@/lib/admin-roles";

const C = { bg: "#08080F", card: "#141422", border: "#1E1E38", indigo: "#6366F1", indigoLt: "#818CF8", text: "#F1F5F9", muted: "#94A3B8", faint: "#3A3A5C" };

interface OrderItem { name: string; quantity: number; price: number; note?: string }
interface Order {
  _id: string; tableNumber: string;
  zoneId: { _id: string; name: string } | null;
  items: OrderItem[]; status: OrderStatus;
  totalAmount: number; customerNote: string; createdAt: string;
}
interface BillTable {
  _id: string; tableNumber: string;
  zoneId: { _id: string; name: string } | null;
}

const COL_META: Record<OrderStatus, { label: string; color: string; next: OrderStatus | null; action: string }> = {
  PENDING:    { label: "🔴 Nouvelles",      color: "#EF4444", next: "PREPARING", action: "En cuisine" },
  CONFIRMED:  { label: "Confirmées",        color: "#818CF8", next: "PREPARING", action: "En cuisine" },
  PREPARING:  { label: "🟡 En préparation", color: "#F59E0B", next: "READY",     action: "Prête" },
  READY:      { label: "🟢 Prêtes",         color: "#10B981", next: "SERVED",    action: "Servie" },
  SERVED:     { label: "✅ À encaisser",    color: "#6366F1", next: "BILLED",    action: "Encaisser" },
  BILLED:     { label: "Encaissées",        color: "#3A3A5C", next: null,        action: "" },
  CANCELLED:  { label: "Annulées",          color: "#3A3A5C", next: null,        action: "" },
};

function timeAgo(d: string) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}min`;
  return `${Math.floor(s / 3600)}h`;
}

function playAlert() {
  try {
    const ctx = new AudioContext();
    [0, 0.15].forEach((delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.25, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + delay + 0.3);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.3);
    });
  } catch { /* autoplay blocked */ }
}

export default function OrdersPage() {
  const [orders, setOrders]       = useState<Order[]>([]);
  const [billTables, setBillTables] = useState<BillTable[]>([]);
  const [role, setRole]           = useState("OWNER");
  const [updating, setUpdating]   = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const prevPending = useRef(0);

  const load = useCallback(async () => {
    const [ordersRes, billsRes] = await Promise.all([
      fetch("/api/admin/orders"),
      fetch("/api/admin/bill-requests"),
    ]);
    if (ordersRes.ok) {
      const data = await ordersRes.json();
      const list: Order[] = data.orders ?? data;
      const r = data.role ?? "OWNER";
      setRole(r);
      const pending = list.filter(o => o.status === "PENDING").length;
      if (pending > prevPending.current && prevPending.current > 0) playAlert();
      prevPending.current = pending;
      setOrders(list);
    }
    if (billsRes.ok) setBillTables(await billsRes.json());
    setLastRefresh(new Date());
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 2000);
    return () => clearInterval(t);
  }, [load]);

  const advance = async (order: Order, next: OrderStatus) => {
    setUpdating(order._id);
    await fetch(`/api/admin/orders/${order._id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    await load(); setUpdating(null);
  };

  const clearBill = async (tableId: string) => {
    await fetch("/api/admin/bill-requests", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tableId, action: "cleared" }),
    });
    await load();
  };

  const cols = visibleStatuses(role);
  const isKitchen = role === "KITCHEN";
  const pendingCount = orders.filter(o => o.status === "PENDING").length;
  const showBills = role === "CASHIER" || role === "OWNER" || role === "MANAGER";

  const OrderCard = ({ order, col }: { order: Order; col: typeof COL_META[OrderStatus] }) => (
    <div style={{
      background: C.card, border: `1px solid ${order.status === "PENDING" ? "#EF444444" : C.border}`,
      borderRadius: "10px", padding: isKitchen ? "20px" : "16px",
      opacity: updating === order._id ? 0.5 : 1,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
        <div>
          <span style={{ fontSize: isKitchen ? "22px" : "15px", fontWeight: 700 }}>Table {order.tableNumber}</span>
          <span style={{ fontSize: "12px", color: C.muted, marginLeft: "8px" }}>
            {typeof order.zoneId === "object" && order.zoneId ? order.zoneId.name : ""}
          </span>
        </div>
        <span style={{ fontSize: "11px", color: C.faint }}>{timeAgo(order.createdAt)}</span>
      </div>
      <div style={{ marginBottom: "12px", borderBottom: `1px solid ${C.border}`, paddingBottom: "10px" }}>
        {order.items.map((item, i) => (
          <div key={i} style={{ fontSize: isKitchen ? "18px" : "13px", padding: "4px 0", fontWeight: isKitchen ? 600 : 400 }}>
            <span style={{ color: C.indigoLt, fontWeight: 700, marginRight: "8px" }}>{item.quantity}×</span>
            {item.name}
            {item.note && <span style={{ color: C.muted, fontStyle: "italic", fontSize: "12px" }}> ({item.note})</span>}
          </div>
        ))}
        {order.customerNote && (
          <p style={{ marginTop: "8px", fontSize: "12px", color: C.muted, fontStyle: "italic", background: C.bg, padding: "8px", borderRadius: "6px" }}>
            💬 {order.customerNote}
          </p>
        )}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        {!isKitchen && <span style={{ fontSize: "14px", color: C.indigoLt, fontWeight: 700 }}>{order.totalAmount.toFixed(2)}</span>}
        {col.next && canAdvanceTo(role, col.next) && (
          <button onClick={() => advance(order, col.next!)} disabled={updating === order._id}
            style={{ padding: isKitchen ? "12px 24px" : "8px 16px", background: `${col.color}22`, border: `1px solid ${col.color}66`, borderRadius: "8px", color: col.color, fontSize: isKitchen ? "14px" : "12px", fontWeight: 700, cursor: "pointer", fontFamily: "inherit", marginLeft: "auto" }}>
            {col.action} →
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="hive-page-padding" style={{ color: C.text, minHeight: "100vh" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "28px", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <p style={{ fontSize: "11px", letterSpacing: "3px", color: C.indigoLt, textTransform: "uppercase", marginBottom: "6px" }}>
            {ROLE_LABELS[role as keyof typeof ROLE_LABELS] ?? role} · Live
          </p>
          <h1 style={{ fontSize: "26px", fontWeight: 700 }}>
            Commandes
            {pendingCount > 0 && <span style={{ marginLeft: "12px", background: "#EF4444", color: "#fff", borderRadius: "999px", padding: "2px 12px", fontSize: "13px" }}>{pendingCount}</span>}
          </h1>
        </div>
        <span style={{ fontSize: "12px", color: C.muted, display: "flex", alignItems: "center", gap: "6px" }}>
          <span style={{ width: "7px", height: "7px", background: "#10B981", borderRadius: "50%", animation: "pulse 2s infinite" }} />
          {lastRefresh.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
        </span>
      </div>

      {/* Bill requests for caisse */}
      {showBills && billTables.length > 0 && (
        <div style={{ marginBottom: "24px", background: "#F59E0B15", border: "1px solid #F59E0B44", borderRadius: "12px", padding: "16px" }}>
          <p style={{ fontSize: "13px", fontWeight: 700, color: "#F59E0B", marginBottom: "12px" }}>💳 Demandes d&apos;addition ({billTables.length})</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            {billTables.map(t => (
              <div key={t._id} style={{ display: "flex", alignItems: "center", gap: "10px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "8px", padding: "10px 14px" }}>
                <span style={{ fontWeight: 700 }}>Table {t.tableNumber}</span>
                <span style={{ fontSize: "12px", color: C.muted }}>{typeof t.zoneId === "object" && t.zoneId ? t.zoneId.name : ""}</span>
                <button onClick={() => clearBill(t._id)} style={{ padding: "6px 14px", background: C.indigo, border: "none", borderRadius: "6px", color: "#fff", fontSize: "12px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                  Encaissé ✓
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="hive-orders-grid" style={{ gridTemplateColumns: isKitchen ? "1fr" : `repeat(${Math.min(cols.length, 4)}, minmax(240px, 1fr))` }}>
        {cols.map(status => {
          const col = COL_META[status];
          const colOrders = orders.filter(o => o.status === status);
          return (
            <div key={status}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", padding: "10px 14px", background: C.card, border: `1px solid ${col.color}44`, borderRadius: "8px" }}>
                <span style={{ fontSize: "13px", color: col.color, fontWeight: 600 }}>{col.label}</span>
                <span style={{ background: `${col.color}33`, color: col.color, borderRadius: "999px", padding: "2px 10px", fontSize: "12px", fontWeight: 700 }}>{colOrders.length}</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {colOrders.length === 0 && <div style={{ padding: "24px", textAlign: "center", color: C.faint, fontSize: "13px", border: `1px dashed ${C.border}`, borderRadius: "8px" }}>—</div>}
                {colOrders.map(o => <OrderCard key={o._id} order={o} col={col} />)}
              </div>
            </div>
          );
        })}
      </div>

      {orders.length === 0 && billTables.length === 0 && (
        <div style={{ textAlign: "center", padding: "80px 20px", color: C.faint }}>
          <div style={{ fontSize: "48px", marginBottom: "16px" }}>🍽️</div>
          <p>Aucune commande active.</p>
        </div>
      )}
      <style>{`@keyframes pulse{0%,100%{opacity:.4}50%{opacity:1}}`}</style>
    </div>
  );
}
