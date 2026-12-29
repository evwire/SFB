import { getDashData } from "@/lib/mapdata";
import { getProfiles } from "@/lib/operators";
import { countLabel, ogCard, OG_SIZE, OG_TYPE } from "@/lib/og-card";

export const alt = "EVwire Supercharger for Business operators";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default async function Image() {
  const d = await getDashData();
  const all = getProfiles(d);
  const tesla = all.filter((p) => p.facts);
  const sites = tesla.reduce((a, p) => a + p.facts!.sites, 0);
  return ogCard({
    title: "Who runs these sites.",
    note: "Open sites in the US and Europe",
    cells: [
      [countLabel(tesla.length, "Operator", "Operators"), String(tesla.length)],
      [countLabel(sites, "Open site", "Open sites"), String(sites)],
      ["Covered by EVwire", String(all.filter((p) => p.stories.length).length)],
    ],
  });
}
