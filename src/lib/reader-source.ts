/** One public source line. The date is the day that source was checked. */

export type SourceBits = {
  sourceNote?: string | null;
  listedTariff?: string | null;
  verification?: string | null;
};

export function readerSource(s: SourceBits, teslaAsOf: string): string {
  const note = s.sourceNote ?? "";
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
