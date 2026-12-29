import { getDashData } from "@/lib/mapdata";
import { getProfiles, profileBySlug } from "@/lib/operators";
import { countLabel, ogCard, OG_SIZE, OG_TYPE } from "@/lib/og-card";

export const alt = "EVwire operator profile";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export async function generateStaticParams() {
  return getProfiles(await getDashData()).map((p) => ({ slug: p.slug }));
}

function payText(lo: number, hi: number, cur: string | null) {
  const sym = cur === "GBP" ? "£" : cur === "EUR" ? "€" : "$";
  const a = `${sym}${lo.toFixed(2)}`;
  const b = `${sym}${hi.toFixed(2)}`;
  return lo === hi ? a : `${a} to ${b}`;
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await getDashData();
  const p = profileBySlug(d, slug);
  const f = p?.facts;
  const cells: [string, string][] = f
    ? ([
        [countLabel(f.sites, "Site", "Sites"), String(f.sites)],
        [countLabel(f.stalls, "Stall", "Stalls"), String(f.stalls)],
        f.kw != null ? ["Up to", `${f.kw} kW`] : null,
        f.tesla ? ["Pay per kWh", payText(f.tesla.lo, f.tesla.hi, f.tesla.cur)] : null,
      ].filter(Boolean) as [string, string][])
    : [[countLabel(p?.stories.length ?? 0, "EVwire story", "EVwire stories"), String(p?.stories.length ?? 0)]];
  const region = p?.region === "eu" ? "Europe" : p?.region === "us" ? "United States" : "US and Europe";
  return ogCard({
    title: p?.name ?? "Operator",
    note: p?.alias ? `${p.alias}. ${region}` : region,
    cells,
  });
}
