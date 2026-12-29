import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/png";

export function nameSize(name: string) {
  if (name.length > 34) return 52;
  if (name.length > 24) return 68;
  if (name.length > 18) return 80;
  return 96;
}

export function ogCard({
  eyebrow,
  title,
  subtitle,
  cells,
  foot,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string | null;
  cells: [string, string][];
  foot: string;
}) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, background: "#f2f5f4", color: "#0b1116" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, fontWeight: 700 }}>
          <div style={{ width: 16, height: 16, borderRadius: 8, background: "#1b9152" }} />
          EVwire · Supercharger for Business
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 24, color: "#15693e", letterSpacing: 3, textTransform: "uppercase" }}>{eyebrow}</div>
          <div style={{ fontSize: nameSize(title), fontWeight: 700, letterSpacing: -3, lineHeight: 1.05 }}>{title}</div>
          {subtitle ? <div style={{ display: "flex", fontSize: 34, color: "#4f5b66" }}>{subtitle}</div> : null}
        </div>
        <div style={{ display: "flex", gap: 40, borderTop: "2px solid #0b1116", paddingTop: 26 }}>
          {cells.map(([k, v]) => (
            <div key={k} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: 20, color: "#4f5b66", textTransform: "uppercase", letterSpacing: 2 }}>{k}</div>
              <div style={{ fontSize: 52, fontWeight: 600 }}>{v}</div>
            </div>
          ))}
          <div style={{ marginLeft: "auto", alignSelf: "flex-end", fontSize: 20, color: "#4f5b66", whiteSpace: "nowrap" }}>{foot}</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
