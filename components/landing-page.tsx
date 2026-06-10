"use client";
import { useState, useEffect } from "react";
import HiveLogo from "@/components/hive-logo";
import { BRAND_DOMAIN, BRAND_NAME, BRAND_TAGLINE } from "@/lib/brand";

const C = {
  bg:       "#08080F",
  surface:  "#0E0E1A",
  card:     "#141422",
  border:   "#1E1E38",
  indigo:   "#6366F1",
  indigoLt: "#818CF8",
  amber:    "#F59E0B",
  text:     "#F1F5F9",
  muted:    "#94A3B8",
  faint:    "#3A3A5C",
  green:    "#10B981",
  red:      "#EF4444",
};

const FEATURES = [
  { icon: "📄", title: "Import PDF intelligent", desc: "Uploadez votre carte PDF — l'IA extrait automatiquement toutes les catégories et chaque plat en quelques secondes." },
  { icon: "📱", title: "QR Code par table", desc: "Un QR unique, généré automatiquement pour chaque table. Scannez et commandez — sans application à télécharger." },
  { icon: "🔔", title: "Commandes en direct", desc: "La cuisine et la caisse reçoivent chaque commande instantanément. Aucune prise de commande manuelle." },
  { icon: "✨", title: "Recommandation IA", desc: "L'IA compose un menu complet et personnalisé pour chaque client selon l'occasion, l'envie et la taille du groupe." },
  { icon: "🗺️", title: "Zones & Équipe", desc: "Créez vos zones (terrasse, salle, VIP), assignez vos serveurs, chefs de rang et cuisiniers par secteur." },
  { icon: "📊", title: "Tableau de bord live", desc: "Vue complète du restaurant en temps réel : tables actives, commandes, statuts — depuis n'importe quel appareil." },
];

const STEPS = [
  { n: "01", title: "Créez votre compte", desc: "Renseignez le nom de votre restaurant et votre email. C'est tout.", icon: "⚡" },
  { n: "02", title: "Configurez en 5 minutes", desc: "Importez votre menu PDF, créez vos zones, ajoutez vos tables et votre équipe. L'IA fait le reste.", icon: "🚀" },
  { n: "03", title: "Vos clients commandent", desc: "Ils scannent le QR, parcourent le menu ou obtiennent une recommandation IA, et passent commande directement.", icon: "🍽️" },
];

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => {
    fetch("/api/auth/me")
      .then(r => r.ok ? r.json() : null)
      .then(d => setLoggedIn(!!d?.user))
      .catch(() => setLoggedIn(false));
  }, []);

  return (
    <div style={{ background: C.bg, color: C.text, fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", overflowX: "hidden" }}>

      {/* ── NAV ── */}
      <nav className="hive-landing-nav" style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, background: scrolled ? `${C.surface}EE` : "transparent", backdropFilter: scrolled ? "blur(12px)" : "none", borderBottom: scrolled ? `1px solid ${C.border}` : "1px solid transparent", height: "64px", display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all 0.3s" }}>
        <a href="/" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none" }}>
          <HiveLogo size={28} nameSize={18} />
          <span style={{ fontSize: "10px", background: `${C.indigo}33`, color: C.indigoLt, padding: "2px 8px", borderRadius: "999px", letterSpacing: "1px" }}>SaaS</span>
        </a>
        <button
          type="button"
          className="hive-show-mobile"
          onClick={() => setMenuOpen(o => !o)}
          aria-label="Menu"
          style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, color: C.text, padding: "8px 12px", fontSize: 18, cursor: "pointer", alignItems: "center", justifyContent: "center" }}
        >☰</button>
        <div className={`hive-landing-nav-links${menuOpen ? " open" : ""}`}>
          <a href="#features" onClick={() => setMenuOpen(false)} style={{ padding: "8px 16px", color: C.muted, fontSize: "14px", textDecoration: "none" }}>Fonctionnalités</a>
          <a href="#how" onClick={() => setMenuOpen(false)} style={{ padding: "8px 16px", color: C.muted, fontSize: "14px", textDecoration: "none" }}>Comment ça marche</a>
          {loggedIn ? (
            <a href="/admin" style={{ padding: "10px 22px", background: C.card, border: `1px solid ${C.border}`, color: C.text, fontSize: "14px", textDecoration: "none", borderRadius: "8px", fontWeight: 600 }}>Dashboard →</a>
          ) : (
            <>
              <a href="/login" style={{ padding: "8px 16px", color: C.muted, fontSize: "14px", textDecoration: "none" }}>Connexion</a>
              <a href="/register" style={{ padding: "10px 22px", background: `linear-gradient(135deg,${C.indigo},${C.indigoLt})`, color: "#fff", fontSize: "14px", textDecoration: "none", borderRadius: "8px", fontWeight: 600 }}>Commencer →</a>
            </>
          )}
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "120px 24px 80px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        {/* Glow blobs */}
        <div style={{ position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)", width: "600px", height: "400px", background: `radial-gradient(ellipse,${C.indigo}22 0%,transparent 70%)`, pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: "60%", left: "20%", width: "300px", height: "300px", background: `radial-gradient(ellipse,${C.amber}11 0%,transparent 70%)`, pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: "40%", right: "15%", width: "250px", height: "250px", background: `radial-gradient(ellipse,${C.indigoLt}11 0%,transparent 70%)`, pointerEvents: "none" }} />

        <div style={{ position: "relative", maxWidth: "780px" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: `${C.indigo}15`, border: `1px solid ${C.indigo}44`, borderRadius: "999px", padding: "6px 16px", marginBottom: "28px", fontSize: "13px", color: C.indigoLt }}>
            <span style={{ width: "6px", height: "6px", background: C.green, borderRadius: "50%", animation: "pulse 2s infinite", flexShrink: 0 }} />
            Plateforme tout-en-un pour restaurants
          </div>

          <h1 style={{ fontSize: "clamp(42px,7vw,80px)", fontWeight: 800, lineHeight: 1.05, letterSpacing: "-2px", marginBottom: "24px", background: `linear-gradient(135deg,${C.text} 0%,${C.muted} 100%)`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Votre restaurant,<br />
            <span style={{ background: `linear-gradient(135deg,${C.indigo},${C.indigoLt})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>enfin numérique.</span>
          </h1>

          <p style={{ fontSize: "clamp(16px,2.5vw,20px)", color: C.muted, lineHeight: 1.7, marginBottom: "40px", maxWidth: "560px", margin: "0 auto 40px" }}>
            Menu QR, commandes en temps réel, recommandation IA, gestion des zones et de l'équipe — tout depuis un seul tableau de bord.
          </p>

          <div style={{ display: "flex", gap: "14px", justifyContent: "center", flexWrap: "wrap", marginBottom: "56px" }}>
            <a href="/register" style={{ padding: "16px 36px", background: `linear-gradient(135deg,${C.indigo},${C.indigoLt})`, color: "#fff", borderRadius: "10px", fontWeight: 700, fontSize: "15px", textDecoration: "none", boxShadow: `0 8px 32px ${C.indigo}44` }}>
              Commencer gratuitement →
            </a>
            <a href="#how" style={{ padding: "16px 32px", background: `${C.card}`, border: `1px solid ${C.border}`, color: C.text, borderRadius: "10px", fontWeight: 600, fontSize: "15px", textDecoration: "none" }}>
              Voir comment ça marche
            </a>
          </div>

          {/* Dashboard mockup */}
          <div className="hive-landing-mockup hive-hide-mobile" style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: "16px", padding: "0", overflow: "hidden", boxShadow: `0 40px 80px #00000060, 0 0 0 1px ${C.border}`, maxWidth: "720px", margin: "0 auto", textAlign: "left" }}>
            {/* Mockup title bar */}
            <div style={{ background: C.card, borderBottom: `1px solid ${C.border}`, padding: "12px 16px", display: "flex", alignItems: "center", gap: "8px" }}>
              <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: C.red }} />
              <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: C.amber }} />
              <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: C.green }} />
              <span style={{ fontSize: "12px", color: C.faint, marginLeft: "8px" }}>{BRAND_DOMAIN}/le-basilic/t/…</span>
            </div>
            {/* Mockup body */}
            <div className="hive-landing-mockup-grid">
              {/* Sidebar */}
              <div style={{ background: "#0B0B16", borderRight: `1px solid ${C.border}`, padding: "16px 0" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 14px", marginBottom: "8px" }}>
                  <HiveLogo size={22} showName={false} />
                  <span style={{ fontSize: "12px", fontWeight: 700, color: C.text }}>Le Basilic</span>
                </div>
                {["📊 Dashboard", "🔔 Commandes", "🍽️ Menu", "🗺️ Zones", "👥 Équipe"].map((item, i) => (
                  <div key={i} style={{ padding: "8px 14px", fontSize: "11px", color: i === 1 ? C.indigoLt : C.faint, background: i === 1 ? `${C.indigo}15` : "transparent", borderLeft: i === 1 ? `2px solid ${C.indigo}` : "2px solid transparent" }}>{item}</div>
                ))}
              </div>
              {/* Main content */}
              <div style={{ padding: "16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                  <span style={{ fontSize: "13px", fontWeight: 700, color: C.text }}>Commandes live</span>
                  <span style={{ fontSize: "10px", color: C.green, display: "flex", alignItems: "center", gap: "4px" }}>
                    <span style={{ width: "6px", height: "6px", background: C.green, borderRadius: "50%" }} /> Live
                  </span>
                </div>
                <div className="hive-landing-kanban">
                  {[
                    { col: C.red,   label: "🔴 Nouvelles", table: "Table T01", zone: "Terrasse", items: "Salade ×2 · Loup ×1", time: "2min", btn: "Commencer" },
                    { col: C.amber, label: "🟡 En cuisine", table: "Table T05", zone: "VIP", items: "Couscous ×3", time: "8min", btn: "Prête" },
                    { col: C.green, label: "🟢 Prêtes",    table: "Table T02", zone: "Salle", items: "Pâtes ×2 · Glace ×2", time: "15min", btn: "Servie" },
                  ].map((col, i) => (
                    <div key={i} style={{ background: C.card, border: `1px solid ${col.col}33`, borderRadius: "6px", padding: "10px" }}>
                      <div style={{ fontSize: "9px", color: col.col, marginBottom: "8px", fontWeight: 700 }}>{col.label}</div>
                      <div style={{ fontSize: "11px", color: C.text, fontWeight: 700 }}>{col.table}</div>
                      <div style={{ fontSize: "9px", color: C.faint, marginBottom: "6px" }}>{col.zone}</div>
                      <div style={{ fontSize: "10px", color: C.muted, marginBottom: "8px" }}>{col.items}</div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "9px", color: C.faint }}>{col.time}</span>
                        <span style={{ fontSize: "9px", background: `${col.col}22`, color: col.col, padding: "2px 8px", borderRadius: "4px" }}>{col.btn}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section style={{ background: C.surface, borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}`, padding: "40px 24px" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: "32px", textAlign: "center" }}>
          {[
            { value: "5 min", label: "Pour démarrer" },
            { value: "100%", label: "Automatisé" },
            { value: "0", label: "App à télécharger" },
            { value: "∞", label: "Tables & Menus" },
          ].map(s => (
            <div key={s.label}>
              <div style={{ fontSize: "clamp(28px,4vw,40px)", fontWeight: 800, background: `linear-gradient(135deg,${C.indigo},${C.indigoLt})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", marginBottom: "6px" }}>{s.value}</div>
              <div style={{ fontSize: "13px", color: C.muted }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" style={{ padding: "100px 24px" }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "64px" }}>
            <div style={{ display: "inline-block", fontSize: "12px", letterSpacing: "3px", color: C.indigoLt, textTransform: "uppercase", marginBottom: "14px", background: `${C.indigo}15`, border: `1px solid ${C.indigo}33`, borderRadius: "999px", padding: "6px 16px" }}>Fonctionnalités</div>
            <h2 style={{ fontSize: "clamp(28px,5vw,48px)", fontWeight: 800, letterSpacing: "-1px", marginBottom: "14px" }}>Tout ce dont votre<br />restaurant a besoin</h2>
            <p style={{ fontSize: "16px", color: C.muted, maxWidth: "500px", margin: "0 auto" }}>Une plateforme complète, conçue pour les restaurants modernes.</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: "20px" }}>
            {FEATURES.map((f, i) => (
              <div key={i} style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "12px", padding: "28px", transition: "border-color 0.2s" }}>
                <div style={{ fontSize: "32px", marginBottom: "16px" }}>{f.icon}</div>
                <h3 style={{ fontSize: "17px", fontWeight: 700, marginBottom: "10px", color: C.text }}>{f.title}</h3>
                <p style={{ fontSize: "14px", color: C.muted, lineHeight: 1.65 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how" style={{ padding: "80px 24px 100px", background: C.surface, borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}` }}>
        <div style={{ maxWidth: "860px", margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "64px" }}>
            <div style={{ display: "inline-block", fontSize: "12px", letterSpacing: "3px", color: C.indigoLt, textTransform: "uppercase", marginBottom: "14px", background: `${C.indigo}15`, border: `1px solid ${C.indigo}33`, borderRadius: "999px", padding: "6px 16px" }}>Comment ça marche</div>
            <h2 style={{ fontSize: "clamp(28px,5vw,48px)", fontWeight: 800, letterSpacing: "-1px" }}>Lancé en 3 étapes</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "32px" }}>
            {STEPS.map((s, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{ width: "64px", height: "64px", background: `linear-gradient(135deg,${C.indigo}33,${C.indigoLt}22)`, border: `1px solid ${C.indigo}44`, borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", margin: "0 auto 20px" }}>{s.icon}</div>
                <div style={{ fontSize: "11px", letterSpacing: "3px", color: C.indigoLt, marginBottom: "10px" }}>ÉTAPE {s.n}</div>
                <h3 style={{ fontSize: "18px", fontWeight: 700, marginBottom: "10px" }}>{s.title}</h3>
                <p style={{ fontSize: "14px", color: C.muted, lineHeight: 1.65 }}>{s.desc}</p>
                {i < STEPS.length - 1 && (
                  <div style={{ display: "none" }} />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AI SECTION ── */}
      <section style={{ padding: "100px 24px" }}>
        <div className="hive-two-col" style={{ maxWidth: "900px", margin: "0 auto" }}>
          <div>
            <div style={{ display: "inline-block", fontSize: "12px", letterSpacing: "3px", color: C.amber, textTransform: "uppercase", marginBottom: "14px", background: `${C.amber}15`, border: `1px solid ${C.amber}33`, borderRadius: "999px", padding: "6px 16px" }}>IA embarquée</div>
            <h2 style={{ fontSize: "clamp(26px,4vw,40px)", fontWeight: 800, letterSpacing: "-1px", marginBottom: "16px" }}>Votre sommelier IA, disponible 24h/24</h2>
            <p style={{ fontSize: "15px", color: C.muted, lineHeight: 1.7, marginBottom: "24px" }}>
              Chaque client reçoit une recommandation personnalisée — entrée, plat, dessert et accord alcool — basée sur son occasion, ses envies et la taille du groupe.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {["Menu complet personnalisé par convive", "Accord alcool et vins suggéré", "Basé sur votre vrai menu, pas une hallucination", "En français, adapté à votre carte"].map((item, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "14px", color: C.muted }}>
                  <span style={{ width: "20px", height: "20px", background: `${C.green}22`, border: `1px solid ${C.green}44`, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", color: C.green, fontSize: "11px", flexShrink: 0 }}>✓</span>
                  {item}
                </div>
              ))}
            </div>
          </div>
          {/* AI mockup */}
          <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: "16px", padding: "24px", boxShadow: `0 20px 60px #00000040` }}>
            <div style={{ textAlign: "center", marginBottom: "16px" }}>
              <div style={{ fontSize: "36px", marginBottom: "8px" }}>⚓</div>
              <div style={{ fontSize: "16px", fontWeight: 700, color: C.text, marginBottom: "4px" }}>Menu Soirée Romantique</div>
              <div style={{ fontSize: "12px", color: C.muted, fontStyle: "italic" }}>Pour 2 personnes · Fruits de mer</div>
            </div>
            {[
              { label: "Personne 1", courses: [{ t: "Entrée", n: "Salade de pieuvre" }, { t: "Plat", n: "Loup de mer grillé" }, { t: "Dessert", n: "Mousse au chocolat" }] },
              { label: "Personne 2", courses: [{ t: "Entrée", n: "Soupe de poisson" }, { t: "Plat", n: "Crevettes sautées" }, { t: "Dessert", n: "Crème brûlée" }] },
            ].map((person, pi) => (
              <div key={pi} style={{ marginBottom: "14px", paddingBottom: "14px", borderBottom: pi === 0 ? `1px solid ${C.border}` : "none" }}>
                <div style={{ fontSize: "10px", letterSpacing: "2px", color: C.indigoLt, textTransform: "uppercase", marginBottom: "8px" }}>{person.label}</div>
                {person.courses.map((c, ci) => (
                  <div key={ci} style={{ display: "flex", gap: "10px", padding: "5px 0" }}>
                    <span style={{ fontSize: "9px", letterSpacing: "1px", color: C.amber, textTransform: "uppercase", minWidth: "48px", paddingTop: "1px" }}>{c.t}</span>
                    <span style={{ fontSize: "13px", color: C.text }}>{c.n}</span>
                  </div>
                ))}
              </div>
            ))}
            <div style={{ background: `${C.indigo}15`, border: `1px solid ${C.indigo}33`, borderRadius: "8px", padding: "12px" }}>
              <div style={{ fontSize: "10px", letterSpacing: "2px", color: C.indigoLt, textTransform: "uppercase", marginBottom: "8px" }}>🍷 Accord boissons</div>
              <div style={{ fontSize: "13px", color: C.muted }}>Magon Blanc · Celtia · Eau pétillante</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: "100px 24px", background: `linear-gradient(135deg,${C.indigo}15 0%,${C.bg} 50%,${C.indigoLt}10 100%)`, borderTop: `1px solid ${C.border}`, textAlign: "center" }}>
        <div style={{ maxWidth: "600px", margin: "0 auto" }}>
          <div style={{ fontSize: "48px", marginBottom: "20px" }}>🚀</div>
          <h2 style={{ fontSize: "clamp(28px,5vw,48px)", fontWeight: 800, letterSpacing: "-1px", marginBottom: "16px" }}>Prêt à transformer votre restaurant ?</h2>
          <p style={{ fontSize: "16px", color: C.muted, lineHeight: 1.7, marginBottom: "36px" }}>
            Créez votre compte en 2 minutes. Importez votre menu PDF. Générez vos QR codes. C'est tout.
          </p>
          <a href="/register" style={{ display: "inline-block", padding: "18px 48px", background: `linear-gradient(135deg,${C.indigo},${C.indigoLt})`, color: "#fff", borderRadius: "12px", fontWeight: 700, fontSize: "16px", textDecoration: "none", boxShadow: `0 12px 40px ${C.indigo}44` }}>
            Créer mon restaurant gratuitement →
          </a>
          <p style={{ fontSize: "13px", color: C.faint, marginTop: "16px" }}>Aucune carte de crédit requise · Configuration en 5 minutes</p>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ background: C.surface, borderTop: `1px solid ${C.border}`, padding: "40px 32px" }}>
        <div style={{ maxWidth: "1000px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "20px" }}>
          <HiveLogo size={24} nameSize={16} />
          <div style={{ display: "flex", gap: "24px", flexWrap: "wrap" }}>
            {[["Se connecter", "/login"], ["Créer un compte", "/register"], ["Fonctionnalités", "#features"]].map(([label, href]) => (
              <a key={label} href={href} style={{ fontSize: "13px", color: C.faint, textDecoration: "none" }}>{label}</a>
            ))}
          </div>
          <p style={{ fontSize: "12px", color: C.faint }}>© 2026 {BRAND_NAME} · {BRAND_TAGLINE}</p>
        </div>
      </footer>

      <style>{`
        @keyframes pulse { 0%,100%{opacity:.5} 50%{opacity:1} }
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: ${C.bg}; }
        ::-webkit-scrollbar-thumb { background: ${C.border}; border-radius: 3px; }
      `}</style>
    </div>
  );
}
