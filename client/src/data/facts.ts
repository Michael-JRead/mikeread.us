// The site's numbers, derived from its data files. Build-time only: this module
// imports the full disclosure data, so pages use the virtual:site-facts modules
// (see client/src/virtual.d.ts) and take only the types from here.

import {
  cveIdsOf,
  cveScoreOf,
  matchesVendor,
  publishedFindings,
  vendorCounts,
  type PublishedFinding,
  type VendorInfo,
} from "./cve";
import { EXAMPLE_CVE, type ExampleCve } from "./featured";
import { cveLattice, type LatticeModel } from "./lattice";
import { DISCLOSURES, VENDORS } from "./offsec";
import { CERTIFICATIONS } from "./siteContent";
import { WALKTHROUGH_SUMMARIES } from "./walkthroughs/summaries";

export interface ProductFact {
  /** The value /offensive-security?vendor= takes. */
  key: string;
  name: string;
}

export interface SiteFacts {
  cveIdCount: number;
  productCount: number;
  certificationCount: number;
  writeUpCount: number;
  products: ProductFact[];
  cveIds: string[];
}

/** Rows and products the ledger page renders. */
export function ledgerData(): {
  findings: PublishedFinding[];
  products: VendorInfo[];
} {
  const findings = publishedFindings(DISCLOSURES);
  const problems = ledgerProblems(findings);
  if (problems.length > 0)
    throw new Error(
      `client/src/data/offsec.ts needs a fix:\n- ${problems.join("\n- ")}`
    );
  return {
    findings,
    products: VENDORS.filter(v =>
      findings.some(d => matchesVendor(v, d.vendor))
    ),
  };
}

/** Mistakes in the data that would make a count or a filter wrong. */
function ledgerProblems(findings: PublishedFinding[]): string[] {
  const problems: string[] = [];
  for (const d of findings) {
    const problem = (what: string) => problems.push(`"${d.title}" ${what}`);
    const ids = cveIdsOf(d);
    for (const id of ids)
      if (!/^CVE-\d{4}-\d{4,}$/.test(id))
        problem(`has "${id}" where a CVE ID belongs`);
    if (!d.links.some(l => l.label === d.ref))
      problem(`has the ref ${d.ref}, but no link with that label`);
    for (const { label, url } of d.links) {
      const inUrl: string[] = url.match(/CVE-\d{4}-\d+/g) ?? [];
      if (label.startsWith("CVE-") && !inUrl.includes(label))
        problem(`has a link labelled ${label} that goes to ${url}`);
      for (const id of inUrl)
        if (!ids.includes(id))
          problem(
            `links to ${id} under "${label}", which is not one of its CVE IDs`
          );
    }
    for (const [id, { score }] of Object.entries(d.cveScores ?? {})) {
      if (!ids.includes(id))
        problem(`has a score for ${id}, which is not one of its CVE IDs`);
      if (!(score >= 0.1 && score <= 10))
        problem(`has the score ${score} for ${id}; CVSS runs from 0.1 to 10`);
    }
    const owners = VENDORS.filter(v => matchesVendor(v, d.vendor)).length;
    if (owners !== 1)
      problems.push(
        `vendor "${d.vendor}" is matched by ${owners} VENDORS entries; it needs exactly one`
      );
  }
  const ids = findings.flatMap(cveIdsOf);
  for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i)))
    problems.push(`${id} is listed on more than one row`);
  return problems;
}

/** The ledger as a picture, and the one CVE the home page explains. */
export function record(): { lattice: LatticeModel; example: ExampleCve } {
  const { findings, products } = ledgerData();
  const row = findings.find(d => cveIdsOf(d).includes(EXAMPLE_CVE));
  const score = row && cveScoreOf(row, EXAMPLE_CVE)?.score;
  // The home page's sentence and drawing are about this product.
  if (!score || row.vendor !== "Apache Pulsar")
    throw new Error(
      `client/src/data/featured.ts names ${EXAMPLE_CVE}, which is not a scored Apache Pulsar CVE in client/src/data/offsec.ts. Fix the ID, or write and draw the example again (client/src/components/home/Example.tsx).`
    );
  return {
    lattice: cveLattice(findings, vendorCounts(findings, products)),
    example: { id: EXAMPLE_CVE, score },
  };
}

export function siteFacts(): SiteFacts {
  const { findings, products } = ledgerData();
  const cveIds = findings.flatMap(cveIdsOf);
  const counts = vendorCounts(findings, products);
  return {
    cveIdCount: cveIds.length,
    productCount: counts.length,
    certificationCount: CERTIFICATIONS.length,
    writeUpCount: WALKTHROUGH_SUMMARIES.length,
    products: counts.map(({ vendor }) => ({
      key: vendor.key,
      name: vendor.name,
    })),
    cveIds,
  };
}
