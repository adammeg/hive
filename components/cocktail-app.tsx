// @ts-nocheck
"use client";

import Image from "next/image";
import { useState } from "react";
import type { CocktailRecommendation } from "@/lib/cocktail";

const BRAND = {
  name: "Wet Flamingo",
  tagline: "Bar cocktails · tropiques & élégance",
  accent: "#FF6B9D",
  accentDark: "#D94F7A",
  teal: "#48CAE4",
};

const MOODS = [
  { label: "Détendu", emoji: "🌊", color: "#4A90D9" },
  { label: "Romantique", emoji: "🌹", color: "#C0392B" },
  { label: "Aventureux", emoji: "⚡", color: "#E67E22" },
  { label: "Festif", emoji: "🎉", color: "#F1C40F" },
  { label: "Mélancolique", emoji: "🌙", color: "#8E44AD" },
  { label: "Social", emoji: "🔥", color: "#E74C3C" },
  { label: "Douillet", emoji: "☕", color: "#795548" },
  { label: "Sauvage", emoji: "🌪️", color: "#1ABC9C" },
];

const SPIRITS = [
  { label: "Vodka", icon: "🧊" },
  { label: "Gin", icon: "🌿" },
  { label: "Rhum", icon: "🌴" },
  { label: "Tequila", icon: "🌵" },
  { label: "Whisky", icon: "🪵" },
  { label: "Aperol", icon: "🍊" },
  { label: "Sans alcool", icon: "💧" },
  { label: "Surprenez-moi", icon: "🎲" },
];

const SWEETNESS = ["Sucré", "Équilibré", "Sec"];
const SERVING = ["Sur glace", "Pur", "Mixé", "Pétillant"];

function BrandLogo({ compact = false }) {
  const width = compact ? 120 : 220;
  const height = compact ? 80 : 140;

  return (
    <Image
      src="/wet-logo.jpg"
      alt={BRAND.name}
      width={width}
      height={height}
      priority={!compact}
      style={{
        display: "block",
        margin: compact ? "0 auto 20px" : "0 auto 28px",
        maxWidth: compact ? "120px" : "220px",
        width: compact ? "45%" : "72%",
        height: "auto",
        filter: `drop-shadow(0 6px 28px ${BRAND.accent}44)`,
      }}
    />
  );
}

export default function CocktailApp() {
  const [step, setStep] = useState(0);
  const [mood, setMood] = useState<string | null>(null);
  const [spirit, setSpirit] = useState<string | null>(null);
  const [sweetness, setSweetness] = useState<string | null>(null);
  const [serving, setServing] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [cocktail, setCocktail] = useState<
    CocktailRecommendation | { error: true; message?: string } | null
  >(null);
  const [rating, setRating] = useState<"up" | "down" | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  const go = (next: number) => {
    setTransitioning(true);
    setTimeout(() => {
      setStep(next);
      setTransitioning(false);
    }, 300);
  };

  const reset = () => {
    setMood(null);
    setSpirit(null);
    setSweetness(null);
    setServing(null);
    setCocktail(null);
    setRating(null);
    go(0);
  };

  const generate = async () => {
    go(4);
    setLoading(true);
    setCocktail(null);
    setRating(null);

    try {
      const res = await fetch("/api/cocktail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mood, spirit, sweetness, serving }),
      });

      const data = await res.json();

      if (!res.ok) {
        console.error("[cocktail]", data?.error ?? res.status);
        setCocktail({ error: true, message: data?.error });
        return;
      }

      setCocktail(data as CocktailRecommendation);
    } catch {
      setCocktail({ error: true });
    }
    setLoading(false);
  };

  const accent = BRAND.accent;
  const moodColor = mood ? MOODS.find((m) => m.label === mood)?.color : accent;

  const styles = {
    app: {
      minHeight: "100vh",
      background: "linear-gradient(165deg, #0A1218 0%, #0D0B10 45%, #120A14 100%)",
      fontFamily: "'Georgia', 'Times New Roman', serif",
      color: "#F5EDD8",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px 16px",
      position: "relative",
      overflow: "hidden",
    },
    noise: {
      position: "fixed",
      inset: 0,
      zIndex: 0,
      backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E")`,
      opacity: 0.4,
      pointerEvents: "none",
    },
    glow: {
      position: "fixed",
      top: "15%",
      left: "50%",
      transform: "translateX(-50%)",
      width: "520px",
      height: "320px",
      background: `radial-gradient(ellipse, ${moodColor}28 0%, ${BRAND.accent}12 40%, transparent 70%)`,
      transition: "background 1s ease",
      pointerEvents: "none",
      zIndex: 0,
      filter: "blur(40px)",
    },
    container: {
      position: "relative",
      zIndex: 1,
      width: "100%",
      maxWidth: "480px",
      opacity: transitioning ? 0 : 1,
      transform: transitioning ? "translateY(10px)" : "translateY(0)",
      transition: "opacity 0.3s ease, transform 0.3s ease",
    },
    brandTag: {
      textAlign: "center",
      marginBottom: "8px",
      fontSize: "10px",
      letterSpacing: "5px",
      color: BRAND.teal,
      textTransform: "uppercase",
    },
    title: {
      textAlign: "center",
      fontSize: "clamp(28px, 7vw, 48px)",
      fontWeight: "400",
      color: "#F5EDD8",
      lineHeight: 1.15,
      marginBottom: "8px",
      fontStyle: "italic",
    },
    subtitle: {
      textAlign: "center",
      fontSize: "15px",
      color: "#A89070",
      marginBottom: "40px",
      lineHeight: 1.6,
    },
    cta: {
      display: "block",
      width: "100%",
      padding: "18px",
      background: `linear-gradient(135deg, ${BRAND.accent}, ${BRAND.accentDark})`,
      border: "none",
      borderRadius: "2px",
      color: "#0D0B08",
      fontSize: "13px",
      letterSpacing: "4px",
      textTransform: "uppercase",
      cursor: "pointer",
      fontFamily: "inherit",
      fontWeight: "700",
      transition: "opacity 0.2s",
    },
    stepLabel: {
      fontSize: "10px",
      letterSpacing: "5px",
      color: accent,
      textTransform: "uppercase",
      marginBottom: "12px",
    },
    stepTitle: {
      fontSize: "clamp(22px, 6vw, 32px)",
      fontWeight: "400",
      fontStyle: "italic",
      marginBottom: "32px",
      lineHeight: 1.2,
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "10px",
      marginBottom: "32px",
    },
    card: (selected: boolean, cardAccent: string) => ({
      padding: "16px 12px",
      background: selected ? `${cardAccent}22` : "#1A1518",
      border: `1px solid ${selected ? cardAccent : "#2A2218"}`,
      borderRadius: "2px",
      cursor: "pointer",
      textAlign: "center",
      transition: "all 0.2s",
      transform: selected ? "scale(1.02)" : "scale(1)",
    }),
    cardEmoji: { fontSize: "24px", display: "block", marginBottom: "6px" },
    cardLabel: (selected: boolean, cardAccent: string) => ({
      fontSize: "13px",
      color: selected ? cardAccent : "#A89070",
      letterSpacing: "1px",
    }),
    row: {
      display: "flex",
      gap: "8px",
      flexWrap: "wrap",
      marginBottom: "24px",
    },
    pill: (selected: boolean) => ({
      padding: "10px 18px",
      border: `1px solid ${selected ? accent : "#2A2218"}`,
      background: selected ? `${accent}22` : "#1A1518",
      borderRadius: "999px",
      cursor: "pointer",
      fontSize: "13px",
      color: selected ? accent : "#A89070",
      transition: "all 0.2s",
      fontFamily: "inherit",
    }),
    nav: {
      display: "flex",
      gap: "12px",
      alignItems: "center",
    },
    nextBtn: (disabled: boolean) => ({
      flex: 1,
      padding: "16px",
      background: disabled ? "#1A1518" : `linear-gradient(135deg, ${BRAND.accent}, ${BRAND.accentDark})`,
      border: `1px solid ${disabled ? "#2A2218" : "transparent"}`,
      borderRadius: "2px",
      color: disabled ? "#3A3228" : "#0D0B08",
      fontSize: "12px",
      letterSpacing: "3px",
      textTransform: "uppercase",
      cursor: disabled ? "not-allowed" : "pointer",
      fontFamily: "inherit",
      fontWeight: "700",
      transition: "all 0.2s",
    }),
    backBtn: {
      padding: "16px 20px",
      background: "transparent",
      border: "1px solid #2A2218",
      borderRadius: "2px",
      color: "#A89070",
      fontSize: "12px",
      cursor: "pointer",
      fontFamily: "inherit",
    },
    divider: {
      height: "1px",
      background: "linear-gradient(to right, transparent, #2A2218, transparent)",
      margin: "32px 0",
    },
    cocktailCard: {
      background: "#120F12",
      border: `1px solid ${accent}33`,
      borderRadius: "2px",
      padding: "32px 24px",
      marginBottom: "24px",
    },
    cocktailEmoji: {
      fontSize: "48px",
      display: "block",
      textAlign: "center",
      marginBottom: "16px",
    },
    cocktailName: {
      fontSize: "clamp(24px, 6vw, 36px)",
      fontStyle: "italic",
      textAlign: "center",
      marginBottom: "6px",
      color: "#F5EDD8",
    },
    cocktailTagline: {
      fontSize: "13px",
      color: "#A89070",
      textAlign: "center",
      fontStyle: "italic",
      marginBottom: "24px",
      lineHeight: 1.6,
    },
    moodBadge: {
      display: "inline-block",
      padding: "6px 14px",
      border: `1px solid ${moodColor}55`,
      background: `${moodColor}11`,
      color: moodColor,
      borderRadius: "999px",
      fontSize: "11px",
      letterSpacing: "2px",
      textTransform: "uppercase",
      marginBottom: "20px",
    },
    moodMatchText: {
      fontSize: "14px",
      color: "#E8B8C8",
      lineHeight: 1.7,
      fontStyle: "italic",
      marginBottom: "24px",
      padding: "16px",
      background: "#1A1518",
      borderLeft: `3px solid ${moodColor}`,
    },
    sectionTitle: {
      fontSize: "10px",
      letterSpacing: "4px",
      color: accent,
      textTransform: "uppercase",
      marginBottom: "12px",
      marginTop: "20px",
    },
    ingredient: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      padding: "8px 0",
      borderBottom: "1px solid #1A1510",
      fontSize: "14px",
      color: "#D5C5A5",
    },
    dot: {
      width: "4px",
      height: "4px",
      borderRadius: "50%",
      background: accent,
      flexShrink: 0,
    },
    stepRow: {
      display: "flex",
      gap: "12px",
      marginBottom: "10px",
      fontSize: "14px",
      color: "#A89070",
      lineHeight: 1.6,
    },
    stepNum: {
      color: accent,
      fontStyle: "italic",
      flexShrink: 0,
      fontSize: "13px",
    },
    glass: {
      display: "flex",
      gap: "16px",
      marginTop: "20px",
      padding: "12px",
      background: "#1A1518",
      borderRadius: "2px",
      fontSize: "13px",
      flexWrap: "wrap",
    },
    glassItem: { color: "#A89070" },
    glassVal: { color: "#D5C5A5" },
    ratingRow: {
      display: "flex",
      gap: "12px",
      marginTop: "8px",
    },
    rateBtn: (active: boolean, positive: boolean) => ({
      flex: 1,
      padding: "14px",
      background: active ? (positive ? "#1A3A1A" : "#3A1A1A") : "#1A1518",
      border: `1px solid ${active ? (positive ? "#2A6A2A" : "#6A2A2A") : "#2A2218"}`,
      borderRadius: "2px",
      color: active ? (positive ? "#4CAF50" : "#E74C3C") : "#A89070",
      fontSize: "18px",
      cursor: "pointer",
      transition: "all 0.2s",
    }),
    regenerateBtn: {
      width: "100%",
      padding: "16px",
      background: "transparent",
      border: "1px solid #2A2218",
      borderRadius: "2px",
      color: "#A89070",
      fontSize: "12px",
      letterSpacing: "3px",
      textTransform: "uppercase",
      cursor: "pointer",
      fontFamily: "inherit",
      marginBottom: "10px",
      transition: "all 0.2s",
    },
    loader: {
      textAlign: "center",
      padding: "60px 0",
    },
    loaderText: {
      fontSize: "14px",
      color: "#A89070",
      fontStyle: "italic",
      animation: "pulse 2s ease-in-out infinite",
    },
  };

  return (
    <div style={styles.app} lang="fr">
      <div style={styles.noise} />
      <div style={styles.glow} />

      <div style={styles.container}>
        {step === 0 && (
          <div style={{ animation: "fadeUp 0.6s ease" }}>
            <BrandLogo />
            <p style={styles.brandTag}>{BRAND.tagline}</p>
            <h1 style={styles.title}>
              Dites-nous comment
              <br />
              vous vous sentez.
            </h1>
            <p style={styles.subtitle}>
              Nous créerons le cocktail parfait
              <br />
              pour votre moment au bar.
            </p>
            <button type="button" style={styles.cta} onClick={() => go(1)}>
              Commencer
            </button>
          </div>
        )}

        {step === 1 && (
          <div style={{ animation: "fadeUp 0.4s ease" }}>
            <BrandLogo compact />
            <p style={styles.stepLabel}>Étape 1 sur 3</p>
            <h2 style={styles.stepTitle}>
              Quelle est votre humeur
              <br />
              en ce moment ?
            </h2>
            <div style={styles.grid}>
              {MOODS.map((m) => (
                <div
                  key={m.label}
                  style={styles.card(mood === m.label, m.color)}
                  onClick={() => setMood(m.label)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && setMood(m.label)}
                >
                  <span style={styles.cardEmoji}>{m.emoji}</span>
                  <span style={styles.cardLabel(mood === m.label, m.color)}>{m.label}</span>
                </div>
              ))}
            </div>
            <div style={styles.nav}>
              <button type="button" style={styles.backBtn} onClick={() => go(0)}>
                ←
              </button>
              <button type="button" style={styles.nextBtn(!mood)} onClick={() => mood && go(2)}>
                Suivant →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ animation: "fadeUp 0.4s ease" }}>
            <BrandLogo compact />
            <p style={styles.stepLabel}>Étape 2 sur 3</p>
            <h2 style={styles.stepTitle}>
              Votre spiritueux
              <br />
              de prédilection ?
            </h2>
            <div style={styles.grid}>
              {SPIRITS.map((s) => (
                <div
                  key={s.label}
                  style={styles.card(spirit === s.label, accent)}
                  onClick={() => setSpirit(s.label)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && setSpirit(s.label)}
                >
                  <span style={styles.cardEmoji}>{s.icon}</span>
                  <span style={styles.cardLabel(spirit === s.label, accent)}>{s.label}</span>
                </div>
              ))}
            </div>
            <div style={styles.nav}>
              <button type="button" style={styles.backBtn} onClick={() => go(1)}>
                ←
              </button>
              <button type="button" style={styles.nextBtn(!spirit)} onClick={() => spirit && go(3)}>
                Suivant →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div style={{ animation: "fadeUp 0.4s ease" }}>
            <BrandLogo compact />
            <p style={styles.stepLabel}>Étape 3 sur 3</p>
            <h2 style={styles.stepTitle}>
              Dernières touches
              <br />
              <span style={{ fontSize: "0.6em", color: "#A89070", fontStyle: "normal" }}>
                (facultatif)
              </span>
            </h2>

            <p style={{ ...styles.sectionTitle, marginTop: 0 }}>Profil sucré</p>
            <div style={styles.row}>
              {SWEETNESS.map((s) => (
                <button
                  key={s}
                  type="button"
                  style={styles.pill(sweetness === s)}
                  onClick={() => setSweetness(sweetness === s ? null : s)}
                >
                  {s}
                </button>
              ))}
            </div>

            <p style={styles.sectionTitle}>Style de service</p>
            <div style={styles.row}>
              {SERVING.map((s) => (
                <button
                  key={s}
                  type="button"
                  style={styles.pill(serving === s)}
                  onClick={() => setServing(serving === s ? null : s)}
                >
                  {s}
                </button>
              ))}
            </div>

            <div style={styles.divider} />
            <div style={styles.nav}>
              <button type="button" style={styles.backBtn} onClick={() => go(2)}>
                ←
              </button>
              <button type="button" style={styles.nextBtn(false)} onClick={generate}>
                Révéler mon cocktail
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div style={{ animation: "fadeUp 0.4s ease" }}>
            <BrandLogo compact />
            {loading ? (
              <div style={styles.loader}>
                <div style={{ fontSize: "48px", marginBottom: "24px", animation: "pulse 2s infinite" }}>
                  🦩
                </div>
                <p style={styles.loaderText}>Le Wet Flamingo prépare votre cocktail…</p>
              </div>
            ) : cocktail?.error ? (
              <div style={{ textAlign: "center", padding: "40px 0" }}>
                <p style={{ color: "#E74C3C", marginBottom: "12px" }}>
                  Une erreur s'est produite. Veuillez réessayer.
                </p>
                {cocktail.message && (
                  <p
                    style={{
                      color: "#A89070",
                      fontSize: "12px",
                      marginBottom: "20px",
                      lineHeight: 1.5,
                      padding: "0 8px",
                    }}
                  >
                    {cocktail.message}
                  </p>
                )}
                <button type="button" style={styles.regenerateBtn} onClick={generate}>
                  Réessayer
                </button>
              </div>
            ) : cocktail ? (
              <>
                <div style={styles.cocktailCard}>
                  <span style={styles.cocktailEmoji}>{cocktail.emoji}</span>
                  <h2 style={styles.cocktailName}>{cocktail.name}</h2>
                  <p style={styles.cocktailTagline}>{cocktail.tagline}</p>

                  <div style={{ textAlign: "center", marginBottom: "16px" }}>
                    <span style={styles.moodBadge}>
                      {mood} · {spirit}
                    </span>
                  </div>

                  <p style={styles.moodMatchText}>{cocktail.moodMatch}</p>

                  <p style={styles.sectionTitle}>Ingrédients</p>
                  {cocktail.ingredients?.map((ing, i) => (
                    <div key={i} style={styles.ingredient}>
                      <div style={styles.dot} />
                      {ing}
                    </div>
                  ))}

                  <p style={styles.sectionTitle}>Préparation</p>
                  {cocktail.steps?.map((s, i) => (
                    <div key={i} style={styles.stepRow}>
                      <span style={styles.stepNum}>{i + 1}.</span>
                      <span>{s}</span>
                    </div>
                  ))}

                  <div style={styles.glass}>
                    <div style={styles.glassItem}>
                      Verre : <span style={styles.glassVal}>{cocktail.glassType}</span>
                    </div>
                    <div style={styles.glassItem}>
                      Garniture : <span style={styles.glassVal}>{cocktail.garnish}</span>
                    </div>
                  </div>
                </div>

                <p style={{ ...styles.sectionTitle, textAlign: "center" }}>Notez cette recommandation</p>
                <div style={styles.ratingRow}>
                  <button type="button" style={styles.rateBtn(rating === "up", true)} onClick={() => setRating("up")}>
                    👍
                  </button>
                  <button type="button" style={styles.rateBtn(rating === "down", false)} onClick={() => setRating("down")}>
                    👎
                  </button>
                </div>
                {rating && (
                  <p
                    style={{
                      textAlign: "center",
                      color: "#A89070",
                      fontSize: "13px",
                      fontStyle: "italic",
                      marginTop: "12px",
                    }}
                  >
                    {rating === "up"
                      ? "Ravi que ça vous plaise ! Santé 🥂"
                      : "Merci pour votre retour — essayons autre chose."}
                  </p>
                )}

                <div style={{ marginTop: "24px" }}>
                  <button type="button" style={styles.regenerateBtn} onClick={generate}>
                    ↺ Un autre cocktail
                  </button>
                  <button
                    type="button"
                    style={{ ...styles.regenerateBtn, color: accent, borderColor: `${accent}33` }}
                    onClick={reset}
                  >
                    Recommencer
                  </button>
                </div>
              </>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
