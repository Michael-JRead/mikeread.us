// Pure derivations for the /offensive-security CVE ledger. No React here: every
// number the page prints comes from these functions over DISCLOSURES / VENDORS,
// so the ledger, its filters and the homepage counter can never drift apart.
//
// The page is CVE-only: it renders findings whose status is "CVE published" and
// nothing else. Other rows stay in the data file but are neither shown nor counted.

import {
  DISCLOSURES,
  PUBLISHED_CVES,
  VENDORS,
  cveIdsOf,
  cveScoreOf,
  cvssRating,
  matchesVendor,
  type CvssScore,
  type Disclosure,
  type VendorInfo,
} from "@/data/offsec";

export type Band = "Critical" | "High" | "Medium" | "Low" | "Unrated";
export type SortKey = "severity" | "product" | "id";

/** Distribution / legend order, most severe first. */
export const BANDS: Band[] = ["Critical", "High", "Medium", "Low", "Unrated"];
export const SORT_KEYS: SortKey[] = ["severity", "product", "id"];

/** Above this many unfiltered rows the ledger condenses its tail into ID lines. */
export const TAIL_THRESHOLD = 80;
/** Full rows kept above the condensed tail. */
export const TAIL_HEAD = 60;
/** Rail chips shown at md+ while the rail is collapsed. */
export const RAIL_COLLAPSED = 14;

/** Icon sizes (px) shared by the ledger components. */
export const ICON = { xs: 10, sm: 11, md: 12, lg: 14, xl: 16 } as const;

/** Severity pill tones (unchanged from the previous page). */
export const RATING_TONE: Record<Band, string> = {
  Critical: "border-red-500/50 bg-red-500/15 text-red-200",
  High: "border-orange-400/40 bg-orange-500/10 text-orange-200",
  Medium: "border-amber-400/35 bg-amber-500/10 text-amber-200",
  Low: "border-slate-600/60 bg-slate-800/50 text-slate-300",
  Unrated: "border-slate-600/60 bg-slate-900/50 text-slate-300",
};

/** Solid fills for the row tick and the distribution bar. */
export const BAND_SOLID: Record<Band, string> = {
  Critical: "bg-red-500",
  High: "bg-orange-400",
  Medium: "bg-amber-400",
  Low: "bg-slate-500",
  Unrated: "bg-slate-700",
};

export function isPublished(d: Disclosure): boolean {
  return d.status === "CVE published";
}

/** Every published finding, in source order. The only rows the page renders. */
export const PUBLISHED: Disclosure[] = DISCLOSURES.filter(isPublished);

/** Every public record for a row, normalized to one list. */
export function recordLinks(d: Disclosure): { label: string; url: string }[] {
  if (d.links) return d.links;
  if (d.url) return [{ label: d.ref ?? "public record", url: d.url }];
  return [];
}

/** The records behind the row expander: everything except the CVE ID links on the row. */
export function extraRecords(d: Disclosure): { label: string; url: string }[] {
  return recordLinks(d).filter(l => !l.label.startsWith("CVE-"));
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
export function vendorWordOf(d: Disclosure): string | undefined {
  const w = d.severity?.split("·")[0].trim();
  return w ? w : undefined;
}

export function bandOfScore(score: number): Band {
  const r = cvssRating(score);
  return r === "None" ? "Unrated" : r;
}

/** The band one CVE ID counts under: its own record's score, else the vendor's word, else Unrated. */
export function bandOfId(d: Disclosure, id: string): Band {
  const s = cveScoreOf(d, id);
  if (s) return bandOfScore(s.score);
  return bandOfWord(vendorWordOf(d)) ?? "Unrated";
}

export function bandsOf(d: Disclosure): Band[] {
  return cveIdsOf(d).map(id => bandOfId(d, id));
}

/** Highest band across a row's IDs (the row tick colour). */
export function topBand(d: Disclosure): Band {
  const bands = bandsOf(d);
  for (const b of BANDS) if (bands.includes(b)) return b;
  return "Unrated";
}

// Numeric weight for ordering findings by how serious they are: the CVSS score
// when the row carries one, otherwise the vendor's severity word.
export function severityWeight(d: Disclosure): number {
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

export function vendorOf(d: Disclosure): VendorInfo | undefined {
  return VENDORS.find(v => matchesVendor(v, d.vendor));
}

/** Stable React key / panel id seed: the first CVE ID, else vendor + reference. */
export function rowKey(d: Disclosure): string {
  return cveIdsOf(d)[0] ?? `${d.vendor}|${d.ref ?? d.title}`;
}

export function displayTitle(d: Disclosure): string {
  return d.short ?? d.title;
}

// ---------------------------------------------------------------------------
// Search: displayed fields only. Never type, tagline, summary or status, and
// never the long title when a short one exists.

const searchCache = new WeakMap<Disclosure, string>();

export function searchText(d: Disclosure): string {
  const hit = searchCache.get(d);
  if (hit !== undefined) return hit;
  const v = vendorOf(d);
  const text = [
    displayTitle(d),
    d.vendor,
    v?.name,
    v?.org,
    d.cwe,
    ...cveIdsOf(d),
    ...recordLinks(d).map(l => l.label),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  searchCache.set(d, text);
  return text;
}

export function queryTerms(q: string): string[] {
  return q.toLowerCase().split(/\s+/).filter(Boolean);
}

export interface LedgerFilters {
  sev: Band[];
  vendorKey: string | null;
  q: string;
}

export function hasFilters(f: LedgerFilters): boolean {
  return f.sev.length > 0 || f.vendorKey !== null || f.q.trim() !== "";
}

/** Published findings matching every active filter, in source order. */
export function filterRows(all: Disclosure[], f: LedgerFilters): Disclosure[] {
  const vendor = f.vendorKey
    ? VENDORS.find(v => v.key === f.vendorKey)
    : undefined;
  const terms = queryTerms(f.q);
  return all.filter(d => {
    if (!isPublished(d)) return false;
    if (f.sev.length > 0 && !bandsOf(d).some(b => f.sev.includes(b)))
      return false;
    if (vendor && !matchesVendor(vendor, d.vendor)) return false;
    if (terms.length > 0) {
      const text = searchText(d);
      if (!terms.every(t => text.includes(t))) return false;
    }
    return true;
  });
}

// ---------------------------------------------------------------------------
// Counts

export interface VendorCount {
  vendor: VendorInfo;
  count: number;
}

/**
 * Products with at least one published CVE finding, with their finding counts,
 * ordered by count desc, ties by VENDORS order. Not affected by search/severity.
 */
export function vendorCounts(all: Disclosure[]): VendorCount[] {
  const published = all.filter(isPublished);
  return VENDORS.map((vendor, i) => ({
    vendor,
    count: published.filter(d => matchesVendor(vendor, d.vendor)).length,
    i,
  }))
    .filter(c => c.count > 0)
    .sort((a, b) => b.count - a.count || a.i - b.i)
    .map(({ vendor, count }) => ({ vendor, count }));
}

export interface LedgerSummary {
  cveIdCount: number;
  cveFindingCount: number;
  productsWithCve: number;
  perBand: Record<Band, { ids: number; wordOnly: number }>;
}

export function summarize(all: Disclosure[]): LedgerSummary {
  const published = all.filter(isPublished);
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
    cveFindingCount: published.length,
    productsWithCve: VENDORS.filter(v =>
      published.some(d => matchesVendor(v, d.vendor))
    ).length,
    perBand,
  };
}

export function idCountOf(rows: Disclosure[]): number {
  return rows.reduce((n, d) => n + cveIdsOf(d).length, 0);
}

// ---------------------------------------------------------------------------
// Ordering

function bySeverity(a: Disclosure, b: Disclosure): number {
  return (
    severityWeight(b) - severityWeight(a) ||
    recordLinks(b).length - recordLinks(a).length
  );
}

/** "CVE-2026-105944" → [2026, 105944]. */
function cveNumber(id: string | undefined): [number, number] {
  const m = id?.match(/^CVE-(\d{4})-(\d+)$/);
  return m ? [Number(m[1]), Number(m[2])] : [0, 0];
}

/**
 * Sorted copy of `rows` (which arrive in source order; Array.prototype.sort is
 * stable, so source order is the final tiebreak).
 * - severity: severityWeight desc, then record count desc.
 * - product: rail order (count desc, ties by VENDORS order), severity within.
 * - id: year desc, then sequence desc, of the first CVE ID.
 */
export function sortRows(
  rows: Disclosure[],
  sort: SortKey,
  rail: VendorCount[]
): Disclosure[] {
  const out = [...rows];
  if (sort === "severity") return out.sort(bySeverity);
  if (sort === "id") {
    return out.sort((a, b) => {
      const [ya, sa] = cveNumber(cveIdsOf(a)[0]);
      const [yb, sb] = cveNumber(cveIdsOf(b)[0]);
      return yb - ya || sb - sa;
    });
  }
  const railIndex = (d: Disclosure) => {
    const i = rail.findIndex(c => matchesVendor(c.vendor, d.vendor));
    return i === -1 ? rail.length : i;
  };
  return out.sort((a, b) => railIndex(a) - railIndex(b) || bySeverity(a, b));
}

// ---------------------------------------------------------------------------
// Score provenance copy (one builder, so the row, the tail and the detail panel agree)

export const VENDOR_RATING_TIP =
  "The CVE record carries no usable CVSS score; this is the vendor's own rating.";

export function cisaTip(score: CvssScore): string {
  return `Scored by CISA in the CVE record. The vendor rates it ${score.vendorRating ?? "in words only"}.`;
}

/** One sentence per CVE ID for the detail panel. */
export function scoreSentence(d: Disclosure, id: string): string {
  const s = cveScoreOf(d, id);
  if (s) {
    const head = `${id}: CVSS ${s.version} base score ${s.score.toFixed(1)} (${bandOfScore(s.score)})`;
    return s.source === "cisa"
      ? `${head}. ${cisaTip(s)}`
      : `${head}, published in the CVE record.`;
  }
  const word = vendorWordOf(d);
  if (word && bandOfWord(word)) {
    return `${id}: The CVE record carries no usable CVSS score; this is the vendor's own rating: ${word}.`;
  }
  return `${id}: The CVE record carries no usable CVSS score.`;
}

export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

// ---------------------------------------------------------------------------
// Dev-only guard rails (there is no unit-test runner in the repo).

export function checkInvariants(all: Disclosure[]): string[] {
  const errors: string[] = [];
  const s = summarize(all);
  const bandSum = BANDS.reduce((n, b) => n + s.perBand[b].ids, 0);
  if (bandSum !== s.cveIdCount)
    errors.push(`band counts sum to ${bandSum}, expected ${s.cveIdCount}`);
  if (s.cveIdCount !== PUBLISHED_CVES.length) {
    errors.push(
      `ledger counts ${s.cveIdCount} CVE IDs but the homepage counter has ${PUBLISHED_CVES.length}`
    );
  }
  if (vendorCounts(all).length !== s.productsWithCve)
    errors.push("rail chip count differs from the Products figure");
  const published = all.filter(isPublished);
  for (const d of published) {
    if (!vendorOf(d)) errors.push(`no VENDORS entry matches "${d.vendor}"`);
    if (cveIdsOf(d).length === 0)
      errors.push(`published finding without a CVE ID: ${d.title}`);
  }
  const ids = published.flatMap(cveIdsOf);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length)
    errors.push(`CVE IDs listed on more than one finding: ${dupes.join(", ")}`);
  const keys = published.map(rowKey);
  if (new Set(keys).size !== keys.length)
    errors.push("row keys are not unique");
  return errors;
}

if (import.meta.env.DEV) {
  const problems = checkInvariants(DISCLOSURES);
  if (problems.length)
    console.error(
      "[offsec ledger] invariant check failed:\n- " + problems.join("\n- ")
    );
}
