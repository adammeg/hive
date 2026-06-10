"use client";
import { useEffect, useState } from "react";
import type { PlanDef } from "@/lib/plans";

const C = { card: "#141422", border: "#1E1E38", indigo: "#6366F1", indigoLt: "#818CF8", text: "#F1F5F9", muted: "#94A3B8", faint: "#3A3A5C", green: "#10B981" };

export default function BillingPage() {
  const [current, setCurrent] = useState<PlanDef | null>(null);
  const [plans, setPlans] = useState<PlanDef[]>([]);
  const [usage, setUsage] = useState({ tables: 0, staff: 0 });
  const [upgrading, setUpgrading] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  const load = () => fetch("/api/admin/billing").then(r => r.json()).then(d => {
    if (!d.error) { setCurrent(d.currentPlan); setPlans(d.plans); setUsage(d.usage); }
  });

  useEffect(() => { load(); }, []);

  const upgrade = async (planId: string) => {
    setUpgrading(planId); setMsg("");
    const res = await fetch("/api/admin/billing", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan: planId }),
    });
    const d = await res.json();
    if (res.ok) { setMsg(d.message); await load(); }
    else setMsg(d.error);
    setUpgrading(null);
  };

  return (
    <div className="hive-page-padding" style={{ color: C.text, maxWidth: "900px" }}>
      <p style={{ fontSize: "11px", letterSpacing: "3px", color: C.indigoLt, textTransform: "uppercase", marginBottom: "6px" }}>Hive SaaS</p>
      <h1 style={{ fontSize: "26px", fontWeight: 700, marginBottom: "8px" }}>Abonnement</h1>
      <p style={{ color: C.muted, fontSize: "14px", marginBottom: "28px" }}>Gérez votre plan et vos limites.</p>

      {msg && <div style={{ background: `${C.green}18`, border: `1px solid ${C.green}44`, borderRadius: "8px", padding: "12px 16px", marginBottom: "20px", color: C.green, fontSize: "13px" }}>{msg}</div>}

      {/* Current usage */}
      {current && (
        <div style={{ background: C.card, border: `1px solid ${C.indigo}44`, borderRadius: "12px", padding: "20px", marginBottom: "28px" }}>
          <p style={{ fontSize: "13px", fontWeight: 700, color: C.indigoLt, marginBottom: "12px" }}>Plan actuel : {current.name}</p>
          <div className="hive-form-grid">
            <div>
              <p style={{ fontSize: "12px", color: C.muted, marginBottom: "6px" }}>Tables ({usage.tables} / {current.maxTables})</p>
              <div style={{ background: C.faint, borderRadius: "999px", height: "6px", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.min(100, (usage.tables / current.maxTables) * 100)}%`, background: C.indigo, borderRadius: "999px" }} />
              </div>
            </div>
            <div>
              <p style={{ fontSize: "12px", color: C.muted, marginBottom: "6px" }}>Employés ({usage.staff} / {current.maxStaff})</p>
              <div style={{ background: C.faint, borderRadius: "999px", height: "6px", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.min(100, (usage.staff / current.maxStaff) * 100)}%`, background: C.indigoLt, borderRadius: "999px" }} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Plans */}
      <div className="hive-plan-grid">
        {plans.map(plan => {
          const isCurrent = current?.id === plan.id;
          const isPro = plan.id === "PRO";
          return (
            <div key={plan.id} style={{ background: C.card, border: `1px solid ${isCurrent ? C.indigo : isPro ? `${C.indigoLt}55` : C.border}`, borderRadius: "14px", padding: "24px", position: "relative" }}>
              {isCurrent && <span style={{ position: "absolute", top: "12px", right: "12px", background: C.indigo, color: "#fff", fontSize: "10px", padding: "3px 10px", borderRadius: "999px", fontWeight: 700 }}>ACTUEL</span>}
              <p style={{ fontSize: "18px", fontWeight: 700, marginBottom: "4px" }}>{plan.name}</p>
              <p style={{ fontSize: "28px", fontWeight: 800, color: C.indigoLt, marginBottom: "16px" }}>
                {plan.price === 0 ? "Gratuit" : `${plan.price} ${plan.currency}`}
                {plan.price > 0 && <span style={{ fontSize: "13px", color: C.muted, fontWeight: 400 }}>/mois</span>}
              </p>
              <ul style={{ listStyle: "none", padding: 0, margin: "0 0 20px" }}>
                {plan.features.map(f => (
                  <li key={f} style={{ fontSize: "13px", color: C.muted, padding: "5px 0", display: "flex", gap: "8px" }}>
                    <span style={{ color: C.green }}>✓</span>{f}
                  </li>
                ))}
              </ul>
              {!isCurrent && (
                <button onClick={() => upgrade(plan.id)} disabled={upgrading === plan.id}
                  style={{ width: "100%", padding: "12px", background: isPro ? `linear-gradient(135deg,${C.indigo},${C.indigoLt})` : "transparent", border: `1px solid ${C.indigo}55`, borderRadius: "8px", color: isPro ? "#fff" : C.indigoLt, fontSize: "13px", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
                  {upgrading === plan.id ? "Activation…" : `Passer à ${plan.name}`}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <p style={{ marginTop: "24px", fontSize: "12px", color: C.faint, textAlign: "center" }}>
        Paiement à la caisse pour vos clients · Abonnement Hive géré ici (intégration Stripe à venir).
      </p>
    </div>
  );
}
