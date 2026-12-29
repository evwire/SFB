import { getDashData } from "@/lib/mapdata";
import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og-card";

export const alt = "EVwire Supercharger for Business tracker";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default async function Image() {
  const d = await getDashData();
  const open = d.sites.filter((s) => s.phase === "open");
  const stalls = open.reduce((a, s) => a + (s.stalls ?? 0), 0);
  const operators = new Set(open.map((s) => s.operator).filter(Boolean)).size;
  return ogCard({
    eyebrow: "Tracker",
    title: "Meet the first owners.",
    subtitle: "Customer-owned Tesla Superchargers",
    cells: [
      ["Open sites", String(open.length)],
      ["Stalls", String(stalls)],
      ["Operators", String(operators)],
    ],
    foot: "Source: Tesla",
  });
}
