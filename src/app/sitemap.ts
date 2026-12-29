import type { MetadataRoute } from "next";
import { getDashData } from "@/lib/mapdata";
import { getProfiles, SITE } from "@/lib/operators";

function latestDate(isoDates: string[]) {
  const stamps = isoDates.filter(Boolean).sort();
  return stamps.length ? new Date(`${stamps[stamps.length - 1]}T00:00:00Z`) : undefined;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const dash = await getDashData();
  const lastModified = latestDate([dash.asOfIso.us, dash.asOfIso.eu, dash.asOfIso.upcoming]);
  const profiles = getProfiles(dash);
  return [
    { url: SITE, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE}/operators`, lastModified, changeFrequency: "weekly", priority: 0.8 },
    ...profiles.map((p) => ({ url: `${SITE}/operators/${p.slug}`, lastModified, changeFrequency: "weekly" as const, priority: p.stories.length ? 0.7 : 0.5 })),
  ];
}
