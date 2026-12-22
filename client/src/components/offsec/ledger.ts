// Pure derivations for the /offensive-security CVE ledger that only this page
// needs: search, filters, ordering and score copy. Counting lives in
// @/data/cve, which the build also uses for the numbers other pages print.

import { FINDINGS, PRODUCTS } from "virtual:cve-ledger";
import {
  BANDS,
  bandOfId,
  bandOfScore,
  bandOfWord,
  cveIdsOf,
  cveScoreOf,
  matchesVendor,
  vendorWordOf,
  type Band,
  type CvssScore,
  type PublishedFinding,
  type VendorCount,
  type VendorInfo,
} from "@/data/cve";

export {
  BANDS,
  bandOfScore,
  bandOfWord,
  idCountOf,
  vendorWordOf,
  type Band,
  type LedgerSummary,
  type VendorCount,
} from "@/data/cve";
export { ICON, plural } from "@/components/dossier/shared";

export type SortKey = "severity" | "product" | "id";

export const SORT_KEYS: SortKey[] = ["severity", "product", "id"];

/** Above this many unfiltered rows the ledger condenses its tail into ID lines. */
export const TAIL_THRESHOLD = 80;
/** Full rows kept above the condensed tail. */
export const TAIL_HEAD = 60;
/** Rail chips shown at md+ while the rail is collapsed. */
export const RAIL_COLLAPSED = 14;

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

/** Every row, in source order. */
export const PUBLISHED: PublishedFinding[] = FINDINGS;

/** The records behind the row expander: everything except the CVE ID links on the row. */
export function extraRecords(
  d: PublishedFinding
): { label: string; url: string }[] {
  return d.links.filter(l => !l.label.startsWith("CVE-"));
}

export function bandsOf(d: PublishedFinding): Band[] {
  return cveIdsOf(d).map(id => bandOfId(d, id));
}

/** Highest band across a row's IDs (the row tick colour). */
export function topBand(d: PublishedFinding): Band {
  const bands = bandsOf(d);
  for (const b of BANDS) if (bands.includes(b)) return b;
  return "Unrated";
}

// Numeric weight for ordering findings by how serious they are: the CVSS score
// when the row carries one, otherwise the vendor's severity word.
export function severityWeight(d: PublishedFinding): number {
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

export function vendorOf(d: PublishedFinding): VendorInfo | undefined {
  return PRODUCTS.find(v => matchesVendor(v, d.vendor));
}

/** Stable React key / panel id seed: the first CVE ID. */
export function rowKey(d: PublishedFinding): string {
  return d.ref;
}

// ---------------------------------------------------------------------------
// Search: displayed fields only.

const searchCache = new WeakMap<PublishedFinding, string>();

export function searchText(d: PublishedFinding): string {
  const hit = searchCache.get(d);
  if (hit !== undefined) return hit;
  const v = vendorOf(d);
  const text = [
    d.title,
    d.vendor,
    v?.name,
    v?.org,
    d.cwe,
    ...cveIdsOf(d),
    ...d.links.map(l => l.label),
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
export function filterRows(
  all: PublishedFinding[],
  f: LedgerFilters
): PublishedFinding[] {
  const vendor = f.vendorKey
    ? PRODUCTS.find(v => v.key === f.vendorKey)
    : undefined;
  const terms = queryTerms(f.q);
  return all.filter(d => {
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
// Ordering

function bySeverity(a: PublishedFinding, b: PublishedFinding): number {
  return (
    severityWeight(b) - severityWeight(a) ||
    b.links.length - a.links.length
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
 * - product: rail order (count desc, ties by data order), severity within.
 * - id: year desc, then sequence desc, of the first CVE ID.
 */
export function sortRows(
  rows: PublishedFinding[],
  sort: SortKey,
  rail: VendorCount[]
): PublishedFinding[] {
  const out = [...rows];
  if (sort === "severity") return out.sort(bySeverity);
  if (sort === "id") {
    return out.sort((a, b) => {
      const [ya, sa] = cveNumber(cveIdsOf(a)[0]);
      const [yb, sb] = cveNumber(cveIdsOf(b)[0]);
      return yb - ya || sb - sa;
    });
  }
  const railIndex = (d: PublishedFinding) => {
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
export function scoreSentence(d: PublishedFinding, id: string): string {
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
