"use client";
import { useEffect, useState } from "react";

interface StaffMember { _id: string; name: string; email: string; phone: string; role: string; isActive: boolean; assignedZoneIds: { _id: string; name: string }[] }
interface Zone { _id: string; name: string }

const ROLE_LABELS: Record<string, string> = { OWNER: "Propriétaire", MANAGER: "Gérant", CASHIER: "Caisse", WAITER: "Chef de rang", KITCHEN: "Cuisine" };

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [form, setForm]   = useState({ name: "", email: "", phone: "", password: "", role: "WAITER", assignedZoneIds: [] as string[] });
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving]     = useState(false);
  const [error, setError]       = useState("");

  const load = async () => {
    const [s, z] = await Promise.all([fetch("/api/admin/staff").then(r => r.json()), fetch("/api/admin/zones").then(r => r.json())]);
    setStaff(Array.isArray(s) ? s : []);
    setZones(Array.isArray(z) ? z : []);
  };
  useEffect(() => { load(); }, []);

  const addStaff = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) { setError("Nom, email et mot de passe requis."); return; }
    setSaving(true); setError("");
    const res = await fetch("/api/admin/staff", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const d = await res.json();
    if (!res.ok) { setError(d.error); } else { await load(); setForm({ name: "", email: "", phone: "", password: "", role: "WAITER", assignedZoneIds: [] }); setShowForm(false); }
    setSaving(false);
  };

  const toggleActive = async (id: string, current: boolean) => {
    await fetch(`/api/admin/staff/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isActive: !current }) });
    await load();
  };

  const inp: React.CSSProperties = { padding: "11px 14px", background: "#0F1E35", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#F4F7FB", fontSize: "13px", fontFamily: "Georgia,serif", outline: "none", boxSizing: "border-box", width: "100%" };
  const lbl: React.CSSProperties = { display: "block", fontSize: "10px", letterSpacing: "3px", textTransform: "uppercase", color: "#C9A962", marginBottom: "6px" };

  return (
    <div className="hive-page-padding" style={{ color: "#F4F7FB" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "32px" }}>
        <div>
          <p style={{ fontSize: "11px", letterSpacing: "4px", color: "#C9A962", textTransform: "uppercase", marginBottom: "6px" }}>Gestion</p>
          <h1 style={{ fontSize: "28px", fontWeight: 400 }}>Équipe — {staff.length} membre(s)</h1>
        </div>
        <button onClick={() => setShowForm(s => !s)} style={{ padding: "12px 20px", background: "linear-gradient(135deg,#3D6BAA,#1B3A6B)", border: "none", borderRadius: "2px", color: "#F4F7FB", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", fontFamily: "Georgia,serif" }}>+ Employé</button>
      </div>

      {error && <div style={{ background: "#E74C3C22", border: "1px solid #E74C3C44", borderRadius: "2px", padding: "12px 16px", marginBottom: "20px", color: "#E74C3C", fontSize: "13px" }}>{error}</div>}

      {showForm && (
        <div style={{ background: "#0F1E35", border: "1px solid #C9A96244", borderRadius: "2px", padding: "24px", marginBottom: "28px" }}>
          <p style={{ fontSize: "11px", letterSpacing: "3px", color: "#C9A962", textTransform: "uppercase", marginBottom: "20px" }}>Nouvel employé</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginBottom: "16px" }}>
            <div><label style={lbl}>Nom</label><input style={inp} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Ahmed Ben Ali" /></div>
            <div><label style={lbl}>Email</label><input style={inp} type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="ahmed@casino.tn" /></div>
            <div><label style={lbl}>Téléphone</label><input style={inp} value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+216 xx xxx xxx" /></div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
            <div><label style={lbl}>Mot de passe</label><input style={inp} type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Temporaire" /></div>
            <div><label style={lbl}>Rôle</label>
              <select style={{ ...inp, height: "42px" }} value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                {Object.entries(ROLE_LABELS).filter(([k]) => k !== "OWNER").map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          </div>
          {zones.length > 0 && (
            <div style={{ marginBottom: "20px" }}>
              <label style={lbl}>Zones assignées</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {zones.map(z => {
                  const checked = form.assignedZoneIds.includes(z._id);
                  return <button key={z._id} type="button" onClick={() => setForm(f => ({ ...f, assignedZoneIds: checked ? f.assignedZoneIds.filter(id => id !== z._id) : [...f.assignedZoneIds, z._id] }))} style={{ padding: "7px 16px", background: checked ? "#C9A96222" : "transparent", border: `1px solid ${checked ? "#C9A962" : "#1E3A5F"}`, borderRadius: "999px", color: checked ? "#C9A962" : "#9BB5D4", fontSize: "12px", cursor: "pointer", fontFamily: "Georgia,serif" }}>{z.name}</button>;
                })}
              </div>
            </div>
          )}
          <button onClick={addStaff} disabled={saving} style={{ padding: "12px 28px", background: "linear-gradient(135deg,#3D6BAA,#1B3A6B)", border: "none", borderRadius: "2px", color: "#F4F7FB", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", fontFamily: "Georgia,serif" }}>Ajouter</button>
        </div>
      )}

      {/* Staff table */}
      <div style={{ background: "#0A1628", border: "1px solid #1E3A5F", borderRadius: "2px", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead><tr style={{ borderBottom: "1px solid #1E3A5F", background: "#0F1E35" }}>
            {["Nom", "Email", "Rôle", "Zones", "Statut", ""].map(h => <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: "10px", color: "#C9A962", letterSpacing: "3px", textTransform: "uppercase" }}>{h}</th>)}
          </tr></thead>
          <tbody>
            {staff.map((s, i) => (
              <tr key={s._id} style={{ borderBottom: "1px solid #1E3A5F10", background: i % 2 === 0 ? "transparent" : "#0F1E3522", opacity: s.isActive ? 1 : 0.5 }}>
                <td style={{ padding: "14px 16px" }}>
                  <div style={{ fontWeight: 400, color: "#F4F7FB", fontSize: "14px" }}>{s.name}</div>
                  {s.phone && <div style={{ fontSize: "11px", color: "#6B8AA8" }}>{s.phone}</div>}
                </td>
                <td style={{ padding: "14px 16px", fontSize: "13px", color: "#9BB5D4" }}>{s.email}</td>
                <td style={{ padding: "14px 16px" }}><span style={{ padding: "4px 12px", background: "#1E3A5F", borderRadius: "999px", fontSize: "11px", color: "#C9A962", letterSpacing: "1px" }}>{ROLE_LABELS[s.role] ?? s.role}</span></td>
                <td style={{ padding: "14px 16px", fontSize: "12px", color: "#9BB5D4" }}>{s.assignedZoneIds?.map(z => z.name).join(", ") || "—"}</td>
                <td style={{ padding: "14px 16px" }}>
                  <button onClick={() => toggleActive(s._id, s.isActive)} style={{ padding: "4px 12px", background: s.isActive ? "#0D2B1A" : "#2A1A1A", border: `1px solid ${s.isActive ? "#2A6A4A" : "#6A2A2A"}`, borderRadius: "999px", color: s.isActive ? "#4CAF50" : "#E74C3C", fontSize: "11px", cursor: "pointer", fontFamily: "Georgia,serif" }}>
                    {s.isActive ? "Actif" : "Inactif"}
                  </button>
                </td>
                <td style={{ padding: "14px 16px" }}></td>
              </tr>
            ))}
          </tbody>
        </table>
        {staff.length === 0 && <div style={{ textAlign: "center", padding: "48px", color: "#3A5278" }}>Aucun employé. Ajoutez des membres.</div>}
      </div>
    </div>
  );
}
