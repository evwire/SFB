import data from "../../data/wall/tesla-photos.json";

/**
 * Photos from public @teslacharging posts. High and medium site matches only.
 * The visible credit is "Photo: Tesla (@teslacharging)" and creditHref is that post.
 * wallGroup is set only for a site that already has a place on the photo wall.
 */

export type TeslaPhoto = {
  id: number;
  siteId: string;
  src: string;
  thumb: string;
  w: number;
  h: number;
  focus: string;
  alt: string;
  credit: string;
  creditHref: string;
  url: string;
  name: string;
  wrap: boolean;
  wallGroup: string | null;
};

export const teslaPhotos = (data as { photos: TeslaPhoto[] }).photos;

/** Wall tiles that fly to a Find Us pin. AC Customs is on the wall only, so it is left out. */
export const teslaFlightSites: Record<number, string> = {};
for (const p of teslaPhotos) {
  if (p.wallGroup && /^\d+$/.test(p.siteId)) teslaFlightSites[p.id] = p.siteId;
}
