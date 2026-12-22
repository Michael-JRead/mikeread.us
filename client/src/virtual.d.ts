// Modules computed at build time from the site's own data files, by
// scripts/vite-site-data.ts. They exist so that a page can print a number
// without downloading the data it is counted from.
//
// They are separate modules on purpose: a bundler can only leave data out of a
// page when that data has a module of its own. Import the smallest one that fits.

/** The CVE rows, for the /offensive-security ledger only. Large. */
declare module "virtual:cve-ledger" {
  import type { PublishedFinding, VendorInfo } from "@/data/cve";
  export const FINDINGS: PublishedFinding[];
  /** The products those rows are in, in data order. */
  export const PRODUCTS: VendorInfo[];
}

/** The last synced Hack The Box figures, for /hackthebox. */
declare module "virtual:htb-snapshot" {
  import type { HtbSnapshot } from "@/lib/htb";
  export const SNAPSHOT: HtbSnapshot;
}

/** Single numbers and words. Cheap enough for any page. */
declare module "virtual:site-facts" {
  import type { Band } from "@/data/cve";
  export const cveIdCount: number;
  export const productCount: number;
  export const cveIdsPerBand: Record<Band, number>;
  export const certificationCount: number;
  export const writeUpCount: number;
  /** Hack The Box rank from the last synced snapshot. */
  export const htbRank: string;
}

/** Products in the CVE ledger, most CVE IDs first. */
declare module "virtual:site-facts/products" {
  import type { ProductFact } from "@/data/facts";
  export const products: ProductFact[];
}

/** One compact record per CVE ID, in data order. */
declare module "virtual:site-facts/cves" {
  import type { CveFact } from "@/data/facts";
  export const cves: CveFact[];
}

/** The hand-picked CVEs from @/data/featured, resolved to their records. */
declare module "virtual:site-facts/featured" {
  import type { CveFact } from "@/data/facts";
  export const featured: CveFact[];
}
