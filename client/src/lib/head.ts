// Everything the build writes into each page's <head>, and the list of pages it
// prerenders. Build-time only: imported by entry-server.tsx, never by a page.

import {
  certificationCount,
  cveIdCount,
  productCount,
  writeUpCount,
} from "virtual:site-facts";
import { products } from "virtual:site-facts/products";
import { POSTS } from "@/content/blog";
import {
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCES,
  SITE_META,
  type EducationItem,
} from "@/data/siteContent";
import { WALKTHROUGH_SUMMARIES } from "@/data/walkthroughs/summaries";
import { groupBy } from "./groupBy";
import { withoutMarkdown } from "./markdown";
import { addressOf } from "./nav";
import { TITLES, postTitle, walkthroughTitle } from "./titles";

export const ORIGIN = SITE_META.canonicalUrl.replace(/\/$/, "");

export interface PageHead {
  path: string;
  /** The files, relative to client/, whose chunks the page needs (see routes.tsx). */
  modules: string[];
  title: string;
  description: string;
  /** Kept out of search engines and the sitemap. */
  noindex?: boolean;
  /** Left out where the page has no address of its own (404). */
  canonical?: string;
  /** Sitemap priority. */
  priority?: string;
  structuredData?: object;
}

// ---------------------------------------------------------------------------
// Descriptions

const MAX_DESCRIPTION = 160;

/** One line, cut at a word so that search results do not cut it mid-word. */
function clip(text: string): string {
  const line = text.replace(/\s+/g, " ").trim();
  if (line.length <= MAX_DESCRIPTION) return line;
  const cut = line.slice(0, MAX_DESCRIPTION - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:→+—-]+$/, "")}…`;
}

/** Products named in descriptions. The build fails if one is not in the ledger. */
const NAMED = [
  { key: "tomcat", as: "Apache Tomcat" },
  { key: "kafka", as: "Kafka" },
  { key: "netty", as: "Netty" },
  { key: "quarkus", as: "Quarkus" },
].map(({ key, as }) => {
  if (!products.some(p => p.key === key))
    throw new Error(
      `client/src/lib/head.ts names "${as}" in a page description, but the CVE ledger has no product with the key "${key}". Pick another product.`
    );
  return as;
});
/** "a, b and c": British English has no comma before the "and". */
const LIST = new Intl.ListFormat("en-GB");
const namedProducts = LIST.format(NAMED);

// A degree still in progress has an expected date; it is not held yet.
const AWARDS = EDUCATION.filter(e => !/expected/i.test(e.period));
const isCertificate = (e: EducationItem) => /certificate/i.test(e.degree);

/** "two University of Maryland degrees", "a SANS Technology Institute degree" */
function awardsBySchool(awards: EducationItem[], noun: string): string[] {
  const count = ["no", "a", "two", "three", "four"];
  return [...groupBy(awards, e => e.institution)].map(
    ([school, { length }]) =>
      `${count[length] ?? length} ${school} ${noun}${length === 1 ? "" : "s"}`
  );
}
const heldAwards = [
  ...awardsBySchool(
    AWARDS.filter(e => !isCertificate(e)),
    "degree"
  ),
  ...awardsBySchool(AWARDS.filter(isCertificate), "graduate certificate"),
];

// ---------------------------------------------------------------------------
// Structured data: the person the site is about. Public credentials only.

const organization = (name: string) => ({ "@type": "Organization", name });
const school = (name: string) => ({
  "@type": "CollegeOrUniversity",
  name,
});

function profile() {
  const current = EXPERIENCES[0];
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${ORIGIN}/`,
    mainEntity: {
      "@type": "Person",
      "@id": `${ORIGIN}/#person`,
      name: SITE_META.fullName,
      alternateName: "Mike Read",
      url: `${ORIGIN}/`,
      image: `${ORIGIN}/assets/profile-photo.webp`,
      jobTitle: SITE_META.role,
      worksFor: organization(current.company),
      alumniOf: [...new Set(AWARDS.map(e => e.institution))].map(school),
      hasCredential: [
        ...CERTIFICATIONS.map(c => ({
          "@type": "EducationalOccupationalCredential",
          name: c.name,
          credentialCategory: "certification",
          recognizedBy: organization(c.issuer),
        })),
        ...AWARDS.map(e => ({
          "@type": "EducationalOccupationalCredential",
          name: e.degree,
          credentialCategory: isCertificate(e) ? "certificate" : "degree",
          recognizedBy: school(e.institution),
        })),
      ],
      sameAs: Object.values(SITE_META.social),
    },
  };
}

// ---------------------------------------------------------------------------
// Pages

const hasPosts = POSTS.length > 0;

/** Every page the build prerenders. */
export const PAGES: PageHead[] = [
  {
    path: "/",
    modules: ["src/pages/Home.tsx"],
    title: TITLES.home,
    // The earlier employers and the certifications are typed here, because they are
    // shorter than their names in siteContent.ts: check them when a job changes.
    description: `${EXPERIENCES[0].role} at ${EXPERIENCES[0].company}. Previously AWS, SAIC and the US Marine Corps. CISSP, CISM, CCSP. CVEs in ${namedProducts}.`,
    priority: "1.0",
    structuredData: profile(),
  },
  {
    path: "/offensive-security",
    modules: ["src/pages/OffensiveSecurity.tsx"],
    title: TITLES.offensiveSecurity,
    description: `${cveIdCount} published CVE IDs in ${productCount} open-source products, including ${namedProducts}, each linked to its public record.`,
    priority: "0.9",
  },
  {
    path: "/hackthebox",
    modules: ["src/pages/HackTheBox.tsx"],
    title: TITLES.hackTheBox,
    description: `${writeUpCount} write-ups of retired Hack The Box machines with full attack chains, plus rank, owns and challenge counts synced daily.`,
    priority: "0.9",
  },
  ...WALKTHROUGH_SUMMARIES.map(w => ({
    path: `/hackthebox/walkthroughs/${w.slug}`,
    modules: [
      "src/pages/WalkthroughPage.tsx",
      `src/data/walkthroughs/${w.slug}.ts`,
    ],
    title: walkthroughTitle(w),
    description: withoutMarkdown(w.summary),
    priority: "0.7",
  })),
  {
    path: "/credentials",
    modules: ["src/pages/Credentials.tsx"],
    title: TITLES.credentials,
    description: `${LIST.format([
      `${certificationCount} certifications`,
      "an active Secret clearance",
      ...heldAwards,
    ])}.`,
    priority: "0.7",
  },
  {
    path: "/case-studies",
    modules: ["src/pages/CaseStudies.tsx"],
    title: TITLES.caseStudies,
    description: `Reports, policies and architecture presentations by ${SITE_META.fullName}: threat modeling, risk assessment, AWS architecture, forensics and cryptography.`,
    priority: "0.3",
  },
  {
    path: "/blog",
    modules: ["src/pages/Blog.tsx"],
    title: TITLES.blog,
    description:
      "Notes on vulnerability research, disclosure, and the security work behind Michael Read's published CVEs.",
    priority: "0.8",
    noindex: !hasPosts,
  },
  ...POSTS.map(post => ({
    path: `/blog/${post.slug}`,
    modules: ["src/pages/BlogPost.tsx"],
    title: postTitle(post),
    description: post.summary,
    priority: "0.7",
  })),
].map(page => ({
  ...page,
  description: clip(page.description),
  canonical: `${ORIGIN}${addressOf(page.path)}`,
}));

PAGES.push({
  path: "/404",
  modules: ["src/pages/NotFound.tsx"],
  title: TITLES.notFound,
  description: "This page does not exist or has moved.",
  noindex: true,
});

/** Old addresses that get a static redirect page. */
export const REDIRECTS = WALKTHROUGH_SUMMARIES.map(w => ({
  from: `/offensive-security/walkthroughs/${w.slug}`,
  to: `/hackthebox/walkthroughs/${w.slug}`,
}));
