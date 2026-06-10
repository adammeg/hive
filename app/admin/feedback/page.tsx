"use client";
import { useEffect, useState, useCallback } from "react";

const C = { card: "#141422", border: "#1E1E38", indigo: "#6366F1", indigoLt: "#818CF8", text: "#F1F5F9", muted: "#94A3B8", faint: "#3A3A5C", green: "#10B981", amber: "#F59E0B", red: "#EF4444" };

type FeedbackType = "COMPLAINT" | "SUGGESTION" | "COMPLIMENT";
type FeedbackStatus = "OPEN" | "REVIEWED" | "RESOLVED";

interface FeedbackItem {
  _id: string;
  type: FeedbackType;
  message: string;
  rating?: number;
  status: FeedbackStatus;
  adminNote: string;
  tableNumber?: string;
  createdAt: string;
}

const TYPE_LABELS: Record<FeedbackType, { label: string; color: string; icon: string }> = {
  COMPLAINT: { label: "Réclamation", color: C.red, icon: "⚠️" },
  SUGGESTION: { label: "Suggestion", color: C.amber, icon: "💡" },
  COMPLIMENT: { label: "Compliment", color: C.green, icon: "⭐" },
};

const STATUS_LABELS: Record<FeedbackStatus, { label: string; color: string }> = {
  OPEN: { label: "Nouveau", color: C.red },
  REVIEWED: { label: "En cours", color: C.amber },
  RESOLVED: { label: "Résolu", color: C.green },
};

export default function FeedbackPage() {
  const [items, setItems] = useState<FeedbackItem[]>([]);
  const [openCount, setOpenCount] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (statusFilter) params.set("status", statusFilter);
    if (typeFilter) params.set("type", typeFilter);
    const res = await fetch(`/api/admin/feedback?${params}`);
    if (res.ok) {
      const d = await res.json();
      setItems(d.feedback);
      setOpenCount(d.openCount);
      setPages(d.pagination.pages);
    }
    setLoading(false);
  }, [page, statusFilter, typeFilter]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id: string, status: FeedbackStatus) => {
    await fetch(`/api/admin/feedback/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await load();
  };

  const saveNote = async (id: string) => {
    await fetch(`/api/admin/feedback/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ adminNote: noteDraft }),
    });
    setEditing(null);
    await load();
  };

  const inp: React.CSSProperties = { padding: "10px 12px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "8px", color: C.text, fontSize: "13px", fontFamily: "inherit", outline: "none" };

  return (
    <div className="hive-page-padding" style={{ color: C.text }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <p style={{ fontSize: "11px", letterSpacing: "3px", color: C.indigoLt, textTransform: "uppercase", marginBottom: "6px" }}>Service client</p>
          <h1 style={{ fontSize: "26px", fontWeight: 700, margin: 0 }}>Réclamations & avis</h1>
        </div>
        {openCount > 0 && (
          <span style={{ padding: "8px 16px", background: `${C.red}22`, border: `1px solid ${C.red}44`, borderRadius: "999px", color: C.red, fontSize: "13px", fontWeight: 600 }}>
            {openCount} nouveau{openCount > 1 ? "x" : ""}
          </span>
        )}
      </div>

      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "20px" }}>
        <select style={{ ...inp, height: "38px" }} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">Tous les statuts</option>
          <option value="OPEN">Nouveaux</option>
          <option value="REVIEWED">En cours</option>
          <option value="RESOLVED">Résolus</option>
        </select>
        <select style={{ ...inp, height: "38px" }} value={typeFilter} onChange={e => { setTypeFilter(e.target.value); setPage(1); }}>
          <option value="">Tous les types</option>
          <option value="COMPLAINT">Réclamations</option>
          <option value="SUGGESTION">Suggestions</option>
          <option value="COMPLIMENT">Compliments</option>
        </select>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {loading ? (
          <p style={{ color: C.faint, textAlign: "center", padding: "40px" }}>Chargement…</p>
        ) : items.length === 0 ? (
          <p style={{ color: C.faint, textAlign: "center", padding: "40px" }}>Aucun retour client pour le moment.</p>
        ) : items.map(fb => {
          const t = TYPE_LABELS[fb.type];
          const s = STATUS_LABELS[fb.status];
          return (
            <div key={fb._id} style={{ background: C.card, border: `1px solid ${fb.status === "OPEN" ? C.red + "44" : C.border}`, borderRadius: "12px", padding: "18px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", marginBottom: "10px", flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span style={{ fontSize: "20px" }}>{t.icon}</span>
                  <div>
                    <span style={{ fontSize: "13px", fontWeight: 600, color: t.color }}>{t.label}</span>
                    {fb.tableNumber && <span style={{ fontSize: "12px", color: C.muted, marginLeft: "10px" }}>Table {fb.tableNumber}</span>}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  {fb.rating && <span style={{ fontSize: "12px", color: C.amber }}>{"★".repeat(fb.rating)}{"☆".repeat(5 - fb.rating)}</span>}
                  <span style={{ padding: "3px 10px", borderRadius: "999px", fontSize: "11px", background: `${s.color}22`, color: s.color }}>{s.label}</span>
                </div>
              </div>

              <p style={{ fontSize: "14px", lineHeight: 1.5, margin: "0 0 12px", color: C.text }}>{fb.message}</p>

              <p style={{ fontSize: "11px", color: C.faint, marginBottom: "12px" }}>
                {new Date(fb.createdAt).toLocaleString("fr-FR")}
              </p>

              {editing === fb._id ? (
                <div style={{ marginBottom: "12px" }}>
                  <textarea
                    style={{ ...inp, width: "100%", minHeight: "60px", resize: "vertical", marginBottom: "8px" }}
                    value={noteDraft}
                    onChange={e => setNoteDraft(e.target.value)}
                    placeholder="Note interne…"
                  />
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button onClick={() => saveNote(fb._id)} style={{ padding: "8px 14px", background: C.indigo, border: "none", borderRadius: "6px", color: "#fff", fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }}>Enregistrer</button>
                    <button onClick={() => setEditing(null)} style={{ padding: "8px 14px", background: "transparent", border: `1px solid ${C.border}`, borderRadius: "6px", color: C.muted, fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }}>Annuler</button>
                  </div>
                </div>
              ) : fb.adminNote ? (
                <p style={{ fontSize: "12px", color: C.muted, fontStyle: "italic", marginBottom: "12px", padding: "8px 12px", background: "#0E0E1A", borderRadius: "6px" }}>
                  📝 {fb.adminNote}
                </p>
              ) : null}

              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {fb.status !== "REVIEWED" && (
                  <button onClick={() => updateStatus(fb._id, "REVIEWED")} style={{ padding: "7px 14px", background: "transparent", border: `1px solid ${C.amber}55`, borderRadius: "6px", color: C.amber, fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }}>En cours</button>
                )}
                {fb.status !== "RESOLVED" && (
                  <button onClick={() => updateStatus(fb._id, "RESOLVED")} style={{ padding: "7px 14px", background: "transparent", border: `1px solid ${C.green}55`, borderRadius: "6px", color: C.green, fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }}>Résolu</button>
                )}
                {fb.status !== "OPEN" && (
                  <button onClick={() => updateStatus(fb._id, "OPEN")} style={{ padding: "7px 14px", background: "transparent", border: `1px solid ${C.border}`, borderRadius: "6px", color: C.muted, fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }}>Rouvrir</button>
                )}
                <button onClick={() => { setEditing(fb._id); setNoteDraft(fb.adminNote); }} style={{ padding: "7px 14px", background: "transparent", border: `1px solid ${C.border}`, borderRadius: "6px", color: C.indigoLt, fontSize: "12px", cursor: "pointer", fontFamily: "inherit" }}>Note</button>
              </div>
            </div>
          );
        })}
      </div>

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
