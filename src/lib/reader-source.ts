/** One public source line. The date is the day that source was checked. */

export type SourceBits = {
  sourceNote?: string | null;
  listedTariff?: string | null;
  verification?: string | null;
};

export function readerSource(s: SourceBits, teslaAsOf: string): string {
  const note = s.sourceNote ?? "";
  if (/Tesla post 17 Dec 2026; US DOE AFDC checked 19 Dec 2026/.test(note)) {
    return "Source: Tesla, 17 Dec 2026. Address and host from the US Department of Energy charger registry, 19 Dec 2026";
  }
  if (/Tesla post 4 Apr 2026; US DOE AFDC 457466, 21 Dec 2026/.test(note)) {
    return "Source: Tesla, 4 Apr 2026. Address and host from the US Department of Energy charger registry, 21 Dec 2026";
  }
  if (/US DOE AFDC 473162, 21 Dec 2026/.test(note)) {
    return "Source: US Department of Energy charger registry, 21 Dec 2026";
  }
  if (/AFDC|Department of Energy/i.test(note)) {
    return "Source: US Department of Energy charger registry, 15 Dec 2026";
  }
  if (s.listedTariff) {
    return "Source: Tesla open data (Netherlands), 15 Dec 2026";
  }
  const posted = note.match(/Tesla post checked (\d{1,2} [A-Z][a-z]{2} \d{4})/);
  if (posted) return `Source: Tesla, ${posted[1]}`;
  if (s.verification === "To Verify") {
    return "Source: Tesla, 15 Dec 2026";
  }
  return `Source: Tesla, ${teslaAsOf}`;
}
