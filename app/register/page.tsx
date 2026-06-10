"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import HiveLogo from "@/components/hive-logo";
import { BRAND_DOMAIN, BRAND_NAME } from "@/lib/brand";

const C = { bg: "#08080F", surface: "#0E0E1A", card: "#141422", border: "#1E1E38", indigo: "#6366F1", indigoLt: "#818CF8", text: "#F1F5F9", muted: "#94A3B8", faint: "#3A3A5C" };

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", restaurantName: "", tagline: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));
  const slug = form.restaurantName.toLowerCase().trim().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, restaurantSlug: slug }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      router.push("/admin/setup");
    } catch { setError("Erreur de connexion."); }
    finally { setLoading(false); }
  };

  const STEPS_INFO = [
    { icon: "📄", text: "Importez votre menu PDF — l'IA parse tout" },
    { icon: "🗺️", text: "Créez vos zones et tables en 2 minutes" },
    { icon: "📱", text: "QR codes générés automatiquement" },
    { icon: "🔔", text: "Commandes live pour toute votre équipe" },
  ];

  return (
    <div className="hive-auth-page" style={{ background: C.bg, fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color: C.text }}>
      <div className="hive-auth-aside hive-hide-mobile" style={{ background: C.surface, borderRight: `1px solid ${C.border}`, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "40%", left: "50%", transform: "translateX(-50%)", width: "350px", height: "350px", background: `radial-gradient(ellipse,${C.indigo}22 0%,transparent 70%)`, pointerEvents: "none" }} />
        <div style={{ position: "relative", maxWidth: "360px" }}>
          <a href="/" style={{ display: "inline-block", textDecoration: "none", marginBottom: "40px" }}>
            <HiveLogo size={32} nameSize={20} />
          </a>
          <h2 style={{ fontSize: "26px", fontWeight: 800, letterSpacing: "-0.5px", marginBottom: "16px" }}>Votre restaurant numérique en 5 minutes</h2>
          <p style={{ fontSize: "14px", color: C.muted, lineHeight: 1.7, marginBottom: "32px" }}>Rejoignez des dizaines de restaurants qui gèrent leurs commandes, menu et équipe avec {BRAND_NAME}.</p>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {STEPS_INFO.map((s, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <div style={{ width: "40px", height: "40px", background: `${C.indigo}20`, border: `1px solid ${C.indigo}33`, borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0 }}>{s.icon}</div>
                <span style={{ fontSize: "14px", color: C.muted }}>{s.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div className="hive-auth-main" style={{ overflowY: "auto" }}>
        <div style={{ width: "100%", maxWidth: "460px" }}>
          <a href="/" style={{ display: "inline-block", textDecoration: "none", marginBottom: "40px" }}>
            <HiveLogo size={28} nameSize={17} />
          </a>

          <h1 style={{ fontSize: "26px", fontWeight: 800, letterSpacing: "-0.5px", marginBottom: "6px" }}>Créer votre restaurant</h1>
          <p style={{ fontSize: "14px", color: C.muted, marginBottom: "32px" }}>Gratuit · Aucune carte de crédit · Configuration en 5 min</p>

          <form onSubmit={submit}>
            <div className="hive-form-grid" style={{ marginBottom: "14px" }}>
              <div>
                <label style={lbl}>Votre nom</label>
                <input style={inp(C)} value={form.name} onChange={set("name")} placeholder="Ahmed Ben Ali" required />
              </div>
              <div>
                <label style={lbl}>Email</label>
                <input style={inp(C)} type="email" value={form.email} onChange={set("email")} placeholder="vous@email.com" required />
              </div>
            </div>
            <div style={{ marginBottom: "14px" }}>
              <label style={lbl}>Mot de passe</label>
              <input style={inp(C)} type="password" value={form.password} onChange={set("password")} placeholder="Minimum 8 caractères" required minLength={8} />
            </div>
            <div style={{ height: "1px", background: C.border, margin: "20px 0" }} />
            <div style={{ marginBottom: "14px" }}>
              <label style={lbl}>Nom du restaurant</label>
              <input style={inp(C)} value={form.restaurantName} onChange={set("restaurantName")} placeholder="Restaurant Le Basilic" required />
              {slug && <p style={{ fontSize: "11px", color: C.faint, marginTop: "6px" }}>→ {BRAND_DOMAIN}/<strong style={{ color: C.indigoLt }}>{slug}</strong></p>}
            </div>
            <div style={{ marginBottom: "28px" }}>
              <label style={lbl}>Slogan <span style={{ color: C.faint, fontWeight: 400 }}>(optionnel)</span></label>
              <input style={inp(C)} value={form.tagline} onChange={set("tagline")} placeholder="Cuisine méditerranéenne · Tunis" />
            </div>

            {error && <div style={{ background: "#EF444415", border: "1px solid #EF444433", borderRadius: "8px", padding: "11px 14px", marginBottom: "18px", fontSize: "13px", color: "#EF4444" }}>{error}</div>}

            <button type="submit" disabled={loading} style={{ width: "100%", padding: "14px", background: loading ? C.card : `linear-gradient(135deg,${C.indigo},${C.indigoLt})`, border: "none", borderRadius: "10px", color: loading ? C.faint : "#fff", fontSize: "15px", fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit", boxShadow: loading ? "none" : `0 4px 20px ${C.indigo}44` }}>
              {loading ? "Création…" : "Créer mon restaurant →"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: "24px", fontSize: "14px", color: C.muted }}>
            Déjà un compte ?{" "}
            <a href="/login" style={{ color: C.indigoLt, textDecoration: "none", fontWeight: 600 }}>Se connecter</a>
          </p>
        </div>
      </div>

      <style>{`input{outline:none} input::placeholder{color:${C.faint}}`}</style>
    </div>
  );
}

const lbl: React.CSSProperties = { display: "block", fontSize: "13px", fontWeight: 600, color: "#CBD5E1", marginBottom: "8px" };
const inp = (C: Record<string, string>): React.CSSProperties => ({ width: "100%", padding: "12px 16px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "10px", color: C.text, fontSize: "14px", fontFamily: "inherit", boxSizing: "border-box" });
