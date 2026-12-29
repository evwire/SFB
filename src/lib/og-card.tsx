import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { ogGroundDataUrl } from "./og-ground";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/png";

let fontsPromise: Promise<{ name: string; data: Buffer; weight: 500 | 600; style: "normal" | "italic" }[]> | null = null;

async function loadFonts() {
  if (!fontsPromise) {
    const dir = join(process.cwd(), "node_modules/@fontsource/fraunces/files");
    fontsPromise = Promise.all([
      readFile(join(dir, "fraunces-latin-600-normal.woff")),
      readFile(join(dir, "fraunces-latin-600-italic.woff")),
      readFile(join(dir, "fraunces-latin-500-normal.woff")),
    ]).then(([roman, italic, medium]) => [
      { name: "Fraunces", data: roman, weight: 600 as const, style: "normal" as const },
      { name: "Fraunces", data: italic, weight: 600 as const, style: "italic" as const },
      { name: "Fraunces", data: medium, weight: 500 as const, style: "normal" as const },
    ]);
  }
  return fontsPromise;
}

export function nameSize(name: string) {
  if (name.length > 28) return 52;
  if (name.length > 20) return 60;
  if (name.length > 16) return 68;
  return 76;
}

export function countLabel(n: number, one: string, many: string) {
  return n === 1 ? one : many;
}

export async function ogCard({
  title,
  titleLines,
  titleItalic,
  note,
  cells,
  mapSrc,
}: {
  title?: string;
  titleLines?: string[];
  titleItalic?: string;
  note?: string;
  cells: [string, string][];
  mapSrc?: string;
}) {
  const [bg, fonts] = await Promise.all([ogGroundDataUrl(), loadFonts()]);
  const lines = titleLines ?? (title ? [title] : []);
  const headlineSize = titleItalic ? 54 : nameSize(lines.join(" "));
  const longValue = cells.some(([, value]) => value.length > 8);
  const statSize = cells.length > 3 || longValue ? 32 : 46;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#06080B", color: "#F2F5F4" }}>
        <img src={bg} width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} />
        {mapSrc ? <img src={mapSrc} width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} /> : null}
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "54px 64px 48px" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div style={{ width: 12, height: 12, borderRadius: 6, background: "#1B9152", marginRight: 12 }} />
            <div style={{ display: "flex", fontFamily: "Fraunces", fontSize: 28, fontWeight: 600, letterSpacing: -0.4 }}>EVwire</div>
            <div style={{ display: "flex", width: 1, height: 18, background: "rgba(242,245,244,0.28)", marginLeft: 18, marginRight: 18 }} />
            <div style={{ display: "flex", fontFamily: "Fraunces", fontSize: 22, fontWeight: 500, color: "#A6B1BC" }}>Supercharger for Business</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", maxWidth: mapSrc ? 640 : 720 }}>
            <div style={{ display: "flex", flexDirection: "column", fontFamily: "Fraunces", fontWeight: 600, letterSpacing: -1.6, lineHeight: 1.02 }}>
              {lines.map((line) => (
                <div key={line} style={{ display: "flex", fontSize: headlineSize }}>{line}</div>
              ))}
              {titleItalic ? (
                <div style={{ display: "flex", fontSize: 54, fontStyle: "italic", color: "#5FE39A", marginTop: 6 }}>{titleItalic}</div>
              ) : null}
            </div>
            {note ? (
              <div style={{ display: "flex", marginTop: 18, fontFamily: "Fraunces", fontSize: 22, fontWeight: 500, color: "#A6B1BC" }}>{note}</div>
            ) : null}
          </div>

          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "flex-end" }}>
              {cells.map(([label, value], i) => (
                <div
                  key={label}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    ...(cells.length > 3 ? {} : { width: 168 }),
                    marginRight: i === cells.length - 1 ? 0 : cells.length > 3 ? 40 : 48,
                  }}
                >
                  <div style={{ display: "flex", fontFamily: "Fraunces", fontSize: statSize, fontWeight: 600, color: "#5FE39A", letterSpacing: -1, whiteSpace: "nowrap" }}>{value}</div>
                  <div style={{ display: "flex", marginTop: 8, fontFamily: "Fraunces", fontSize: 20, fontWeight: 500, color: "#A6B1BC", whiteSpace: "nowrap" }}>{label}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", padding: "9px 16px", borderRadius: 999, background: "rgba(16,21,27,0.78)", border: "1px solid rgba(242,245,244,0.12)" }}>
              <div style={{ width: 8, height: 8, borderRadius: 4, background: "#1B9152", marginRight: 8 }} />
              <div style={{ display: "flex", fontFamily: "Fraunces", fontSize: 16, fontWeight: 500, color: "#F2F5F4" }}>sfb.evwire.com</div>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
