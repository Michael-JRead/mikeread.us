// Types and pure derivations for the CVE ledger. No data and no runtime imports,
// so the pages and the build (scripts/vite-site-data.ts) count CVEs with exactly
// the same functions.

/** One row of the ledger: a published CVE (or two, see cveIdsOf). */
export interface Disclosure {
  title: string;
  /** What the ledger prints instead of `title`. */
  short?: string;
  vendor: string;
  cwe?: string;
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
  // The finding in more words. Not sent to the browser (see PublishedFinding).
  /** The vulnerability class in plain language. */
  type?: string;
  tagline?: string;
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

/** A product in the ledger. `match` joins against Disclosure.vendor. */
export interface VendorInfo {
  /** The value /offensive-security?vendor= takes. */
  key: string;
  /** Exact Disclosure.vendor string(s) that count under this product. */
  match: string | string[];
  name: string;
  org: string;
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

/**
 * Numeric weight for ordering findings by how serious they are: the CVSS score
 * when the row carries one, otherwise the vendor's severity word.
 */
function severityWeight(d: PublishedFinding): number {
  const scored = Object.values(d.cveScores ?? {}).map(s => s.score);
  if (scored.length > 0) return Math.max(...scored);
  const m = d.severity?.match(/CVSS\s+([\d.]+)/i);
  if (m) return parseFloat(m[1]);
  const s = (d.severity ?? "").toLowerCase();
  if (s.includes("critical")) return 9.5;
  if (s.includes("high") || s.includes("important")) return 7.4;
  if (s.includes("moderate") || s.includes("medium")) return 5.4;
  if (s.includes("low")) return 3;
  return 0;
}

/** Most severe first, then the row with more public records. */
export function bySeverity(a: PublishedFinding, b: PublishedFinding): number {
  return (
    severityWeight(b) - severityWeight(a) || b.links.length - a.links.length
  );
}

// ---------------------------------------------------------------------------
// Counts. Every count on the site is in CVE IDs.

export function idCountOf(rows: PublishedFinding[]): number {
  return rows.reduce((n, d) => n + cveIdsOf(d).length, 0);
}

export interface BandCount {
  band: Band;
  count: number;
}

/** The severity bands that occur, most severe first, with their CVE ID counts. */
export function bandCounts(rows: PublishedFinding[]): BandCount[] {
  const bands = rows.flatMap(d => cveIdsOf(d).map(id => bandOfId(d, id)));
  return BANDS.map(band => ({
    band,
    count: bands.filter(b => b === band).length,
  })).filter(({ count }) => count > 0);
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
