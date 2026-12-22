// Pure derivations for the /offensive-security CVE ledger that only this page
// needs: search, filters, ordering and score copy. Counting lives in
// @/data/cve, which the build also uses for the numbers other pages print.

import { FINDINGS, PRODUCTS } from "virtual:cve-ledger";
import {
  BANDS,
  bandOfId,
  bandOfScore,
  bandOfWord,
  bySeverity,
  cveIdsOf,
  cveScoreOf,
  matchesVendor,
  vendorCounts,
  vendorWordOf,
  type Band,
  type CvssScore,
  type PublishedFinding,
  type VendorInfo,
} from "@/data/cve";

export type SortKey = "severity" | "product" | "id";

export const SORTS: [SortKey, string][] = [
  ["severity", "By severity"],
  ["product", "By product"],
  ["id", "By CVE number"],
];

/** Above this many unfiltered rows the ledger only names the last ones. */
export const TAIL_THRESHOLD = 80;
/** Full rows kept above those. */
export const TAIL_HEAD = 60;

/** Products, most CVE IDs first. */
export const BY_PRODUCT = vendorCounts(FINDINGS, PRODUCTS);

const bandsOf = (d: PublishedFinding) => cveIdsOf(d).map(id => bandOfId(d, id));

/** The severities that occur, worst first, with their CVE IDs counted. */
export const BY_BAND = BANDS.map(key => ({
  key,
  count: FINDINGS.flatMap(bandsOf).filter(band => band === key).length,
})).filter(({ count }) => count > 0);

/** The product a row counts under. The build checks that there is exactly one. */
export const productOf = (d: PublishedFinding): VendorInfo =>
  PRODUCTS.find(v => matchesVendor(v, d.vendor))!;

/** The records a row opens to: all but the CVE ID links, which it shows. */
export const extraRecords = (d: PublishedFinding) =>
  d.links.filter(l => !l.label.startsWith("CVE-"));

// ---------------------------------------------------------------------------
// Search and filters

/** Everything a row prints, open or closed, in lower case. */
const TEXT = new Map(
  FINDINGS.map(d => {
    const { name, org } = productOf(d);
    const labels = d.links.map(l => l.label);
    const text = [d.title, d.vendor, name, org, d.cwe, d.ref, ...labels];
    return [d, text.join(" ").toLowerCase()];
  })
);

export interface LedgerFilters {
  sev: Band[];
  vendorKey: string | null;
  q: string;
}

export const NO_FILTERS: LedgerFilters = { sev: [], vendorKey: null, q: "" };

export const hasFilters = ({ sev, vendorKey, q }: LedgerFilters) =>
  sev.length > 0 || vendorKey !== null || q.trim() !== "";

/** The rows that match every filter, in the order of the data. */
export function filterRows({ sev, vendorKey, q }: LedgerFilters) {
  const terms = q.toLowerCase().split(/\s+/);
  return FINDINGS.filter(
    d =>
      (sev.length === 0 || bandsOf(d).some(b => sev.includes(b))) &&
      (vendorKey === null || productOf(d).key === vendorKey) &&
      terms.every(term => TEXT.get(d)!.includes(term))
  );
}

// ---------------------------------------------------------------------------
// Ordering

/** "CVE-2026-105944" → [2026, 105944]. */
const cveNumber = (id: string) => id.split("-").slice(1).map(Number);

/** A sorted copy. Rows that are equal keep the order they came in. */
export function sortRows(rows: PublishedFinding[], sort: SortKey) {
  const place = (d: PublishedFinding) =>
    BY_PRODUCT.findIndex(({ vendor }) => vendor === productOf(d));
  const orders = {
    severity: bySeverity,
    product: (a, b) => place(a) - place(b) || bySeverity(a, b),
    id: (a, b) => {
      const [yearA, numberA] = cveNumber(a.ref);
      const [yearB, numberB] = cveNumber(b.ref);
      return yearB - yearA || numberB - numberA;
    },
  } satisfies Record<
    SortKey,
    (a: PublishedFinding, b: PublishedFinding) => number
  >;
  return [...rows].sort(orders[sort]);
}

// ---------------------------------------------------------------------------
// Where a score comes from

export const VENDOR_RATING_TIP =
  "The CVE record carries no usable CVSS score; this is the vendor's own rating.";

export const cisaTip = ({ vendorRating }: CvssScore) =>
  `Scored by CISA in the CVE record. The vendor rates it ${vendorRating ?? "in words only"}.`;

/** One sentence per CVE ID for the open row. */
export function scoreSentence(d: PublishedFinding, id: string): string {
  const s = cveScoreOf(d, id);
  if (s) {
    const head = `${id}: CVSS ${s.version} base score ${s.score.toFixed(1)} (${bandOfScore(s.score)})`;
    return s.source === "cisa"
      ? `${head}. ${cisaTip(s)}`
      : `${head}, published in the CVE record.`;
  }
  const word = vendorWordOf(d);
  if (bandOfWord(word))
    return `${id}: The CVE record carries no usable CVSS score; this is the vendor's own rating: ${word}.`;
  return `${id}: The CVE record carries no usable CVSS score.`;
}
