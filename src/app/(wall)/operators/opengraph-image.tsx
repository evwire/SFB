import { getDashData } from "@/lib/mapdata";
import { getProfiles } from "@/lib/operators";
import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og-card";

export const alt = "EVwire Supercharger for Business operators";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default async function Image() {
  const d = await getDashData();
  const all = getProfiles(d);
  const tesla = all.filter((p) => p.facts);
  const sites = tesla.reduce((a, p) => a + p.facts!.sites, 0);
  return ogCard({
    eyebrow: "Operators",
    title: "Who runs these sites.",
    subtitle: "Customer-owned Tesla Superchargers",
    cells: [
      ["Operators", String(tesla.length)],
      ["Open sites", String(sites)],
      ["With stories", String(all.filter((p) => p.stories.length).length)],
    ],
    foot: "Source: Tesla",
  });
}
