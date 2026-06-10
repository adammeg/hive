"use client";
import { useEffect, useState } from "react";

const C = { card: "#141422", border: "#1E1E38", indigo: "#6366F1", indigoLt: "#818CF8", text: "#F1F5F9", muted: "#94A3B8", faint: "#3A3A5C" };

interface FormState {
  name: string;
  tagline: string;
  description: string;
  currency: string;
  logo: string;
  primaryColor: string;
  accentColor: string;
  aiEnabled: boolean;
}

export default function SettingsPage() {
  const [form, setForm] = useState<FormState>({
    name: "", tagline: "", description: "", currency: "TND",
    logo: "", primaryColor: "#1B3A6B", accentColor: "#C9A962", aiEnabled: true,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/restaurant").then(r => r.json()).then(d => {
      if (!d?.name) return;
      setForm({
        name: d.name,
        tagline: d.tagline || "",
        description: d.description || "",
        currency: d.currency || "TND",
        logo: d.logo || "",
        primaryColor: d.brand?.primaryColor || "#1B3A6B",
        accentColor: d.brand?.accentColor || "#C9A962",
        aiEnabled: d.settings?.aiEnabled !== false,
      });
    });
  }, []);

  const save = async () => {
    setSaving(true); setSaved(false);
    const res = await fetch("/api/admin/restaurant", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        tagline: form.tagline,
        description: form.description,
        currency: form.currency,
        logo: form.logo,
        brand: { primaryColor: form.primaryColor, accentColor: form.accentColor },
        settings: { aiEnabled: form.aiEnabled },
      }),
    });
    if (res.ok) { setSaved(true); setTimeout(() => setSaved(false), 3000); }
    setSaving(false);
  };

  const inp: React.CSSProperties = { padding: "12px 14px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "8px", color: C.text, fontSize: "14px", fontFamily: "inherit", outline: "none", boxSizing: "border-box", width: "100%" };
  const lbl: React.CSSProperties = { display: "block", fontSize: "12px", fontWeight: 600, color: C.muted, marginBottom: "6px" };

  return (
    <div className="hive-page-padding" style={{ color: C.text, maxWidth: "640px" }}>
      <p style={{ fontSize: "11px", letterSpacing: "3px", color: C.indigoLt, textTransform: "uppercase", marginBottom: "8px" }}>Gestion</p>
      <h1 style={{ fontSize: "26px", fontWeight: 700, marginBottom: "32px" }}>Paramètres</h1>

      <div style={{ display: "flex", flexDirection: "column", gap: "20px", marginBottom: "32px" }}>
        <div><label style={lbl}>Nom du restaurant</label><input style={inp} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
        <div><label style={lbl}>Slogan</label><input style={inp} value={form.tagline} onChange={e => setForm(f => ({ ...f, tagline: e.target.value }))} placeholder="Cuisine méditerranéenne · Tunis" /></div>
        <div><label style={lbl}>Description</label><textarea style={{ ...inp, resize: "vertical", minHeight: "80px" }} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></div>
        <div><label style={lbl}>Devise</label>
          <select style={{ ...inp, height: "44px" }} value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}>
            {["TND", "EUR", "USD", "MAD", "DZD"].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div style={{ height: "1px", background: C.border, margin: "8px 0" }} />
        <p style={{ fontSize: "13px", fontWeight: 700, color: C.indigoLt }}>Apparence client (QR)</p>

        <div><label style={lbl}>Logo (URL image)</label>
          <input style={inp} value={form.logo} onChange={e => setForm(f => ({ ...f, logo: e.target.value }))} placeholder="https://votre-cdn.com/logo.png" />
          {form.logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={form.logo} alt="Aperçu logo" style={{ marginTop: "10px", width: "64px", height: "64px", borderRadius: "50%", objectFit: "cover", border: `2px solid ${C.border}` }} />
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
          <div><label style={lbl}>Couleur principale</label>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <input type="color" value={form.primaryColor} onChange={e => setForm(f => ({ ...f, primaryColor: e.target.value }))} style={{ width: "44px", height: "44px", border: "none", borderRadius: "8px", cursor: "pointer", background: "transparent" }} />
              <input style={inp} value={form.primaryColor} onChange={e => setForm(f => ({ ...f, primaryColor: e.target.value }))} />
            </div>
          </div>
          <div><label style={lbl}>Couleur accent</label>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <input type="color" value={form.accentColor} onChange={e => setForm(f => ({ ...f, accentColor: e.target.value }))} style={{ width: "44px", height: "44px", border: "none", borderRadius: "8px", cursor: "pointer", background: "transparent" }} />
              <input style={inp} value={form.accentColor} onChange={e => setForm(f => ({ ...f, accentColor: e.target.value }))} />
            </div>
          </div>
        </div>

        <label style={{ display: "flex", alignItems: "center", gap: "12px", cursor: "pointer", padding: "14px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "8px" }}>
          <input type="checkbox" checked={form.aiEnabled} onChange={e => setForm(f => ({ ...f, aiEnabled: e.target.checked }))} style={{ width: "18px", height: "18px", accentColor: C.indigo }} />
          <div>
            <p style={{ fontSize: "14px", fontWeight: 600, margin: 0 }}>Recommandation IA activée</p>
            <p style={{ fontSize: "12px", color: C.muted, margin: "2px 0 0" }}>Les clients peuvent obtenir un menu personnalisé par l&apos;IA</p>
          </div>
        </label>
      </div>

      {saved && <div style={{ background: "#10B98118", border: "1px solid #10B98144", borderRadius: "8px", padding: "12px 16px", marginBottom: "16px", color: "#10B981", fontSize: "13px" }}>✅ Paramètres sauvegardés.</div>}

      <button onClick={save} disabled={saving} style={{ padding: "14px 32px", background: saving ? C.card : `linear-gradient(135deg,${C.indigo},${C.indigoLt})`, border: "none", borderRadius: "10px", color: "#fff", fontSize: "14px", fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", fontFamily: "inherit" }}>
        {saving ? "Sauvegarde…" : "Enregistrer"}
      </button>
    </div>
  );
}
