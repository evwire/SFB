import "server-only";
import { readerSource } from "./reader-source";
import type { LatestChanges, PublicChanges, PublicSite, PublicSiteData, Site, SiteData } from "./types";

export type { PublicSite, PublicSiteData };

export function publicSite(s: Site, teslaAsOf: string): PublicSite {
  const { verification: _v, evidenceGrade: _e, sourceNote: _n, notes: _notes, unstated: _u, publish: _p, ...rest } = s;
  return { ...rest, source: readerSource(s, teslaAsOf) };
}

export function publicSiteData(data: SiteData, teslaAsOf: string): PublicSiteData {
  return { ...data, sites: data.sites.map((s) => publicSite(s, teslaAsOf)) };
}

export function publicChanges(changes: LatestChanges): PublicChanges {
  return {
    from: changes._meta.from,
    to: changes._meta.to,
    items: changes.items,
    removed: changes.removed,
  };
}
