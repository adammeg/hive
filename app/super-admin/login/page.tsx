"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const C = { bg: "#08080F", surface: "#0E0E1A", card: "#141422", border: "#1E1E38", indigo: "#6366F1", indigoLt: "#818CF8", text: "#F1F5F9", muted: "#94A3B8", faint: "#3A3A5C", red: "#EF4444" };

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const res = await fetch("/api/super-auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      router.push("/super-admin");
    } catch { setError("Erreur de connexion."); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100dvh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "system-ui,sans-serif", color: C.text }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ width: 48, height: 48, margin: "0 auto 12px", background: `linear-gradient(135deg,${C.red},#F87171)`, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🛡️</div>
          <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 6 }}>Hive Platform</h1>
          <p style={{ fontSize: 13, color: C.muted }}>Super-administration</p>
        </div>

        <form onSubmit={submit} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 16, padding: 28 }}>
          <div style={{ marginBottom: 16 }}>
            <label style={lbl}>Email</label>
            <input style={inp} type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={lbl}>Mot de passe</label>
            <input style={inp} type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" />
          </div>
          {error && <p style={{ color: C.red, fontSize: 13, marginBottom: 16 }}>{error}</p>}
          <button type="submit" disabled={loading} style={{ width: "100%", padding: 14, border: "none", borderRadius: 10, background: loading ? C.surface : `linear-gradient(135deg,${C.red},#F87171)`, color: "#fff", fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", fontFamily: "inherit" }}>
            {loading ? "Connexion…" : "Accéder à la plateforme"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: 20, fontSize: 12, color: C.faint }}>
          <a href="/" style={{ color: C.muted, textDecoration: "none" }}>← Retour au site</a>
        </p>
      </div>
    </div>
  );
}

const lbl: React.CSSProperties = { display: "block", fontSize: 11, fontWeight: 600, color: C.muted, marginBottom: 6, letterSpacing: "0.05em", textTransform: "uppercase" };
const inp: React.CSSProperties = { width: "100%", padding: "12px 14px", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, fontSize: 14, fontFamily: "inherit", outline: "none", boxSizing: "border-box" };
