/**
 * The CVE the home page explains in one sentence and a drawing
 * (components/home/Example.tsx). The build looks it up in offsec.ts and stops if
 * it is not there, has no score, or is about another product.
 */
export const EXAMPLE_CVE = "CVE-2026-105944";

export interface ExampleCve {
  id: string;
  score: number;
}
