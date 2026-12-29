export type SiteStatus =
  | "Operational"
  | "Construction"
  | "Planned"
  | "At risk"
  | "Closed"
  | "Unknown";

export type Verification = "Verified" | "To Verify" | "Suspected" | "Cancelled";

/** A, primary source. B, strong secondary. C, reported or inferred. D, speculative. X, contradicted. */
export type EvidenceGrade = "A" | "B" | "C" | "D" | "X";

/**
 * Exact, geocoded to the parcel.
 * Approximate, the corridor or neighbourhood is known.
 * Area-Only, city centroid, rendered as a soft halo rather than a point.
 * None, location unknown, never rendered on the map.
 */
export type CoordPrecision = "Exact" | "Approximate" | "Area-Only" | "None";

export type SiteClass = "SfB" | "Heavy-duty";

/** One Find Us pricebook row, normalized. Null rate means Tesla sent the row without a number. */
export type FindUsRate = {
  rate: number | null;
  uom?: string | null;
  currency?: string | null;
  start?: string | null;
  end?: string | null;
  days?: string[] | null;
  fee_type?: string | null;
  tiers?: number[] | null;
};

/** Tesla/member rates, non-Tesla rates, or a book Tesla did not label. */
export type FindUsAudiencePricing = {
  tou: boolean | null;
  energy?: FindUsRate[];
  congestion?: FindUsRate[];
  other?: FindUsRate[];
  /** Set when Tesla's own label said "up to", or the book marked the rate as a ceiling. */
  congestion_qualifier?: "up to" | null;
  /** Axis text from a busy-times chart when clock ranges were not in the books. */
  chart_axis_labels?: string[] | null;
};

/**
 * Per-site rates from Tesla Find Us `effectivePricebooks`.
 * This is not `programme.economics.tesla_fee`, which is the programme-level fee.
 */
export type FindUsPricing = {
  pulled_at: string | null;
  currency: string | null;
  tesla_and_members: FindUsAudiencePricing | null;
  non_tesla: FindUsAudiencePricing | null;
  unspecified?: FindUsAudiencePricing | null;
  source: "findus_effective_pricebooks";
  book_count: number;
  capture?: "live" | "screenshot" | null;
  captured_on?: string | null;
  capture_note?: string | null;
};

export type Site = {
  slug: string;
  name: string;
  operator: string | null;
  host: string | null;
  hostType: string | null;
  /** Who built the site, when that is not the operator. Null when unknown. */
  builder: string | null;
  address: string | null;
  city: string | null;
  state: string;
  /** ISO country code when known (Europe uses this; US sites are US). */
  country?: string | null;
  lat: number | null;
  lng: number | null;
  coordPrecision: CoordPrecision;
  /** Projected into the 975 x 610 albersUsa viewBox on the server. */
  x: number | null;
  y: number | null;
  stalls: number | null;
  hardware: string | null;
  powerKw: number | null;
  status: SiteStatus;
  verification: Verification;
  evidenceGrade: EvidenceGrade;
  siteClass: SiteClass;
  firstConfirmed: string | null;
  openedOn: string | null;
  milestone: string | null;
  summary: string;
  sourceUrl: string;
  /**
   * Per-site Tesla Find Us rates. Null when this record has no parsed pricebook.
   * Not programme.economics.tesla_fee.
   */
  findusPricing: FindUsPricing | null;
  /**
   * One public tariff when a source gives a single rate and does not split Tesla and other EVs.
   * Not findusPricing. Null when no such source was recorded.
   */
  listedTariff: string | null;
  /** Where listedTariff came from, shown on the card. Null when there is no listed tariff. */
  tariffNote: string | null;
  /** Shown on To Verify cards instead of the supercharge.info sentence. Null uses that sentence. */
  sourceNote: string | null;
  /** Reader-facing source sentence, filled only on the public payload. */
  source?: string;
  /** Fields the source article did not state. Surfaced in the UI so gaps read as gaps. */
  unstated: string[];
  notes: string | null;
  /** Draft-only sources never publish. */
  publish: boolean;
  /** When set (Both view), solid open pin vs ring upcoming pin. */
  pinStyle?: "open" | "upcoming";
  /** EVwire articles that cover this Find Us site (matched, never invented). */
  articles?: FeedItem[];
};

/** Site payload after the server allowlist. Internal grading fields are omitted. */
export type PublicSite = Omit<Site, "verification" | "evidenceGrade" | "sourceNote" | "notes" | "unstated" | "publish"> & {
  source: string;
};

export type PublicSiteData = Omit<SiteData, "sites"> & { sites: PublicSite[] };

export type Aggregate = {
  slug: string;
  operator: string;
  state: string;
  sites: number;
  stalls: number;
  asOf: string;
  claim: string;
  sourceCited: string | null;
  sourceUrl: string;
  notes: string | null;
};

export type PipelineClaim = {
  operator: string;
  claim: string;
  headlineNumber: string;
  timeframe: string | null;
  asOf: string;
  sourceUrl: string;
  caveat: string | null;
};

export type FeedItem = {
  title: string;
  url: string;
  published: string | null;
  image: string | null;
  description: string | null;
};

export type Programme = {
  launched: { value: string; note: string; source_url: string; as_of: string };
  how_it_works: string[];
  economics: {
    install_cost_per_post: string;
    tesla_fee: string;
    uptime_guarantee: string;
    minimum_stalls: number;
    as_of: string;
    source_url: string;
    note: string;
  };
  markets: { list: string[]; as_of: string; source_url: string; note: string };
  primer_url: string;
  excluded_figures: string[];
};

export type DataSource = "airtable" | "tesla" | "seed";

export type Region = "us" | "europe";




export type SitePhase = "open" | "upcoming" | "both";

export type UpcomingCoverage = {
  pulled_at: string;
  complete: boolean;
  honesty_banner: string | null;
  totals: {
    totalCS: number;
    classified: number;
    gaps: number;
    http200: number;
    customerOwned: number;
    teslaOwned: number;
  };
  counts: Record<string, {
    totalCS: number;
    http200: number;
    classified?: number;
    gaps?: number;
    customerOwned: number;
    teslaOwned: number;
    CO_UnderConstruction?: number;
    CO_InDevelopment?: number;
  }>;
};

export type SiteData = {
  sites: Site[];
  aggregates: Aggregate[];
  pipeline: PipelineClaim[];
  programme: Programme;
  source: DataSource;
  generated: string;
  sourceLabel: string;
  region: Region;
  regionLabel: string;
  areaNoun: string;
  phase?: SitePhase;
  coverage?: UpcomingCoverage | null;
};

export type SciCompareRegion = {
  tesla_open: number;
  tesla_upcoming: number;
  tesla_upcoming_uc: number;
  tesla_upcoming_in_dev: number;
  sci_open: number;
  sci_upcoming: number;
  sci_upcoming_breakdown: Record<string, number>;
  overlap_note: string;
};

export type SciCompare = {
  snapshot: string;
  snapshot_label: string;
  source_sci: string;
  method_sci: string;
  method_tesla: string;
  labels: { tesla: string; sci: string };
  regions: { us: SciCompareRegion; europe: SciCompareRegion };
  why_they_differ: string;
};

/** Compact "New since last check" feed, written by `diff:sfb --changes-out`. */
export type ChangeKind =
  | "opened"
  | "new_open"
  | "reappeared"
  | "new_upcoming"
  | "back_to_upcoming"
  | "ownership_changed"
  | "removed";

export type ChangeItem = {
  kind: ChangeKind;
  id: string;
  phase: "open" | "upcoming";
  region: "US" | "Europe";
  name: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  operator: string | null;
  host: string | null;
  stalls: number | null;
  status: string | null;
  badge: string | null;
  source_url: string | null;
  last_listed?: string;
  previous_status?: string | null;
  previous_badge?: string | null;
  explanation?: "gone" | "gone_unverified" | "merged" | "replaced_by_other_pin" | "reclassified";
  merged_into?: string;
  merged_into_phase?: "open" | "upcoming";
  other_pin?: string;
  other_pin_ownership?: string | null;
  now_ownership?: string | null;
  distance_m?: number;
};

export type LatestChanges = {
  _meta: { generated: string; from: string | null; to: string | null; counts: Record<string, number> };
  items: ChangeItem[];
  removed: ChangeItem[];
};

/** Change feed without the internal _meta block. */
export type PublicChanges = {
  from: string | null;
  to: string | null;
  items: ChangeItem[];
  removed: ChangeItem[];
};
