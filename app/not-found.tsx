import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{
      minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center",
      padding: "32px 24px", background: "#08080F", color: "#F1F5F9",
      fontFamily: "'Segoe UI', system-ui, sans-serif", textAlign: "center",
    }}>
      <div style={{ maxWidth: 400 }}>
        <p style={{ fontSize: 72, fontWeight: 800, margin: "0 0 8px", background: "linear-gradient(135deg,#6366F1,#818CF8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>404</p>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: "0 0 10px" }}>Page introuvable</h1>
        <p style={{ fontSize: 14, color: "#94A3B8", marginBottom: 28, lineHeight: 1.55 }}>
          Cette page n&apos;existe pas ou a été déplacée.
        </p>
        <Link href="/" style={{
          display: "inline-block", padding: "14px 28px", borderRadius: 12, textDecoration: "none",
          background: "linear-gradient(135deg,#6366F1,#818CF8)", color: "#fff", fontSize: 14, fontWeight: 700,
        }}>Retour à l&apos;accueil</Link>
      </div>
    </div>
  );
}
