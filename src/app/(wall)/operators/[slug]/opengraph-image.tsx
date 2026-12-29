import { getDashData } from "@/lib/mapdata";
import { getProfiles, profileBySlug, rangeText } from "@/lib/operators";
import { ogCard, OG_SIZE, OG_TYPE } from "@/lib/og-card";

export const alt = "EVwire operator profile";
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export async function generateStaticParams() {
  return getProfiles(await getDashData()).map((p) => ({ slug: p.slug }));
}

/** A plain card: the name, the Tesla facts strip, and "Source: Tesla". */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await getDashData();
  const p = profileBySlug(d, slug);
  const f = p?.facts;
  const cells: [string, string][] = f
    ? ([
        ["Sites", String(f.sites)],
        ["Stalls", String(f.stalls)],
        f.kw != null ? ["Up to", `${f.kw} kW`] : null,
        f.tesla ? ["Tesla owners pay", `${rangeText(f.tesla)}/kWh`] : null,
      ].filter(Boolean) as [string, string][])
    : [["EVwire stories", String(p?.stories.length ?? 0)]];
  return ogCard({
    eyebrow: "Operator",
    title: p?.name ?? "Operator",
    subtitle: p?.alias ? `(${p.alias})` : null,
    cells,
    foot: f ? "Source: Tesla" : "Quotes from EVwire articles",
  });
}
