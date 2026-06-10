"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import HiveLogo from "@/components/hive-logo";

const C = { bg: "#08080F", surface: "#0E0E1A", card: "#141422", border: "#1E1E38", indigo: "#6366F1", indigoLt: "#818CF8", text: "#F1F5F9", muted: "#94A3B8", faint: "#3A3A5C" };

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      router.push("/admin");
    } catch { setError("Erreur de connexion."); }
    finally { setLoading(false); }
  };

  return (
    <div className="hive-auth-page" style={{ background: C.bg, fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", color: C.text }}>
      <div className="hive-auth-main">
        <div style={{ width: "100%", maxWidth: "380px" }}>
          <a href="/" style={{ display: "inline-block", textDecoration: "none", marginBottom: "48px" }}>
            <HiveLogo size={32} nameSize={20} />
          </a>

          <h1 style={{ fontSize: "28px", fontWeight: 800, letterSpacing: "-0.5px", marginBottom: "8px" }}>Bon retour 👋</h1>
          <p style={{ fontSize: "14px", color: C.muted, marginBottom: "36px" }}>Connectez-vous à votre espace restaurant.</p>

          <form onSubmit={submit}>
            <div style={{ marginBottom: "18px" }}>
              <label style={lbl}>Email</label>
              <input style={inp(C)} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="owner@restaurant.com" required autoComplete="email" />
            </div>
            <div style={{ marginBottom: "28px" }}>
              <label style={lbl}>Mot de passe</label>
              <input style={inp(C)} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required autoComplete="current-password" />
            </div>
            {error && <div style={{ background: "#EF444415", border: "1px solid #EF444433", borderRadius: "8px", padding: "11px 14px", marginBottom: "18px", fontSize: "13px", color: "#EF4444" }}>{error}</div>}
            <button type="submit" disabled={loading} style={{ width: "100%", padding: "14px", background: loading ? C.card : `linear-gradient(135deg,${C.indigo},${C.indigoLt})`, border: "none", borderRadius: "10px", color: loading ? C.faint : "#fff", fontSize: "15px", fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", transition: "opacity 0.2s", fontFamily: "inherit", boxShadow: loading ? "none" : `0 4px 20px ${C.indigo}44` }}>
              {loading ? "Connexion…" : "Se connecter →"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: "28px", fontSize: "14px", color: C.muted }}>
            Pas encore de compte ?{" "}
            <a href="/register" style={{ color: C.indigoLt, textDecoration: "none", fontWeight: 600 }}>Créer mon restaurant</a>
          </p>
        </div>
      </div>

      <div className="hive-auth-aside" style={{ background: C.surface, borderLeft: `1px solid ${C.border}`, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "30%", left: "50%", transform: "translateX(-50%)", width: "400px", height: "300px", background: `radial-gradient(ellipse,${C.indigo}22 0%,transparent 70%)`, pointerEvents: "none" }} />
        <div style={{ position: "relative", maxWidth: "400px", textAlign: "center" }}>
          <div style={{ fontSize: "56px", marginBottom: "20px" }}>🍽️</div>
          <h2 style={{ fontSize: "24px", fontWeight: 800, letterSpacing: "-0.5px", marginBottom: "12px" }}>Gérez votre restaurant<br />depuis partout</h2>
          <p style={{ fontSize: "15px", color: C.muted, lineHeight: 1.7 }}>Commandes en temps réel, menu digital, QR codes, recommandation IA — tout en un.</p>
          <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginTop: "28px", flexWrap: "wrap" }}>
            {["Menu IA", "QR Tables", "Orders live", "Multi-zones"].map(tag => (
              <span key={tag} style={{ fontSize: "12px", background: `${C.indigo}20`, border: `1px solid ${C.indigo}33`, color: C.indigoLt, padding: "6px 14px", borderRadius: "999px" }}>{tag}</span>
            ))}
          </div>
        </div>
      </div>

      <style>{`*{margin:0;padding:0;box-sizing:border-box} input{outline:none} input::placeholder{color:${C.faint}}`}</style>
    </div>
  );
}

const lbl: React.CSSProperties = { display: "block", fontSize: "13px", fontWeight: 600, color: "#CBD5E1", marginBottom: "8px" };
const inp = (C: Record<string, string>): React.CSSProperties => ({ width: "100%", padding: "13px 16px", background: C.card, border: `1px solid ${C.border}`, borderRadius: "10px", color: C.text, fontSize: "14px", fontFamily: "inherit", boxSizing: "border-box" });
