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

/**
 * The ledger as a picture, for the home page and the ledger's masthead, and the
 * CVE from @/data/featured with its score.
 */
declare module "virtual:record" {
  import type { ExampleCve } from "@/data/featured";
  import type { LatticeModel } from "@/data/lattice";
  export const RECORD: LatticeModel;
  export const EXAMPLE: ExampleCve;
}

/** The last synced Hack The Box figures, for /hackthebox. */
declare module "virtual:htb-snapshot" {
  import type { HtbSnapshot } from "@/lib/htb";
  export const SNAPSHOT: HtbSnapshot;
}

/** Single numbers. Cheap enough for any page. */
declare module "virtual:site-facts" {
  export const cveIdCount: number;
  export const productCount: number;
  export const certificationCount: number;
  export const writeUpCount: number;
}

/** Products in the CVE ledger, most CVE IDs first. */
declare module "virtual:site-facts/products" {
  import type { ProductFact } from "@/data/facts";
  export const products: ProductFact[];
}
