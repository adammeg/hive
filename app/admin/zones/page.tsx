"use client";
import { useEffect, useState } from "react";

interface Zone  { _id: string; name: string; description: string }
interface Table { _id: string; tableNumber: string; capacity: number; qrCodeUrl: string; zoneId: { _id: string; name: string } | string; status: string }

export default function ZonesPage() {
  const [zones, setZones]   = useState<Zone[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [newZone, setNewZone] = useState({ name: "", description: "" });
  const [newTable, setNewTable] = useState({ zoneId: "", tableNumber: "", capacity: "4" });
  const [showZoneForm, setShowZoneForm] = useState(false);
  const [showTableForm, setShowTableForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [qrPreview, setQrPreview] = useState<Table | null>(null);

  const load = async () => {
    const [z, t] = await Promise.all([
      fetch("/api/admin/zones").then(r => r.json()),
      fetch("/api/admin/tables").then(r => r.json()),
    ]);
    setZones(Array.isArray(z) ? z : []);
    setTables(Array.isArray(t) ? t : []);
  };
  useEffect(() => { load(); }, []);

  const addZone = async () => {
    if (!newZone.name.trim()) return;
    setSaving(true); setError("");
    const res = await fetch("/api/admin/zones", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newZone) });
    const d = await res.json();
    if (!res.ok) { setError(d.error); } else { await load(); setNewZone({ name: "", description: "" }); setShowZoneForm(false); }
    setSaving(false);
  };

  const deleteZone = async (id: string) => {
    if (!confirm("Supprimer cette zone ?")) return;
    await fetch(`/api/admin/zones/${id}`, { method: "DELETE" });
    await load();
  };

  const addTable = async () => {
    if (!newTable.zoneId || !newTable.tableNumber.trim()) return;
    setSaving(true); setError("");
    const res = await fetch("/api/admin/tables", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...newTable, capacity: Number(newTable.capacity) }) });
    const d = await res.json();
    if (!res.ok) { setError(d.error); } else { await load(); setNewTable({ zoneId: "", tableNumber: "", capacity: "4" }); setShowTableForm(false); }
    setSaving(false);
  };

  const deleteTable = async (id: string) => {
    if (!confirm("Supprimer cette table ?")) return;
    await fetch(`/api/admin/tables/${id}`, { method: "DELETE" });
    await load();
  };

  const inp: React.CSSProperties = { padding: "11px 14px", background: "#0F1E35", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#F4F7FB", fontSize: "13px", fontFamily: "Georgia,serif", outline: "none", boxSizing: "border-box", width: "100%" };
  const lbl: React.CSSProperties = { display: "block", fontSize: "10px", letterSpacing: "3px", textTransform: "uppercase", color: "#C9A962", marginBottom: "6px" };

  return (
    <div className="hive-page-padding" style={{ color: "#F4F7FB" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "32px" }}>
        <div>
          <p style={{ fontSize: "11px", letterSpacing: "4px", color: "#C9A962", textTransform: "uppercase", marginBottom: "6px" }}>Gestion</p>
          <h1 style={{ fontSize: "28px", fontWeight: 400 }}>Zones & Tables</h1>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <button onClick={() => setShowZoneForm(s => !s)} style={{ padding: "12px 20px", background: "transparent", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#9BB5D4", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", fontFamily: "Georgia,serif" }}>+ Zone</button>
          <button onClick={() => setShowTableForm(s => !s)} style={{ padding: "12px 20px", background: "linear-gradient(135deg,#3D6BAA,#1B3A6B)", border: "none", borderRadius: "2px", color: "#F4F7FB", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", fontFamily: "Georgia,serif" }}>+ Table</button>
        </div>
      </div>

      {error && <div style={{ background: "#E74C3C22", border: "1px solid #E74C3C44", borderRadius: "2px", padding: "12px 16px", marginBottom: "20px", color: "#E74C3C", fontSize: "13px" }}>{error}</div>}

      {showZoneForm && (
        <div style={{ background: "#0F1E35", border: "1px solid #C9A96244", borderRadius: "2px", padding: "20px", marginBottom: "24px" }}>
          <p style={{ fontSize: "11px", letterSpacing: "3px", color: "#C9A962", textTransform: "uppercase", marginBottom: "16px" }}>Nouvelle zone</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "12px", marginBottom: "16px" }}>
            <div><label style={lbl}>Nom</label><input style={inp} value={newZone.name} onChange={e => setNewZone(z => ({ ...z, name: e.target.value }))} placeholder="Terrasse" /></div>
            <div><label style={lbl}>Description</label><input style={inp} value={newZone.description} onChange={e => setNewZone(z => ({ ...z, description: e.target.value }))} placeholder="Vue sur mer, 8 tables" /></div>
          </div>
          <button onClick={addZone} disabled={saving} style={{ padding: "11px 24px", background: "linear-gradient(135deg,#3D6BAA,#1B3A6B)", border: "none", borderRadius: "2px", color: "#F4F7FB", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", fontFamily: "Georgia,serif" }}>Ajouter</button>
        </div>
      )}

      {showTableForm && (
        <div style={{ background: "#0F1E35", border: "1px solid #C9A96244", borderRadius: "2px", padding: "20px", marginBottom: "24px" }}>
          <p style={{ fontSize: "11px", letterSpacing: "3px", color: "#C9A962", textTransform: "uppercase", marginBottom: "16px" }}>Nouvelle table</p>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "12px", marginBottom: "16px" }}>
            <div><label style={lbl}>Zone</label>
              <select style={{ ...inp, height: "42px" }} value={newTable.zoneId} onChange={e => setNewTable(t => ({ ...t, zoneId: e.target.value }))}>
                <option value="">Sélectionner…</option>
                {zones.map(z => <option key={z._id} value={z._id}>{z.name}</option>)}
              </select>
            </div>
            <div><label style={lbl}>Numéro</label><input style={inp} value={newTable.tableNumber} onChange={e => setNewTable(t => ({ ...t, tableNumber: e.target.value }))} placeholder="T01" /></div>
            <div><label style={lbl}>Capacité</label><input style={inp} type="number" min="1" value={newTable.capacity} onChange={e => setNewTable(t => ({ ...t, capacity: e.target.value }))} /></div>
          </div>
          <button onClick={addTable} disabled={saving || !newTable.zoneId || !newTable.tableNumber.trim()} style={{ padding: "11px 24px", background: "linear-gradient(135deg,#3D6BAA,#1B3A6B)", border: "none", borderRadius: "2px", color: "#F4F7FB", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", fontFamily: "Georgia,serif" }}>Générer QR</button>
        </div>
      )}

      {/* Zones list */}
      {zones.map(zone => {
        const zoneTables = tables.filter(t => {
          const zid = typeof t.zoneId === "object" ? t.zoneId._id : t.zoneId;
          return zid === zone._id;
        });
        return (
          <div key={zone._id} style={{ background: "#0A1628", border: "1px solid #1E3A5F", borderRadius: "2px", marginBottom: "20px" }}>
            <div style={{ padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid #1E3A5F", background: "#0F1E35" }}>
              <div>
                <span style={{ fontSize: "15px", color: "#F4F7FB", fontWeight: 400 }}>{zone.name}</span>
                {zone.description && <span style={{ fontSize: "12px", color: "#6B8AA8", marginLeft: "12px" }}>{zone.description}</span>}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span style={{ fontSize: "11px", color: "#9BB5D4", letterSpacing: "2px" }}>{zoneTables.length} table(s)</span>
                <button onClick={() => deleteZone(zone._id)} style={{ padding: "6px 14px", background: "transparent", border: "1px solid #E74C3C33", borderRadius: "2px", color: "#E74C3C", cursor: "pointer", fontSize: "12px", fontFamily: "Georgia,serif" }}>Supprimer</button>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))", gap: "12px", padding: "16px" }}>
              {zoneTables.map(table => (
                <div key={table._id} style={{ background: "#0F1E35", border: "1px solid #1E3A5F", borderRadius: "2px", padding: "12px", textAlign: "center" }}>
                  {table.qrCodeUrl && <img src={table.qrCodeUrl} alt={table.tableNumber} style={{ width: "80px", height: "80px", margin: "0 auto 8px", display: "block", cursor: "pointer" }} onClick={() => setQrPreview(table)} />}
                  <p style={{ fontSize: "13px", color: "#F4F7FB", marginBottom: "4px" }}>Table {table.tableNumber}</p>
                  <p style={{ fontSize: "11px", color: "#6B8AA8", marginBottom: "8px" }}>{table.capacity} pers.</p>
                  <button onClick={() => setQrPreview(table)} style={{ width: "100%", padding: "6px", background: "transparent", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#9BB5D4", fontSize: "11px", cursor: "pointer", fontFamily: "Georgia,serif", marginBottom: "6px" }}>QR ↗</button>
                  <button onClick={() => deleteTable(table._id)} style={{ width: "100%", padding: "6px", background: "transparent", border: "1px solid #E74C3C33", borderRadius: "2px", color: "#E74C3C", fontSize: "11px", cursor: "pointer", fontFamily: "Georgia,serif" }}>Supprimer</button>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {zones.length === 0 && (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "#3A5278" }}>
          <div style={{ fontSize: "40px", marginBottom: "12px" }}>🗺️</div>
          <p>Aucune zone créée. Commencez par ajouter une zone.</p>
        </div>
      )}

      {/* QR Modal */}
      {qrPreview && (
        <div onClick={() => setQrPreview(null)} style={{ position: "fixed", inset: 0, background: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div onClick={e => e.stopPropagation()} style={{ background: "#0F1E35", border: "1px solid #1E3A5F", borderRadius: "4px", padding: "32px", textAlign: "center", maxWidth: "320px" }}>
            <p style={{ fontSize: "11px", letterSpacing: "3px", color: "#C9A962", textTransform: "uppercase", marginBottom: "16px" }}>QR Code — Table {qrPreview.tableNumber}</p>
            <img src={qrPreview.qrCodeUrl} alt="QR" style={{ width: "220px", height: "220px", background: "#fff", padding: "8px", borderRadius: "2px" }} />
            <p style={{ color: "#9BB5D4", fontSize: "12px", margin: "16px 0" }}>Scannez pour accéder au menu client</p>
            <a href={qrPreview.qrCodeUrl} download={`qr-table-${qrPreview.tableNumber}.png`} style={{ display: "block", padding: "12px", background: "linear-gradient(135deg,#3D6BAA,#1B3A6B)", color: "#F4F7FB", borderRadius: "2px", textDecoration: "none", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase" }}>⬇ Télécharger</a>
          </div>
        </div>
      )}
    </div>
  );
}
