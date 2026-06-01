// @ts-nocheck
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { DinnerRecommendation } from "@/lib/dinner";
import { RESTAURANT } from "@/lib/menu";

const BRAND = {
  name: RESTAURANT.name,
  tagline: RESTAURANT.tagline,
  navy: "#1B3A6B",
  blue: "#3D6BAA",
  lightBlue: "#5B8FD4",
  cream: "#F4F7FB",
  gold: "#C9A962",
};

const OCCASIONS = [
  { label: "Romantique", emoji: "🌅", color: "#8B4A6B" },
  { label: "Célébration", emoji: "🥂", color: "#C9A962" },
  { label: "Détente", emoji: "🌊", color: "#3D6BAA" },
  { label: "Découverte", emoji: "🧭", color: "#2E7D6E" },
  { label: "Famille", emoji: "👨‍👩‍👧", color: "#5B7FA6" },
  { label: "Affaires", emoji: "⚓", color: "#1B3A6B" },
  { label: "Entre amis", emoji: "🎉", color: "#D4854A" },
  { label: "Soirée mer", emoji: "🐟", color: "#2A6B8C" },
];

const CRAVINGS = [
  { label: "Fruits de mer", icon: "🦐" },
  { label: "Pâtes fraîches", icon: "🍝" },
  { label: "Viande", icon: "🥩" },
  { label: "Tunisien", icon: "🇹🇳" },
  { label: "Léger & frais", icon: "🥗" },
  { label: "Gourmand", icon: "✨" },
  { label: "Tradition", icon: "🏛️" },
  { label: "Surprenez-moi", icon: "🎲" },
];

const TABLE_SIZES = [
  { value: 1, label: "1", emoji: "👤" },
  { value: 2, label: "2", emoji: "👥" },
  { value: 3, label: "3", emoji: "👥" },
  { value: 4, label: "4", emoji: "🍽️" },
  { value: 5, label: "5", emoji: "🍽️" },
  { value: 6, label: "6", emoji: "🎉" },
  { value: 7, label: "7", emoji: "🎉" },
  { value: 8, label: "8+", emoji: "🥂" },
];

const BUDGETS = ["Économique", "Modéré", "Généreux", "Sans limite"];
const DIETARY = ["Aucune", "Peu épicé", "Léger", "Végétarien possible"];

const LOADING_STEPS = [
  { threshold: 0, text: "Analyse de votre table…" },
  { threshold: 18, text: "Sélection des entrées…" },
  { threshold: 38, text: "Composition des plats…" },
  { threshold: 58, text: "Choix des desserts…" },
  { threshold: 75, text: "Accords mets & alcools…" },
  { threshold: 90, text: "Finalisation du menu…" },
];

function loadingMessage(progress: number): string {
  return (
    [...LOADING_STEPS].reverse().find((s) => progress >= s.threshold)?.text ??
    LOADING_STEPS[0].text
  );
}

function BrandLogo({ compact = false }) {
  const width = compact ? 100 : 180;
  const height = compact ? 100 : 180;

  return (
    <Image
      src="/casino-logo.jpg"
      alt={BRAND.name}
      width={width}
      height={height}
      priority={!compact}
      style={{
        display: "block",
        margin: compact ? "0 auto 20px" : "0 auto 24px",
        maxWidth: compact ? "100px" : "180px",
        width: compact ? "42%" : "65%",
        height: "auto",
        filter: "drop-shadow(0 8px 32px rgba(27, 58, 107, 0.45))",
        borderRadius: "50%",
      }}
    />
  );
}

export default function DinnerApp() {
  const [step, setStep] = useState(0);
  const [partySize, setPartySize] = useState<number | null>(null);
  const [occasion, setOccasion] = useState<string | null>(null);
  const [craving, setCraving] = useState<string | null>(null);
  const [budget, setBudget] = useState<string | null>(null);
  const [dietary, setDietary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dinner, setDinner] = useState<
    DinnerRecommendation | { error: true; message?: string } | null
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
    setPartySize(null);
    setOccasion(null);
    setCraving(null);
    setBudget(null);
    setDietary(null);
    setDinner(null);
    setRating(null);
    go(0);
  };

  useEffect(() => {
    if (!loading) return;

    const tick = setInterval(() => {
      setProgress((p) => {
        if (p >= 92) return p;
        const increment = p < 40 ? 2.5 + Math.random() * 2 : 0.8 + Math.random() * 1.2;
        return Math.min(92, p + increment);
      });
    }, 200);

    return () => clearInterval(tick);
  }, [loading]);

  const generate = async () => {
    go(5);
    setLoading(true);
    setProgress(0);
    setDinner(null);
    setRating(null);

    try {
      const res = await fetch("/api/dinner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partySize, occasion, craving, budget, dietary }),
      });

      const data = await res.json();

      if (!res.ok) {
        setDinner({ error: true, message: data?.error });
      } else {
        setDinner(data as DinnerRecommendation);
      }
    } catch {
      setDinner({ error: true });
    }

    setProgress(100);
    await new Promise((r) => setTimeout(r, 450));
    setLoading(false);
  };

  const accent = BRAND.lightBlue;
  const occasionColor = occasion
    ? OCCASIONS.find((o) => o.label === occasion)?.color
    : BRAND.blue;

  const styles = {
    app: {
      minHeight: "100vh",
      background: `linear-gradient(165deg, #0A1628 0%, ${BRAND.navy} 40%, #0D1F3C 100%)`,
      fontFamily: "'Georgia', 'Times New Roman', serif",
      color: BRAND.cream,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px 16px",
      position: "relative",
      overflow: "hidden",
    },
    waves: {
      position: "fixed",
      bottom: 0,
      left: 0,
      right: 0,
      height: "120px",
      background: `linear-gradient(to top, ${BRAND.blue}18, transparent)`,
      pointerEvents: "none",
      zIndex: 0,
    },
    glow: {
      position: "fixed",
      top: "12%",
      left: "50%",
      transform: "translateX(-50%)",
      width: "520px",
      height: "320px",
      background: `radial-gradient(ellipse, ${occasionColor}30 0%, ${BRAND.blue}15 45%, transparent 70%)`,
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
      letterSpacing: "4px",
      color: BRAND.gold,
      textTransform: "uppercase",
    },
    title: {
      textAlign: "center",
      fontSize: "clamp(26px, 6.5vw, 44px)",
      fontWeight: "400",
      color: BRAND.cream,
      lineHeight: 1.2,
      marginBottom: "8px",
      fontStyle: "italic",
    },
    subtitle: {
      textAlign: "center",
      fontSize: "15px",
      color: "#9BB5D4",
      marginBottom: "36px",
      lineHeight: 1.65,
    },
    cta: {
      display: "block",
      width: "100%",
      padding: "18px",
      background: `linear-gradient(135deg, ${BRAND.blue}, ${BRAND.navy})`,
      border: `1px solid ${BRAND.lightBlue}55`,
      borderRadius: "2px",
      color: BRAND.cream,
      fontSize: "13px",
      letterSpacing: "4px",
      textTransform: "uppercase",
      cursor: "pointer",
      fontFamily: "inherit",
      fontWeight: "700",
    },
    stepLabel: {
      fontSize: "10px",
      letterSpacing: "5px",
      color: BRAND.gold,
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
      background: selected ? `${cardAccent}22` : "#0F1E35",
      border: `1px solid ${selected ? cardAccent : "#1E3A5F"}`,
      borderRadius: "2px",
      cursor: "pointer",
      textAlign: "center",
      transition: "all 0.2s",
      transform: selected ? "scale(1.02)" : "scale(1)",
    }),
    cardEmoji: { fontSize: "24px", display: "block", marginBottom: "6px" },
    cardLabel: (selected: boolean, cardAccent: string) => ({
      fontSize: "13px",
      color: selected ? cardAccent : "#9BB5D4",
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
      border: `1px solid ${selected ? accent : "#1E3A5F"}`,
      background: selected ? `${accent}22` : "#0F1E35",
      borderRadius: "999px",
      cursor: "pointer",
      fontSize: "13px",
      color: selected ? accent : "#9BB5D4",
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
      background: disabled ? "#0F1E35" : `linear-gradient(135deg, ${BRAND.blue}, ${BRAND.navy})`,
      border: `1px solid ${disabled ? "#1E3A5F" : `${BRAND.lightBlue}55`}`,
      borderRadius: "2px",
      color: disabled ? "#3A5278" : BRAND.cream,
      fontSize: "12px",
      letterSpacing: "3px",
      textTransform: "uppercase",
      cursor: disabled ? "not-allowed" : "pointer",
      fontFamily: "inherit",
      fontWeight: "700",
    }),
    backBtn: {
      padding: "16px 20px",
      background: "transparent",
      border: "1px solid #1E3A5F",
      borderRadius: "2px",
      color: "#9BB5D4",
      fontSize: "12px",
      cursor: "pointer",
      fontFamily: "inherit",
    },
    divider: {
      height: "1px",
      background: "linear-gradient(to right, transparent, #1E3A5F, transparent)",
      margin: "32px 0",
    },
    menuCard: {
      background: "#0A1628",
      border: `1px solid ${BRAND.blue}44`,
      borderRadius: "2px",
      padding: "32px 24px",
      marginBottom: "24px",
    },
    menuEmoji: {
      fontSize: "48px",
      display: "block",
      textAlign: "center",
      marginBottom: "16px",
    },
    menuName: {
      fontSize: "clamp(24px, 6vw, 36px)",
      fontStyle: "italic",
      textAlign: "center",
      marginBottom: "6px",
      color: BRAND.cream,
    },
    menuTagline: {
      fontSize: "13px",
      color: "#9BB5D4",
      textAlign: "center",
      fontStyle: "italic",
      marginBottom: "24px",
      lineHeight: 1.6,
    },
    occasionBadge: {
      display: "inline-block",
      padding: "6px 14px",
      border: `1px solid ${occasionColor}55`,
      background: `${occasionColor}11`,
      color: occasionColor,
      borderRadius: "999px",
      fontSize: "11px",
      letterSpacing: "2px",
      textTransform: "uppercase",
      marginBottom: "20px",
    },
    matchText: {
      fontSize: "14px",
      color: "#B8D4F0",
      lineHeight: 1.7,
      fontStyle: "italic",
      marginBottom: "24px",
      padding: "16px",
      background: "#0F1E35",
      borderLeft: `3px solid ${occasionColor}`,
    },
    sectionTitle: {
      fontSize: "10px",
      letterSpacing: "4px",
      color: BRAND.gold,
      textTransform: "uppercase",
      marginBottom: "12px",
      marginTop: "20px",
    },
    courseRow: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: "12px",
      padding: "12px 0",
      borderBottom: "1px solid #1A2E4A",
    },
    courseRole: {
      fontSize: "10px",
      letterSpacing: "2px",
      color: BRAND.gold,
      textTransform: "uppercase",
      marginBottom: "4px",
    },
    courseName: { fontSize: "15px", color: BRAND.cream, lineHeight: 1.4 },
    drinkRow: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: "12px",
      padding: "10px 0",
      borderBottom: "1px solid #1A2E4A",
    },
    drinkType: {
      fontSize: "10px",
      letterSpacing: "2px",
      color: BRAND.gold,
      textTransform: "uppercase",
      flexShrink: 0,
    },
    drinkName: { fontSize: "15px", color: BRAND.cream },
    drinksNote: {
      marginTop: "12px",
      padding: "14px",
      background: "#0F1E35",
      borderRadius: "2px",
      fontSize: "14px",
      color: "#9BB5D4",
      lineHeight: 1.6,
      borderLeft: `3px solid ${BRAND.gold}`,
      fontStyle: "italic",
    },
    alcoholSection: {
      marginTop: "8px",
      padding: "16px",
      background: `${BRAND.navy}88`,
      border: `1px solid ${BRAND.gold}44`,
      borderRadius: "2px",
    },
    guestBlock: {
      marginBottom: "20px",
      paddingBottom: "16px",
      borderBottom: "1px solid #1A2E4A",
    },
    guestTitle: {
      fontSize: "12px",
      letterSpacing: "3px",
      color: BRAND.lightBlue,
      textTransform: "uppercase",
      marginBottom: "12px",
    },
    chefNote: {
      fontSize: "13px",
      color: BRAND.gold,
      fontStyle: "italic",
      textAlign: "center",
      marginTop: "16px",
    },
    ratingRow: { display: "flex", gap: "12px", marginTop: "8px" },
    rateBtn: (active: boolean, positive: boolean) => ({
      flex: 1,
      padding: "14px",
      background: active ? (positive ? "#0F2A1F" : "#2A0F0F") : "#0F1E35",
      border: `1px solid ${active ? (positive ? "#2A6A4A" : "#6A2A2A") : "#1E3A5F"}`,
      borderRadius: "2px",
      color: active ? (positive ? "#4CAF50" : "#E74C3C") : "#9BB5D4",
      fontSize: "18px",
      cursor: "pointer",
    }),
    regenerateBtn: {
      width: "100%",
      padding: "16px",
      background: "transparent",
      border: "1px solid #1E3A5F",
      borderRadius: "2px",
      color: "#9BB5D4",
      fontSize: "12px",
      letterSpacing: "3px",
      textTransform: "uppercase",
      cursor: "pointer",
      fontFamily: "inherit",
      marginBottom: "10px",
    },
    loader: { textAlign: "center", padding: "48px 0 40px", width: "100%" },
    loaderText: {
      fontSize: "14px",
      color: "#9BB5D4",
      fontStyle: "italic",
      marginBottom: "24px",
      minHeight: "22px",
    },
    progressTrack: {
      width: "100%",
      height: "6px",
      background: "#1E3A5F",
      borderRadius: "999px",
      overflow: "hidden",
      marginBottom: "10px",
    },
    progressPercent: {
      fontSize: "11px",
      letterSpacing: "3px",
      color: BRAND.gold,
      textTransform: "uppercase",
    },
  };

  const progressFillStyle = {
    height: "100%",
    width: `${progress}%`,
    background: `linear-gradient(90deg, ${BRAND.navy}, ${BRAND.blue}, ${BRAND.lightBlue})`,
    borderRadius: "999px",
    transition: "width 0.35s ease-out",
    boxShadow: `0 0 12px ${BRAND.blue}66`,
  };

  return (
    <div style={styles.app} lang="fr">
      <div style={styles.glow} />
      <div style={styles.waves} />

      <div style={styles.container}>
        {step === 0 && (
          <div style={{ animation: "fadeUp 0.6s ease" }}>
            <BrandLogo />
            <p style={styles.brandTag}>{BRAND.tagline}</p>
            <h1 style={styles.title}>
              Votre soirée
              <br />
              commence ici.
            </h1>
            <p style={styles.subtitle}>
              Dites-nous combien vous êtes —
              <br />
              nous composerons un menu complet
              <br />
              (entrée, plat & dessert) pour chacun.
            </p>
            <button type="button" style={styles.cta} onClick={() => go(1)}>
              Découvrir mon menu
            </button>
            <p
              style={{
                textAlign: "center",
                marginTop: "28px",
                fontSize: "11px",
                color: "#6B8AA8",
                letterSpacing: "1px",
              }}
            >
              <a href="/qr" style={{ color: "#9BB5D4", textDecoration: "none" }}>
                QR code table →
              </a>
            </p>
          </div>
        )}

        {step === 1 && (
          <div style={{ animation: "fadeUp 0.4s ease" }}>
            <BrandLogo compact />
            <p style={styles.stepLabel}>Étape 1 sur 4</p>
            <h2 style={styles.stepTitle}>
              Combien êtes-vous
              <br />à table ?
            </h2>
            <div style={styles.grid}>
              {TABLE_SIZES.map((t) => (
                <div
                  key={t.value}
                  style={styles.card(partySize === t.value, accent)}
                  onClick={() => setPartySize(t.value)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && setPartySize(t.value)}
                >
                  <span style={styles.cardEmoji}>{t.emoji}</span>
                  <span style={styles.cardLabel(partySize === t.value, accent)}>
                    {t.label === "8+" ? "8 et plus" : `${t.label} pers.`}
                  </span>
                </div>
              ))}
            </div>
            <div style={styles.nav}>
              <button type="button" style={styles.backBtn} onClick={() => go(0)}>
                ←
              </button>
              <button type="button" style={styles.nextBtn(!partySize)} onClick={() => partySize && go(2)}>
                Suivant →
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div style={{ animation: "fadeUp 0.4s ease" }}>
            <BrandLogo compact />
            <p style={styles.stepLabel}>Étape 2 sur 4</p>
            <h2 style={styles.stepTitle}>
              Quelle est l'ambiance
              <br />
              de votre soirée ?
            </h2>
            <div style={styles.grid}>
              {OCCASIONS.map((o) => (
                <div
                  key={o.label}
                  style={styles.card(occasion === o.label, o.color)}
                  onClick={() => setOccasion(o.label)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && setOccasion(o.label)}
                >
                  <span style={styles.cardEmoji}>{o.emoji}</span>
                  <span style={styles.cardLabel(occasion === o.label, o.color)}>{o.label}</span>
                </div>
              ))}
            </div>
            <div style={styles.nav}>
              <button type="button" style={styles.backBtn} onClick={() => go(1)}>
                ←
              </button>
              <button type="button" style={styles.nextBtn(!occasion)} onClick={() => occasion && go(3)}>
                Suivant →
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div style={{ animation: "fadeUp 0.4s ease" }}>
            <BrandLogo compact />
            <p style={styles.stepLabel}>Étape 3 sur 4</p>
            <h2 style={styles.stepTitle}>
              Qu'avez-vous envie
              <br />
              de savourer ?
            </h2>
            <div style={styles.grid}>
              {CRAVINGS.map((c) => (
                <div
                  key={c.label}
                  style={styles.card(craving === c.label, accent)}
                  onClick={() => setCraving(c.label)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && setCraving(c.label)}
                >
                  <span style={styles.cardEmoji}>{c.icon}</span>
                  <span style={styles.cardLabel(craving === c.label, accent)}>{c.label}</span>
                </div>
              ))}
            </div>
            <div style={styles.nav}>
              <button type="button" style={styles.backBtn} onClick={() => go(2)}>
                ←
              </button>
              <button type="button" style={styles.nextBtn(!craving)} onClick={() => craving && go(4)}>
                Suivant →
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div style={{ animation: "fadeUp 0.4s ease" }}>
            <BrandLogo compact />
            <p style={styles.stepLabel}>Étape 4 sur 4</p>
            <h2 style={styles.stepTitle}>
              Dernières touches
              <br />
              <span style={{ fontSize: "0.6em", color: "#9BB5D4", fontStyle: "normal" }}>
                (facultatif)
              </span>
            </h2>

            <p style={{ ...styles.sectionTitle, marginTop: 0 }}>Budget</p>
            <div style={styles.row}>
              {BUDGETS.map((b) => (
                <button
                  key={b}
                  type="button"
                  style={styles.pill(budget === b)}
                  onClick={() => setBudget(budget === b ? null : b)}
                >
                  {b}
                </button>
              ))}
            </div>

            <p style={styles.sectionTitle}>Préférences</p>
            <div style={styles.row}>
              {DIETARY.map((d) => (
                <button
                  key={d}
                  type="button"
                  style={styles.pill(dietary === d)}
                  onClick={() => setDietary(dietary === d ? null : d)}
                >
                  {d}
                </button>
              ))}
            </div>

            <div style={styles.divider} />
            <div style={styles.nav}>
              <button type="button" style={styles.backBtn} onClick={() => go(3)}>
                ←
              </button>
              <button type="button" style={styles.nextBtn(false)} onClick={generate}>
                Révéler mon menu
              </button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div style={{ animation: "fadeUp 0.4s ease" }}>
            <BrandLogo compact />
            {loading ? (
              <div style={styles.loader}>
                <div style={{ fontSize: "48px", marginBottom: "24px", animation: "pulse 2s infinite" }}>
                  ⚓
                </div>
                <p style={styles.loaderText}>{loadingMessage(progress)}</p>
                <div style={styles.progressTrack}>
                  <div style={progressFillStyle} />
                </div>
                <p style={styles.progressPercent}>{Math.round(progress)} %</p>
              </div>
            ) : dinner?.error ? (
              <div style={{ textAlign: "center", padding: "40px 0" }}>
                <p style={{ color: "#E74C3C", marginBottom: "12px" }}>
                  Une erreur s'est produite. Veuillez réessayer.
                </p>
                {dinner.message && (
                  <p style={{ color: "#9BB5D4", fontSize: "12px", marginBottom: "20px", lineHeight: 1.5 }}>
                    {dinner.message}
                  </p>
                )}
                <button type="button" style={styles.regenerateBtn} onClick={generate}>
                  Réessayer
                </button>
              </div>
            ) : dinner ? (
              <>
                <div style={styles.menuCard}>
                  <span style={styles.menuEmoji}>{dinner.emoji}</span>
                  <h2 style={styles.menuName}>{dinner.menuTitle}</h2>
                  <p style={styles.menuTagline}>{dinner.tagline}</p>

                  <div style={{ textAlign: "center", marginBottom: "16px" }}>
                    <span style={styles.occasionBadge}>
                      {partySize === 8 ? "8+ pers." : `${partySize} pers.`} · {occasion} · {craving}
                    </span>
                  </div>

                  <p style={styles.matchText}>{dinner.occasionMatch}</p>

                  <p style={styles.sectionTitle}>
                    {partySize === 1
                      ? "Votre menu complet"
                      : `${partySize} menus complets — entrée, plat & dessert`}
                  </p>
                  {Array.from({ length: partySize ?? 0 }, (_, guestIndex) => (
                    <div key={guestIndex} style={styles.guestBlock}>
                      <p style={styles.guestTitle}>
                        {partySize === 1 ? "Pour vous" : `Personne ${guestIndex + 1}`}
                      </p>
                      {dinner.courses
                        ?.slice(guestIndex * 3, guestIndex * 3 + 3)
                        .map((course, i) => (
                          <div key={i} style={styles.courseRow}>
                            <div>
                              <p style={styles.courseRole}>
                                {["Entrée", "Plat", "Dessert"][i]}
                              </p>
                              <p style={styles.courseName}>{course.name}</p>
                            </div>
                          </div>
                        ))}
                    </div>
                  ))}

                  <div style={styles.alcoholSection}>
                    <p style={{ ...styles.sectionTitle, marginTop: 0 }}>🍷 Bar & alcools</p>
                    {dinner.drinks?.map((drink, i) => (
                      <div key={i} style={styles.drinkRow}>
                        <span style={styles.drinkName}>{drink.name}</span>
                        <span style={styles.drinkType}>{drink.type}</span>
                      </div>
                    ))}
                    {dinner.drinksNote && <p style={styles.drinksNote}>{dinner.drinksNote}</p>}
                  </div>

                  {dinner.chefNote && <p style={styles.chefNote}>— {dinner.chefNote}</p>}
                </div>

                <p style={{ ...styles.sectionTitle, textAlign: "center" }}>Ce menu vous convient ?</p>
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
                      color: "#9BB5D4",
                      fontSize: "13px",
                      fontStyle: "italic",
                      marginTop: "12px",
                    }}
                  >
                    {rating === "up"
                      ? "Excellent choix ! Bon appétit et belle soirée. 🥂"
                      : "Merci — essayons une autre composition pour vous."}
                  </p>
                )}

                <div style={{ marginTop: "24px" }}>
                  <button type="button" style={styles.regenerateBtn} onClick={generate}>
                    ↺ Une autre suggestion
                  </button>
                  <button
                    type="button"
                    style={{ ...styles.regenerateBtn, color: accent, borderColor: `${accent}44` }}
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
