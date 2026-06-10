"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";

/* ─── Types ─────────────────────────────────────────────── */
interface ParsedItem  { name: string; price: number; description: string }
interface ParsedCat   { name: string; items: ParsedItem[] }
interface ZoneLocal   { _id?: string; name: string; description: string }
interface TableLocal  { zoneIdx: number; number: string; capacity: string }
interface StaffLocal  { name: string; email: string; password: string; role: string; zoneIdxs: number[] }

const ROLES = ["WAITER", "KITCHEN", "CASHIER", "MANAGER"];

/* ─── Step labels ───────────────────────────────────────── */
const STEPS = ["Menu", "Zones", "Tables", "Équipe", "Terminé"];

export default function SetupPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  /* Step 0 – PDF */
  const [pdfFile, setPdfFile]     = useState<File | null>(null);
  const [parsing, setParsing]     = useState(false);
  const [parseProgress, setParseProgress] = useState(0);
  const [parsed, setParsed]       = useState<ParsedCat[] | null>(null);
  const [menuSaved, setMenuSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  /* Step 1 – Zones */
  const [zones, setZones]         = useState<ZoneLocal[]>([{ name: "", description: "" }]);
  const [savedZoneIds, setSavedZoneIds] = useState<string[]>([]);

  /* Step 2 – Tables */
  const [tables, setTables]       = useState<TableLocal[]>([{ zoneIdx: 0, number: "", capacity: "4" }]);

  /* Step 3 – Staff */
  const [staff, setStaff]         = useState<StaffLocal[]>([{ name: "", email: "", password: "", role: "WAITER", zoneIdxs: [] }]);

  /* Done */
  const [qrLinks, setQrLinks]     = useState<{ table: string; qrCodeUrl: string }[]>([]);

  /* ─── Helpers ─────────────────────────────────────────── */
  const parseProgress_tick = (start: number, end: number, ms: number) => {
    let v = start;
    const tick = setInterval(() => {
      v += (end - start) / (ms / 200);
      if (v >= end) { setParseProgress(end); clearInterval(tick); return; }
      setParseProgress(Math.round(v));
    }, 200);
    return tick;
  };

  const parsePdf = async () => {
    if (!pdfFile) return;
    setParsing(true); setError(""); setParseProgress(0);
    const t = parseProgress_tick(0, 85, 8000);
    try {
      const fd = new FormData(); fd.append("pdf", pdfFile);
      const res = await fetch("/api/admin/menu/parse", { method: "POST", body: fd });
      clearInterval(t); setParseProgress(95);
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setParsed(data.categories ?? []);
      setParseProgress(100);
    } catch (e) { setError("Erreur lors du parsing."); }
    finally { clearInterval(t); setParsing(false); }
  };

  const saveMenu = async () => {
    if (!parsed) return;
    setSaving(true);
    const res = await fetch("/api/admin/menu/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categories: parsed }),
    });
    const d = await res.json();
    if (!res.ok) { setError(d.error); setSaving(false); return; }
    setMenuSaved(true); setSaving(false); setStep(1);
  };

  const saveZones = async () => {
    setSaving(true); setError("");
    const ids: string[] = [];
    for (const z of zones) {
      if (!z.name.trim()) continue;
      if (z._id) { ids.push(z._id); continue; }
      const res = await fetch("/api/admin/zones", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: z.name, description: z.description }) });
      const d = await res.json();
      if (!res.ok) { setError(d.error); setSaving(false); return; }
      ids.push(String(d._id));
    }
    setSavedZoneIds(ids); setSaving(false); setStep(2);
  };

  const saveTables = async () => {
    setSaving(true); setError("");
    const created: { table: string; qrCodeUrl: string }[] = [];
    for (const t of tables) {
      if (!t.number.trim()) continue;
      const zoneId = savedZoneIds[t.zoneIdx];
      if (!zoneId) { setError("Zone introuvable."); setSaving(false); return; }
      const res = await fetch("/api/admin/tables", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ zoneId, tableNumber: t.number, capacity: Number(t.capacity) || 4 }) });
      const d = await res.json();
      if (!res.ok) { setError(d.error); setSaving(false); return; }
      created.push({ table: `Table ${t.number}`, qrCodeUrl: d.qrCodeUrl });
    }
    setQrLinks(created); setSaving(false); setStep(3);
  };

  const saveStaff = async () => {
    setSaving(true); setError("");
    for (const s of staff) {
      if (!s.name.trim() || !s.email.trim()) continue;
      const zoneIds = s.zoneIdxs.map(i => savedZoneIds[i]).filter(Boolean);
      const res = await fetch("/api/admin/staff", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: s.name, email: s.email, password: s.password || "Casino2025!", role: s.role, assignedZoneIds: zoneIds }) });
      const d = await res.json();
      if (!res.ok && d.error !== "Email déjà utilisé.") { setError(d.error); setSaving(false); return; }
    }
    setSaving(false); setStep(4);
  };

  /* ─── Style tokens ────────────────────────────────────── */
  const inp: React.CSSProperties = { padding: "11px 14px", background: "#0F1E35", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#F4F7FB", fontSize: "13px", fontFamily: "Georgia,serif", outline: "none", boxSizing: "border-box", width: "100%" };
  const lbl: React.CSSProperties = { display: "block", fontSize: "10px", letterSpacing: "3px", textTransform: "uppercase", color: "#C9A962", marginBottom: "6px" };
  const addBtn: React.CSSProperties = { padding: "9px 18px", background: "transparent", border: "1px dashed #1E3A5F", borderRadius: "2px", color: "#9BB5D4", fontSize: "12px", cursor: "pointer", fontFamily: "Georgia,serif" };
  const primaryBtn = (d = false): React.CSSProperties => ({ padding: "14px 32px", background: d ? "#1E3A5F" : "linear-gradient(135deg,#3D6BAA,#1B3A6B)", border: "1px solid #3D6BAA55", borderRadius: "2px", color: d ? "#6B8AA8" : "#F4F7FB", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: d ? "not-allowed" : "pointer", fontFamily: "Georgia,serif", fontWeight: 700 });

  return (
    <div className="hive-page-padding" style={{ color: "#F4F7FB", maxWidth: "820px" }}>
      {/* Title */}
      <p style={{ fontSize: "11px", letterSpacing: "4px", color: "#C9A962", textTransform: "uppercase", marginBottom: "8px" }}>Configuration initiale</p>
      <h1 style={{ fontSize: "28px", fontWeight: 400, marginBottom: "32px" }}>Configurez votre restaurant</h1>

      {/* Progress bar */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "40px", alignItems: "center" }}>
        {STEPS.map((s, i) => (
          <div key={s} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: i <= step ? "#C9A962" : "#1E3A5F", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "12px", color: i <= step ? "#0A1628" : "#6B8AA8", fontWeight: 700, flexShrink: 0 }}>{i < step ? "✓" : i + 1}</div>
            <span style={{ fontSize: "12px", color: i === step ? "#C9A962" : i < step ? "#9BB5D4" : "#3A5278", letterSpacing: "1px" }}>{s}</span>
            {i < STEPS.length - 1 && <div style={{ width: "24px", height: "1px", background: i < step ? "#C9A962" : "#1E3A5F" }} />}
          </div>
        ))}
      </div>

      {error && <div style={{ background: "#E74C3C22", border: "1px solid #E74C3C44", borderRadius: "2px", padding: "12px 16px", marginBottom: "24px", color: "#E74C3C", fontSize: "13px" }}>{error}</div>}

      {/* ── STEP 0: PDF MENU ── */}
      {step === 0 && (
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: 400, marginBottom: "8px" }}>📄 Importez votre menu</h2>
          <p style={{ color: "#9BB5D4", fontSize: "14px", marginBottom: "28px" }}>Glissez votre PDF de menu — l'IA extrait automatiquement toutes les catégories et les plats.</p>

          {!parsed && (
            <div
              onClick={() => fileRef.current?.click()}
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f?.type === "application/pdf") setPdfFile(f); }}
              style={{ border: `2px dashed ${pdfFile ? "#C9A962" : "#1E3A5F"}`, borderRadius: "4px", padding: "48px 32px", textAlign: "center", cursor: "pointer", marginBottom: "24px", background: pdfFile ? "#C9A96208" : "#0F1E35" }}>
              <div style={{ fontSize: "40px", marginBottom: "12px" }}>{pdfFile ? "📄" : "⬆️"}</div>
              <p style={{ color: pdfFile ? "#C9A962" : "#9BB5D4", fontSize: "14px", marginBottom: "4px" }}>
                {pdfFile ? pdfFile.name : "Cliquez ou glissez votre PDF ici"}
              </p>
              {!pdfFile && <p style={{ color: "#3A5278", fontSize: "12px" }}>Format PDF uniquement</p>}
              <input ref={fileRef} type="file" accept=".pdf" style={{ display: "none" }} onChange={e => { const f = e.target.files?.[0]; if (f) setPdfFile(f); }} />
            </div>
          )}

          {pdfFile && !parsed && (
            <>
              {parsing ? (
                <div style={{ marginBottom: "24px" }}>
                  <p style={{ color: "#9BB5D4", fontSize: "13px", marginBottom: "12px", fontStyle: "italic" }}>
                    {parseProgress < 30 ? "Lecture du PDF…" : parseProgress < 60 ? "Extraction des plats…" : parseProgress < 90 ? "Structuration du menu…" : "Finalisation…"}
                  </p>
                  <div style={{ background: "#1E3A5F", borderRadius: "999px", height: "6px", overflow: "hidden", marginBottom: "6px" }}>
                    <div style={{ height: "100%", width: `${parseProgress}%`, background: "linear-gradient(90deg,#1B3A6B,#3D6BAA,#C9A962)", borderRadius: "999px", transition: "width 0.35s ease-out" }} />
                  </div>
                  <p style={{ color: "#C9A962", fontSize: "11px", letterSpacing: "3px" }}>{parseProgress}%</p>
                </div>
              ) : (
                <button onClick={parsePdf} style={primaryBtn()}>⚡ Analyser avec l'IA</button>
              )}
            </>
          )}

          {parsed && (
            <div>
              <div style={{ background: "#0D2B1A", border: "1px solid #2A6A4A", borderRadius: "2px", padding: "12px 16px", marginBottom: "24px", color: "#4CAF50", fontSize: "13px" }}>
                ✅ {parsed.length} catégories · {parsed.reduce((s, c) => s + c.items.length, 0)} plats détectés
              </div>
              <div style={{ maxHeight: "320px", overflowY: "auto", marginBottom: "24px", border: "1px solid #1E3A5F", borderRadius: "2px" }}>
                {parsed.map((cat, ci) => (
                  <div key={ci} style={{ borderBottom: "1px solid #1E3A5F" }}>
                    <div style={{ padding: "12px 16px", background: "#0F1E35", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{ fontSize: "12px", color: "#C9A962", letterSpacing: "2px", textTransform: "uppercase" }}>{cat.name}</span>
                      <span style={{ fontSize: "11px", color: "#6B8AA8" }}>{cat.items.length} plat(s)</span>
                    </div>
                    {cat.items.slice(0, 4).map((item, ii) => (
                      <div key={ii} style={{ padding: "8px 16px 8px 24px", display: "flex", justifyContent: "space-between", borderTop: "1px solid #1E3A5F10" }}>
                        <span style={{ fontSize: "13px", color: "#D5C5A5" }}>{item.name}</span>
                        <span style={{ fontSize: "13px", color: "#9BB5D4" }}>{item.price} TND</span>
                      </div>
                    ))}
                    {cat.items.length > 4 && <div style={{ padding: "6px 16px 10px 24px", fontSize: "11px", color: "#3A5278" }}>+{cat.items.length - 4} autres…</div>}
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <button onClick={() => { setParsed(null); setPdfFile(null); }} style={{ padding: "14px 24px", background: "transparent", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#9BB5D4", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", fontFamily: "Georgia,serif" }}>↩ Réessayer</button>
                <button onClick={saveMenu} disabled={saving} style={primaryBtn(saving)}>{saving ? "Sauvegarde…" : "Confirmer & continuer →"}</button>
              </div>
            </div>
          )}

          {!pdfFile && (
            <button onClick={() => setStep(1)} style={{ marginTop: "16px", padding: "12px 24px", background: "transparent", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#6B8AA8", fontSize: "12px", cursor: "pointer", fontFamily: "Georgia,serif" }}>
              Passer (configurer plus tard)
            </button>
          )}
        </div>
      )}

      {/* ── STEP 1: ZONES ── */}
      {step === 1 && (
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: 400, marginBottom: "8px" }}>🗺️ Créez vos zones</h2>
          <p style={{ color: "#9BB5D4", fontSize: "14px", marginBottom: "28px" }}>Terrasse, Salle principale, VIP, Jardin… Chaque zone peut avoir son équipe assignée.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px" }}>
            {zones.map((z, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 2fr auto", gap: "12px", alignItems: "end", background: "#0F1E35", border: "1px solid #1E3A5F", borderRadius: "2px", padding: "16px" }}>
                <div>
                  <label style={lbl}>Nom de la zone</label>
                  <input style={inp} value={z.name} onChange={e => setZones(zs => zs.map((zz, ii) => ii === i ? { ...zz, name: e.target.value } : zz))} placeholder="Terrasse" />
                </div>
                <div>
                  <label style={lbl}>Description</label>
                  <input style={inp} value={z.description} onChange={e => setZones(zs => zs.map((zz, ii) => ii === i ? { ...zz, description: e.target.value } : zz))} placeholder="Vue sur mer, 8 tables" />
                </div>
                <button onClick={() => setZones(zs => zs.filter((_, ii) => ii !== i))} style={{ padding: "11px 14px", background: "transparent", border: "1px solid #E74C3C33", borderRadius: "2px", color: "#E74C3C", cursor: "pointer", fontSize: "16px" }}>✕</button>
              </div>
            ))}
          </div>
          <button onClick={() => setZones(zs => [...zs, { name: "", description: "" }])} style={addBtn}>+ Ajouter une zone</button>
          <div style={{ display: "flex", gap: "12px", marginTop: "32px" }}>
            <button onClick={() => setStep(0)} style={{ padding: "14px 24px", background: "transparent", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#9BB5D4", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", fontFamily: "Georgia,serif" }}>← Retour</button>
            <button onClick={saveZones} disabled={saving || zones.every(z => !z.name.trim())} style={primaryBtn(saving || zones.every(z => !z.name.trim()))}>{saving ? "Sauvegarde…" : "Suivant →"}</button>
          </div>
        </div>
      )}

      {/* ── STEP 2: TABLES ── */}
      {step === 2 && (
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: 400, marginBottom: "8px" }}>🍽️ Ajoutez vos tables</h2>
          <p style={{ color: "#9BB5D4", fontSize: "14px", marginBottom: "28px" }}>Un QR code unique est généré pour chaque table.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "20px" }}>
            {tables.map((t, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr auto", gap: "12px", alignItems: "end", background: "#0F1E35", border: "1px solid #1E3A5F", borderRadius: "2px", padding: "16px" }}>
                <div>
                  <label style={lbl}>Zone</label>
                  <select style={{ ...inp, height: "42px" }} value={t.zoneIdx} onChange={e => setTables(ts => ts.map((tt, ii) => ii === i ? { ...tt, zoneIdx: Number(e.target.value) } : tt))}>
                    {zones.map((z, zi) => <option key={zi} value={zi}>{z.name || `Zone ${zi + 1}`}</option>)}
                  </select>
                </div>
                <div>
                  <label style={lbl}>Numéro</label>
                  <input style={inp} value={t.number} onChange={e => setTables(ts => ts.map((tt, ii) => ii === i ? { ...tt, number: e.target.value } : tt))} placeholder="T01" />
                </div>
                <div>
                  <label style={lbl}>Capacité</label>
                  <input style={inp} type="number" min="1" max="20" value={t.capacity} onChange={e => setTables(ts => ts.map((tt, ii) => ii === i ? { ...tt, capacity: e.target.value } : tt))} />
                </div>
                <button onClick={() => setTables(ts => ts.filter((_, ii) => ii !== i))} style={{ padding: "11px 14px", background: "transparent", border: "1px solid #E74C3C33", borderRadius: "2px", color: "#E74C3C", cursor: "pointer", fontSize: "16px", alignSelf: "flex-end" }}>✕</button>
              </div>
            ))}
          </div>
          <button onClick={() => setTables(ts => [...ts, { zoneIdx: 0, number: "", capacity: "4" }])} style={addBtn}>+ Ajouter une table</button>
          <div style={{ display: "flex", gap: "12px", marginTop: "32px" }}>
            <button onClick={() => setStep(1)} style={{ padding: "14px 24px", background: "transparent", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#9BB5D4", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", fontFamily: "Georgia,serif" }}>← Retour</button>
            <button onClick={saveTables} disabled={saving || tables.every(t => !t.number.trim())} style={primaryBtn(saving || tables.every(t => !t.number.trim()))}>{saving ? "Génération des QR…" : "Générer les QR codes →"}</button>
          </div>
        </div>
      )}

      {/* ── STEP 3: STAFF ── */}
      {step === 3 && (
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: 400, marginBottom: "8px" }}>👥 Ajoutez votre équipe</h2>
          <p style={{ color: "#9BB5D4", fontSize: "14px", marginBottom: "28px" }}>Chefs de rang, cuisine, caisse — assignez chaque employé à une zone.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "20px" }}>
            {staff.map((s, i) => (
              <div key={i} style={{ background: "#0F1E35", border: "1px solid #1E3A5F", borderRadius: "2px", padding: "20px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                  <div><label style={lbl}>Nom</label><input style={inp} value={s.name} onChange={e => setStaff(st => st.map((ss, ii) => ii === i ? { ...ss, name: e.target.value } : ss))} placeholder="Ahmed Ben Ali" /></div>
                  <div><label style={lbl}>Email</label><input style={inp} type="email" value={s.email} onChange={e => setStaff(st => st.map((ss, ii) => ii === i ? { ...ss, email: e.target.value } : ss))} placeholder="ahmed@restaurant.com" /></div>
                  <div><label style={lbl}>Rôle</label>
                    <select style={{ ...inp, height: "42px" }} value={s.role} onChange={e => setStaff(st => st.map((ss, ii) => ii === i ? { ...ss, role: e.target.value } : ss))}>
                      {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  <div><label style={lbl}>Mot de passe</label><input style={inp} type="password" value={s.password} onChange={e => setStaff(st => st.map((ss, ii) => ii === i ? { ...ss, password: e.target.value } : ss))} placeholder="Minimum 8 car." /></div>
                  <div>
                    <label style={lbl}>Zones assignées</label>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                      {zones.map((z, zi) => {
                        const checked = s.zoneIdxs.includes(zi);
                        return (
                          <button key={zi} type="button" onClick={() => setStaff(st => st.map((ss, ii) => ii === i ? { ...ss, zoneIdxs: checked ? ss.zoneIdxs.filter(x => x !== zi) : [...ss.zoneIdxs, zi] } : ss))} style={{ padding: "6px 14px", background: checked ? "#C9A96222" : "transparent", border: `1px solid ${checked ? "#C9A962" : "#1E3A5F"}`, borderRadius: "999px", color: checked ? "#C9A962" : "#9BB5D4", fontSize: "12px", cursor: "pointer", fontFamily: "Georgia,serif" }}>
                            {z.name || `Zone ${zi + 1}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <button onClick={() => setStaff(st => st.filter((_, ii) => ii !== i))} style={{ marginTop: "12px", padding: "6px 14px", background: "transparent", border: "1px solid #E74C3C33", borderRadius: "2px", color: "#E74C3C", cursor: "pointer", fontSize: "12px", fontFamily: "Georgia,serif" }}>Retirer</button>
              </div>
            ))}
          </div>
          <button onClick={() => setStaff(st => [...st, { name: "", email: "", password: "", role: "WAITER", zoneIdxs: [] }])} style={addBtn}>+ Ajouter un employé</button>
          <div style={{ display: "flex", gap: "12px", marginTop: "32px" }}>
            <button onClick={() => setStep(2)} style={{ padding: "14px 24px", background: "transparent", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#9BB5D4", fontSize: "12px", letterSpacing: "3px", textTransform: "uppercase", cursor: "pointer", fontFamily: "Georgia,serif" }}>← Retour</button>
            <button onClick={saveStaff} disabled={saving} style={primaryBtn(saving)}>{saving ? "Sauvegarde…" : "Terminer →"}</button>
          </div>
          <button onClick={() => setStep(4)} style={{ marginTop: "12px", padding: "12px 24px", background: "transparent", border: "1px solid #1E3A5F", borderRadius: "2px", color: "#6B8AA8", fontSize: "12px", cursor: "pointer", fontFamily: "Georgia,serif" }}>Passer (configurer plus tard)</button>
        </div>
      )}

      {/* ── STEP 4: DONE ── */}
      {step === 4 && (
        <div style={{ textAlign: "center", paddingTop: "20px" }}>
          <div style={{ fontSize: "64px", marginBottom: "24px" }}>⚓</div>
          <h2 style={{ fontSize: "28px", fontWeight: 400, color: "#C9A962", marginBottom: "12px" }}>Configuration terminée !</h2>
          <p style={{ color: "#9BB5D4", fontSize: "15px", marginBottom: "36px", lineHeight: 1.6 }}>
            Votre restaurant est prêt.<br />Les QR codes de vos tables ont été générés.
          </p>
          {qrLinks.length > 0 && (
            <div style={{ background: "#0F1E35", border: "1px solid #1E3A5F", borderRadius: "2px", padding: "20px", marginBottom: "32px", textAlign: "left" }}>
              <p style={{ fontSize: "11px", letterSpacing: "3px", color: "#C9A962", textTransform: "uppercase", marginBottom: "16px" }}>QR Codes générés</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(120px,1fr))", gap: "12px" }}>
                {qrLinks.slice(0, 8).map((q, i) => (
                  <div key={i} style={{ textAlign: "center" }}>
                    <img src={q.qrCodeUrl} alt={q.table} style={{ width: "100px", height: "100px", display: "block", margin: "0 auto 6px", background: "#fff", borderRadius: "2px" }} />
                    <p style={{ fontSize: "11px", color: "#9BB5D4" }}>{q.table}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          <button onClick={() => router.push("/admin")} style={{ ...primaryBtn(), fontSize: "13px", letterSpacing: "4px" }}>
            Aller au tableau de bord →
          </button>
        </div>
      )}
    </div>
  );
}
