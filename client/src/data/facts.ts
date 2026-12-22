// The site's numbers, derived from its data files. Build-time only: this module
// imports the full disclosure data, so pages use the virtual:site-facts modules
// (see client/src/virtual.d.ts) and take only the types from here.

import {
  BANDS,
  bandOfId,
  cveIdsOf,
  cveScoreOf,
  matchesVendor,
  publishedFindings,
  summarize,
  vendorCounts,
  type Band,
  type CvssScore,
  type PublishedFinding,
  type VendorInfo,
} from "./cve";
import { htbSnapshot, type HtbStats } from "../lib/htb";
import { FEATURED_CVE_IDS } from "./featured";
import { DISCLOSURES, VENDORS } from "./offsec";
import { CERTIFICATIONS } from "./siteContent";
import { WALKTHROUGH_SUMMARIES } from "./walkthroughs/summaries";

export interface ProductFact {
  /** The value /offensive-security?vendor= takes. */
  key: string;
  name: string;
}

export interface CveFact {
  id: string;
  vendorKey: string;
  vendorName: string;
  band: Band;
  /** Absent when the record carries only a word rating. */
  score?: number;
  scoreVersion?: CvssScore["version"];
  /** Who published the score in the CVE record: the issuing CNA, or CISA. */
  scoreSource?: "cna" | "cisa";
  cwe?: string;
  title: string;
}

export interface SiteFacts {
  cveIdCount: number;
  productCount: number;
  cveIdsPerBand: Record<Band, number>;
  certificationCount: number;
  writeUpCount: number;
  htbRank: string;
  products: ProductFact[];
  cves: CveFact[];
  featured: CveFact[];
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

function cveFacts(
  findings: PublishedFinding[],
  products: VendorInfo[]
): CveFact[] {
  return findings.flatMap(d => {
    // ledgerData() has checked that every row has exactly one product.
    const vendor = products.find(v => matchesVendor(v, d.vendor))!;
    return cveIdsOf(d).map(id => {
      const s = cveScoreOf(d, id);
      return {
        id,
        vendorKey: vendor.key,
        vendorName: vendor.name,
        band: bandOfId(d, id),
        score: s?.score,
        scoreVersion: s?.version,
        scoreSource: s && (s.source ?? "cna"),
        cwe: d.cwe,
        title: d.title,
      };
    });
  });
}

/** `htbStats` is the parsed client/public/assets/htb-stats.json. */
export function siteFacts(htbStats: HtbStats): SiteFacts {
  const { findings, products } = ledgerData();
  const { cveIdCount, productsWithCve, perBand } = summarize(
    findings,
    products
  );
  const cves = cveFacts(findings, products);
  return {
    cveIdCount,
    productCount: productsWithCve,
    cveIdsPerBand: Object.fromEntries(
      BANDS.map(b => [b, perBand[b].ids])
    ) as Record<Band, number>,
    certificationCount: CERTIFICATIONS.filter(c => c.status === "Active")
      .length,
    writeUpCount: WALKTHROUGH_SUMMARIES.length,
    htbRank: htbSnapshot(htbStats).profile.rank,
    products: vendorCounts(findings, products).map(({ vendor }) => ({
      key: vendor.key,
      name: vendor.name,
    })),
    cves,
    featured: FEATURED_CVE_IDS.map(id => {
      const cve = cves.find(c => c.id === id);
      if (!cve)
        throw new Error(
          `client/src/data/featured.ts lists ${id}, which is not a published CVE in client/src/data/offsec.ts. Fix the ID or remove it.`
        );
      return cve;
    }),
  };
}
