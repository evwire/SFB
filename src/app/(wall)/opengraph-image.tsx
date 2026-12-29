import { getDashData } from "@/lib/mapdata";
import { countLabel, ogCard, OG_SIZE, OG_TYPE } from "@/lib/og-card";
import { ogHomeMapDataUrl } from "@/lib/og-map";

export const alt = "EVwire Supercharger for Business tracker";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default async function Image() {
  const d = await getDashData();
  const open = d.sites.filter((s) => s.phase === "open");
  const stalls = open.reduce((a, s) => a + (s.stalls ?? 0), 0);
  const operators = new Set(open.map((s) => s.operator).filter(Boolean)).size;
  const usPoints = open.filter((s) => s.region === "us").map((s) => ({ x: s.x, y: s.y }));
  return ogCard({
    titleLines: ["Anyone can now own a", "Tesla Supercharger."],
    titleItalic: "Meet the first owners.",
    note: "Open sites in the US and Europe",
    mapSrc: ogHomeMapDataUrl(usPoints),
    cells: [
      [countLabel(open.length, "Open site", "Open sites"), String(open.length)],
      [countLabel(stalls, "Stall", "Stalls"), String(stalls)],
      [countLabel(operators, "Operator", "Operators"), String(operators)],
    ],
  });
}
