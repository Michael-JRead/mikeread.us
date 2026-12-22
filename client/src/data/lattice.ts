// The lattice: the picture of a list, one square per thing in it, in rows that
// carry a name (components/Lattice.tsx draws it). Pure: the build uses this for
// the CVE ledger's lattice, and /hackthebox for its own.

import {
  bySeverity,
  cveIdsOf,
  matchesVendor,
  type PublishedFinding,
  type VendorCount,
} from "./cve";
import { plural } from "../lib/plural";

export interface LatticeRow {
  /** The filter this row's name sets. */
  key: string;
  label: string;
  /** One entry per square: the key of the list row it stands for. */
  blocks: string[];
}

export interface LatticeModel {
  /** Squares in a full line. */
  cols: number;
  rows: LatticeRow[];
  /** Everything without a row of its own, one cluster of squares per group. */
  rest?: { label: string; clusters: string[][] };
  /** The picture in words. */
  summary: string;
}

/** The longest row fills the line; beyond `max` squares it wraps. */
export function latticeCols(rows: LatticeRow[], min: number, max: number) {
  const longest = Math.max(...rows.map(r => r.blocks.length));
  return Math.min(max, Math.max(min, longest));
}

/**
 * Rows with a name: the first five products, further ones while they have five
 * CVE IDs or more, eight at most. One or two left over are named as well.
 */
function namedRows(products: LatticeRow[]): number {
  const most = Math.min(8, products.length);
  let n = 0;
  while (n < most && (n < 5 || products[n].blocks.length >= 5)) n++;
  return products.length - n <= 2 ? products.length : n;
}

/** One square per CVE ID. `counts` has the products, most CVE IDs first. */
export function cveLattice(
  findings: PublishedFinding[],
  counts: VendorCount[]
): LatticeModel {
  const products = counts.map(({ vendor }) => ({
    key: vendor.key,
    label: vendor.name,
    blocks: findings
      .filter(d => matchesVendor(vendor, d.vendor))
      .sort(bySeverity)
      .flatMap(d => cveIdsOf(d).map(() => d.ref)),
  }));
  const named = namedRows(products);
  const rows = products.slice(0, named);
  const rest = products.slice(named);
  const total = products.reduce((n, p) => n + p.blocks.length, 0);
  return {
    cols: latticeCols(rows, 13, 20),
    rows,
    rest: rest.length
      ? {
          label: `${rest.length} more products`,
          clusters: rest.map(p => p.blocks),
        }
      : undefined,
    summary: `${total} published CVE IDs in ${plural(products.length, "product", "products")}, one block each: ${products
      .map(p => `${p.label} ${p.blocks.length}`)
      .join(", ")}.`,
  };
}
