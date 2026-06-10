"use client";

interface Props {
  title?: string;
  message?: string;
  reset?: () => void;
  homeHref?: string;
  homeLabel?: string;
  variant?: "default" | "admin" | "customer";
}

const VARIANTS = {
  default: { bg: "#08080F", accent: "#6366F1", accentLt: "#818CF8", text: "#F1F5F9", muted: "#94A3B8" },
  admin:   { bg: "#08080F", accent: "#6366F1", accentLt: "#818CF8", text: "#F1F5F9", muted: "#94A3B8" },
  customer:{ bg: "#070B14", accent: "#C9A962", accentLt: "#E8D5A3", text: "#F1F5F9", muted: "#94A3B8" },
};

export default function ErrorFallback({
  title = "Une erreur est survenue",
  message = "Quelque chose s'est mal passé. Réessayez ou revenez à l'accueil.",
  reset,
  homeHref = "/",
  homeLabel = "Retour à l'accueil",
  variant = "default",
}: Props) {
  const c = VARIANTS[variant];

  return (
    <div style={{
      minHeight: "100dvh", display: "flex", alignItems: "center", justifyContent: "center",
      padding: "32px 24px", background: c.bg, color: c.text,
      fontFamily: "'Segoe UI', system-ui, sans-serif",
    }}>
      <div style={{ maxWidth: 400, width: "100%", textAlign: "center" }}>
        <div style={{
          width: 64, height: 64, borderRadius: 18, margin: "0 auto 20px",
          background: `${c.accent}22`, border: `1px solid ${c.accent}44`,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28,
        }}>⚠️</div>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: "0 0 10px" }}>{title}</h1>
        <p style={{ fontSize: 14, color: c.muted, lineHeight: 1.55, margin: "0 0 28px" }}>{message}</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {reset && (
            <button type="button" onClick={reset} style={{
              padding: "14px 24px", borderRadius: 12, border: "none", cursor: "pointer",
              background: `linear-gradient(135deg, ${c.accent}, ${c.accentLt})`,
              color: "#fff", fontSize: 14, fontWeight: 700,
            }}>Réessayer</button>
          )}
          <a href={homeHref} style={{
            padding: "14px 24px", borderRadius: 12, textDecoration: "none",
            border: `1px solid ${c.accent}44`, color: c.accentLt, fontSize: 14, fontWeight: 600,
          }}>{homeLabel}</a>
        </div>
      </div>
    </div>
  );
}
