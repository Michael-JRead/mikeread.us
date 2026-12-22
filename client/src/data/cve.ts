// Types and pure derivations for the CVE ledger. No data and no runtime imports,
// so the pages and the build (scripts/vite-site-data.ts) count CVEs with exactly
// the same functions.

/** One row of the ledger: a published CVE (or two, see cveIdsOf). */
export interface Disclosure {
  title: string;
  /** Short display title for compact renders. */
  short?: string;
  vendor: string;
  cwe?: string;
  type: string; // vulnerability class in plain language
  severity?: string; // e.g. "Important · CVSS 7.5"
  /** The CVE ID. The same ID labels one of `links`. */
  ref: string;
  /** The public records: CVE, NVD, vendor advisory, errata. */
  links: { label: string; url: string }[];
  /**
   * CVSS score per CVE identifier, keyed by id — a finding tracked under two
   * ids can be scored differently in each record (and under different CVSS
   * versions). Each is the score in that identifier's own record: the issuing
   * CNA's (its CVSS 4.0 score when it publishes both), or, where the CNA
   * published only a word rating, the CVSS 3.1 score CISA added to the same
   * record. Ids absent from this map render without a score rather than
   * borrowing another record's.
   */
  cveScores?: Record<string, CvssScore>;
  /** One-line description used by compact renders. */
  tagline?: string;
  /**
   * Longer scannable bullets. Kept as the canonical record for each finding;
   * the page intentionally renders links instead of prose — readers click through.
   */
  summary?: string[];
}

/**
 * A row as the browser gets it: only what the ledger prints or searches, with
 * the short title already chosen.
 */
export type PublishedFinding = Pick<
  Disclosure,
  "title" | "vendor" | "cwe" | "severity" | "ref" | "links" | "cveScores"
>;

/** A CVSS base score published for one CVE identifier. */
export interface CvssScore {
  score: number;
  version: "3.1" | "4.0";
  /**
   * "cisa" when the issuing CNA published only a word rating and the score is
   * the one CISA added to the same CVE record (its ADP container). The CNA's own
   * rating is kept in `vendorRating`.
   */
  source?: "cisa";
  vendorRating?: string;
}

/**
 * A product in the ledger. `match` joins against Disclosure.vendor; `key` joins
 * against the logo map in @/components/VendorLogos and is the value that
 * /offensive-security?vendor= takes.
 */
export interface VendorInfo {
  key: string;
  /** Exact Disclosure.vendor string(s) that count under this product. */
  match: string | string[];
  name: string;
  org: string;
  blurb: string;
  /** Brand tint for the logo mark (hex). */
  brand: string;
  /**
   * Monogram shown when no logo is mapped. Defaults to the first two letters of
   * `name`, which reads badly for "Apache …" products — set it explicitly there.
   */
  mono?: string;
}

/** Whether rows with this Disclosure.vendor string count under a product. */
export function matchesVendor(vendor: VendorInfo, name: string): boolean {
  return Array.isArray(vendor.match)
    ? vendor.match.includes(name)
    : vendor.match === name;
}

/** Every row, in source order, reduced to what the ledger uses. */
export function publishedFindings(all: Disclosure[]): PublishedFinding[] {
  return all.map(d => ({
    title: d.short ?? d.title,
    vendor: d.vendor,
    cwe: d.cwe,
    severity: d.severity,
    ref: d.ref,
    links: d.links,
    cveScores: d.cveScores,
  }));
}

// ---------------------------------------------------------------------------
// CVE IDs

/**
 * Every CVE identifier carried by a row, in order: the `ref` first, then any
 * further CVE ids that appear among its public records. A finding can carry two
 * identifiers: when a project assigns one per affected product (Apache James did
 * for Mime4J and James server), or when a vendor CNA and a coordinating CNA each
 * assign one to the same report. While both records stand, both are shown; one
 * rejected as a duplicate comes out of `links` and stops being counted.
 */
export function cveIdsOf(d: PublishedFinding): string[] {
  const labels = d.links.map(l => l.label).filter(l => l.startsWith("CVE-"));
  return [...new Set([d.ref, ...labels])];
}

/** The published CVSS for one identifier, if a citable source gives one. */
export function cveScoreOf(
  d: PublishedFinding,
  id: string
): CvssScore | undefined {
  return d.cveScores?.[id];
}

/** The canonical record URL for one CVE id on a row. */
export function cveUrlOf(d: PublishedFinding, id: string): string {
  return (
    d.links.find(l => l.label === id)?.url ??
    `https://www.cve.org/CVERecord?id=${id}`
  );
}

// ---------------------------------------------------------------------------
// Severity bands

export type Band = "Critical" | "High" | "Medium" | "Low" | "Unrated";

/** Distribution / legend order, most severe first. */
export const BANDS: Band[] = ["Critical", "High", "Medium", "Low", "Unrated"];

/** The qualitative band CVSS 3.1 and 4.0 both define for a base score. */
export function bandOfScore(score: number): Band {
  if (score >= 9) return "Critical";
  if (score >= 7) return "High";
  if (score >= 4) return "Medium";
  if (score > 0) return "Low";
  return "Unrated";
}

/** A vendor's word rating, mapped onto the CVSS band of the same name. */
export function bandOfWord(word: string | undefined): Band | undefined {
  if (!word) return undefined;
  const w = word.toLowerCase();
  if (w.startsWith("critical")) return "Critical";
  if (w.startsWith("high") || w.startsWith("important")) return "High";
  if (w.startsWith("moderate") || w.startsWith("medium")) return "Medium";
  if (w.startsWith("low")) return "Low";
  return undefined;
}

/** The vendor's own word rating: the leading word of `severity` ("Important · CVSS 7.5" → "Important"). */
export function vendorWordOf(d: PublishedFinding): string | undefined {
  const w = d.severity?.split("·")[0].trim();
  return w ? w : undefined;
}

/** The band one CVE ID counts under: its own record's score, else the vendor's word, else Unrated. */
export function bandOfId(d: PublishedFinding, id: string): Band {
  const s = cveScoreOf(d, id);
  if (s) return bandOfScore(s.score);
  return bandOfWord(vendorWordOf(d)) ?? "Unrated";
}

// ---------------------------------------------------------------------------
// Counts. Every count on the site is in CVE IDs.

export function idCountOf(rows: PublishedFinding[]): number {
  return rows.reduce((n, d) => n + cveIdsOf(d).length, 0);
}

export interface VendorCount {
  vendor: VendorInfo;
  count: number;
}

/**
 * Products with at least one published CVE, with their CVE ID counts,
 * ordered by count desc, ties by `vendors` order.
 */
export function vendorCounts(
  published: PublishedFinding[],
  vendors: VendorInfo[]
): VendorCount[] {
  return vendors
    .map((vendor, i) => ({
      vendor,
      count: idCountOf(published.filter(d => matchesVendor(vendor, d.vendor))),
      i,
    }))
    .filter(c => c.count > 0)
    .sort((a, b) => b.count - a.count || a.i - b.i)
    .map(({ vendor, count }) => ({ vendor, count }));
}

export interface LedgerSummary {
  cveIdCount: number;
  productsWithCve: number;
  perBand: Record<Band, { ids: number; wordOnly: number }>;
}

export function summarize(
  published: PublishedFinding[],
  vendors: VendorInfo[]
): LedgerSummary {
  const perBand = Object.fromEntries(
    BANDS.map(b => [b, { ids: 0, wordOnly: 0 }])
  ) as LedgerSummary["perBand"];
  let cveIdCount = 0;
  for (const d of published) {
    for (const id of cveIdsOf(d)) {
      cveIdCount += 1;
      const band = bandOfId(d, id);
      perBand[band].ids += 1;
      if (!cveScoreOf(d, id) && band !== "Unrated") perBand[band].wordOnly += 1;
    }
  }
  return {
    cveIdCount,
    productsWithCve: vendorCounts(published, vendors).length,
    perBand,
  };
}
