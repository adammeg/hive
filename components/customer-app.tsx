"use client";
import { useState, useEffect, useMemo, useCallback } from "react";
import ErrorBoundary from "@/components/error-boundary";
import { safeFetch } from "@/lib/safe-fetch";
import { restaurantApiPath } from "@/lib/restaurant-urls";

/* ─── Types ─────────────────────────────────────────────── */
interface MenuCategory { _id: string; name: string }
interface MenuItem     { _id: string; name: string; price: number; description: string; categoryId: string }
interface CartItem     { menuItemId?: string; name: string; price: number; quantity: number; note?: string }

type Mode = "home" | "menu" | "ai" | "cart" | "done" | "tracking" | "feedback";
type FeedbackType = "COMPLAINT" | "SUGGESTION" | "COMPLIMENT";
type OrderStatus = "PENDING" | "PREPARING" | "READY" | "SERVED" | "BILLED" | "CANCELLED";

interface Props {
  restaurantId: string;
  restaurantSlug: string;
  restaurantName: string;
  restaurantTagline?: string;
  restaurantLogo?: string;
  primaryColor?: string;
  accentColor?: string;
  currency?: string;
  aiEnabled?: boolean;
  tableNumber?: string;
  tableId?: string;
  qrToken?: string;
}

const OCCASIONS = [
  { label: "Romantique", emoji: "🌅", color: "#8B4A6B" }, { label: "Célébration", emoji: "🥂", color: "#C9A962" },
  { label: "Détente", emoji: "🌊", color: "#3D6BAA" },    { label: "Découverte", emoji: "🧭", color: "#2E7D6E" },
  { label: "Famille", emoji: "👨‍👩‍👧", color: "#5B7FA6" }, { label: "Entre amis", emoji: "🎉", color: "#D4854A" },
  { label: "Soirée mer", emoji: "🐟", color: "#2A6B8C" }, { label: "Affaires", emoji: "⚓", color: "#1B3A6B" },
];
const CRAVINGS = [
  { label: "Fruits de mer", icon: "🦐" }, { label: "Pâtes fraîches", icon: "🍝" },
  { label: "Viande", icon: "🥩" },         { label: "Tunisien", icon: "🇹🇳" },
  { label: "Léger & frais", icon: "🥗" }, { label: "Gourmand", icon: "✨" },
  { label: "Tradition", icon: "🏛️" },     { label: "Surprenez-moi", icon: "🎲" },
];
const TABLE_SIZES = [1, 2, 3, 4, 5, 6, 7, 8];
const DIETARY = ["Aucune", "Peu épicé", "Léger", "Végétarien possible"];
const LOADING_STEPS = [
  { t: 0, text: "Analyse de votre table…" }, { t: 20, text: "Sélection des entrées…" },
  { t: 40, text: "Composition des plats…" }, { t: 60, text: "Choix des desserts…" },
  { t: 78, text: "Accords mets & alcools…" }, { t: 90, text: "Finalisation du menu…" },
];
const loadingMsg = (p: number) => [...LOADING_STEPS].reverse().find(s => p >= s.t)?.text ?? LOADING_STEPS[0].text;

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map(c => c + c).join("") : h, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function mixColor(a: string, b: string, t: number) {
  const c1 = hexToRgb(a), c2 = hexToRgb(b);
  const r = Math.round(c1.r + (c2.r - c1.r) * t);
  const g = Math.round(c1.g + (c2.g - c1.g) * t);
  const bl = Math.round(c1.b + (c2.b - c1.b) * t);
  return `rgb(${r},${g},${bl})`;
}

export default function CustomerApp(props: Props) {
  return (
    <ErrorBoundary
      title="Oups, un problème est survenu"
      message="L'application a rencontré une erreur. Réessayez ou revenez à l'accueil."
      homeHref="/"
      variant="customer"
    >
      <CustomerAppInner {...props} />
    </ErrorBoundary>
  );
}

function CustomerAppInner({
  restaurantSlug, restaurantName, restaurantTagline, restaurantLogo,
  primaryColor = "#1B3A6B", accentColor = "#C9A962", currency: currencyProp = "TND",
  aiEnabled = true, tableNumber, tableId, qrToken,
}: Props) {
  const brand = primaryColor;
  const accent = accentColor;
  const brandLight = mixColor(brand, "#ffffff", 0.35);
  const brandGlow = mixColor(brand, accent, 0.5);

  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [allItems, setAllItems] = useState<MenuItem[]>([]);
  const [selCat, setSelCat] = useState("all");
  const [menuSearch, setMenuSearch] = useState("");
  const [menuLoaded, setMenuLoaded] = useState(false);
  const [menuError, setMenuError] = useState<string | null>(null);
  const [currency, setCurrency] = useState(currencyProp);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderNote, setOrderNote] = useState("");
  const [mode, setMode] = useState<Mode>("home");
  const [trans, setTrans] = useState(false);

  const [placing, setPlacing] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [orderStatus, setOrderStatus] = useState<OrderStatus | null>(null);
  const [billRequested, setBillRequested] = useState(false);
  const [orderErr, setOrderErr] = useState("");

  const [fbType, setFbType] = useState<FeedbackType>("SUGGESTION");
  const [fbMessage, setFbMessage] = useState("");
  const [fbRating, setFbRating] = useState(0);
  const [fbSending, setFbSending] = useState(false);
  const [fbSent, setFbSent] = useState(false);
  const [fbErr, setFbErr] = useState("");

  const [aiStep, setAiStep] = useState(0);
  const [partySize, setPartySize] = useState<number | null>(null);
  const [occasion, setOccasion] = useState<string | null>(null);
  const [craving, setCraving] = useState<string | null>(null);
  const [dietary, setDietary] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiProgress, setAiProgress] = useState(0);
  const [dinner, setDinner] = useState<Record<string, unknown> | null>(null);
  const [aiErr, setAiErr] = useState(false);

  const loadMenu = useCallback(async () => {
    setMenuError(null);
    setMenuLoaded(false);
    const res = await safeFetch<{ categories?: MenuCategory[]; items?: MenuItem[]; restaurant?: { currency?: string } }>(
      restaurantApiPath(restaurantSlug, "menu"),
    );
    if (res.ok && res.data) {
      setCategories(res.data.categories ?? []);
      setAllItems(res.data.items ?? []);
      if (res.data.restaurant?.currency) setCurrency(res.data.restaurant.currency);
    } else {
      setMenuError(res.error ?? "Impossible de charger le menu.");
    }
    setMenuLoaded(true);
  }, [restaurantSlug]);

  useEffect(() => { loadMenu(); }, [loadMenu]);

  useEffect(() => {
    if (mode !== "tracking" || !orderId || !qrToken) return;
    const poll = async () => {
      const res = await safeFetch<{ status: OrderStatus }>(
        `${restaurantApiPath(restaurantSlug, `orders/${orderId}`)}?qrToken=${encodeURIComponent(qrToken)}`,
      );
      if (res.ok && res.data?.status) setOrderStatus(res.data.status);
    };
    poll();
    const t = setInterval(poll, 3000);
    return () => clearInterval(t);
  }, [mode, orderId, qrToken, restaurantSlug]);

  useEffect(() => {
    if (!aiLoading) return;
    const t = setInterval(() => setAiProgress(p => p >= 92 ? p : p + (p < 40 ? 2.5 + Math.random() * 2 : 0.8 + Math.random())), 200);
    return () => clearInterval(t);
  }, [aiLoading]);

  const submitFeedback = async () => {
    if (!tableId || !qrToken) { setFbErr("Scannez le QR de votre table."); return; }
    if (fbMessage.trim().length < 5) { setFbErr("Message trop court (min. 5 caractères)."); return; }
    setFbSending(true); setFbErr("");
    const res = await safeFetch(restaurantApiPath(restaurantSlug, "feedback"), {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tableId, qrToken, type: fbType, message: fbMessage, rating: fbRating || undefined, orderId: orderId || undefined }),
    });
    if (res.ok) { setFbSent(true); setFbMessage(""); setFbRating(0); }
    else setFbErr(res.error ?? "Erreur lors de l'envoi.");
    setFbSending(false);
  };

  const requestBill = async () => {
    if (!tableId || !qrToken) return;
    const res = await safeFetch(restaurantApiPath(restaurantSlug, "request-bill"), {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tableId, qrToken }),
    });
    if (res.ok) setBillRequested(true);
  };

  const TRACK_STEPS: { status: OrderStatus; label: string; icon: string }[] = [
    { status: "PENDING", label: "Reçue", icon: "📨" },
    { status: "PREPARING", label: "En préparation", icon: "👨‍🍳" },
    { status: "READY", label: "Prête", icon: "✅" },
    { status: "SERVED", label: "Servie", icon: "🍽️" },
  ];
  const trackIndex = TRACK_STEPS.findIndex(s => s.status === orderStatus);

  const go = (m: Mode) => { setTrans(true); setTimeout(() => { setMode(m); setTrans(false); }, 220); };
  const back = () => {
    if (mode === "menu" || mode === "ai") go("home");
    else if (mode === "cart") go("menu");
    else if (mode === "feedback") go(orderId ? "tracking" : "home");
    else go("home");
  };

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);

  const addToCart = (item: MenuItem) =>
    setCart(c => {
      const ex = c.find(x => x.menuItemId === item._id);
      if (ex) return c.map(x => x.menuItemId === item._id ? { ...x, quantity: x.quantity + 1 } : x);
      return [...c, { menuItemId: item._id, name: item.name, price: item.price, quantity: 1 }];
    });

  const removeFromCart = (item: MenuItem) =>
    setCart(c => {
      const ex = c.find(x => x.menuItemId === item._id);
      if (!ex || ex.quantity <= 1) return c.filter(x => x.menuItemId !== item._id);
      return c.map(x => x.menuItemId === item._id ? { ...x, quantity: x.quantity - 1 } : x);
    });

  const removeCartItem = (idx: number) => setCart(c => c.filter((_, i) => i !== idx));
  const cartQty = (itemId: string) => cart.find(x => x.menuItemId === itemId)?.quantity ?? 0;

  const placeOrder = async () => {
    if (!tableId || !qrToken) { setOrderErr("QR invalide — scannez le QR de votre table."); return; }
    if (cart.length === 0) return;
    setPlacing(true); setOrderErr("");
    const res = await safeFetch<{ orderId: string; status?: OrderStatus; error?: string }>(
      restaurantApiPath(restaurantSlug, "orders"),
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tableId, qrToken, items: cart, customerNote: orderNote }) },
    );
    if (res.ok && res.data?.orderId) {
      setOrderId(res.data.orderId);
      setOrderStatus(res.data.status ?? "PENDING");
      setCart([]);
      go("tracking");
    } else {
      setOrderErr(res.error ?? "Erreur lors de la commande.");
    }
    setPlacing(false);
  };

  const generateAI = async () => {
    setAiLoading(true); setDinner(null); setAiErr(false); setAiProgress(0);
    const res = await safeFetch<Record<string, unknown>>("/api/dinner", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ partySize, occasion, craving, dietary, restaurantSlug }),
    });
    setAiProgress(100);
    await new Promise(r => setTimeout(r, 350));
    if (res.ok && res.data) setDinner(res.data);
    else setAiErr(true);
    setAiLoading(false);
  };

  const addAIToCart = () => {
    if (!dinner?.courses) return;
    (dinner.courses as { name: string }[]).forEach(course => {
      const match = allItems.find(i => i.name.toLowerCase().includes(course.name.toLowerCase().slice(0, 6)));
      if (match) addToCart(match);
      else setCart(c => c.find(x => !x.menuItemId && x.name === course.name) ? c : [...c, { name: course.name, price: 0, quantity: 1 }]);
    });
    go("cart");
  };

  const filtered = useMemo(() => {
    let items = selCat === "all" ? allItems : allItems.filter(i => i.categoryId === selCat);
    const q = menuSearch.trim().toLowerCase();
    if (q) items = items.filter(i => i.name.toLowerCase().includes(q) || i.description?.toLowerCase().includes(q));
    return items;
  }, [allItems, selCat, menuSearch]);

  const titles: Record<Mode, string> = {
    home: "", menu: "Notre menu", ai: "Menu sur mesure", cart: "Votre commande",
    done: "", tracking: "Suivi", feedback: "Votre avis",
  };

  /* ─── Shared UI pieces ─────────────────────────────────── */
  const Logo = ({ size = 88, ring = true }: { size?: number; ring?: boolean }) =>
    restaurantLogo ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={restaurantLogo} alt={restaurantName} style={{
        width: size, height: size, borderRadius: "50%", objectFit: "cover",
        border: ring ? `3px solid ${accent}66` : "none",
        boxShadow: ring ? `0 0 0 6px ${accent}18, 0 12px 40px ${brand}55` : undefined,
      }} />
    ) : (
      <div style={{
        width: size, height: size, borderRadius: "50%",
        background: `linear-gradient(145deg, ${brand}, ${brandLight})`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: size * 0.36, fontWeight: 700, color: "#fff",
        border: ring ? `3px solid ${accent}66` : "none",
        boxShadow: ring ? `0 0 0 6px ${accent}18, 0 12px 40px ${brand}55` : undefined,
      }}>
        {restaurantName.charAt(0).toUpperCase()}
      </div>
    );

  const BackBtn = ({ onClick }: { onClick?: () => void }) => (
    <button type="button" onClick={onClick ?? back} aria-label="Retour" style={{
      width: 40, height: 40, borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)",
      background: "rgba(255,255,255,0.06)", color: "#E2E8F0", cursor: "pointer",
      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
      backdropFilter: "blur(8px)", flexShrink: 0,
    }}>←</button>
  );

  const PrimaryBtn = ({ children, onClick, disabled, full }: { children: React.ReactNode; onClick?: () => void; disabled?: boolean; full?: boolean }) => (
    <button type="button" onClick={onClick} disabled={disabled} style={{
      width: full ? "100%" : undefined, padding: "16px 24px", border: "none", borderRadius: 14,
      background: disabled ? "rgba(255,255,255,0.06)" : `linear-gradient(135deg, ${brand}, ${brandLight})`,
      color: disabled ? "#64748B" : "#fff", fontSize: 14, fontWeight: 700, letterSpacing: "0.04em",
      cursor: disabled ? "not-allowed" : "pointer",
      boxShadow: disabled ? "none" : `0 8px 24px ${brand}66`,
      transition: "transform 0.15s, box-shadow 0.15s",
    }}>{children}</button>
  );

  const GhostBtn = ({ children, onClick, accent: acc }: { children: React.ReactNode; onClick?: () => void; accent?: boolean }) => (
    <button type="button" onClick={onClick} style={{
      padding: "14px 20px", borderRadius: 14, cursor: "pointer", fontSize: 13, fontWeight: 600,
      border: `1px solid ${acc ? accent + "55" : "rgba(255,255,255,0.12)"}`,
      background: acc ? `${accent}12` : "rgba(255,255,255,0.04)",
      color: acc ? accent : "#CBD5E1",
    }}>{children}</button>
  );

  const ActionCard = ({ icon, title, desc, onClick, highlight }: { icon: string; title: string; desc: string; onClick: () => void; highlight?: boolean }) => (
    <button type="button" onClick={onClick} style={{
      display: "flex", alignItems: "center", gap: 16, width: "100%", textAlign: "left",
      padding: "18px 20px", borderRadius: 18, cursor: "pointer",
      border: highlight ? `1px solid ${accent}44` : "1px solid rgba(255,255,255,0.08)",
      background: highlight
        ? `linear-gradient(135deg, ${accent}18, rgba(255,255,255,0.04))`
        : "rgba(255,255,255,0.05)",
      backdropFilter: "blur(12px)",
      boxShadow: highlight ? `0 4px 24px ${accent}22` : "0 2px 12px rgba(0,0,0,0.2)",
      transition: "transform 0.15s",
    }}>
      <span style={{
        width: 48, height: 48, borderRadius: 14, flexShrink: 0,
        background: highlight ? `${accent}22` : `${brand}44`,
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
      }}>{icon}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 700, color: "#F8FAFC" }}>{title}</p>
        <p style={{ margin: 0, fontSize: 12, color: "#94A3B8", lineHeight: 1.4 }}>{desc}</p>
      </div>
      <span style={{ color: "#64748B", fontSize: 18 }}>›</span>
    </button>
  );

  const QtyControl = ({ qty, onAdd, onRemove }: { qty: number; onAdd: () => void; onRemove: () => void }) => (
    <div style={{
      display: "flex", alignItems: "center", gap: 4, padding: 4,
      background: "rgba(0,0,0,0.25)", borderRadius: 12, border: `1px solid ${accent}33`,
    }}>
      {qty > 0 && (
        <>
          <button type="button" onClick={onRemove} style={qtyBtn}>−</button>
          <span style={{ minWidth: 22, textAlign: "center", fontWeight: 700, color: accent, fontSize: 14 }}>{qty}</span>
        </>
      )}
      <button type="button" onClick={onAdd} style={{ ...qtyBtn, background: `${accent}33`, color: accent, fontWeight: 700 }}>+</button>
    </div>
  );
  const qtyBtn: React.CSSProperties = {
    width: 34, height: 34, borderRadius: 10, border: "none", cursor: "pointer",
    background: "rgba(255,255,255,0.08)", color: "#E2E8F0", fontSize: 18,
    display: "flex", alignItems: "center", justifyContent: "center",
  };

  const inp: React.CSSProperties = {
    width: "100%", padding: "14px 16px", borderRadius: 14, border: "1px solid rgba(255,255,255,0.1)",
    background: "rgba(255,255,255,0.06)", color: "#F1F5F9", fontSize: 14, outline: "none",
    resize: "vertical", boxSizing: "border-box",
  };

  const pill = (sel: boolean): React.CSSProperties => ({
    padding: "10px 16px", borderRadius: 999, cursor: "pointer", fontSize: 13, fontWeight: sel ? 600 : 500,
    whiteSpace: "nowrap", flexShrink: 0, transition: "all 0.2s",
    border: sel ? `1px solid ${accent}` : "1px solid rgba(255,255,255,0.1)",
    background: sel ? `${accent}22` : "rgba(255,255,255,0.05)",
    color: sel ? accent : "#94A3B8",
  });

  const pickCard = (sel: boolean, col: string): React.CSSProperties => ({
    padding: "16px 12px", borderRadius: 16, cursor: "pointer", textAlign: "center",
    border: sel ? `2px solid ${col}` : "1px solid rgba(255,255,255,0.08)",
    background: sel ? `${col}22` : "rgba(255,255,255,0.04)",
    transform: sel ? "scale(1.02)" : "scale(1)",
    transition: "all 0.2s",
    boxShadow: sel ? `0 4px 20px ${col}33` : "none",
  });

  const showHeader = mode !== "home";
  const showCartFab = (mode === "menu" || mode === "ai") && cartCount > 0;

  return (
    <div style={{
      minHeight: "100dvh", color: "#F1F5F9",
      fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
      background: `#070B14`,
      position: "relative", overflow: "hidden",
    }}>
      {/* Ambient background */}
      <div aria-hidden style={{
        position: "fixed", inset: 0, pointerEvents: "none",
        background: `
          radial-gradient(ellipse 80% 50% at 50% -10%, ${brandGlow}44 0%, transparent 55%),
          radial-gradient(ellipse 60% 40% at 100% 80%, ${accent}15 0%, transparent 50%),
          radial-gradient(ellipse 50% 30% at 0% 60%, ${brand}33 0%, transparent 45%)
        `,
      }} />

      {/* Sticky header */}
      {showHeader && (
        <header style={{
          position: "sticky", top: 0, zIndex: 50, padding: "12px 16px",
          display: "flex", alignItems: "center", gap: 12,
          background: "rgba(7,11,20,0.75)", backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
        }}>
          <BackBtn />
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#F8FAFC" }}>{titles[mode]}</p>
            {tableNumber && <p style={{ margin: 0, fontSize: 11, color: "#64748B" }}>Table {tableNumber}</p>}
          </div>
          {cartCount > 0 && mode !== "cart" && (
            <button type="button" onClick={() => go("cart")} style={{
              position: "relative", width: 40, height: 40, borderRadius: 12,
              border: `1px solid ${accent}44`, background: `${accent}18`, cursor: "pointer", fontSize: 18,
            }}>
              🛒
              <span style={{
                position: "absolute", top: -4, right: -4, minWidth: 18, height: 18, borderRadius: 999,
                background: accent, color: "#0A1628", fontSize: 10, fontWeight: 800,
                display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px",
              }}>{cartCount}</span>
            </button>
          )}
        </header>
      )}

      <main style={{
        maxWidth: 480, margin: "0 auto", padding: showHeader ? "20px 16px 120px" : "0 16px 120px",
        opacity: trans ? 0 : 1, transform: trans ? "translateY(8px)" : "translateY(0)",
        transition: "opacity 0.22s, transform 0.22s", position: "relative", zIndex: 1,
      }}>

        {/* ── HOME ── */}
        {mode === "home" && (
          <div style={{ paddingTop: "max(48px, env(safe-area-inset-top))", textAlign: "center" }}>
            <div style={{ marginBottom: 24, display: "flex", justifyContent: "center" }}>
              <Logo size={100} />
            </div>
            <p style={{ fontSize: 11, letterSpacing: "0.25em", color: accent, textTransform: "uppercase", marginBottom: 8, fontWeight: 600 }}>
              {restaurantTagline ?? restaurantName}
            </p>
            <h1 style={{
              fontSize: "clamp(28px, 8vw, 40px)", fontWeight: 700, margin: "0 0 8px",
              background: `linear-gradient(135deg, #fff 30%, ${accent})`,
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>{restaurantName}</h1>
            {tableNumber ? (
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 32,
                padding: "8px 16px", borderRadius: 999,
                background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
              }}>
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#10B981", boxShadow: "0 0 8px #10B981" }} />
                <span style={{ fontSize: 13, color: "#CBD5E1" }}>Table {tableNumber}</span>
              </div>
            ) : (
              <p style={{ color: "#64748B", fontSize: 13, marginBottom: 32 }}>Scannez le QR de votre table pour commander</p>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 12, textAlign: "left" }}>
              {orderId && orderStatus && orderStatus !== "BILLED" && orderStatus !== "CANCELLED" && (
                <ActionCard icon="📍" title="Commande en cours" desc="Suivez la préparation en direct" onClick={() => go("tracking")} highlight />
              )}
              <ActionCard icon="🍽️" title="Parcourir le menu" desc={`${allItems.length} plat${allItems.length !== 1 ? "s" : ""} disponibles`} onClick={() => go("menu")} highlight={!orderId} />
              {aiEnabled && (
                <ActionCard icon="✨" title="Recommandation IA" desc="Un menu personnalisé pour votre table" onClick={() => go("ai")} />
              )}
              {tableId && qrToken && (
                <ActionCard icon="💬" title="Réclamation ou avis" desc="Signalez un problème ou partagez votre expérience" onClick={() => { setFbSent(false); go("feedback"); }} />
              )}
            </div>

            <p style={{ marginTop: 40, fontSize: 11, color: "#475569", letterSpacing: "0.1em" }}>
              Propulsé par Hive
            </p>
          </div>
        )}

        {/* ── MENU ── */}
        {mode === "menu" && (
          <div>
            <div style={{ position: "relative", marginBottom: 16 }}>
              <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#64748B", fontSize: 16, pointerEvents: "none" }}>🔍</span>
              <input
                type="search"
                placeholder="Rechercher un plat…"
                value={menuSearch}
                onChange={e => setMenuSearch(e.target.value)}
                style={{ ...inp, paddingLeft: 42 }}
              />
            </div>

            <div className="hive-scroll-x" style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 8, marginBottom: 20, marginLeft: -4, paddingLeft: 4 }}>
              <button type="button" style={pill(selCat === "all")} onClick={() => setSelCat("all")}>Tout · {allItems.length}</button>
              {categories.map(c => (
                <button key={c._id} type="button" style={pill(selCat === c._id)} onClick={() => setSelCat(c._id)}>
                  {c.name} · {allItems.filter(i => i.categoryId === c._id).length}
                </button>
              ))}
            </div>

            {menuError && (
              <div style={{ textAlign: "center", padding: "32px 24px", marginBottom: 16, borderRadius: 16, background: "#EF444418", border: "1px solid #EF444444" }}>
                <p style={{ color: "#F87171", margin: "0 0 16px", fontSize: 14 }}>{menuError}</p>
                <GhostBtn onClick={loadMenu}>Réessayer</GhostBtn>
              </div>
            )}

            {!menuLoaded && !menuError && (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[1, 2, 3].map(i => (
                  <div key={i} className="hive-shimmer" style={{ height: 88, borderRadius: 16, background: "rgba(255,255,255,0.06)" }} />
                ))}
              </div>
            )}
            {menuLoaded && filtered.length === 0 && (
              <div style={{ textAlign: "center", padding: "48px 24px", color: "#64748B" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🍽️</div>
                <p style={{ margin: 0 }}>{menuSearch ? "Aucun résultat pour cette recherche." : "Aucun plat disponible."}</p>
              </div>
            )}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {filtered.map(item => {
                const qty = cartQty(item._id);
                const inCart = qty > 0;
                return (
                  <div key={item._id} style={{
                    display: "flex", alignItems: "center", gap: 14, padding: "16px 18px",
                    borderRadius: 18, border: inCart ? `1px solid ${accent}55` : "1px solid rgba(255,255,255,0.08)",
                    background: inCart ? `linear-gradient(135deg, ${accent}12, rgba(255,255,255,0.04))` : "rgba(255,255,255,0.05)",
                    boxShadow: inCart ? `0 4px 20px ${accent}18` : "0 2px 8px rgba(0,0,0,0.15)",
                    borderLeft: inCart ? `3px solid ${accent}` : undefined,
                  }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 600, color: "#F8FAFC" }}>{item.name}</p>
                      {item.description && (
                        <p style={{ margin: "0 0 8px", fontSize: 12, color: "#64748B", lineHeight: 1.45, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                          {item.description}
                        </p>
                      )}
                      <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: accent }}>{item.price} {currency}</p>
                    </div>
                    <QtyControl qty={qty} onAdd={() => addToCart(item)} onRemove={() => removeFromCart(item)} />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── AI ── */}
        {mode === "ai" && (
          <div>
            {aiStep < 4 && (
              <div style={{ marginBottom: 20, display: "flex", gap: 6 }}>
                {[0, 1, 2, 3].map(s => (
                  <div key={s} style={{
                    flex: 1, height: 4, borderRadius: 999,
                    background: s <= aiStep ? `linear-gradient(90deg, ${brand}, ${accent})` : "rgba(255,255,255,0.1)",
                    transition: "background 0.3s",
                  }} />
                ))}
              </div>
            )}

            {aiStep === 0 && (
              <>
                <h2 style={{ fontSize: 22, fontWeight: 700, margin: "0 0 8px" }}>Combien à table ?</h2>
                <p style={{ color: "#64748B", fontSize: 13, marginBottom: 24 }}>Étape 1 sur 4</p>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 28 }}>
                  {TABLE_SIZES.map(n => (
                    <div key={n} role="button" tabIndex={0} style={pickCard(partySize === n, brandLight)} onClick={() => setPartySize(n)}>
                      <span style={{ fontSize: 22, display: "block", marginBottom: 4 }}>{n <= 1 ? "👤" : n <= 3 ? "👥" : "🥂"}</span>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{n}{n === 8 ? "+" : ""}</span>
                    </div>
                  ))}
                </div>
                <PrimaryBtn full disabled={!partySize} onClick={() => partySize && setAiStep(1)}>Continuer</PrimaryBtn>
              </>
            )}
            {aiStep === 1 && (
              <>
                <h2 style={{ fontSize: 22, fontWeight: 700, margin: "0 0 8px" }}>L&apos;ambiance du soir ?</h2>
                <p style={{ color: "#64748B", fontSize: 13, marginBottom: 24 }}>Étape 2 sur 4</p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 28 }}>
                  {OCCASIONS.map(o => (
                    <div key={o.label} role="button" tabIndex={0} style={pickCard(occasion === o.label, o.color)} onClick={() => setOccasion(o.label)}>
                      <span style={{ fontSize: 24, display: "block", marginBottom: 6 }}>{o.emoji}</span>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{o.label}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <GhostBtn onClick={() => setAiStep(0)}>← Retour</GhostBtn>
                  <div style={{ flex: 1 }}><PrimaryBtn full disabled={!occasion} onClick={() => occasion && setAiStep(2)}>Continuer</PrimaryBtn></div>
                </div>
              </>
            )}
            {aiStep === 2 && (
              <>
                <h2 style={{ fontSize: 22, fontWeight: 700, margin: "0 0 8px" }}>Votre envie ?</h2>
                <p style={{ color: "#64748B", fontSize: 13, marginBottom: 24 }}>Étape 3 sur 4</p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 28 }}>
                  {CRAVINGS.map(c => (
                    <div key={c.label} role="button" tabIndex={0} style={pickCard(craving === c.label, brandLight)} onClick={() => setCraving(c.label)}>
                      <span style={{ fontSize: 24, display: "block", marginBottom: 6 }}>{c.icon}</span>
                      <span style={{ fontSize: 12, fontWeight: 600 }}>{c.label}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <GhostBtn onClick={() => setAiStep(1)}>← Retour</GhostBtn>
                  <div style={{ flex: 1 }}><PrimaryBtn full disabled={!craving} onClick={() => craving && setAiStep(3)}>Continuer</PrimaryBtn></div>
                </div>
              </>
            )}
            {aiStep === 3 && (
              <>
                <h2 style={{ fontSize: 22, fontWeight: 700, margin: "0 0 8px" }}>Préférences</h2>
                <p style={{ color: "#64748B", fontSize: 13, marginBottom: 24 }}>Étape 4 sur 4 · optionnel</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 28 }}>
                  {DIETARY.map(d => (
                    <button key={d} type="button" style={pill(dietary === d)} onClick={() => setDietary(dietary === d ? null : d)}>{d}</button>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <GhostBtn onClick={() => setAiStep(2)}>← Retour</GhostBtn>
                  <div style={{ flex: 1 }}><PrimaryBtn full onClick={() => { setAiStep(4); generateAI(); }}>✨ Révéler mon menu</PrimaryBtn></div>
                </div>
              </>
            )}
            {aiStep === 4 && (
              <div style={{ textAlign: "center" }}>
                {aiLoading ? (
                  <div style={{ padding: "40px 0" }}>
                    <div style={{ fontSize: 48, marginBottom: 20, animation: "hivePulse 2s ease-in-out infinite" }}>✨</div>
                    <p style={{ fontSize: 15, color: "#94A3B8", marginBottom: 20 }}>{loadingMsg(aiProgress)}</p>
                    <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 999, height: 8, overflow: "hidden", marginBottom: 8 }}>
                      <div style={{ height: "100%", width: `${aiProgress}%`, background: `linear-gradient(90deg, ${brand}, ${accent})`, borderRadius: 999, transition: "width 0.35s" }} />
                    </div>
                    <p style={{ fontSize: 12, color: accent, fontWeight: 600 }}>{Math.round(aiProgress)}%</p>
                  </div>
                ) : aiErr ? (
                  <>
                    <p style={{ color: "#F87171", marginBottom: 20 }}>Une erreur s&apos;est produite.</p>
                    <GhostBtn onClick={generateAI}>Réessayer</GhostBtn>
                  </>
                ) : dinner ? (
                  <div style={{ textAlign: "left" }}>
                    <div style={{
                      borderRadius: 20, padding: "24px 20px", marginBottom: 16,
                      background: `linear-gradient(160deg, ${brand}44, rgba(255,255,255,0.04))`,
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}>
                      <div style={{ fontSize: 44, textAlign: "center", marginBottom: 12 }}>{String(dinner.emoji ?? "✨")}</div>
                      <h3 style={{ fontSize: 20, fontWeight: 700, textAlign: "center", margin: "0 0 6px" }}>{String(dinner.menuTitle ?? "")}</h3>
                      <p style={{ fontSize: 13, color: "#94A3B8", textAlign: "center", fontStyle: "italic", marginBottom: 20 }}>{String(dinner.tagline ?? "")}</p>
                      {Array.from({ length: partySize ?? 1 }, (_, gi) => (
                        <div key={gi} style={{ marginBottom: 14, paddingBottom: 12, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                          {(partySize ?? 1) > 1 && <p style={{ fontSize: 11, color: accent, fontWeight: 600, marginBottom: 8, letterSpacing: "0.1em" }}>PERSONNE {gi + 1}</p>}
                          {(dinner.courses as { name: string }[])?.slice(gi * 3, gi * 3 + 3).map((c, ci) => (
                            <div key={ci} style={{ padding: "10px 0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                              <div>
                                <p style={{ fontSize: 10, color: accent, fontWeight: 600, margin: "0 0 2px", letterSpacing: "0.08em" }}>{["Entrée", "Plat", "Dessert"][ci]}</p>
                                <p style={{ fontSize: 15, margin: 0, fontWeight: 500 }}>{c.name}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      ))}
                      {(dinner.drinks as { name: string; type: string }[])?.length > 0 && (
                        <div style={{ marginTop: 12, padding: 14, borderRadius: 14, background: "rgba(0,0,0,0.2)" }}>
                          <p style={{ fontSize: 11, color: accent, fontWeight: 600, marginBottom: 10, letterSpacing: "0.1em" }}>🍷 BAR & ALCOOLS</p>
                          {(dinner.drinks as { name: string; type: string }[]).map((d, i) => (
                            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                              <span>{d.name}</span>
                              <span style={{ fontSize: 11, color: accent }}>{d.type}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {tableId && <PrimaryBtn full onClick={addAIToCart}>🛒 Commander ce menu</PrimaryBtn>}
                      <GhostBtn onClick={() => { setDinner(null); setAiStep(3); generateAI(); }}>↺ Autre suggestion</GhostBtn>
                      <GhostBtn accent onClick={() => go("menu")}>Parcourir le menu</GhostBtn>
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        )}

        {/* ── CART ── */}
        {mode === "cart" && (
          <div>
            {cart.length === 0 ? (
              <div style={{ textAlign: "center", padding: "56px 24px" }}>
                <div style={{ fontSize: 48, marginBottom: 16, opacity: 0.6 }}>🛒</div>
                <p style={{ color: "#64748B", marginBottom: 20 }}>Votre panier est vide</p>
                <GhostBtn accent onClick={() => go("menu")}>Voir le menu</GhostBtn>
              </div>
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
                  {cart.map((item, i) => (
                    <div key={i} style={{
                      display: "flex", alignItems: "center", gap: 12, padding: "16px 18px",
                      borderRadius: 16, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
                    }}>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 600 }}>{item.name}</p>
                        <p style={{ margin: 0, fontSize: 14, color: accent, fontWeight: 600 }}>
                          {item.price > 0 ? `${(item.price * item.quantity).toFixed(2)} ${currency}` : "À confirmer"}
                        </p>
                      </div>
                      <QtyControl
                        qty={item.quantity}
                        onAdd={() => setCart(c => c.map((x, ii) => ii === i ? { ...x, quantity: x.quantity + 1 } : x))}
                        onRemove={() => setCart(c => {
                          const x = c[i];
                          if (x.quantity <= 1) return c.filter((_, ii) => ii !== i);
                          return c.map((it, ii) => ii === i ? { ...it, quantity: it.quantity - 1 } : it);
                        })}
                      />
                      <button type="button" onClick={() => removeCartItem(i)} style={{ ...qtyBtn, color: "#F87171", fontSize: 14 }}>✕</button>
                    </div>
                  ))}
                </div>

                <div style={{ padding: 16, borderRadius: 16, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", marginBottom: 16 }}>
                  <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: accent, letterSpacing: "0.1em", marginBottom: 8 }}>NOTE AU CHEF</label>
                  <textarea style={{ ...inp, minHeight: 72 }} rows={2} value={orderNote} onChange={e => setOrderNote(e.target.value)} placeholder="Allergie, cuisson, préférence…" />
                </div>

                <div style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "18px 20px", borderRadius: 16, marginBottom: 16,
                  background: `linear-gradient(135deg, ${brand}33, rgba(255,255,255,0.04))`,
                  border: `1px solid ${accent}33`,
                }}>
                  <span style={{ fontSize: 14, color: "#94A3B8" }}>Total estimé</span>
                  <span style={{ fontSize: 22, fontWeight: 800, color: accent }}>{cartTotal.toFixed(2)} {currency}</span>
                </div>

                {orderErr && <p style={{ color: "#F87171", fontSize: 13, marginBottom: 12 }}>{orderErr}</p>}
                {(!tableId || !qrToken) && (
                  <div style={{ padding: 12, borderRadius: 12, background: "#F59E0B18", border: "1px solid #F59E0B44", color: "#FBBF24", fontSize: 12, marginBottom: 12 }}>
                    ⚠️ Scannez le QR de votre table pour commander.
                  </div>
                )}
                <PrimaryBtn full disabled={placing || !tableId || !qrToken} onClick={placeOrder}>
                  {placing ? "Envoi en cours…" : "✓ Envoyer la commande"}
                </PrimaryBtn>
              </>
            )}
          </div>
        )}

        {/* ── TRACKING ── */}
        {mode === "tracking" && (
          <div>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div style={{ display: "inline-block", marginBottom: 16 }}><Logo size={72} ring={false} /></div>
              <p style={{ fontSize: 12, color: "#64748B", margin: 0 }}>Ref. {orderId.slice(-8).toUpperCase()}</p>
            </div>

            <div style={{ position: "relative", paddingLeft: 8, marginBottom: 28 }}>
              <div style={{ position: "absolute", left: 27, top: 24, bottom: 24, width: 2, background: "rgba(255,255,255,0.08)", borderRadius: 999 }} />
              {TRACK_STEPS.map((step, i) => {
                const done = trackIndex >= i;
                const active = trackIndex === i;
                return (
                  <div key={step.status} style={{
                    display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 16, position: "relative",
                    opacity: done || active ? 1 : 0.35,
                  }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 12, flexShrink: 0, zIndex: 1,
                      display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
                      background: active ? `linear-gradient(135deg, ${accent}, ${brandLight})` : done ? `${accent}33` : "rgba(255,255,255,0.08)",
                      border: active ? "none" : `1px solid ${done ? accent + "55" : "rgba(255,255,255,0.1)"}`,
                      boxShadow: active ? `0 4px 16px ${accent}44` : "none",
                    }}>{step.icon}</div>
                    <div style={{
                      flex: 1, padding: "12px 16px", borderRadius: 14,
                      background: active ? `${accent}12` : "rgba(255,255,255,0.04)",
                      border: active ? `1px solid ${accent}44` : "1px solid rgba(255,255,255,0.06)",
                    }}>
                      <p style={{ margin: 0, fontSize: 15, fontWeight: active ? 700 : 500, color: active ? accent : "#E2E8F0" }}>{step.label}</p>
                      {active && <p style={{ margin: "4px 0 0", fontSize: 12, color: "#64748B" }}>En cours…</p>}
                      {done && !active && <p style={{ margin: "4px 0 0", fontSize: 12, color: "#10B981" }}>✓ Terminé</p>}
                    </div>
                  </div>
                );
              })}
            </div>

            {(orderStatus === "SERVED" || orderStatus === "READY") && tableId && qrToken && (
              <div style={{ marginBottom: 16 }}>
                {billRequested ? (
                  <div style={{ padding: 16, borderRadius: 14, textAlign: "center", background: "#10B98118", border: "1px solid #10B98144", color: "#34D399", fontSize: 14 }}>
                    💳 Addition demandée — la caisse arrive.
                  </div>
                ) : (
                  <PrimaryBtn full onClick={requestBill}>💳 Demander l&apos;addition</PrimaryBtn>
                )}
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <GhostBtn accent onClick={() => go("menu")}>+ Commander autre chose</GhostBtn>
              <GhostBtn onClick={() => { setFbSent(false); go("feedback"); }}>💬 Laisser un avis</GhostBtn>
            </div>
          </div>
        )}

        {/* ── FEEDBACK ── */}
        {mode === "feedback" && (
          <div>
            {fbSent ? (
              <div style={{ textAlign: "center", padding: "48px 24px" }}>
                <div style={{ fontSize: 56, marginBottom: 16 }}>🙏</div>
                <p style={{ color: accent, fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Merci pour votre retour !</p>
                <p style={{ color: "#64748B", fontSize: 14, marginBottom: 28 }}>L&apos;équipe en a été informée.</p>
                <GhostBtn accent onClick={() => go("home")}>Retour à l&apos;accueil</GhostBtn>
              </div>
            ) : (
              <>
                <p style={{ color: "#64748B", fontSize: 14, marginBottom: 24, lineHeight: 1.5 }}>
                  Table {tableNumber} — Partagez votre expérience ou signalez un problème.
                </p>

                <p style={{ fontSize: 11, fontWeight: 600, color: accent, letterSpacing: "0.12em", marginBottom: 10 }}>TYPE</p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
                  {([
                    { id: "COMPLAINT" as FeedbackType, label: "⚠️ Réclamation" },
                    { id: "SUGGESTION" as FeedbackType, label: "💡 Suggestion" },
                    { id: "COMPLIMENT" as FeedbackType, label: "⭐ Compliment" },
                  ]).map(t => (
                    <button key={t.id} type="button" style={pill(fbType === t.id)} onClick={() => setFbType(t.id)}>{t.label}</button>
                  ))}
                </div>

                {fbType === "COMPLIMENT" && (
                  <>
                    <p style={{ fontSize: 11, fontWeight: 600, color: accent, letterSpacing: "0.12em", marginBottom: 10 }}>NOTE (OPTIONNEL)</p>
                    <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
                      {[1, 2, 3, 4, 5].map(n => (
                        <button key={n} type="button" onClick={() => setFbRating(n)} style={{
                          width: 44, height: 44, borderRadius: 12, cursor: "pointer", fontSize: 20,
                          border: `1px solid ${fbRating >= n ? accent : "rgba(255,255,255,0.1)"}`,
                          background: fbRating >= n ? `${accent}33` : "rgba(255,255,255,0.04)",
                          color: accent,
                        }}>★</button>
                      ))}
                    </div>
                  </>
                )}

                <p style={{ fontSize: 11, fontWeight: 600, color: accent, letterSpacing: "0.12em", marginBottom: 10 }}>MESSAGE</p>
                <textarea
                  style={{ ...inp, minHeight: 120, marginBottom: 16 }}
                  value={fbMessage}
                  onChange={e => setFbMessage(e.target.value)}
                  placeholder={fbType === "COMPLAINT" ? "Décrivez le problème rencontré…" : fbType === "SUGGESTION" ? "Votre idée pour améliorer le service…" : "Ce que vous avez apprécié…"}
                  maxLength={2000}
                />
                <p style={{ fontSize: 11, color: "#475569", marginBottom: 16, textAlign: "right" }}>{fbMessage.length}/2000</p>

                {fbErr && <p style={{ color: "#F87171", fontSize: 13, marginBottom: 12 }}>{fbErr}</p>}
                <PrimaryBtn full disabled={fbSending || fbMessage.trim().length < 5} onClick={submitFeedback}>
                  {fbSending ? "Envoi…" : "Envoyer"}
                </PrimaryBtn>
              </>
            )}
          </div>
        )}
      </main>

      {/* Floating cart bar */}
      {showCartFab && (
        <div style={{
          position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 100,
          padding: "12px 16px max(16px, env(safe-area-inset-bottom))",
          background: "linear-gradient(to top, rgba(7,11,20,0.95) 60%, transparent)",
        }}>
          <div style={{ maxWidth: 480, margin: "0 auto" }}>
            <button type="button" onClick={() => go("cart")} style={{
              width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "16px 20px", borderRadius: 16, border: "none", cursor: "pointer",
              background: `linear-gradient(135deg, ${brand}, ${brandLight})`,
              boxShadow: `0 8px 32px ${brand}88`, color: "#fff",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{
                  background: accent, color: "#0A1628", borderRadius: 10, minWidth: 28, height: 28,
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 800,
                }}>{cartCount}</span>
                <span style={{ fontWeight: 700, fontSize: 15 }}>Voir ma commande</span>
              </div>
              <span style={{ fontWeight: 800, fontSize: 16 }}>{cartTotal.toFixed(2)} {currency}</span>
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes hivePulse { 0%, 100% { opacity: 0.7; transform: scale(1); } 50% { opacity: 1; transform: scale(1.05); } }
        @keyframes hiveShimmer { 0% { opacity: 0.4; } 50% { opacity: 0.7; } 100% { opacity: 0.4; } }
        .hive-shimmer { animation: hiveShimmer 1.5s ease-in-out infinite; }
        .hive-scroll-x { scrollbar-width: none; -ms-overflow-style: none; }
        .hive-scroll-x::-webkit-scrollbar { display: none; }
        * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
      `}</style>
    </div>
  );
}
