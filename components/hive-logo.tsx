import { BRAND_NAME, BRAND_LETTER } from "@/lib/brand";

const C = { indigo: "#6366F1", indigoLt: "#818CF8", text: "#F1F5F9" };

interface Props {
  size?: number;
  showName?: boolean;
  nameSize?: number;
  accent?: "indigo" | "amber" | "red";
}

const ACCENTS = {
  indigo: { bg: `linear-gradient(135deg,${C.indigo},${C.indigoLt})`, color: "#fff" },
  amber: { bg: "linear-gradient(135deg,#F59E0B,#FBBF24)", color: "#0A1628" },
  red: { bg: "linear-gradient(135deg,#EF4444,#F87171)", color: "#fff" },
};

export default function HiveLogo({ size = 28, showName = true, nameSize = 18, accent = "indigo" }: Props) {
  const a = ACCENTS[accent];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <span style={{
        width: size, height: size, borderRadius: size > 30 ? 8 : 6,
        background: a.bg, color: a.color,
        display: "inline-flex", alignItems: "center", justifyContent: "center",
        fontSize: size * 0.48, fontWeight: 800, flexShrink: 0,
      }}>{BRAND_LETTER}</span>
      {showName && (
        <span style={{ fontSize: nameSize, fontWeight: 800, color: C.text, letterSpacing: "-0.3px" }}>{BRAND_NAME}</span>
      )}
    </span>
  );
}
