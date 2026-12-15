import { EUROPE_COUNTRIES } from "./europe-countries.generated";

/**
 * ISO country code to the name drawn on the Europe map.
 * Only for Europe. US state codes are a different list (AL is Albania here, Alabama there).
 */
export function countryName(code: string | null): string | null {
  if (!code) return null;
  if (code === "GB") return "United Kingdom";
  return EUROPE_COUNTRIES.find((c) => c.abbr === code)?.name ?? code;
}
