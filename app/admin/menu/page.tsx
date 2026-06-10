"use client";
import { useEffect, useState, useRef } from "react";

interface Category { _id: string; name: string; itemCount: number; sortOrder?: number }
interface Item { _id: string; name: string; price: number; description: string; isAvailable: boolean; categoryId: { _id: string; name: string } | string }

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems]           = useState<Item[]>([]);
  const [selected, setSelected]     = useState<string>("all");
  const [newItem, setNewItem]       = useState({ name: "", price: "", description: "", categoryId: "" });
  const [showForm, setShowForm]     = useState(false);
  const [showCats, setShowCats]     = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [editingCat, setEditingCat] = useState<string | null>(null);
  const [editCatName, setEditCatName] = useState("");
  const [saving, setSaving]         = useState(false);
  const [pdfParsing, setPdfParsing] = useState(false);
  const [parseProgress, setParseProgress] = useState(0);
  const [error, setError]           = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    const [cats, its] = await Promise.all([
      fetch("/api/admin/menu/categories").then(r => r.json()),
      fetch("/api/admin/menu/items").then(r => r.json()),
    ]);
    setCategories(Array.isArray(cats) ? cats : []);
    setItems(Array.isArray(its) ? its : []);
  };
  useEffect(() => { load(); }, []);

  const filteredItems = selected === "all" ? items : items.filter(i => {
    const cid = typeof i.categoryId === "object" ? i.categoryId._id : i.categoryId;
    return cid === selected;
  });

  const toggleAvailable = async (item: Item) => {
    await fetch(`/api/admin/menu/items/${item._id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isAvailable: !item.isAvailable }) });
    await load();
  };

  const deleteItem = async (id: string) => {
    if (!confirm("Supprimer ce plat ?")) return;
    await fetch(`/api/admin/menu/items/${id}`, { method: "DELETE" });
    await load();
  };

  const addCategory = async () => {
    if (!newCatName.trim()) return;
    setSaving(true); setError("");
    const res = await fetch("/api/admin/menu/categories", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCatName.trim() }),
    });
    const d = await res.json();
    if (res.ok) { setNewCatName(""); await load(); }
    else setError(d.error);
    setSaving(false);
  };

  const renameCategory = async (id: string) => {
    if (!editCatName.trim()) return;
    const res = await fetch(`/api/admin/menu/categories/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editCatName.trim() }),
    });
    const d = await res.json();
    if (res.ok) { setEditingCat(null); await load(); }
    else setError(d.error);
  };

  const moveCategory = async (id: string, dir: -1 | 1) => {
    const idx = categories.findIndex(c => c._id === id);
    const swap = categories[idx + dir];
    if (!swap) return;
    await Promise.all([
      fetch(`/api/admin/menu/categories/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sortOrder: swap.sortOrder ?? idx + dir }) }),
      fetch(`/api/admin/menu/categories/${swap._id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sortOrder: categories[idx].sortOrder ?? idx }) }),
    ]);
    await load();
  };

  const deleteCategory = async (cat: Category) => {
    if (!confirm(`Supprimer la catégorie « ${cat.name} » ?`)) return;
    const res = await fetch(`/api/admin/menu/categories/${cat._id}`, { method: "DELETE" });
    const d = await res.json();
    if (res.ok) { if (selected === cat._id) setSelected("all"); await load(); }
    else setError(d.error);
  };

  const addItem = async () => {
    if (!newItem.name.trim() || !newItem.categoryId) return;
    setSaving(true);
    const res = await fetch("/api/admin/menu/items", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...newItem, price: Number(newItem.price) || 0 }) });
    if (res.ok) { await load(); setNewItem({ name: "", price: "", description: "", categoryId: "" }); setShowForm(false); }
    setSaving(false);
  };

  const reParsePdf = async (file: File) => {
    setPdfParsing(true); setError(""); setParseProgress(0);
    let p = 0;
    const tick = setInterval(() => { p = Math.min(88, p + 3 + Math.random() * 2); setParseProgress(Math.round(p)); }, 300);
    try {
      const fd = new FormData(); fd.append("pdf", file);
      const res = await fetch("/api/admin/menu/parse", { method: "POST", body: fd });
      clearInterval(tick); setParseProgress(95);
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      const imp = await fetch("/api/admin/menu/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ categories: data.categories }) });
      const d = await imp.json();
      setParseProgress(100);
      if (imp.ok) await load();
      else setError(d.error);
    } catch { setError("Erreur."); }
    finally { clearInterval(tick); setPdfParsing(false); }
  };

  const inp: React.CSSProperties = { padding: "11px 14px", background: "#0F1E35", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#F4F7FB", fontSize: "13px", fontFamily: "Georgia,serif", outline: "none", boxSizing: "border-box", width: "100%" };
  const lbl: React.CSSProperties = { display: "block", fontSize: "10px", letterSpacing: "3px", textTransform: "uppercase", color: "#C9A962", marginBottom: "6px" };

  return (
    <div className="hive-page-padding" style={{ color: "#F4F7FB" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "32px" }}>
        <div>
          <p style={{ fontSize: "11px", letterSpacing: "4px", color: "#C9A962", textTransform: "uppercase", marginBottom: "6px" }}>Gestion</p>
          <h1 style={{ fontSize: "28px", fontWeight: 400 }}>Menu — {items.length} plat(s)</h1>
        </div>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <button onClick={() => setShowCats(s => !s)} style={{ padding: "12px 20px", background: showCats ? "#C9A96222" : "transparent", border: `1px solid ${showCats ? "#C9A962" : "#1E3A5F"}`, borderRadius: "2px", color: showCats ? "#C9A962" : "#9BB5D4", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", fontFamily: "Georgia,serif" }}>📁 Catégories</button>
          <button onClick={() => fileRef.current?.click()} style={{ padding: "12px 20px", background: "transparent", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#9BB5D4", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", fontFamily: "Georgia,serif" }}>📄 Importer PDF</button>
          <input ref={fileRef} type="file" accept=".pdf" style={{ display: "none" }} onChange={e => { const f = e.target.files?.[0]; if (f) reParsePdf(f); }} />
          <button onClick={() => setShowForm(s => !s)} style={{ padding: "12px 20px", background: "linear-gradient(135deg,#3D6BAA,#1B3A6B)", border: "none", borderRadius: "2px", color: "#F4F7FB", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", fontFamily: "Georgia,serif" }}>+ Plat</button>
        </div>
      </div>

      {pdfParsing && (
        <div style={{ background: "#0F1E35", border: "1px solid #1E3A5F", borderRadius: "2px", padding: "20px", marginBottom: "20px" }}>
          <p style={{ color: "#9BB5D4", fontSize: "13px", fontStyle: "italic", marginBottom: "10px" }}>{parseProgress < 40 ? "Lecture du PDF…" : parseProgress < 80 ? "Extraction des plats…" : "Sauvegarde…"}</p>
          <div style={{ background: "#1E3A5F", borderRadius: "999px", height: "6px", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${parseProgress}%`, background: "linear-gradient(90deg,#1B3A6B,#3D6BAA,#C9A962)", borderRadius: "999px", transition: "width 0.35s" }} />
          </div>
        </div>
      )}

      {error && <div style={{ background: "#E74C3C22", border: "1px solid #E74C3C44", borderRadius: "2px", padding: "12px 16px", marginBottom: "20px", color: "#E74C3C", fontSize: "13px" }}>{error}</div>}

      {showCats && (
        <div style={{ background: "#0F1E35", border: "1px solid #C9A96244", borderRadius: "2px", padding: "20px", marginBottom: "24px" }}>
          <p style={{ fontSize: "11px", letterSpacing: "3px", color: "#C9A962", textTransform: "uppercase", marginBottom: "16px" }}>Gestion des catégories</p>
          <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
            <input style={{ ...inp, flex: 1 }} value={newCatName} onChange={e => setNewCatName(e.target.value)} placeholder="Nouvelle catégorie (ex. Entrées)" onKeyDown={e => e.key === "Enter" && addCategory()} />
            <button onClick={addCategory} disabled={saving} style={{ padding: "11px 20px", background: "linear-gradient(135deg,#3D6BAA,#1B3A6B)", border: "none", borderRadius: "2px", color: "#F4F7FB", fontSize: "12px", cursor: "pointer", fontFamily: "Georgia,serif", whiteSpace: "nowrap" }}>Ajouter</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {categories.length === 0 && <p style={{ color: "#3A5278", fontSize: "13px" }}>Aucune catégorie — importez un PDF ou créez-en une.</p>}
            {categories.map((cat, i) => (
              <div key={cat._id} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", background: "#0A1628", border: "1px solid #1E3A5F", borderRadius: "2px" }}>
                {editingCat === cat._id ? (
                  <>
                    <input style={{ ...inp, flex: 1 }} value={editCatName} onChange={e => setEditCatName(e.target.value)} onKeyDown={e => e.key === "Enter" && renameCategory(cat._id)} autoFocus />
                    <button onClick={() => renameCategory(cat._id)} style={{ padding: "6px 12px", background: "#C9A96222", border: "1px solid #C9A962", borderRadius: "2px", color: "#C9A962", fontSize: "11px", cursor: "pointer", fontFamily: "Georgia,serif" }}>OK</button>
                    <button onClick={() => setEditingCat(null)} style={{ padding: "6px 12px", background: "transparent", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#9BB5D4", fontSize: "11px", cursor: "pointer", fontFamily: "Georgia,serif" }}>✕</button>
                  </>
                ) : (
                  <>
                    <span style={{ flex: 1, fontSize: "14px" }}>{cat.name}</span>
                    <span style={{ fontSize: "12px", color: "#6B8AA8" }}>{cat.itemCount} plat(s)</span>
                    <button disabled={i === 0} onClick={() => moveCategory(cat._id, -1)} style={{ padding: "4px 8px", background: "transparent", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#9BB5D4", cursor: i === 0 ? "not-allowed" : "pointer", fontFamily: "Georgia,serif" }}>↑</button>
                    <button disabled={i === categories.length - 1} onClick={() => moveCategory(cat._id, 1)} style={{ padding: "4px 8px", background: "transparent", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#9BB5D4", cursor: i === categories.length - 1 ? "not-allowed" : "pointer", fontFamily: "Georgia,serif" }}>↓</button>
                    <button onClick={() => { setEditingCat(cat._id); setEditCatName(cat.name); }} style={{ padding: "4px 10px", background: "transparent", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#9BB5D4", fontSize: "11px", cursor: "pointer", fontFamily: "Georgia,serif" }}>Renommer</button>
                    <button onClick={() => deleteCategory(cat)} style={{ padding: "4px 10px", background: "transparent", border: "1px solid #E74C3C33", borderRadius: "2px", color: "#E74C3C", fontSize: "11px", cursor: "pointer", fontFamily: "Georgia,serif" }}>Suppr.</button>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category tabs */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "24px" }}>
        {[{ _id: "all", name: "Tous", itemCount: items.length }, ...categories].map(c => (
          <button key={c._id} onClick={() => setSelected(c._id)} style={{ padding: "9px 18px", background: selected === c._id ? "#C9A96222" : "#0F1E35", border: `1px solid ${selected === c._id ? "#C9A962" : "#1E3A5F"}`, borderRadius: "999px", color: selected === c._id ? "#C9A962" : "#9BB5D4", fontSize: "12px", cursor: "pointer", fontFamily: "Georgia,serif" }}>
            {c.name} ({c.itemCount})
          </button>
        ))}
      </div>

      {showForm && (
        <div style={{ background: "#0F1E35", border: "1px solid #C9A96244", borderRadius: "2px", padding: "20px", marginBottom: "24px" }}>
          <p style={{ fontSize: "11px", letterSpacing: "3px", color: "#C9A962", textTransform: "uppercase", marginBottom: "16px" }}>Nouveau plat</p>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 2fr 2fr", gap: "12px", marginBottom: "16px" }}>
            <div><label style={lbl}>Nom</label><input style={inp} value={newItem.name} onChange={e => setNewItem(n => ({ ...n, name: e.target.value }))} placeholder="Salade Tunisienne" /></div>
            <div><label style={lbl}>Prix</label><input style={inp} type="number" value={newItem.price} onChange={e => setNewItem(n => ({ ...n, price: e.target.value }))} placeholder="18" /></div>
            <div><label style={lbl}>Catégorie</label>
              <select style={{ ...inp, height: "42px" }} value={newItem.categoryId} onChange={e => setNewItem(n => ({ ...n, categoryId: e.target.value }))}>
                <option value="">Sélectionner…</option>
                {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div><label style={lbl}>Description</label><input style={inp} value={newItem.description} onChange={e => setNewItem(n => ({ ...n, description: e.target.value }))} placeholder="Optionnel" /></div>
          </div>
          <button onClick={addItem} disabled={saving} style={{ padding: "11px 24px", background: "linear-gradient(135deg,#3D6BAA,#1B3A6B)", border: "none", borderRadius: "2px", color: "#F4F7FB", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", fontFamily: "Georgia,serif" }}>Ajouter</button>
        </div>
      )}

      {/* Items table */}
      <div style={{ background: "#0A1628", border: "1px solid #1E3A5F", borderRadius: "2px", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid #1E3A5F", background: "#0F1E35" }}>
              {["Nom", "Catégorie", "Prix", "Dispo", ""].map(h => <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: "10px", color: "#C9A962", letterSpacing: "3px", textTransform: "uppercase" }}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {filteredItems.map((item, i) => (
              <tr key={item._id} style={{ borderBottom: "1px solid #1E3A5F10", background: i % 2 === 0 ? "transparent" : "#0F1E3522" }}>
                <td style={{ padding: "12px 16px", fontSize: "14px", color: "#F4F7FB" }}>{item.name}</td>
                <td style={{ padding: "12px 16px", fontSize: "12px", color: "#9BB5D4" }}>{typeof item.categoryId === "object" ? item.categoryId.name : "—"}</td>
                <td style={{ padding: "12px 16px", fontSize: "14px", color: "#C9A962" }}>{item.price} TND</td>
                <td style={{ padding: "12px 16px" }}>
                  <button onClick={() => toggleAvailable(item)} style={{ padding: "4px 12px", background: item.isAvailable ? "#0D2B1A" : "#2A1A1A", border: `1px solid ${item.isAvailable ? "#2A6A4A" : "#6A2A2A"}`, borderRadius: "999px", color: item.isAvailable ? "#4CAF50" : "#E74C3C", fontSize: "11px", cursor: "pointer", fontFamily: "Georgia,serif" }}>
                    {item.isAvailable ? "Dispo" : "Indispo"}
                  </button>
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <button onClick={() => deleteItem(item._id)} style={{ padding: "4px 12px", background: "transparent", border: "1px solid #E74C3C33", borderRadius: "2px", color: "#E74C3C", fontSize: "11px", cursor: "pointer", fontFamily: "Georgia,serif" }}>Suppr.</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredItems.length === 0 && <div style={{ textAlign: "center", padding: "48px", color: "#3A5278" }}>Aucun plat trouvé.</div>}
      </div>
    </div>
  );
}
