// Offensive-security disclosure data. Every row is the owner's real, externally
// verifiable upstream security work.

export type DisclosureStatus =
  | "Merged"
  | "Advisory pending"
  | "CVE published"
  | "Confirmed — CVE pending"
  | "Fix in progress"
  | "Accepted (hardening)";

export interface Disclosure {
  title: string;
  /** Short display title for compact renders (finding rows, pending cards). */
  short?: string;
  vendor: string;
  cwe?: string;
  type: string; // vulnerability class in plain language
  status: DisclosureStatus;
  severity?: string; // e.g. "Important · CVSS 7.5"
  ref?: string; // short label for the single-link case (PR number, CVE id)
  url?: string;
  /** Multiple labeled public records (CVE, NVD, vendor advisory, errata). */
  links?: { label: string; url: string }[];
  /**
   * CVSS score per CVE identifier, keyed by id — a finding tracked under two
   * ids can be scored differently in each record (and under different CVSS
   * versions). Each is the score in that identifier's own record: the issuing
   * CNA's (its CVSS 4.0 score when it publishes both), or, where the CNA
   * published only a word rating, the CVSS 3.1 score CISA added to the same
   * record. Ids absent from this map render without a score rather than
   * borrowing another record's.
   */
  cveScores?: Record<string, CvssScore>;
  /** One-line description used by compact renders (the CVE hero). */
  tagline?: string;
  /**
   * Longer scannable bullets. Kept as the canonical record for each finding;
   * the page intentionally renders links instead of prose — readers click through.
   */
  summary?: string[];
}

/** A CVSS base score published for one CVE identifier. */
export interface CvssScore {
  score: number;
  version: "3.1" | "4.0";
  /**
   * "cisa" when the issuing CNA published only a word rating and the score is
   * the one CISA added to the same CVE record (its ADP container). The CNA's own
   * rating is kept in `vendorRating`.
   */
  source?: "cisa";
  vendorRating?: string;
}

export type CvssRating = "Critical" | "High" | "Medium" | "Low" | "None";

/** The qualitative band CVSS 3.1 and 4.0 both define for a base score. */
export function cvssRating(score: number): CvssRating {
  if (score >= 9) return "Critical";
  if (score >= 7) return "High";
  if (score >= 4) return "Medium";
  if (score > 0) return "Low";
  return "None";
}

/** "CVSS 7.5" or "CVSS 8.7 (v4.0)". */
export function formatCvss(s: CvssScore): string {
  return `CVSS ${s.score.toFixed(1)}${s.version === "4.0" ? " (v4.0)" : ""}`;
}

/**
 * A vendor/product the owner has contributed security research to.
 * `match` joins against Disclosure.vendor; `key` joins against the logo map
 * in @/components/VendorLogos.
 */
export interface VendorInfo {
  key: string;
  /** Exact Disclosure.vendor string(s) this card aggregates. */
  match: string | string[];
  name: string;
  org: string;
  blurb: string;
  /** Brand tint for the logo mark (hex). */
  brand: string;
  /**
   * Monogram shown when no logo is mapped. Defaults to the first two letters of
   * `name`, which reads badly for "Apache …" products — set it explicitly there.
   */
  mono?: string;
}

/** Whether a vendor card aggregates rows with this Disclosure.vendor string. */
export function matchesVendor(vendor: VendorInfo, name: string): boolean {
  return Array.isArray(vendor.match) ? vendor.match.includes(name) : vendor.match === name;
}

// Card order on the page — largest body of work first.
export const VENDORS: VendorInfo[] = [
  {
    key: "quarkus",
    match: "Quarkus / Red Hat",
    name: "Quarkus",
    org: "Red Hat",
    blurb: "Red Hat's Kubernetes-native Java framework — the supersonic, subatomic runtime.",
    brand: "#4695EB",
  },
  {
    key: "vertx",
    match: "Eclipse Vert.x",
    name: "Eclipse Vert.x",
    org: "Eclipse Foundation",
    blurb: "The reactive, event-driven toolkit for the JVM — and the engine underneath Quarkus.",
    brand: "#782A90",
  },
  {
    key: "kafka",
    match: "Apache Kafka",
    name: "Apache Kafka",
    org: "Apache Software Foundation",
    blurb: "The distributed event-streaming platform powering most of the world's data pipelines.",
    brand: "#e2e8f0",
  },
  {
    key: "artemis",
    match: "Apache ActiveMQ Artemis",
    name: "ActiveMQ Artemis",
    org: "Apache Software Foundation",
    blurb: "Apache's high-performance, multi-protocol message broker.",
    brand: "#D22128",
  },
  {
    key: "springio",
    match: ["Spring Boot", "Spring AI"],
    name: "Spring",
    org: "Spring team / Broadcom",
    blurb: "The Java application framework family: Spring Boot, the most widely deployed, and Spring AI.",
    brand: "#6DB33F",
  },
  {
    key: "keycloak",
    match: "Keycloak",
    name: "Keycloak",
    org: "CNCF / Red Hat",
    blurb: "The open-source identity and access management platform behind Red Hat SSO.",
    brand: "#4D4D4D",
  },
  {
    key: "netty",
    match: "Netty",
    name: "Netty",
    org: "Netty project",
    blurb: "The asynchronous event-driven network framework underneath much of the JVM ecosystem.",
    brand: "#A3B8CC",
  },
  {
    key: "tomcat",
    match: "Apache Tomcat",
    name: "Apache Tomcat",
    org: "Apache Software Foundation",
    blurb: "The most widely deployed Java servlet container and web server.",
    brand: "#F8DC75",
  },
  {
    key: "httpd",
    match: "Apache HTTP Server",
    name: "Apache HTTP Server",
    org: "Apache Software Foundation",
    blurb: "The web server the open web was built on, and the project the Apache Foundation grew out of.",
    brand: "#D22128",
  },
  {
    key: "gitea",
    match: "Gitea",
    name: "Gitea",
    org: "Gitea",
    blurb: "The self-hosted Git service and CI platform behind a large share of private forges.",
    brand: "#609926",
  },
  {
    key: "cxf",
    match: "Apache CXF",
    name: "Apache CXF",
    org: "Apache Software Foundation",
    blurb: "The JAX-RS and JAX-WS services framework under a long tail of enterprise Java web services.",
    brand: "#6EA8DC",
    mono: "CX",
  },
  {
    key: "pulsar",
    match: "Apache Pulsar",
    name: "Apache Pulsar",
    org: "Apache Software Foundation",
    blurb: "The multi-tenant, geo-replicated messaging and streaming platform.",
    brand: "#35A7E0",
  },
  {
    key: "freerdp",
    match: "FreeRDP",
    name: "FreeRDP",
    org: "FreeRDP project",
    blurb: "The open-source Remote Desktop Protocol client and library behind most Linux RDP clients.",
    brand: "#4FA3D9",
  },
  {
    key: "openbao",
    match: "OpenBao",
    name: "OpenBao",
    org: "OpenSSF",
    blurb: "The open-source, community-governed fork of HashiCorp Vault for secrets management.",
    brand: "#336D5C",
  },
  {
    key: "jackson",
    match: "Jackson",
    name: "Jackson",
    org: "FasterXML",
    blurb: "The de-facto JSON and binary data-format library for Java.",
    brand: "#C0CA33",
    mono: "JK",
  },
  {
    key: "nodeforge",
    match: "node-forge",
    name: "node-forge",
    org: "Digital Bazaar",
    blurb: "The pure-JavaScript TLS, X.509 and cryptography toolkit used across the npm ecosystem.",
    brand: "#E0874A",
    mono: "NF",
  },
  {
    key: "james",
    match: "Apache James",
    name: "Apache James",
    org: "Apache Software Foundation",
    blurb: "The modular Java mail server, and Mime4J, the MIME parsing library underneath it.",
    brand: "#C99A5B",
    mono: "JM",
  },
  {
    key: "nifi",
    match: "Apache NiFi",
    name: "Apache NiFi",
    org: "Apache Software Foundation",
    blurb: "The dataflow platform for routing, transforming and moving data between systems.",
    brand: "#7FA6BC",
    mono: "NI",
  },
  {
    key: "mongoose",
    match: "Mongoose",
    name: "Mongoose",
    org: "Automattic",
    blurb: "The most widely used MongoDB object modelling library for Node.js.",
    brand: "#C2463A",
  },
  {
    key: "hibernate",
    match: "Hibernate Validator",
    name: "Hibernate Validator",
    org: "Red Hat / IBM",
    blurb: "The reference implementation of Jakarta Validation, the bean-validation layer under Spring Boot, Quarkus and Jakarta EE servers.",
    brand: "#8FA8B5",
    mono: "HV",
  },
  {
    key: "openliberty",
    match: "Open Liberty",
    name: "Open Liberty",
    org: "IBM",
    blurb: "IBM's open-source Jakarta EE and MicroProfile runtime, and the code base of WebSphere Liberty.",
    brand: "#7BA4D9",
    mono: "OL",
  },
  {
    key: "grizzly",
    match: "Eclipse Grizzly",
    name: "Eclipse Grizzly",
    org: "Eclipse Foundation",
    blurb: "The NIO framework and HTTP server underneath Eclipse GlassFish.",
    brand: "#B08D6A",
    mono: "GZ",
  },
  {
    key: "pinot",
    match: "Apache Pinot",
    name: "Apache Pinot",
    org: "Apache Software Foundation",
    blurb: "The real-time distributed OLAP datastore for low-latency, user-facing analytics.",
    brand: "#A774B0",
    mono: "PI",
  },
  {
    key: "undertow",
    match: "Undertow",
    name: "Undertow",
    org: "Red Hat / JBoss",
    blurb: "The embeddable Java web server behind WildFly and JBoss EAP.",
    brand: "#D0463B",
    mono: "UN",
  },
  {
    key: "floci",
    match: "Floci",
    name: "Floci",
    org: "floci-io",
    blurb: "The free, open-source local emulator of AWS services: no account, no auth token, just docker compose up.",
    brand: "#5AA9E6",
    mono: "FL",
  },
];

// All rows are the owner's real, externally verifiable upstream security work.
export const DISCLOSURES: Disclosure[] = [
  {
    title:
      "Quarkus REST Data Panache: a non-security @MethodProperties silently drops class-level rolesAllowed → anonymous access",
    short: "@MethodProperties silently drops class-level rolesAllowed → unauthenticated endpoint",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-425",
    type: "Missing authorization — security requirement dropped by code generation",
    status: "CVE published",
    severity: "Important · CVSS 9.1",
    ref: "CVE-2026-87744",
    cveScores: {
      "CVE-2026-87744": { score: 9.1, version: "3.1" },
    },
    tagline:
      "Quarkus REST Data Panache generates CRUD endpoints whose access is restricted by @ResourceProperties(rolesAllowed). Customizing one operation with @MethodProperties without re-declaring the roles made the code generator silently drop the class-level security requirement, so that endpoint defaulted to permissive, unauthenticated access under the default configuration. Fixed in Red Hat build of Quarkus 3.27.6 and 3.33.4.",
    links: [
      { label: "CVE-2026-87744", url: "https://www.cve.org/CVERecord?id=CVE-2026-87744" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-87744" },
      { label: "Red Hat", url: "https://access.redhat.com/security/cve/CVE-2026-87744" },
      { label: "RHSA-2026:83082", url: "https://access.redhat.com/errata/RHSA-2026:83082" },
      { label: "RHSA-2026:83520", url: "https://access.redhat.com/errata/RHSA-2026:83520" },
      { label: "RHBZ#2530524", url: "https://bugzilla.redhat.com/show_bug.cgi?id=2530524" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Quarkus security team",
      "When an operation is customized with @MethodProperties and its roles are not re-declared, the code generator drops the class-level @ResourceProperties(rolesAllowed) requirement for that operation",
      "The generated endpoint then defaults to permissive, unauthenticated access, exposing it to unauthorized information disclosure or data modification; reproduced on a packaged Quarkus 3.39.1 application under the default security configuration",
      "Fixed in Red Hat build of Quarkus 3.27.6 and 3.33.4 (RHSA-2026:83082, RHSA-2026:83520)",
    ],
  },
  {
    title: "Quarkus REST multipart part-header memory-exhaustion DoS",
    short: "REST multipart part-header memory-exhaustion DoS",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-770",
    type: "Uncontrolled Resource Consumption (unauthenticated DoS)",
    status: "CVE published",
    severity: "Important · CVSS 7.5",
    ref: "CVE-2026-16308",
    cveScores: {
      "CVE-2026-16308": { score: 7.5, version: "3.1" },
    },
    tagline:
      "Unauthenticated multipart/form-data request exhausts the JVM heap in RESTEasy Reactive — fixed in Red Hat build of Quarkus 3.27.4.SP3, with downstream advisories from IBM and others.",
    links: [
      { label: "CVE-2026-16308", url: "https://www.cve.org/CVERecord?id=CVE-2026-16308" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-16308" },
      { label: "Red Hat", url: "https://access.redhat.com/security/cve/CVE-2026-16308" },
      { label: "GHSA-g8rv-gp9f-q875", url: "https://github.com/advisories/GHSA-g8rv-gp9f-q875" },
      { label: "RHSA-2026:47189", url: "https://access.redhat.com/errata/RHSA-2026:47189" },
      { label: "IBM", url: "https://www.ibm.com/support/pages/security-bulletin-ibm-enterprise-build-quarkus-affected-dos-vulnerability" },
    ],
    summary: [
      "Discovered and responsibly disclosed to the Quarkus / Red Hat security team",
      "Unauthenticated multipart/form-data request with an oversized part-header section exhausts the JVM heap in RESTEasy Reactive's MultipartParser (OutOfMemoryError)",
      "Fixed in Red Hat build of Quarkus 3.27.4.SP3; downstream advisories issued by IBM and others, with IBM's advisory crediting me by name",
    ],
  },
  {
    title: "Quarkus OIDC: cross-tenant authentication bypass via shared token-introspection cache",
    short: "OIDC cross-tenant auth bypass via shared token-introspection cache",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-524",
    type: "Cross-tenant authentication bypass (sensitive-cache reuse)",
    status: "CVE published",
    // IBM issued this record and scores it CVSS 3.1 5.3 (C:L); the record wins.
    severity: "Medium · CVSS 5.3",
    ref: "CVE-2026-19625",
    cveScores: {
      "CVE-2026-19625": { score: 5.3, version: "3.1" },
    },
    tagline:
      "In multi-tenant Quarkus OIDC deployments, opaque access tokens are cached by token value alone — with no tenant discriminator — so a token introspected for one tenant is reused to authenticate it against another, defeating tenant isolation. Red Hat–assigned CVE, rated Important.",
    links: [
      { label: "CVE-2026-19625", url: "https://www.cve.org/CVERecord?id=CVE-2026-19625" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-19625" },
      { label: "Red Hat", url: "https://access.redhat.com/security/cve/CVE-2026-19625" },
    ],
    summary: [
      "Discovered and responsibly disclosed to the Quarkus / Red Hat security team",
      "Quarkus OIDC keys its token-introspection cache on the opaque token value only, with no tenant discriminator; in a multi-tenant application a token introspected under one tenant is served from cache for another, bypassing tenant isolation (scope-changed, CVSS 8.7)",
      "Red Hat assigned CVE-2026-19625 (RHBZ#2517693) and rated it Important; the fix is a tenant-scoped cache key",
    ],
  },
  {
    title: "Quarkus spring-web: authorization bypass via URL query-string manipulation (@RequestHeader)",
    short: "spring-web reads @RequestHeader from the URL query string (authz bypass)",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-551",
    type: "Authorization bypass (query string parsed as a request header)",
    status: "CVE published",
    severity: "Important · CVSS 7.4",
    ref: "CVE-2026-19651",
    cveScores: {
      "CVE-2026-19651": { score: 7.4, version: "3.1" },
    },
    tagline:
      "The quarkus-spring-web compatibility layer resolves Spring @RequestHeader values from the URL query string, so an unauthenticated caller who cannot set a trusted request header can pass it as a query parameter instead — bypassing header-based authorization. Fixed in Quarkus 3.39.2 and up; credited.",
    links: [
      { label: "CVE-2026-19651", url: "https://www.cve.org/CVERecord?id=CVE-2026-19651" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-19651" },
      { label: "Red Hat", url: "https://access.redhat.com/security/cve/CVE-2026-19651" },
      { label: "GHSA-vv4c-mhvm-c6gv", url: "https://github.com/quarkusio/quarkus/security/advisories/GHSA-vv4c-mhvm-c6gv" },
    ],
    summary: [
      "Discovered and responsibly disclosed to the Quarkus / Red Hat security team",
      "quarkus-spring-web maps Spring's @RequestHeader binding such that header values are also read from the URL query string; a caller who cannot set a trusted header can instead supply it as a query parameter, defeating header-based authorization and tenant isolation (CVSS 7.4)",
      "Red Hat assigned CVE-2026-19651 (RHBZ#2517694, CWE-551) rated Important; fixed in Quarkus 4.0.0 / 3.40.0 / 3.39.2 / 3.33.4 / 3.27.6, and the GitHub Security Advisory GHSA-vv4c-mhvm-c6gv credits me (Michael-JRead)",
    ],
  },
  {
    title: "Apache ActiveMQ Artemis: JMS/Core message-selector LIKE ReDoS (super-linear CPU DoS)",
    short: "JMS/Core message-selector LIKE ReDoS (super-linear CPU DoS)",
    vendor: "Apache ActiveMQ Artemis",
    cwe: "CWE-1333",
    type: "Regular-expression denial of service (algorithmic complexity)",
    status: "CVE published",
    // Severity per the CVE record as imported into the GitHub Advisory
    // Database (GHSA-c9m2-388v-p4rq); no numeric CVSS published there.
    severity: "Moderate",
    ref: "CVE-2026-75880",
    cveScores: {
      "CVE-2026-75880": { score: 6.5, version: "3.1", source: "cisa", vendorRating: "Moderate" },
    },
    tagline:
      "The SQL92 LIKE operator in the JMS/Core message-selector engine compiled to a backtracking Java regex, so an authenticated client attaching a consumer with a crafted wildcard selector drove super-linear CPU per delivered message and occupied a shared broker thread. Fixed by the Artemis PMC with wildcard caps in the selector compiler.",
    links: [
      { label: "CVE-2026-75880", url: "https://www.cve.org/CVERecord?id=CVE-2026-75880" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-75880" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache ActiveMQ security team",
      "An authenticated client could attach a consumer whose selector used crafted wildcards, causing excessive evaluation during message delivery and occupying a shared broker thread",
      "Accepted by the Artemis PMC, who authored the fix in ComparisonExpression (wildcard caps) and assigned CVE-2026-75880",
    ],
  },
  {
    title: "Apache ActiveMQ Artemis: Java deserialization via message-based management parameter processing",
    short: "Java deserialization via message-based management requests",
    vendor: "Apache ActiveMQ Artemis",
    cwe: "CWE-502",
    type: "Deserialization of untrusted data",
    status: "CVE published",
    // Severity per the CVE record as imported into the GitHub Advisory
    // Database (GHSA-73q3-xq4g-44wj); no numeric CVSS published there.
    severity: "Moderate",
    ref: "CVE-2026-57822",
    cveScores: {
      "CVE-2026-57822": { score: 6.5, version: "3.1", source: "cisa", vendorRating: "Important" },
    },
    tagline:
      "When the broker processes management-via-messaging requests, parameter processing triggers Java deserialization of a client-supplied object — reachable by a messaging client holding MANAGE permission. Reported after tracing the deserialization ahead of the per-operation management check.",
    links: [
      { label: "CVE-2026-57822", url: "https://www.cve.org/CVERecord?id=CVE-2026-57822" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-57822" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache ActiveMQ security team",
      "Artemis deserialized an untrusted, client-supplied object out of a management message during parameter processing on the management-via-messaging path",
      "Apache assigned CVE-2026-57822, scoping the affected path to clients authorized with MANAGE permission",
    ],
  },
  {
    title: "Apache ActiveMQ Artemis: unauthenticated durable-queue creation over the Core protocol",
    short: "Unauthenticated durable-queue creation via the Core protocol",
    vendor: "Apache ActiveMQ Artemis",
    cwe: "CWE-306",
    type: "Missing authentication / authorization for a critical function",
    status: "CVE published",
    // Severity per the CVE record as imported into the GitHub Advisory
    // Database (GHSA-593h-2v8w-vxpx); no numeric CVSS published there.
    severity: "High",
    ref: "CVE-2026-49362",
    cveScores: {
      "CVE-2026-49362": { score: 7.5, version: "3.1", source: "cisa", vendorRating: "Important" },
    },
    tagline:
      "An unauthenticated remote attacker could create arbitrary durable queues through the Core protocol, manipulating broker state and opening a denial-of-service path — the CREATE_QUEUE packet was handled on channel 1 before authentication and authorization were enforced.",
    links: [
      { label: "CVE-2026-49362", url: "https://www.cve.org/CVERecord?id=CVE-2026-49362" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-49362" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache ActiveMQ security team",
      "A remote client could issue Core channel-1 CREATE_QUEUE to create durable queues and addresses with no authentication or authorization check (CWE-306 / CWE-862)",
      "Apache assigned CVE-2026-49362; unauthorized broker-state manipulation with a denial-of-service impact",
    ],
  },
  {
    title: "Netty: incomplete validation of malformed Transfer-Encoding enables HTTP request smuggling",
    short: "Malformed Transfer-Encoding validation gap → HTTP request smuggling",
    vendor: "Netty",
    cwe: "CWE-444",
    type: "HTTP request smuggling (inconsistent interpretation of requests)",
    status: "CVE published",
    // VulnCheck's record carries CVSS 4.0 6.9 and 3.1 6.5; the 4.0 score is shown,
    // as for the other VulnCheck records.
    severity: "Medium · CVSS 6.9 (v4.0)",
    ref: "CVE-2026-89044",
    cveScores: {
      "CVE-2026-89044": { score: 6.9, version: "4.0" },
    },
    tagline:
      "Netty's HTTP/1 decoder validated Transfer-Encoding by suffix-matching the raw header value instead of parsing the coding list, so variants such as \"chunked, xchunked\" or a multi-line header slipped past the rejection rule — desynchronising a front-end/back-end pair into request smuggling. Fixed in 4.1.138.Final and 4.2.18.Final; credited.",
    links: [
      { label: "CVE-2026-89044", url: "https://www.cve.org/CVERecord?id=CVE-2026-89044" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-89044" },
      { label: "GHSA-hcvj-94mj-jp5c", url: "https://github.com/netty/netty/security/advisories/GHSA-hcvj-94mj-jp5c" },
    ],
    summary: [
      "Reported to the Netty project under coordinated disclosure",
      "The HTTP/1 decoder accepted malformed Transfer-Encoding headers in which \"chunked\" was present but not the final transfer coding, because validation suffix-matched the raw header value rather than parsing the coding list — enabling request smuggling in parser-differential deployments (CVSS 6.5)",
      "Fixed in netty-codec-http 4.1.138.Final and 4.2.18.Final; advisory GHSA-hcvj-94mj-jp5c credits me as a reporter",
    ],
  },
  {
    title: "Netty: unbounded per-connection queue growth in HttpServerCodec via HTTP/1.1 pipelining",
    short: "HttpServerCodec unbounded per-connection queue via HTTP/1.1 pipelining",
    vendor: "Netty",
    cwe: "CWE-770",
    type: "Uncontrolled resource consumption (unauthenticated DoS)",
    status: "CVE published",
    severity: "High · CVSS 7.5",
    ref: "CVE-2026-93491",
    // A second id was once assigned to this report by another CNA and was
    // rejected as a duplicate of this one; it is deliberately not listed.
    cveScores: {
      "CVE-2026-93491": { score: 7.5, version: "3.1" },
    },
    tagline:
      "HttpServerCodec packs the first 32 pipelined request methods into a single long, then spills every one after that into an unbounded queue. A client that pipelines requests while withholding reads on its own end grows that queue without limit, driving unbounded heap growth. Fixed in 4.1.138.Final and 4.2.18.Final.",
    links: [
      { label: "CVE-2026-93491", url: "https://www.cve.org/CVERecord?id=CVE-2026-93491" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-93491" },
      { label: "GHSA-pvjx-v7vp-62vq", url: "https://github.com/netty/netty/security/advisories/GHSA-pvjx-v7vp-62vq" },
    ],
    summary: [
      "Reported to the Netty project under coordinated disclosure",
      "The per-connection method-tracking overflow queue in HttpServerCodec has no cap, so an unauthenticated client pipelining HTTP/1.1 requests faster than it reads responses grows it without bound until the heap is exhausted",
      "The same defect class had already been fixed weeks earlier in the sibling HttpContentEncoder (CVE-2026-59899), which gained a maxPipelineDepth cap; HttpServerCodec — the codec essentially every Netty HTTP/1.1 server uses — never received the equivalent bound",
      "Affects netty-codec-http through 4.1.137.Final and 4.2.0–4.2.17.Final; fixed in 4.1.138.Final and 4.2.18.Final",
    ],
  },
  {
    title: "Netty: ByteBuf leak in StompSubframeDecoder when a frame body is never terminated",
    short: "StompSubframeDecoder ByteBuf leak on unterminated frame body",
    vendor: "Netty",
    cwe: "CWE-772",
    type: "Missing release of resource after effective lifetime (memory leak)",
    status: "CVE published",
    severity: "High · CVSS 7.5",
    ref: "CVE-2026-93494",
    // A second id was once assigned to this report by another CNA and was
    // rejected as a duplicate of this one; it is deliberately not listed.
    cveScores: {
      "CVE-2026-93494": { score: 7.5, version: "3.1" },
    },
    tagline:
      "Once a STOMP frame's declared content-length is satisfied, the decoder parks an allocator buffer in an instance field to await the single NUL byte that ends the frame. If that byte never arrives nothing releases it, so a peer leaks one buffer per connection — reclaimed by neither GC nor disconnect. Fixed in 4.1.138.Final and 4.2.18.Final.",
    links: [
      { label: "CVE-2026-93494", url: "https://www.cve.org/CVERecord?id=CVE-2026-93494" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-93494" },
      { label: "GHSA-ghg5-c4jg-8q5j", url: "https://github.com/netty/netty/security/advisories/GHSA-ghg5-c4jg-8q5j" },
    ],
    summary: [
      "Reported to the Netty project under coordinated disclosure",
      "A remote peer that sends a complete, well-formed STOMP body but omits its terminating NUL byte pins one allocator buffer per connection, with no path that ever releases it (CVSS 7.5)",
      "Affects netty-codec-stomp through 4.1.137.Final and 4.2.0–4.2.17.Final; fixed in 4.1.138.Final and 4.2.18.Final",
    ],
  },
  {
    title: "Netty: unbounded multi-line response accumulation in SmtpResponseDecoder",
    short: "SmtpResponseDecoder unbounded multi-line accumulation → memory exhaustion",
    vendor: "Netty",
    cwe: "CWE-400 / CWE-770",
    type: "Uncontrolled resource consumption (malicious-server DoS)",
    status: "CVE published",
    severity: "High · CVSS 7.5",
    ref: "CVE-2026-93563",
    cveScores: {
      "CVE-2026-93563": { score: 7.5, version: "3.1" },
    },
    tagline:
      "SmtpResponseDecoder collects multi-line SMTP response detail lines into a list with no size or count limit, so a malicious or compromised server can stream continuation lines indefinitely while withholding the final line and exhaust the client's heap. Fixed in 4.1.138.Final and 4.2.18.Final.",
    links: [
      { label: "CVE-2026-93563", url: "https://www.cve.org/CVERecord?id=CVE-2026-93563" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-93563" },
      { label: "GHSA-pq4x-537v-r54q", url: "https://github.com/netty/netty/security/advisories/GHSA-pq4x-537v-r54q" },
    ],
    summary: [
      "Reported to the Netty project under coordinated disclosure",
      "The multi-line response accumulator is unbounded in both line count and total size, so the server side of an SMTP conversation can drive the client to OutOfMemoryError simply by never terminating the response (CVSS 7.5)",
      "Affects netty-codec-smtp 4.1.0–4.1.137.Final and 4.2.0–4.2.17.Final; fixed in 4.1.138.Final and 4.2.18.Final",
    ],
  },
  {
    title: "Netty: HAProxy PROXY-v2 nested-TLV grandchild ByteBuf reference-count leak",
    short: "HAProxy PROXY-v2 nested-TLV grandchild ByteBuf leak (incomplete fix)",
    vendor: "Netty",
    type: "Missing release of resource (reference-count leak) — incomplete-fix report",
    status: "CVE published",
    severity: "High · CVSS 7.5",
    ref: "CVE-2026-93564",
    cveScores: {
      "CVE-2026-93564": { score: 7.5, version: "3.1" },
    },
    tagline:
      "When PROXY-protocol v2 parsing hits a malformed sibling TLV after a nested SSL TLV, the error path releases only the top level of a tree-shaped TLV list. Grandchild TLVs stay pinned, so repeated crafted connections exhaust pooled memory. Reported as an incomplete fix of the earlier patch; fixed in 4.1.138.Final and 4.2.18.Final.",
    links: [
      { label: "CVE-2026-93564", url: "https://www.cve.org/CVERecord?id=CVE-2026-93564" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-93564" },
      { label: "GHSA-j58c-g352-8h4p", url: "https://github.com/netty/netty/security/advisories/GHSA-j58c-g352-8h4p" },
    ],
    summary: [
      "Reported to the Netty project under coordinated disclosure",
      "The flatten-aware release helper on the malformed-TLV error path does not reach TLVs nested inside child SSL TLVs, so each crafted connection pins pooled ByteBufs that are never returned to the allocator (CVSS 7.5)",
      "Identified as an incomplete fix of the project's earlier reference-leak patch; affects netty-codec-haproxy through 4.1.137.Final and 4.2.17.Final, fixed in 4.1.138.Final and 4.2.18.Final",
    ],
  },
  {
    title: "Netty: resource exhaustion in MqttDecoder via unvalidated Properties Length",
    short: "MqttDecoder resource exhaustion via unvalidated Properties Length",
    vendor: "Netty",
    cwe: "CWE-400",
    type: "Uncontrolled resource consumption — incomplete-fix report",
    status: "CVE published",
    severity: "High · CVSS 7.5",
    ref: "CVE-2026-93575",
    cveScores: {
      "CVE-2026-93575": { score: 7.5, version: "3.1" },
    },
    tagline:
      "The MQTT decoder validates a packet's Remaining Length against the configured size limits but never checks the Properties Length against it. A packet declaring a small Remaining Length and an enormous Properties Length drives the decoder to buffer and re-parse huge property data, exhausting memory and CPU. Reported as an incomplete fix of CVE-2026-44248; fixed in 4.1.138.Final and 4.2.18.Final.",
    links: [
      { label: "CVE-2026-93575", url: "https://www.cve.org/CVERecord?id=CVE-2026-93575" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-93575" },
      { label: "GHSA-jqf3-r9ww-c5x8", url: "https://github.com/netty/netty/security/advisories/GHSA-jqf3-r9ww-c5x8" },
    ],
    summary: [
      "Reported to the Netty project under coordinated disclosure",
      "Size limits are enforced only against the packet's Remaining Length, so an attacker-declared Properties Length far larger than it is accepted and parsed; because the decoder replays on incomplete input, the oversized section is re-parsed repeatedly, burning CPU as well as heap (CVSS 7.5)",
      "Identified as an incomplete fix of CVE-2026-44248; affects netty-codec-mqtt through 4.1.137.Final and 4.2.17.Final, fixed in 4.1.138.Final and 4.2.18.Final",
    ],
  },
  {
    title:
      "Netty: unbounded growth of the pending HPACK dynamic-table-size-update buffer from repeated SETTINGS_HEADER_TABLE_SIZE changes",
    short: "Repeated HTTP/2 table-size SETTINGS grow an unbounded HPACK buffer → heap exhaustion before any request",
    vendor: "Netty",
    cwe: "CWE-770",
    type: "Allocation of resources without limits (unauthenticated HTTP/2 DoS)",
    status: "CVE published",
    severity: "High · CVSS 7.5",
    ref: "CVE-2026-142450",
    cveScores: {
      "CVE-2026-142450": { score: 7.5, version: "3.1" },
    },
    tagline:
      "Every change a peer made to HTTP/2's SETTINGS_HEADER_TABLE_SIZE appended a 6-byte dynamic-table-size update to a per-connection heap buffer that had no size limit, was never coalesced, and was drained only when the server next wrote headers. A peer that kept changing the setting without ever opening a stream grew it until the JVM ran out of heap: default servers hit OutOfMemoryError after about 232 MiB of SETTINGS traffic, in 11 to 14 seconds at a 192 MB heap. Fixed in 4.2.19.Final and 4.1.139.Final.",
    links: [
      { label: "CVE-2026-142450", url: "https://www.cve.org/CVERecord?id=CVE-2026-142450" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-142450" },
      { label: "GHSA-2p3h-phr9-jf38", url: "https://github.com/netty/netty/security/advisories/GHSA-2p3h-phr9-jf38" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Netty project",
      "Each SETTINGS_HEADER_TABLE_SIZE change appends to DefaultHttp2HeadersEncoder.tableSizeChangeOutput, an unpooled heap ByteBuf with no capacity ceiling that is never coalesced and is drained only when a HEADERS or PUSH_PROMISE block is written, so an unauthenticated peer that never sends a request grows it without limit",
      "Default-configured servers reached OutOfMemoryError after about 232 MiB of SETTINGS traffic in 11 to 14 seconds at -Xmx192m, on both 4.1.137.Final and 4.2.17.Final, with no stream ever opened",
      "Affects netty-codec-http2 through 4.1.138.Final and 4.2.0.Final through 4.2.18.Final; fixed in 4.1.139.Final and 4.2.19.Final",
    ],
  },
  {
    title: "Quarkus websockets-next: unbounded inbound message buffering enables a single-connection heap-exhaustion DoS",
    short: "websockets-next unbounded message buffering → single-connection OOM DoS",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-400 / CWE-770",
    type: "Uncontrolled resource consumption (unauthenticated DoS)",
    status: "CVE published",
    severity: "High · CVSS 7.5",
    ref: "CVE-2026-87742",
    cveScores: {
      "CVE-2026-87742": { score: 7.5, version: "3.1" },
    },
    tagline:
      "A @WebSocket endpoint on the documented default execution model buffers inbound messages with no bound and never applies read backpressure, so one connection streaming faster than the handler drains exhausts the JVM heap. Fixed by bounding the per-connection processing queue; credited.",
    links: [
      { label: "CVE-2026-87742", url: "https://www.cve.org/CVERecord?id=CVE-2026-87742" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-87742" },
      { label: "Red Hat", url: "https://access.redhat.com/security/cve/CVE-2026-87742" },
      { label: "GHSA-g4x4-8j33-p4h3", url: "https://github.com/advisories/GHSA-g4x4-8j33-p4h3" },
      { label: "RHBZ#2530522", url: "https://bugzilla.redhat.com/show_bug.cgi?id=2530522" },
    ],
    summary: [
      "Discovered and responsibly disclosed to the Quarkus / Red Hat security team",
      "The extension uses an unbounded queue and fails to apply read backpressure on the underlying network socket, so an attacker streaming messages over a single connection faster than the handler can process them rapidly exhausts heap space and crashes the JVM with java.lang.OutOfMemoryError (CVSS 7.5)",
      "Red Hat rated it High and credits me by name (RHBZ#2530522); affected versions 3.27 and 3.33",
    ],
  },
  {
    title: "Quarkus HTTP security: authorization bypass via path-normalization discrepancy in quarkus-vertx-http",
    short: "Path-normalization discrepancy in HTTP security → authorization bypass",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-285 / CWE-288 / CWE-436",
    type: "Authorization bypass (path-normalization discrepancy)",
    status: "CVE published",
    severity: "High · CVSS 7.5",
    ref: "CVE-2026-87743",
    cveScores: {
      "CVE-2026-87743": { score: 7.5, version: "3.1" },
    },
    tagline:
      "Paths are normalized differently by the Quarkus HTTP security matcher than by the request dispatchers behind it, so an unauthenticated attacker can craft a URL the matcher treats as public while the router dispatches it to a protected endpoint. Reported as an incomplete fix for CVE-2026-50559; credited.",
    links: [
      { label: "CVE-2026-87743", url: "https://www.cve.org/CVERecord?id=CVE-2026-87743" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-87743" },
      { label: "Red Hat", url: "https://access.redhat.com/security/cve/CVE-2026-87743" },
      { label: "RHBZ#2530523", url: "https://bugzilla.redhat.com/show_bug.cgi?id=2530523" },
    ],
    summary: [
      "Discovered and responsibly disclosed to the Quarkus / Red Hat security team",
      "The Quarkus HTTP security matcher normalizes paths differently from the request dispatchers behind it (RESTEasy, Undertow), so an unauthenticated attacker can craft a URL the matcher treats as public while the router dispatches it to a protected endpoint — bypassing path-based access-control rules (CVSS 7.5)",
      "Confirmed by the vendor as an incomplete fix for CVE-2026-50559; Red Hat rated it High and credits me by name (RHBZ#2530523); affected versions 3.27 and 3.33",
    ],
  },
  {
    title: "Quarkus Qute: {#eval} drops the parent template's content type, disabling output escaping",
    short: "Qute {#eval} drops the content type → escaping bypass (XSS / JSON injection)",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-79",
    type: "Cross-site scripting / injection via output-escaping bypass",
    status: "CVE published",
    severity: "Moderate · CVSS 6.1",
    ref: "CVE-2026-93432",
    cveScores: {
      "CVE-2026-93432": { score: 6.1, version: "3.1" },
    },
    tagline:
      "When the {#eval} section helper renders a sub-template it fails to pass along the parent template's content type, so Qute's default HTML and JSON escaping never applies and untrusted data is emitted raw — reaching cross-site scripting and JSON injection. Its own sibling str:eval preserves the content type correctly.",
    links: [
      { label: "CVE-2026-93432", url: "https://www.cve.org/CVERecord?id=CVE-2026-93432" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-93432" },
      { label: "Red Hat", url: "https://access.redhat.com/security/cve/CVE-2026-93432" },
      { label: "GHSA-6wxq-x76c-fqrf", url: "https://github.com/advisories/GHSA-6wxq-x76c-fqrf" },
    ],
    summary: [
      "Discovered and responsibly disclosed to the Quarkus / Red Hat security team",
      "The {#eval} section helper does not propagate the parent template's content type to the sub-template it renders, so the engine applies no output encoding and untrusted input is written as raw text (CVSS 6.1)",
      "Found by comparing {#eval} against its sibling str:eval, which preserves the content type correctly — the asymmetry between the two is what exposed the bug",
    ],
  },
  {
    title:
      "Apache Tomcat: cluster TLS-PSK over TLS 1.3 never checks that the peer holds the key, so a node without it receives replicated session data",
    short: "Cluster TLS 1.3 PSK never verifies the peer → a keyless node receives replicated sessions",
    vendor: "Apache Tomcat",
    cwe: "CWE-322",
    type: "Key exchange without entity authentication (cluster session-data disclosure)",
    status: "CVE published",
    // Apache rates it "critical" in words; the score shown is CISA's, added to the
    // same record.
    severity: "Critical",
    ref: "CVE-2026-133325",
    cveScores: {
      "CVE-2026-133325": { score: 9.8, version: "3.1", source: "cisa", vendorRating: "Critical" },
    },
    tagline:
      "Tomcat's new TLS-PSK cluster transport left the client's certificate verification off and, under TLS 1.3, only offered the pre-shared key without checking that it was used. A sending node therefore completed a handshake with a peer that ignored the key and presented its own certificate, then sent it cluster traffic, including replicated session IDs and attribute values. Affects 11.0.29, 10.1.62 and 9.0.124 with cluster TLS enabled; fixed in 11.0.30 and 10.1.63, with 9.0.x to follow, and setting pskProtocol to TLSv1.2 closes it.",
    links: [
      { label: "CVE-2026-133325", url: "https://www.cve.org/CVERecord?id=CVE-2026-133325" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-133325" },
      { label: "Apache advisory", url: "https://lists.apache.org/thread.html/b53dmjwf81667pw1r27zxx8s6hw71bdn" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache Tomcat security team",
      "TribesSslContext built the cluster client context with certificateVerification left at NONE, and under TLS 1.3 the client only offered the pre-shared key; TlsChannel ran the handshake and ParallelNioSender wrote straight after it, so nothing confirmed the peer had used the key",
      "Demonstrated live on 11.0.29, and on 9.0.124 with a TLS provider that supports pre-shared keys: with one member stopped, a container holding no key ran a TLS server with a throw-away certificate on its address, and the sending node delivered DeltaManager replication, session IDs and attribute values included, without logging a warning. Wrong-key, TLS 1.2 and receiving-side controls were all refused",
      "Affects 11.0.29, 10.1.62 and 9.0.124 with cluster TLS enabled; fixed in 11.0.30 and 10.1.63, with 9.0.x to follow. Setting pskProtocol to TLSv1.2 is the workaround",
    ],
  },
  // Apache Tomcat — four findings published together on 2026-12-15 and a fifth
  // (CVE-2026-136824) on 2026-12-16. Apache rates each in words; the scores shown
  // are CISA's, added to the same records.
  {
    title:
      "Apache Tomcat: an HTTP/2 stream closed during async processing returns its request/response pair to the shared pool while the servlet still holds it, so another stream can fail or receive its response",
    short: "HTTP/2 stream closed during async re-pools its in-use request/response → mix-up between users",
    vendor: "Apache Tomcat",
    cwe: "CWE-662",
    type: "Incorrect object recycling and re-use (any HTTP/2 client that can reach the servlet)",
    status: "CVE published",
    severity: "Important",
    ref: "CVE-2026-136989",
    cveScores: {
      "CVE-2026-136989": { score: 9.8, version: "3.1", source: "cisa", vendorRating: "Important" },
    },
    tagline:
      "With swallowAbortedUploads set to false, an HTTP/2 form or multipart POST over Tomcat's size limits closed the stream cleanly while an asynchronous servlet still held its request and response, and Tomcat returned that pair to the shared pool anyway. The next HTTP/2 stream, which could be another user's on a different connection, then picked up the pair: its request failed with a 500, or it received the response the servlet wrote for the first request. The default configuration is not affected. Affects 11.0.0-M23 to 11.0.29, 10.1.27 to 10.1.62 and 9.0.92 to 9.0.124; fixed in 11.0.30, 10.1.63 and 9.0.125.",
    links: [
      { label: "CVE-2026-136989", url: "https://www.cve.org/CVERecord?id=CVE-2026-136989" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-136989" },
      { label: "Apache advisory", url: "https://lists.apache.org/thread.html/gwthv2l8fj3k6d47nxyyqvpsscstxhch" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache Tomcat security team",
      "For an oversize form or multipart POST, Request.checkSwallowInput() sent DISABLE_SWALLOW_INPUT and AbstractProcessor set the CLOSE_CLEAN error state; because CLOSE_CLEAN still allows I/O, no async error handling started and CoyoteAdapter skipped request.recycle(), yet StreamProcessor.process() decided re-use from isIoAllowed() without checking isAsync(), so Stream.recycle() pushed the still-in-use request/response back into the pool (StreamProcessor.recycle(), unlike the HTTP/1.1 and AJP processors, never calls checkRecycled())",
      "Demonstrated live on 11.0.29 and 9.0.124 over h2c and TLS with a raw HTTP/2 client, and as Tomcat JUnit tests: one HEADERS-only form POST declaring a 3,000,000-byte body made the next request on another connection fail with an empty 500, or made a victim stream already queued receive a 200 carrying the servlet output written for the attacker's request. It needs HTTP/2, swallowAbortedUploads=false and an async servlet that parses the form (or calls getParts()) after startAsync() and answers later from an application thread; on 11.0.x the servlet must also catch getParameter()'s IllegalStateException",
      "Affects 11.0.0-M23 to 11.0.29, 10.1.27 to 10.1.62 and 9.0.92 to 9.0.124; fixed in 11.0.30, 10.1.63 and 9.0.125. Leaving swallowAbortedUploads at its default avoids it",
    ],
  },
  {
    title:
      "Apache Tomcat: a Host name ending in a dot passes the strict SNI check but is mapped to the default host, skipping its client-certificate requirement",
    short: "Trailing dot in Host passes strict SNI check → default host served without its client cert",
    vendor: "Apache Tomcat",
    cwe: "CWE-20",
    type: "Strict SNI validation bypass (unauthenticated client without a certificate)",
    status: "CVE published",
    severity: "Moderate",
    ref: "CVE-2026-94232",
    cveScores: {
      "CVE-2026-94232": { score: 9.8, version: "3.1", source: "cisa", vendorRating: "Moderate" },
    },
    tagline:
      "Tomcat's strict SNI check removed a trailing dot from the request's host name before matching it to an SSLHostConfig, but the Mapper kept the dot, found no Host of that name and fell back to the Engine's default host. A client with no certificate could send the SNI of a virtual host that did not require one, and that same name with a trailing dot as the Host, and be served the default host even though its SSLHostConfig required a client certificate. Apache rates it Moderate and attributes it to an incomplete fix for CVE-2026-65637. Affects 11.0.25 through 11.0.29, 10.1.58 through 10.1.62 and 9.0.121 through 9.0.124; fixed in 11.0.30, 10.1.63 and 9.0.125.",
    links: [
      { label: "CVE-2026-94232", url: "https://www.cve.org/CVERecord?id=CVE-2026-94232" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-94232" },
      { label: "Apache advisory", url: "https://lists.apache.org/thread.html/w09fr7bl10hbmd08x0vw5xhvcn3y5khg" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache Tomcat security team",
      "AbstractEndpoint.checkSni() removed a trailing \".\" from the host name before comparing SSLHostConfigs, but the request's server name kept it and Mapper.internalMap() did not remove it, so a Host of \"name.\" passed the SNI check as \"name\" while the Mapper found no such Host and fell back to the Engine's defaultHost",
      "Demonstrated live on 11.0.27, 10.1.61 and 9.0.123 over HTTP/1.1 and HTTP/2 with strictSni at its default: with the SNI of a host that required no client certificate and no certificate sent, that name with a trailing dot in the Host header or :authority returned the default host's page, whose SSLHostConfig required a certificate; unmodified curl reproduced it on 11.0.27, and an absolute-form request line reached it too. It needs the certificate requirement enforced at the Connector rather than by the web application, plus a second virtual host without one, and only the Engine's defaultHost is reachable",
      "Affects 11.0.25 through 11.0.29, 10.1.58 through 10.1.62 and 9.0.121 through 9.0.124; fixed in 11.0.30, 10.1.63 and 9.0.125",
    ],
  },
  {
    title:
      "Apache Tomcat: when a chunked body is read through available() or non-blocking I/O, a chunk-size line split by a bare CR and ended by a bare LF is accepted, which can enable request smuggling",
    short: "Bare CR and bare LF in a chunk-size line accepted after available() → request smuggling",
    vendor: "Apache Tomcat",
    cwe: "CWE-444",
    type: "HTTP request smuggling (remote client, via a front-end proxy that frames the line differently)",
    status: "CVE published",
    severity: "Low",
    ref: "CVE-2026-136767",
    cveScores: {
      "CVE-2026-136767": { score: 9.8, version: "3.1", source: "cisa", vendorRating: "Low" },
    },
    tagline:
      "When an application read a chunked request body through available(), a JDK InputStreamReader or non-blocking I/O, Tomcat accepted an invalid chunk-size line such as 2 CR 5 LF: the pre-parse consumed the CR, and the next read joined the hex digits on either side of it into one size (0x25) and accepted the bare LF. A plain blocking read rejected the same line with a 400. Accepting the invalid line can allow HTTP request smuggling where a front end forwards it unchanged but frames it differently. Affects 11.0.0-M20 to 11.0.29, 10.1.24 to 10.1.62 and 9.0.89 to 9.0.124; fixed in 11.0.30, 10.1.63 and 9.0.125.",
    links: [
      { label: "CVE-2026-136767", url: "https://www.cve.org/CVERecord?id=CVE-2026-136767" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-136767" },
      { label: "Apache advisory", url: "https://lists.apache.org/thread.html/wdnj1fkyhhsocj5y1723xfskk0o39qyo" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache Tomcat security team",
      "ChunkedInputFilter.available() pre-parsed the next chunk header and ignored a false return: skipChunkHeader() consumed the CR of a line such as 2 CR 5 LF through skipCRLF(), set crFound and stopped at the 5 without resetting state, so the next parseChunkHeader() resumed mid-line, appended the 5 as a hex digit and accepted the bare LF because crFound was already set",
      "Demonstrated with a JUnit test on the 11.0.29 and 9.0.124 source trees and live against stock Tomcat containers (11.0.29, 10.1.61, 9.0.124 among them): with the body read through available(), a JDK InputStreamReader or non-blocking I/O, Tomcat took 2 CR 5 LF as size 0x25 and answered 200, while a plain blocking read got a 400. Smuggling (one request forwarded, two processed) was shown only through a model front end written for the test, using the chunk-extension form; haproxy, nginx, Envoy, httpd and Caddy all refused the line, so no path through a real proxy is claimed",
      "Affects Apache Tomcat 11.0.0-M20 through 11.0.29, 10.1.24 through 10.1.62 and 9.0.89 through 9.0.124 (8.5.x is not affected); fixed in 11.0.30, 10.1.63 and 9.0.125",
    ],
  },
  {
    title:
      "Apache Tomcat: LockOutRealm keeps a separate lock record for each leading- or trailing-space spelling of a user name, so its brute-force lock out can be bypassed",
    short: "Leading/trailing spaces give a user name a separate lock record → LockOutRealm bypassed",
    vendor: "Apache Tomcat",
    cwe: "CWE-156",
    type: "Improper neutralization of whitespace (brute-force lock-out bypass by an unauthenticated client)",
    status: "CVE published",
    severity: "Low",
    ref: "CVE-2026-118580",
    cveScores: {
      "CVE-2026-118580": { score: 9.1, version: "3.1", source: "cisa", vendorRating: "Low" },
    },
    tagline:
      "LockOutRealm tracked failed logins under the user name as the client sent it, folded for case but not trimmed, so \"user\", \"user \" and \" user\" each had their own lock record. Where the backing Realm treats leading and trailing space characters as insignificant, as JNDIRealm over OpenLDAP did in testing, those spellings are one account. Each spelling therefore got a fresh allowance of guesses and could still log in while the account was locked under its plain name, which allowed the LockOutRealm to be bypassed; the stock UserDatabaseRealm is not affected. Affects 11.0.0-M1–11.0.29, 10.1.0-M1–10.1.62 and 9.0.0.M1–9.0.124, plus end-of-life 8.5.0–8.5.100 and 7.0.0–7.0.109; fixed in 11.0.30, 10.1.63 and 9.0.125.",
    links: [
      { label: "CVE-2026-118580", url: "https://www.cve.org/CVERecord?id=CVE-2026-118580" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-118580" },
      { label: "Apache advisory", url: "https://lists.apache.org/thread.html/xbrmv3lpwjkc3tfyvr7b22zqztxnpfz6" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache Tomcat security team",
      "LockOutRealm.normalizeUsername only lower-cased the name (when caseSensitive is false) and did no whitespace handling, and isLocked, registerAuthFailure and registerAuthSuccess all keyed on that value, so spellings that differ only by leading or trailing space characters got separate lock records while the backing Realm resolved them to one account",
      "Demonstrated on 11.0.27, 10.1.61 and 9.0.123 with JNDIRealm (userSearch) over OpenLDAP 2.4.57, and with a JUnit test on all three: with the account locked and refusing its own correct password, the same password sent as \"user \" or \" user\", or with a NO-BREAK SPACE, still logged in, and each new spelling granted a fresh failureCount allowance (on 11.0.27, fifty wrong passwords across twenty-five spellings left the account open). Needs a backing Realm whose name matching ignores leading and trailing spaces; the stock UserDatabaseRealm is not affected",
      "Affects 11.0.0-M1–11.0.29, 10.1.0-M1–10.1.62 and 9.0.0.M1–9.0.124, plus end-of-life 8.5.0–8.5.100 and 7.0.0–7.0.109; fixed in 11.0.30, 10.1.63 and 9.0.125",
    ],
  },
  {
    title:
      "Apache Tomcat: a permessage-deflate WebSocket message received with no handler for its type is skipped without passing through the inflater, so later messages are decoded against the wrong LZ77 window",
    short: "Unhandled compressed WebSocket message skips the inflater → later messages decoded wrongly",
    vendor: "Apache Tomcat",
    cwe: "CWE-372",
    type: "WebSocket decompression window de-sync (any WebSocket client, on an endpoint that handles only text or only binary messages)",
    status: "CVE published",
    // Apache rates it "low" in words; the score shown is CISA's, added to the
    // same record.
    severity: "Low",
    ref: "CVE-2026-136824",
    cveScores: {
      "CVE-2026-136824": { score: 9.8, version: "3.1", source: "cisa", vendorRating: "Low" },
    },
    tagline:
      "When permessage-deflate was negotiated with client context takeover (the default), Tomcat dropped a compressed WebSocket message for which the application had not configured a handler without passing its bytes through the inflater, so the message entered the client's LZ77 window but not the server's. Later compressed messages were then decoded against a stale window, letting a client make the application receive a text other than the RFC 7692 decoding of the same frames. Only the client's own messages are affected, and only on an endpoint that handles text or binary messages but not both. Affects 11.0.0-M1 through 11.0.29, 10.1.0-M1 through 10.1.62 and 9.0.0.M1 through 9.0.124, plus end-of-life 8.5.0 through 8.5.100 and 7.0.56 through 7.0.109; fixed in 11.0.30, 10.1.63 and 9.0.125.",
    links: [
      { label: "CVE-2026-136824", url: "https://www.cve.org/CVERecord?id=CVE-2026-136824" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-136824" },
      { label: "Apache advisory", url: "https://lists.apache.org/thread.html/9h2rs79qtfkqwj4sbxw5fph06rq7wljq" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache Tomcat security team",
      "When an endpoint had no text or no binary MessageHandler, WsFrameBase.processData() dropped a message of that type through swallowInput(), which skipped its payload in the input buffer but never called transformation.getMoreData(); PerMessageDeflate feeds its inflater only from getMoreData(), so the skipped message entered the client's LZ77 window but not the server's, and a back-reference into it from the next compressed message resolved into whatever preceded it, contrary to RFC 7692 section 7.2.2",
      "Demonstrated with Tomcat JUnit tests on the 11.0.29 and 9.0.124 source trees (NIO and NIO2), and live with a raw-frame client against stock Tomcat containers (11.0.29, 11.0.27, 11.0.25, 10.1.61 and 9.0.124). Against a text-only endpoint, Tomcat's own client sent text, binary, then text, and its third message was delivered as a repeat of the first. A crafted client made the application receive a different text from the RFC 7692 decoding of the same frames, and with a binary handler added both decoded correctly. Only the client's own messages are affected, and it needs client context takeover (the default) and an endpoint that handles only one data type. A security consequence also needs a front end that inspects decompressed messages and forwards the compressed frames, which was inferred, not tested",
      "Affects 11.0.0-M1 through 11.0.29, 10.1.0-M1 through 10.1.62 and 9.0.0.M1 through 9.0.124, plus end-of-life 8.5.0 through 8.5.100 and 7.0.56 through 7.0.109; fixed in 11.0.30, 10.1.63 and 9.0.125. Registering handlers for both text and binary messages avoids it",
    ],
  },
  {
    title: "Apache Tomcat: OCSP certStatus=UNKNOWN accepted for client-cert auth even with ocspSoftFail=false",
    short: "OCSP certStatus=UNKNOWN accepted for client-cert auth despite soft-fail being disabled",
    vendor: "Apache Tomcat",
    cwe: "CWE-299",
    type: "Improper check for certificate revocation — incomplete-fix report",
    status: "CVE published",
    ref: "CVE-2026-86248",
    cveScores: {
      "CVE-2026-86248": { score: 9.8, version: "3.1", source: "cisa", vendorRating: "Moderate" },
    },
    tagline:
      "In the OpenSSL-FFM connector, a signed OCSP response carrying certStatus=UNKNOWN was accepted for client-certificate authentication even with ocspSoftFail=false — the setting whose entire purpose is to refuse a certificate whose revocation status cannot be established. Reported as a residual of the CVE-2026-34500 soft-fail fix.",
    links: [
      { label: "CVE-2026-86248", url: "https://www.cve.org/CVERecord?id=CVE-2026-86248" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-86248" },
      { label: "GHSA-c47j-g3rg-hrfq", url: "https://github.com/advisories/GHSA-c47j-g3rg-hrfq" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache Tomcat security team",
      "With ocspSoftFail=false, an UNKNOWN OCSP verdict should fail the handshake; instead the signed UNKNOWN response was treated as acceptable, so CLIENT_CERT authentication did not fail as expected and revocation checking was effectively skipped",
      "Confirmed as a residual of the earlier CVE-2026-34500 soft-fail fix; affects Tomcat 9.0.92–9.0.121, 10.1.22–10.1.59 and 11.0.0-M14–11.0.25, fixed in 9.0.122, 10.1.60 and 11.0.26",
    ],
  },
  {
    title: "Spring Boot: Redis auto-configuration sets up Jedis SSL connections without TLS hostname verification",
    short: "Jedis SSL auto-configuration skips TLS hostname verification → Redis traffic open to MITM",
    vendor: "Spring Boot",
    cwe: "CWE-297 / CWE-300",
    type: "Improper certificate validation with host mismatch (man-in-the-middle)",
    status: "CVE published",
    // VMware's CVE record and Spring's advisory both score CVSS 3.1 5.0
    // (AV:A/AC:H/PR:N/UI:N/S:U/C:L/I:L/A:L). The record lists no CWE; the CWEs are
    // the ones the advisory cites.
    severity: "Medium · CVSS 5.0",
    ref: "CVE-2026-59373",
    cveScores: {
      "CVE-2026-59373": { score: 5.0, version: "3.1" },
    },
    tagline:
      "Spring Boot's Redis auto-configuration, when it set up an SSL connection with the Jedis client, did not turn on TLS hostname verification, so a certificate the trust store accepted for any host was accepted for the Redis server. An attacker on the network path could intercept or alter Redis traffic. Fixed in 4.1.3 and 4.0.10, and in enterprise releases for the older lines.",
    links: [
      { label: "CVE-2026-59373", url: "https://www.cve.org/CVERecord?id=CVE-2026-59373" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-59373" },
      { label: "Spring advisory", url: "https://spring.io/security/cve-2026-59373" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Spring team",
      "Spring Boot's Redis auto-configuration established SSL connections through Jedis without enabling hostname verification, so the connection accepted a trusted certificate issued for a different host",
      "Spring scores it CVSS 3.1 5.0 Medium (AV:A/AC:H/PR:N/UI:N/S:U/C:L/I:L/A:L): an attacker positioned on an adjacent network path can read or tamper with Redis traffic",
      "Affects Spring Boot 4.1.0–4.1.2, 4.0.0–4.0.9, 3.5.0–3.5.17, 3.0.0–3.4.18 and 2.7.35 and earlier; fixed in 4.1.3 and 4.0.10, with 4.1.2.1, 4.0.9.1, 3.5.18, 3.4.19 and 2.7.36 for enterprise support",
    ],
  },
  {
    title:
      "Spring AI: incomplete SSRF blocklist in the spring-ai-bedrock-converse URLValidator lets media URLs reach internal address ranges",
    short: "Media-URL SSRF blocklist misses non-public address ranges → Bedrock chat requests reach internal hosts",
    vendor: "Spring AI",
    cwe: "CWE-918",
    type: "Server-side request forgery (incomplete address blocklist)",
    status: "CVE published",
    // VMware's CVE record scores CVSS 3.1 3.5 (AV:N/AC:H/PR:L/UI:N/S:C/C:L/I:N/A:N)
    // and lists no CWE; CWE-918 is the one Spring's advisory cites.
    severity: "Low · CVSS 3.5",
    ref: "CVE-2026-59336",
    cveScores: {
      "CVE-2026-59336": { score: 3.5, version: "3.1" },
    },
    tagline:
      "Applications using spring-ai-bedrock-converse to build multi-modal chat requests for Amazon Bedrock fetch media from URLs, and every SSRF defense in that path relies on URLValidator.isBlockedAddress, which applied only the JDK's loopback, link-local, site-local and any-local checks. Several other non-globally-reachable address ranges slipped through, so a crafted media URL could reach internal network destinations that should have been blocked. Fixed in 2.0.3, with enterprise releases 2.0.2.1, 1.1.10 and 1.0.11.",
    links: [
      { label: "CVE-2026-59336", url: "https://www.cve.org/CVERecord?id=CVE-2026-59336" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-59336" },
      { label: "Spring advisory", url: "https://spring.io/security/cve-2026-59336" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Spring team",
      "URLValidator.isBlockedAddress(InetAddress), the shared predicate behind every SSRF defense layer in the media-fetching path, relied only on the JDK's loopback, link-local, site-local and any-local checks, so several non-globally-reachable address ranges were not recognized",
      "Spring scores it CVSS 3.1 3.5 Low (AV:N/AC:H/PR:L/UI:N/S:C/C:L/I:N/A:N): a crafted media URL in a multi-modal chat request could reach internal network destinations that should be blocked",
      "Affects Spring AI 2.0.0–2.0.2, 1.1.0–1.1.9 and 1.0.0–1.0.10; fixed in 2.0.3, with 2.0.2.1, 1.1.10 and 1.0.11 for enterprise support",
    ],
  },
  {
    title:
      "Apache HTTP Server: mod_ssl SSLRequire reaches restricted ap_expr file functions from .htaccess",
    short: "SSLRequire reaches restricted ap_expr file() from .htaccess",
    vendor: "Apache HTTP Server",
    cwe: "CWE-269",
    type: "Improper privilege management — incomplete-fix report",
    status: "CVE published",
    // Apache rates httpd issues in words ("low" here) rather than CVSS; the score
    // shown is CISA's, from the same record.
    severity: "Low",
    ref: "CVE-2026-59797",
    cveScores: {
      "CVE-2026-59797": { score: 9.8, version: "3.1", source: "cisa", vendorRating: "Low" },
    },
    tagline:
      "CVE-2026-44119 restricted ap_expr's file functions in .htaccess centrally, but mod_ssl parses SSLRequire's expression without passing through that restriction. A site author granted AllowOverride AuthConfig could use SSLRequire file(...) as a boolean oracle and read any file the httpd runtime user can — while Require expr with the identical call, in the same .htaccess, at the same override level, was correctly refused. Fixed in 2.4.69.",
    links: [
      { label: "CVE-2026-59797", url: "https://www.cve.org/CVERecord?id=CVE-2026-59797" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-59797" },
      { label: "Apache advisory", url: "https://httpd.apache.org/security/vulnerabilities_24.html" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache HTTP Server security team",
      "ssl_cmd_SSLRequire() calls ap_expr_parse() directly and never sets AP_EXPR_FLAG_RESTRICTED_FILE_FUNC — the flag the central path sets whenever an expression is parsed in .htaccess context — leaving SSLRequire as the one configuration directive that parsed an ap_expr expression outside the restriction",
      "Demonstrated full content recovery of a mode-0600 file owned by the httpd runtime user from a single .htaccess at AllowOverride AuthConfig: 25 of 25 characters in 828 requests, with no privilege beyond writing that one file",
      "Reported as an incomplete fix of CVE-2026-44119, whose own commit subject was \"restrict per-dir file funcs centrally\"; affects 2.4.0 through 2.4.68, fixed in 2.4.69 by r1938672",
    ],
  },
  {
    title:
      "Gitea Actions: fork pull-request approval decided by the triggering user, not the PR author",
    short: "Fork-PR workflow approval bypass via maintainer-triggered pull_request events",
    vendor: "Gitea",
    cwe: "CWE-441 / CWE-863",
    type: "Confused deputy / incorrect authorization (CI approval bypass)",
    status: "CVE published",
    // Gitea issued the record without a score, so the score shown is the one CISA
    // added to it; Gitea's own advisory scores CVSS 3.1 8.7.
    severity: "High",
    ref: "CVE-2026-94205",
    cveScores: {
      "CVE-2026-94205": { score: 9.8, version: "3.1", source: "cisa", vendorRating: "High (CVSS 8.7)" },
    },
    tagline:
      "Gitea Actions decided whether a fork pull request needed approval from whoever triggered the event rather than from the PR author — so an ordinary maintainer triage action, such as adding a label, created the run unapproved while the workflow definition was still read from the fork head. Fork-controlled CI code then ran on the base repository's runners. Fixed in 28.0.0.",
    links: [
      { label: "CVE-2026-94205", url: "https://www.cve.org/CVERecord?id=CVE-2026-94205" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-94205" },
      { label: "GHSA-xh39-mxw9-34pp", url: "https://github.com/go-gitea/gitea/security/advisories/GHSA-xh39-mxw9-34pp" },
      { label: "PR #39399", url: "https://github.com/go-gitea/gitea/pull/39399" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Gitea security team",
      "The approval gate for fork pull requests keyed on the actor who raised the event instead of the pull request author, so any pull_request sub-event a maintainer raised during routine triage — labelling, assigning — satisfied it",
      "The workflow definition was still taken from the fork head, so the effect was fork-controlled workflow code executing on the base repository's runners with no explicit approval, wherever Actions is enabled and a runner is registered",
      "Affects Gitea through 1.27.3; fixed in 28.0.0 by PR #39399",
    ],
  },
  {
    title: "Apache CXF: quadratic ReDoS in the JAX-RS FIQL search-expression parser",
    short: "Quadratic ReDoS in the JAX-RS FIQL search parser (FiqlParser)",
    vendor: "Apache CXF",
    cwe: "CWE-400",
    type: "Regular-expression denial of service (quadratic backtracking)",
    status: "CVE published",
    // Apache rates CXF issues in words ("low" here); the CWE and score shown are
    // CISA's, from the same record.
    severity: "Low",
    ref: "CVE-2026-86463",
    cveScores: {
      "CVE-2026-86463": { score: 7.5, version: "3.1", source: "cisa", vendorRating: "Low" },
    },
    tagline:
      "FiqlParser located a comparison operator with a greedy [\\p{ASCII}]+(op) pattern and Matcher.find(). Given a search value with no operator in it, the greedy prefix swallowed the whole input, failed, and find() restarted from every index — O(n²) backtracking with no length bound. One 8 KB _s query cost about a second of CPU, roughly 1,000× a same-length valid query. Fixed by capping FIQL expressions at 4 KiB.",
    links: [
      { label: "CVE-2026-86463", url: "https://www.cve.org/CVERecord?id=CVE-2026-86463" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-86463" },
      { label: "Apache advisory", url: "https://lists.apache.org/thread.html/mv5qfmd27gkbvt3k6by9db5bolrsbgy1" },
      { label: "PR #3443", url: "https://github.com/apache/cxf/pull/3443" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache CXF security team",
      "FiqlParser's comparator pattern [\\p{ASCII}]+(=gt=|=ge=|=lt=|=le=|==|!=), driven by Matcher.find(), backtracks quadratically on any value containing no operator; the pattern had been unchanged since about 2015 and nothing bounded the expression length",
      "Reproduced end to end through SearchContextImpl on the released 4.2.3 jars: 8,000 characters cost ~966 ms and 16,000 cost ~4.5 s against ~4 ms for a same-length valid query",
      "Affects cxf-rt-rs-extension-search before 3.6.13, 4.0.0 before 4.1.9 and 4.2.0 before 4.2.4; fixed by PR #3443, which caps FIQL expressions at 4 KiB by default",
    ],
  },
  {
    title:
      "Apache CXF: attachment header size and count limits bypassable — unbounded-heap DoS",
    short: "Attachment header size and count limits bypassable via repeated headers",
    vendor: "Apache CXF",
    cwe: "CWE-770",
    type: "Uncontrolled resource consumption (unauthenticated memory-exhaustion DoS) — incomplete-fix report",
    status: "CVE published",
    severity: "Low",
    ref: "CVE-2026-107937",
    cveScores: {
      "CVE-2026-107937": { score: 7.5, version: "3.1", source: "cisa", vendorRating: "Low" },
    },
    tagline:
      "CXF's multipart/MTOM part-header guards counted the wrong thing. The count limit (default 500) was checked against distinct header names rather than header lines, so a part repeating one header name never tripped it, and the size limit applied per physical line rather than to an assembled header value. An unauthenticated multipart request grew the heap without bound — one 16 MB body exhausted a 128 MB heap. Reported as an incomplete fix of CVE-2026-50645.",
    links: [
      { label: "CVE-2026-107937", url: "https://www.cve.org/CVERecord?id=CVE-2026-107937" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-107937" },
      { label: "Apache advisory", url: "https://lists.apache.org/thread.html/x9twtpv3d04qj83t6w9xkh9y2q28zztj" },
      { label: "PR #3430", url: "https://github.com/apache/cxf/pull/3430" },
      { label: "PR #3425", url: "https://github.com/apache/cxf/pull/3425" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache CXF security team",
      "AttachmentDeserializerUtil.loadPartHeaders() keyed headers into a name-keyed map and compared map size — distinct names — against attachment-headers-max-count, so a part whose every header line shared one name kept the count at 1 while its value list grew with every line",
      "Traced as an incomplete fix: CVE-2026-50645 added the guard in 4.2.2, and the CVE-2026-64958 follow-up in 4.2.3 bounded attachment count rather than header lines, leaving the guarding code byte-identical through 4.2.3 and main",
      "Demonstrated on the released 4.2.3 jar with default configuration: a single 16 MB request raised OutOfMemoryError in the CXF parse path on a 128 MB heap",
      "Affects cxf-core before 3.6.13, 4.0.0 before 4.1.9 and 4.2.0 before 4.2.4; fixed by PR #3430 (header count) and PR #3425 (header size)",
    ],
  },
  // Eclipse Vert.x — twelve findings published together in October 2026, and a
  // thirteenth (vertx-stomp, CVE-2026-118487) in November.
  // Scores are each CVE record's own CVSS vector: 4.0 for the October records,
  // 3.1 for CVE-2026-118487. The October GHSAs carry separate CVSS 3.1 scores that
  // differ (e.g. 5.9 Moderate against the record's 8.2 High for CVE-2026-102462);
  // as with CVE-2026-93564, the identifier's record wins. None of the October
  // records lists a CWE, and only GHSA-rm5c-2c7f-gc5g does (CWE-93);
  // CVE-2026-118487's record lists CWE-770.
  {
    title: "Vert.x DB2 client: unsafe Java deserialization of UDT column data from a malicious or man-in-the-middle DRDA server",
    short: "DRDA UDT column bytes deserialized via unfiltered ObjectInputStream → RCE/DoS",
    vendor: "Eclipse Vert.x",
    cwe: "CWE-502",
    type: "Deserialization of untrusted data (client-side; RCE with a classpath gadget chain, otherwise DoS)",
    status: "CVE published",
    severity: "Critical · CVSS 9.2 (v4.0)",
    ref: "CVE-2026-102469",
    cveScores: {
      "CVE-2026-102469": { score: 9.2, version: "4.0" },
    },
    tagline:
      "The Vert.x DB2 client's DRDA protocol code deserializes User Defined Type (UDT) column data with a bare ObjectInputStream.readObject() call and no ObjectInputFilter or class allowlist. A legitimate DB2 server never sends the FDOCA 0x50 UDT type, but a malicious or man-in-the-middle DRDA server can return a 0x50-tagged column and have attacker-controlled bytes deserialized on the event loop before application code sees them — remote code execution if a gadget chain is on the classpath, denial of service otherwise. TLS is off by default, which makes the man-in-the-middle position practical. Fixed in 4.5.35, 5.1.10 and 5.2.1.",
    links: [
      { label: "CVE-2026-102469", url: "https://www.cve.org/CVERecord?id=CVE-2026-102469" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-102469" },
      { label: "GHSA-j4vf-w939-pgxf", url: "https://github.com/eclipse-vertx/vertx-sql-client/security/advisories/GHSA-j4vf-w939-pgxf" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Eclipse Vert.x project",
      "When a result set column is tagged with FDOCA LID 0x50 (UDT), the DRDA decoding code passes the column bytes to ObjectInputStream.readObject() with no ObjectInputFilter or class allowlist, on the Vert.x event loop and before application code can inspect or reject the row",
      "Needs a malicious DRDA server or a man-in-the-middle on the client connection (TLS is disabled by default); DB2 does not support this UDT type, so no legitimate server sends it. RCE needs a Java deserialization gadget chain on the application classpath; without one, crafted object graphs can cause denial of service",
      "Fixed in 4.5.35, 5.1.10 and 5.2.1",
    ],
  },
  {
    title: "Vert.x core: incomplete SSL context cache key lets the HTTP client receive a context with weaker SSL properties than requested",
    short: "Incomplete SSL context cache key → HTTP client reuses weaker SSL context",
    vendor: "Eclipse Vert.x",
    cwe: "CWE-295",
    type: "Incomplete cache key leading to weakened SSL validation (hostname validation bypass)",
    status: "CVE published",
    severity: "Critical · CVSS 9.1 (v4.0)",
    ref: "CVE-2026-102476",
    cveScores: {
      "CVE-2026-102476": { score: 9.1, version: "4.0" },
    },
    tagline:
      "The Vert.x HTTP client caches SSL contexts for efficiency, but the cache key does not capture all of the requested SSL properties. A client that asks for a context can therefore be handed a cached one with weaker settings, for example one that ignores hostname validation when validation was requested. Where an application uses differing SSL options, connections can run without the hostname check they asked for, which exposes them to a man-in-the-middle. Fixed in 5.1.10 and 5.2.1.",
    links: [
      { label: "CVE-2026-102476", url: "https://www.cve.org/CVERecord?id=CVE-2026-102476" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-102476" },
      { label: "GHSA-2vhw-4xwj-r38v", url: "https://github.com/eclipse-vertx/vert.x/security/advisories/GHSA-2vhw-4xwj-r38v" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Eclipse Vert.x project",
      "The HTTP client caches SSL contexts, but the cache key does not fully reflect the requested SSL properties. A lookup can return a context with weaker properties than the caller asked for, such as one that ignores hostname validation when validation was requested",
      "Reachable when an application's HTTP client uses differing SSL settings, so that a weaker context is already cached when a stricter one is requested. Exploiting the skipped hostname check requires a man-in-the-middle position on the connection",
      "Fixed in 5.1.10 and 5.2.1",
    ],
  },
  {
    title: "Vert.x JSON Schema: quadratic-time uniqueItems validation allows CPU-exhaustion denial of service",
    short: "uniqueItems validation O(n²) pairwise comparison → CPU exhaustion",
    vendor: "Eclipse Vert.x",
    cwe: "CWE-407",
    type: "Algorithmic complexity denial of service (quadratic CPU consumption)",
    status: "CVE published",
    severity: "High · CVSS 8.7 (v4.0)",
    ref: "CVE-2026-102461",
    cveScores: {
      "CVE-2026-102461": { score: 8.7, version: "4.0" },
    },
    tagline:
      "vertx-json-schema validated the uniqueItems keyword with an O(n²) pairwise comparison loop that had no short-circuit or size limit, so CPU cost grows with the square of the array length. A remote, unauthenticated client whose JSON is validated against a schema using uniqueItems can submit a moderately sized array and tie up CPU, denying service; vertx-web-openapi-router, vertx-web-validation and vertx-openapi depend on vertx-json-schema and are also affected. Fixed in vertx-json-schema 4.5.35, 5.1.10 and 5.2.1.",
    links: [
      { label: "CVE-2026-102461", url: "https://www.cve.org/CVERecord?id=CVE-2026-102461" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-102461" },
      { label: "GHSA-4m87-8qfr-8p8m", url: "https://github.com/eclipse-vertx/vertx-json-schema/security/advisories/GHSA-4m87-8qfr-8p8m" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Eclipse Vert.x project",
      "The uniqueItems keyword check in io.vertx:vertx-json-schema uses an O(n²) pairwise comparison loop with no short-circuit or size limit, so CPU time grows quadratically with array length",
      "A remote, unauthenticated attacker can trigger it by submitting a moderately sized JSON array that the application validates against a schema using uniqueItems. The dependent modules io.vertx:vertx-web-openapi-router, io.vertx:vertx-web-validation and io.vertx:vertx-openapi are also affected",
      "Fixed in vertx-json-schema 4.5.35, 5.1.10 and 5.2.1",
    ],
  },
  {
    title: "Vert.x core: WebSocket frame and message decompression has no maximum allocation (zip-bomb DoS)",
    short: "WebSocket decompression has no maximum allocation → zip-bomb DoS",
    vendor: "Eclipse Vert.x",
    cwe: "CWE-770",
    type: "Uncontrolled resource consumption (decompression bomb, memory exhaustion DoS)",
    status: "CVE published",
    severity: "High · CVSS 8.7 (v4.0)",
    ref: "CVE-2026-102467",
    cveScores: {
      "CVE-2026-102467": { score: 8.7, version: "4.0" },
    },
    tagline:
      "The vertx-core WebSocket implementation sets no limit on the number of bytes it allocates when decompressing frames or messages. A WebSocket peer can therefore send a small compressed payload that inflates without bound (a zip bomb) and exhausts the receiving Vert.x endpoint's memory. Fixed in 4.5.35, 5.1.10 and 5.2.1.",
    links: [
      { label: "CVE-2026-102467", url: "https://www.cve.org/CVERecord?id=CVE-2026-102467" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-102467" },
      { label: "GHSA-h722-h6c2-6j3c", url: "https://github.com/eclipse-vertx/vert.x/security/advisories/GHSA-h722-h6c2-6j3c" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Eclipse Vert.x project",
      "The vertx-core WebSocket implementation sets no limit on the number of bytes it allocates when decompressing frames or messages",
      "A WebSocket peer that sends compressed frames or messages can deliver a zip bomb: a small payload that inflates into an unbounded allocation and denies service to the receiving endpoint",
      "Fixed in 4.5.35, 5.1.10 and 5.2.1",
    ],
  },
  {
    title: "Vert.x HTTP Proxy: body transformer interceptor does not correctly enforce its max buffered bytes limit",
    short: "Body transformer max-buffered-bytes limit not enforced → unbounded heap growth",
    vendor: "Eclipse Vert.x",
    cwe: "CWE-770",
    type: "Uncontrolled resource consumption (server-side heap exhaustion DoS)",
    status: "CVE published",
    severity: "High · CVSS 8.7 (v4.0)",
    ref: "CVE-2026-102475",
    cveScores: {
      "CVE-2026-102475": { score: 8.7, version: "4.0" },
    },
    tagline:
      "The Vert.x HTTP proxy's body transformer interceptor relies on a max buffered bytes limit to keep the buffer for each request bounded, but that check was not correctly enforced. On a proxy configured with an intercepting body transformer, a client sending requests through it can force the server to allocate heap indefinitely. Fixed in 5.1.10 and 5.2.1.",
    links: [
      { label: "CVE-2026-102475", url: "https://www.cve.org/CVERecord?id=CVE-2026-102475" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-102475" },
      { label: "GHSA-mjwh-5qfp-hjgc", url: "https://github.com/eclipse-vertx/vertx-http-proxy/security/advisories/GHSA-mjwh-5qfp-hjgc" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Eclipse Vert.x project",
      "The proxy's body transformer interceptor relies on a max buffered bytes limit to bound the buffer held for each request. That check was not correctly enforced, so the buffered body could grow without limit and the server could be forced to allocate heap indefinitely",
      "Reachable only when the proxy uses an intercepting body transformer. Any client that can send requests through such a proxy can trigger it",
      "Fixed in 5.1.10 and 5.2.1",
    ],
  },
  {
    title: "Vert.x gRPC Server: per-message size limit applies only to compressed bytes, enabling compression bomb memory exhaustion",
    short: "gRPC max message size enforced on compressed bytes → decompression bomb",
    vendor: "Eclipse Vert.x",
    cwe: "CWE-409",
    type: "Uncontrolled resource consumption (server-side decompression bomb / memory exhaustion DoS)",
    status: "CVE published",
    severity: "High · CVSS 8.7 (v4.0)",
    ref: "CVE-2026-102477",
    cveScores: {
      "CVE-2026-102477": { score: 8.7, version: "4.0" },
    },
    tagline:
      "A vertx-grpc-server endpoint checks its configurable per-message maximum size against the bytes received, so for a compressed message the limit bounds only the compressed size and not the decompressed content. A client that can send messages to the endpoint can submit a small compressed payload that expands well beyond the configured limit, forcing the server to allocate the excess memory. Fixed in 4.5.35, 5.1.10 and 5.2.1.",
    links: [
      { label: "CVE-2026-102477", url: "https://www.cve.org/CVERecord?id=CVE-2026-102477" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-102477" },
      { label: "GHSA-4wvq-75mw-q6cg", url: "https://github.com/eclipse-vertx/vertx-grpc/security/advisories/GHSA-4wvq-75mw-q6cg" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Eclipse Vert.x project",
      "The gRPC endpoint's configurable per-message maximum size is applied to the received bytes; for a compressed message this bounds only the compressed size, so the decompressed content can be far larger than the configured limit",
      "Reachable by any client that can send a compressed gRPC message to an endpoint built on io.vertx:vertx-grpc-server; a small compression-bomb payload makes the server allocate memory well past the configured maximum",
      "Fixed in 4.5.35, 5.1.10 and 5.2.1",
    ],
  },
  {
    title: "Vert.x core: HTTP/1.x decoder canonicalizes crafted header names such as Content-Xength as Content-Length, enabling request smuggling",
    short: "HTTP/1.x decoder lenient header-name canonicalization → request smuggling",
    vendor: "Eclipse Vert.x",
    cwe: "CWE-444",
    type: "HTTP request smuggling (lenient canonicalization of well-known header names in the HTTP/1.x decoder)",
    status: "CVE published",
    severity: "High · CVSS 8.7 (v4.0)",
    ref: "CVE-2026-102479",
    cveScores: {
      "CVE-2026-102479": { score: 8.7, version: "4.0" },
    },
    tagline:
      "The Vert.x HTTP/1.x decoder canonicalizes well-known HTTP header names, but crafted names are also mapped onto entries in that list — a header named Content-Xength, for example, is interpreted as Content-Length. An attacker who can send HTTP/1.x requests can use the misread header for request smuggling. Fixed in 5.1.10 and 5.2.1.",
    links: [
      { label: "CVE-2026-102479", url: "https://www.cve.org/CVERecord?id=CVE-2026-102479" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-102479" },
      { label: "GHSA-ch7p-g5pm-3gqx", url: "https://github.com/eclipse-vertx/vert.x/security/advisories/GHSA-ch7p-g5pm-3gqx" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Eclipse Vert.x project",
      "The Vert.x HTTP/1.x decoder canonicalizes well-known HTTP header names. Crafted names that are not on that list are also mapped onto it, so a header named Content-Xength, for example, is interpreted as Content-Length",
      "The misread header can be used for HTTP request smuggling by an attacker who can send HTTP/1.x requests that reach the decoder",
      "Fixed in 5.1.10 and 5.2.1",
    ],
  },
  {
    title: "Vert.x MSSQL client: unbounded TDS message reassembly exhausts client direct memory",
    short: "MSSQL TDS message decoder unbounded packet reassembly → direct-memory OOM",
    vendor: "Eclipse Vert.x",
    cwe: "CWE-400",
    type: "Uncontrolled resource consumption (client-side direct-memory OOM DoS)",
    status: "CVE published",
    severity: "High · CVSS 8.2 (v4.0)",
    ref: "CVE-2026-102462",
    cveScores: {
      "CVE-2026-102462": { score: 8.2, version: "4.0" },
    },
    tagline:
      "The vertx-mssql-client TDS message decoder aggregates inbound TDS packets into a composite direct-memory buffer with no cumulative size limit. A malicious, compromised or man-in-the-middle SQL Server can keep sending packets without setting the END_OF_MESSAGE status flag and drive the client into an out-of-memory crash. This happens before authentication completes. Fixed in 4.5.35, 5.1.10 and 5.2.1.",
    links: [
      { label: "CVE-2026-102462", url: "https://www.cve.org/CVERecord?id=CVE-2026-102462" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-102462" },
      { label: "GHSA-fg6c-83v6-vhq4", url: "https://github.com/eclipse-vertx/vertx-sql-client/security/advisories/GHSA-fg6c-83v6-vhq4" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Eclipse Vert.x project",
      "The TDS message decoder in io.vertx:vertx-mssql-client aggregates inbound TDS packets into a composite direct-memory buffer with no cumulative size limit",
      "A malicious, compromised or man-in-the-middle SQL Server can stream TDS packets without setting the END_OF_MESSAGE status flag. This causes unbounded direct-memory allocation and an out-of-memory crash on the client, before authentication completes",
      "Fixed in 4.5.35, 5.1.10 and 5.2.1",
    ],
  },
  {
    title: "Vert.x PostgreSQL client: unbounded array allocation in DataTypeCodec.binaryDecodeArray lets a malicious server crash the client",
    short: "DataTypeCodec.binaryDecodeArray unbounded array allocation → client OOM",
    vendor: "Eclipse Vert.x",
    cwe: "CWE-789",
    type: "Uncontrolled resource consumption (client-side OOM DoS)",
    status: "CVE published",
    severity: "High · CVSS 8.2 (v4.0)",
    ref: "CVE-2026-102463",
    cveScores: {
      "CVE-2026-102463": { score: 8.2, version: "4.0" },
    },
    tagline:
      "DataTypeCodec.binaryDecodeArray in vertx-pg-client sizes a Java array from a server-declared 32-bit dimension count with no upper bound. A malicious or compromised PostgreSQL server, or an on-path attacker on an unencrypted connection, can send a crafted DataRow message that makes the client attempt a multi-gigabyte heap allocation and crash with an OutOfMemoryError. Fixed in 4.5.35, 5.1.10 and 5.2.1.",
    links: [
      { label: "CVE-2026-102463", url: "https://www.cve.org/CVERecord?id=CVE-2026-102463" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-102463" },
      { label: "GHSA-xqmh-8fhj-48fp", url: "https://github.com/eclipse-vertx/vertx-sql-client/security/advisories/GHSA-xqmh-8fhj-48fp" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Eclipse Vert.x project",
      "The binary array decoder (DataTypeCodec.binaryDecodeArray) reads a 32-bit array dimension count declared by the server and allocates a Java array of that size without checking it against any upper bound",
      "Reachable from a malicious or compromised PostgreSQL server, or an on-path attacker intercepting an unencrypted connection, by sending a crafted DataRow message with an excessively large dimension value; the client attempts a multi-gigabyte allocation and fails with an OutOfMemoryError",
      "Fixed in 4.5.35, 5.1.10 and 5.2.1",
    ],
  },
  {
    title: "Vert.x Redis client: heap exhaustion via unbounded RESP array, push and attribute allocation",
    short: "RESP parser unbounded array/push/attribute pre-allocation → heap exhaustion",
    vendor: "Eclipse Vert.x",
    cwe: "CWE-770",
    type: "Uncontrolled resource consumption (client-side OOM DoS)",
    status: "CVE published",
    severity: "High · CVSS 8.2 (v4.0)",
    ref: "CVE-2026-102465",
    cveScores: {
      "CVE-2026-102465": { score: 8.2, version: "4.0" },
    },
    tagline:
      "The Vert.x Redis client's RESP parser pre-allocates arrays to the array, push or attribute length a server declares, with no upper bound. A malicious or compromised Redis server, or a man-in-the-middle on the connection, can send a crafted RESP response that declares an extremely large length and forces a massive heap allocation. The resulting OutOfMemoryError crashes the Vert.x event loop thread and denies service to every connection and verticle sharing that loop. Fixed in 4.5.35, 5.1.10 and 5.2.1.",
    links: [
      { label: "CVE-2026-102465", url: "https://www.cve.org/CVERecord?id=CVE-2026-102465" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-102465" },
      { label: "GHSA-4wf9-p5hg-98w5", url: "https://github.com/vert-x3/vertx-redis-client/security/advisories/GHSA-4wf9-p5hg-98w5" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Eclipse Vert.x project",
      "The RESP parser pre-allocates arrays to the length a server declares for an array, push or attribute response and enforces no upper bound, so one crafted response that declares an extremely large length triggers a massive heap allocation",
      "Client-side: the attacker has to be the Redis server the application connects to (malicious or compromised) or sit in a man-in-the-middle position. The resulting OutOfMemoryError crashes the Vert.x event loop thread and denies service to every connection and verticle sharing that loop",
      "Fixed in 4.5.35, 5.1.10 and 5.2.1",
    ],
  },
  {
    title: "Vert.x MySQL client: uncapped server-declared column count allocation crashes the event loop with OutOfMemoryError",
    short: "Uncapped server-declared column count array allocation → event loop OOM",
    vendor: "Eclipse Vert.x",
    cwe: "CWE-789",
    type: "Uncontrolled resource consumption (client-side OOM DoS)",
    status: "CVE published",
    severity: "High · CVSS 8.2 (v4.0)",
    ref: "CVE-2026-102466",
    cveScores: {
      "CVE-2026-102466": { score: 8.2, version: "4.0" },
    },
    tagline:
      "The Vert.x MySQL client pre-allocates the column-definition array for a result set from the column count the server declares, with no upper bound. A malicious or compromised MySQL server, or a man-in-the-middle, can send a result set packet declaring an extremely large column count and force a massive heap allocation; the resulting OutOfMemoryError crashes the Netty event loop thread and denies service to every connection and verticle in the application. Fixed in 4.5.35, 5.1.10 and 5.2.1.",
    links: [
      { label: "CVE-2026-102466", url: "https://www.cve.org/CVERecord?id=CVE-2026-102466" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-102466" },
      { label: "GHSA-9jxp-x3fr-ffqh", url: "https://github.com/eclipse-vertx/vertx-sql-client/security/advisories/GHSA-9jxp-x3fr-ffqh" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Eclipse Vert.x project",
      "io.vertx:vertx-mysql-client sizes the column-definition array for a result set directly from the server-declared column count with no upper-bound check, so a single crafted result set packet triggers a massive heap allocation and an OutOfMemoryError",
      "Requires a malicious or compromised MySQL server, or an attacker in a man-in-the-middle position on the client-server connection; the OutOfMemoryError crashes the Netty event loop thread, taking down all connections and verticles in the Vert.x application",
      "Fixed in 4.5.35, 5.1.10 and 5.2.1",
    ],
  },
  {
    title: "Vert.x Mail Client: CRLF injection in MailMessage and MailAttachment headers allows manipulation of outgoing SMTP messages",
    short: "MailMessage/MailAttachment header CRLF injection → SMTP message tampering",
    vendor: "Eclipse Vert.x",
    cwe: "CWE-93",
    type: "CRLF injection (SMTP header injection)",
    status: "CVE published",
    severity: "Medium · CVSS 6.9 (v4.0)",
    ref: "CVE-2026-102471",
    cveScores: {
      "CVE-2026-102471": { score: 6.9, version: "4.0" },
    },
    tagline:
      "vertx-mail-client wrote header names and values from MailMessage.addHeader()/setHeaders() and MailAttachment.addHeader()/setHeaders(), plus attachment metadata such as setContentType() and setContentId(), into the SMTP DATA section without stripping CR or LF. Separately, Utils.mustEncode(char) let a bare LF in a From display name skip Q-encoding. Anyone who can influence those values through an application, such as a web form or API that feeds MailMessage, can inject headers like Bcc or Reply-To or prepend body content to outgoing mail. Fixed in 4.5.35, 5.1.10 and 5.2.1.",
    links: [
      { label: "CVE-2026-102471", url: "https://www.cve.org/CVERecord?id=CVE-2026-102471" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-102471" },
      { label: "GHSA-rm5c-2c7f-gc5g", url: "https://github.com/vert-x3/vertx-mail-client/security/advisories/GHSA-rm5c-2c7f-gc5g" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Eclipse Vert.x project",
      "Header names and values passed to MailMessage.addHeader()/setHeaders() and MailAttachment.addHeader()/setHeaders() are written verbatim into the SMTP DATA section. MailAttachment.setContentType(), setDisposition(), setDescription() and setContentId() go into MIME part headers without validation, and Utils.mustEncode(char) lets a bare LF in a From display name bypass Q-encoding",
      "Exploitable when an application passes attacker-influenced header names, header values or attachment metadata to the mail client, for example from a web form or API. An embedded CR/LF can add headers such as Bcc, Reply-To or Content-Type, or prepend body content, which redirects copies of mail, spoofs headers or alters message structure",
      "Fixed in 4.5.35, 5.1.10 and 5.2.1",
    ],
  },
  {
    title: "Vert.x STOMP: FrameParser never bounds its line buffer, so a peer that withholds the newline exhausts the heap",
    short: "FrameParser's RecordParser has no maxRecordSize → newline-free stream exhausts the heap",
    vendor: "Eclipse Vert.x",
    cwe: "CWE-770",
    type: "Allocation of resources without limits (unauthenticated DoS against server or client)",
    status: "CVE published",
    severity: "High · CVSS 7.5",
    ref: "CVE-2026-118487",
    cveScores: {
      "CVE-2026-118487": { score: 7.5, version: "3.1" },
    },
    tagline:
      "vertx-stomp's FrameParser built its RecordParser without a maxRecordSize, so a peer that streams bytes without ever sending a newline makes the parser buffer them indefinitely, until the JVM heap runs out and the process crashes. Both ends are exposed: a malicious client can take down a STOMP server before or after authenticating, and a malicious server can do the same to a client that connects to it. Fixed in 4.5.36 and 5.2.3.",
    links: [
      { label: "CVE-2026-118487", url: "https://www.cve.org/CVERecord?id=CVE-2026-118487" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-118487" },
      { label: "GHSA-cchp-hff9-j7q7", url: "https://github.com/vert-x3/vertx-stomp/security/advisories/GHSA-cchp-hff9-j7q7" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Eclipse Vert.x project",
      "FrameParser creates its newline-delimited RecordParser without calling maxRecordSize, so bytes that never include a newline accumulate in the parser's buffer with no upper bound",
      "Reachable from either end of a connection: a malicious client against a STOMP server, before or after authentication, and a malicious server against a connecting client. Sustained streaming exhausts the JVM heap and crashes the process",
      "Affects 4.0.0 through 4.5.35 and 5.0.0 through 5.2.2; fixed in 4.5.36 and 5.2.3",
    ],
  },
  {
    title:
      "Apache Pulsar Manager: unauthenticated superuser creation, unauthenticated admin-API proxying and disclosure of the Pulsar admin credential",
    short: "Pulsar Manager: unauthenticated admin takeover and Pulsar admin-credential disclosure",
    vendor: "Apache Pulsar",
    cwe: "CWE-306",
    type: "Missing authentication for a critical function — end-of-life component, no fix",
    status: "CVE published",
    severity: "Critical · CVSS 10.0 (v4.0)",
    ref: "CVE-2026-105944",
    cveScores: {
      "CVE-2026-105944": { score: 10.0, version: "4.0" },
    },
    tagline:
      "Pulsar Manager left its initial-superuser operation open without authentication even after initialization, so anyone who could reach it could create an administrator account. Its proxy to the Pulsar admin API skipped its own authentication, attached the configured Pulsar admin credential to every forwarded request, and let the requester choose the destination — so the credential itself could be sent to an attacker's host. The Pulsar PMC has retired Pulsar Manager; there is no fix, and deployments should be removed.",
    links: [
      { label: "CVE-2026-105944", url: "https://www.cve.org/CVERecord?id=CVE-2026-105944" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-105944" },
      { label: "Apache advisory", url: "https://pulsar.apache.org/security/CVE-2026-105944/" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache Pulsar security team",
      "The operation that creates the initial superuser account requires no authentication and stays available after initialization, so anyone who can reach Pulsar Manager 0.3.0 or later can add an administrator at any time — and every account in those versions has full administrative privileges",
      "Requests Pulsar Manager proxies to the Pulsar admin API bypass its authentication and carry its configured admin credential, and the requester chooses the destination, so an unauthenticated user can run the admin operations that credential permits and have the credential sent to a host they control",
      "Affects every release, 0.1.0 through 0.4.0. The Pulsar PMC has retired Pulsar Manager and will not fix these issues; operators should remove deployments and replace any Pulsar credential or token signing key it held",
    ],
  },
  {
    title:
      "Apache Pulsar: missing authorization of the shadow-topic source allows cross-tenant message disclosure and deletion of source topic data",
    short: "Shadow-topic source never authorized → cross-tenant message read and ledger deletion",
    vendor: "Apache Pulsar",
    cwe: "CWE-862",
    type: "Missing authorization (cross-tenant data disclosure and destruction)",
    status: "CVE published",
    severity: "High · CVSS 8.7 (v4.0)",
    ref: "CVE-2026-105937",
    cveScores: {
      "CVE-2026-105937": { score: 8.7, version: "4.0" },
    },
    tagline:
      "A shadow topic reads another topic's managed ledger, chosen by the reserved PULSAR.SHADOW_SOURCE property. The admin REST API authorized the caller against the topic being created or updated but never against the source it named, so a tenant admin in one tenant could bind a topic to a persistent topic in any other tenant and consume its retained messages. The shadow topic's own retention and deletion then applied to the source's ledgers, permanently destroying the other tenant's data. Fixed in 4.0.14 and 4.2.5.",
    links: [
      { label: "CVE-2026-105937", url: "https://www.cve.org/CVERecord?id=CVE-2026-105937" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-105937" },
      { label: "Apache advisory", url: "https://pulsar.apache.org/security/CVE-2026-105937/" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache Pulsar security team",
      "Topic creation and topic-property updates accepted PULSAR.SHADOW_SOURCE while authorizing the caller only against their own topic; the SHADOW_TOPIC policy check existed only on the source-side shadow-topics API, so these paths never consulted the source tenant",
      "With the default authorization provider, an admin of their own tenant needed no permission on the source topic, namespace or tenant to read another tenant's retained messages, register new schema versions under its schema, and have the shadow topic's retention, trimming, offloading and deletion destroy the source's ledgers in BookKeeper and tiered storage — unacknowledged messages included",
      "Affects 3.0.0 before 4.0.14 and 4.1.0 before 4.2.5. The fixed versions disable shadow topics by default behind enableShadowTopics, require superuser for cross-tenant binding, and stop a shadow topic from deleting or trimming its source's data",
    ],
  },
  {
    title:
      "FreeRDP: drdynvc frees a pool-owned stream with the owned-stream deallocator — one-PDU client-side use-after-free",
    short: "drdynvc frees a pool-owned stream with the wrong deallocator → client use-after-free",
    vendor: "FreeRDP",
    cwe: "CWE-416 / CWE-762",
    type: "Use after free (mismatched memory-management routine, client-side)",
    status: "CVE published",
    // The record carries CVSS 4.0 7.1 High and CVSS 3.1 6.5 Medium; the GHSA
    // agrees on the 3.1 score. The 4.0 vector is shown, as for the other rows.
    severity: "High · CVSS 7.1 (v4.0)",
    ref: "CVE-2026-114042",
    cveScores: {
      "CVE-2026-114042": { score: 7.1, version: "4.0" },
    },
    tagline:
      "The drdynvc channel takes its reassembly buffer from a stream pool, but a hardening change in 3.32.0 made its length-mismatch error path free that buffer with Stream_Free — the owned-stream deallocator — instead of returning it with Stream_Release. A malicious RDP server sends one Virtual Channel PDU whose totalLength is smaller than the chunk it carries; the client rejects it and disconnects, and teardown then reads the already-freed stream. Fixed in 3.32.1.",
    links: [
      { label: "CVE-2026-114042", url: "https://www.cve.org/CVERecord?id=CVE-2026-114042" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-114042" },
      { label: "GHSA-5xjc-c64q-m8r6", url: "https://github.com/FreeRDP/FreeRDP/security/advisories/GHSA-5xjc-c64q-m8r6" },
      { label: "VulnCheck", url: "https://www.vulncheck.com/advisories/freerdp-3.32.0-use-after-free-via-drdynvc-virtual-channel-pdu" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the FreeRDP project",
      "In channels/drdynvc/client/drdynvc_main.c the reassembly buffer drdynvc->data_in comes from StreamPool_Take, but the length-mismatch error path released it with Stream_Free(…, TRUE) rather than Stream_Release — traced to commit 2362eb9885a2, which added a correct bare return in four other channels",
      "One well-formed PDU with totalLength smaller than its chunk (for example 1 against a 64-byte chunk) passes the TPKT framing check; on disconnect, StreamPool_Free → StreamPool_Clear → discard_entry reads isAllocatedStream from the freed stream, which AddressSanitizer reports as a use-after-free",
      "Fixed in 3.32.1",
    ],
  },
  {
    title:
      "OpenBao: policy-cache key built with path.Join lets a crafted policy name resolve to another namespace's ACL policy",
    short: "Traversal in a policy name collides with another namespace's cached ACL policy",
    vendor: "OpenBao",
    cwe: "CWE-24 / CWE-863",
    type: "Incorrect authorization via path traversal in a cache key (cross-namespace privilege escalation)",
    status: "CVE published",
    // The record carries CVSS 4.0 7.5 High (PR:H) and CVSS 3.1 6.6 Medium; the
    // GHSA scores CVSS 4.0 7.7 with PR:L. The record's 4.0 vector is shown.
    severity: "High · CVSS 7.5 (v4.0)",
    ref: "CVE-2026-115365",
    cveScores: {
      "CVE-2026-115365": { score: 7.5, version: "4.0" },
    },
    tagline:
      "OpenBao's policy store keyed its in-memory ACL cache on path.Join(namespace UUID, policy name) and never checked the name for traversal. The root namespace's UUID is a public constant, so a tenant admin who could set policy names on users in its own namespace could attach a policy named ../00000000-0000-0000-0000-000000000000/default — which resolved to the root namespace's cached policy before the storage layer's traversal guard was ever reached. Fixed in 2.6.3.",
    links: [
      { label: "CVE-2026-115365", url: "https://www.cve.org/CVERecord?id=CVE-2026-115365" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-115365" },
      { label: "GHSA-mjch-vcw3-hhmf", url: "https://github.com/openbao/openbao/security/advisories/GHSA-mjch-vcw3-hhmf" },
      { label: "VulnCheck", url: "https://www.vulncheck.com/advisories/openbao-2.3.0-before-2.6.3-incorrect-authorization-via-policy-cache-namespace-traversal" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the OpenBao project",
      "sanitizeName only lowercased and trimmed the name, and cacheKey built the LRU key with path.Join(ns.UUID, name), so a leading ../ consumed the namespace UUID and the attacker supplied the replacement; the cache hit returned before storage, so the IsRelativePath guard that rejects the same string on the request path never ran",
      "Demonstrated on the released 2.6.2 image from an ordinary tenant-admin grant inside a child namespace: a token wrote and read back the root namespace's cubbyhole, and with an operator policy resident in the cache it read a root-namespace secret and listed the root ACL policy names; the root-policy variant granted root inside the tenant's own namespace",
      "Fixed in 2.6.3; setting disable_cache = true is the documented workaround",
    ],
  },
  {
    title:
      "Jackson Smile async parser: unbounded eager byte[] allocation for raw binary allows OutOfMemoryError denial of service",
    short: "Async Smile parser allocates an attacker-declared raw-binary length up front → ~2 GB OOM",
    vendor: "Jackson",
    cwe: "CWE-789",
    type: "Memory allocation with excessive size value (unauthenticated DoS)",
    status: "CVE published",
    severity: "High · CVSS 7.5",
    ref: "CVE-2026-104895",
    cveScores: {
      "CVE-2026-104895": { score: 7.5, version: "3.1" },
    },
    tagline:
      "Jackson's non-blocking Smile parser read a raw-binary value's length prefix from the input and allocated a byte[] of that size before reading the body — no upper bound, and no overflow guard. About ten bytes of Smile could force a ~2 GB allocation and an OutOfMemoryError, and an overflowing length threw NegativeArraySizeException outside the parser's exception contract. It is the same class as CVE-2020-28491 in the CBOR parser, whose guard never reached async Smile. Fixed in 2.18.12, 2.21.8, 2.22.4, 3.1.8 and 3.2.4.",
    links: [
      { label: "CVE-2026-104895", url: "https://www.cve.org/CVERecord?id=CVE-2026-104895" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-104895" },
      { label: "GHSA-h3c2-2m49-r49w", url: "https://github.com/FasterXML/jackson-dataformats-binary/security/advisories/GHSA-h3c2-2m49-r49w" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Jackson project",
      "On the raw-binary marker 0xFD, NonBlockingByteArrayParser._decodeVInt() computed (value << 6) + (i & 0x3F) without the (value >>> 25) != 0 overflow guard the blocking SmileParser._readUnsignedVInt has, and _startRawBinary allocated the declared length immediately",
      "A Smile feed of about ten bytes forced an eager ~2 GB allocation on reactive or asynchronous Smile endpoints; a length crafted to overflow int threw NegativeArraySizeException, a RuntimeException that is not a JacksonException. Either crashed the request or processing thread, with no privileges required",
      "Same class as CVE-2020-28491, fixed in the CBOR parser with a LONGEST_NON_CHUNKED_BINARY guard that the async Smile parser never received",
      "Fixed in jackson-dataformat-smile 2.18.12, 2.21.8 and 2.22.4, and in 3.1.8 and 3.2.4 for Jackson 3",
    ],
  },
  {
    title:
      "node-forge: asn1.fromDer drops its maxDepth limit when decoding BIT STRING contents → ASN.1 resource exhaustion",
    short: "BIT STRING sub-parse drops maxDepth → unbounded ASN.1 recursion and memory",
    vendor: "node-forge",
    cwe: "CWE-674 / CWE-400",
    type: "Uncontrolled recursion and resource consumption (unauthenticated DoS; incomplete fix)",
    status: "CVE published",
    severity: "High · CVSS 7.5",
    ref: "CVE-2026-119191",
    cveScores: {
      "CVE-2026-119191": { score: 7.5, version: "3.1" },
    },
    tagline:
      "node-forge decodes BIT STRING contents as ASN.1 by default, and that speculative sub-parse rebuilt its options without maxDepth — so the recursion limit added for CVE-2025-66031 switched off for everything beneath the first BIT STRING, even with the limit lowered globally and per call. About 15 KB of DER nesting 3,000 BIT STRINGs parsed to depth 3,000, holding a Node process for seconds and about a gigabyte of memory per request; an X.509 signatureValue is itself a BIT STRING, so certificate parsing reaches it. Fixed in 1.4.1.",
    links: [
      { label: "CVE-2026-119191", url: "https://www.cve.org/CVERecord?id=CVE-2026-119191" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-119191" },
      { label: "GHSA-rhr8-3pm8-cq29", url: "https://github.com/digitalbazaar/forge/security/advisories/GHSA-rhr8-3pm8-cq29" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to Digital Bazaar",
      "The CVE-2025-66031 fix added one depth guard to _fromDer, but the speculative BIT STRING decode recursed with a fresh options literal, { strict: true, decodeBitStrings: true }, that omitted maxDepth. depth >= undefined is never true, and that literal became the options for the whole subtree below it, so neither asn1.maxDepth nor the per-call maxDepth applied",
      "Against 1.4.0 with the limit set to 8 both ways, a 14,887-byte body of 3,000 nested BIT STRINGs parsed to depth 3,000 in about 4–14 seconds with roughly 1.1 GB resident, while a larger 12,000-deep SEQUENCE control was rejected in milliseconds; pki.certificateFromPem was reachable the same way",
      "Fixed in node-forge 1.4.1",
    ],
  },
  // One report, two identifiers: Apache assigned CVE-2026-85108 to the Mime4J
  // library and CVE-2026-85111 to James server, which ships it. The Mime4J record
  // carries Apache's word rating "important" and CISA's CVSS 3.1 7.5; the James
  // record scores CVSS 4.0 8.7.
  {
    title:
      "Apache James / Mime4J: no limit on the number of MIME parts lets one small inbound message exhaust the mail server's heap",
    short: "Unbounded MIME part count under PERMISSIVE parsing → 3.5 MB message OOMs the mail server",
    vendor: "Apache James",
    cwe: "CWE-770",
    type: "Allocation of resources without limits (unauthenticated DoS over inbound SMTP)",
    status: "CVE published",
    severity: "High · CVSS 8.7 (v4.0)",
    ref: "CVE-2026-85108",
    cveScores: {
      "CVE-2026-85108": { score: 7.5, version: "3.1", source: "cisa", vendorRating: "Important" },
      "CVE-2026-85111": { score: 8.7, version: "4.0" },
    },
    tagline:
      "Mime4J's MimeConfig had no limit on how many MIME parts a message may contain, or how deeply they nest, in any profile, and James parses untrusted inbound mail with the fully permissive profile, building an object graph for every part. An unauthenticated sender could deliver a 3.5 MB message of 500,000 empty parts to a local mailbox and exhaust the JVM heap, leaving mail delivery down until a restart, while an ordinary 23 MB message went through fine. Fixed in Mime4J 0.8.15 and James 3.9.1.",
    links: [
      { label: "CVE-2026-85108", url: "https://www.cve.org/CVERecord?id=CVE-2026-85108" },
      { label: "CVE-2026-85111", url: "https://www.cve.org/CVERecord?id=CVE-2026-85111" },
      { label: "NVD (Mime4J)", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-85108" },
      { label: "NVD (James)", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-85111" },
      { label: "Mime4J advisory", url: "https://lists.apache.org/thread.html/twktm00gmc8lt7tlqrrj16xw7kzbx16s" },
      { label: "James advisory", url: "https://lists.apache.org/thread.html/j1bql696qvg935lp8zo0m626jp9n0h8q" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache James project",
      "Mime4J's MimeConfig had no part-count or nesting-depth limit in any profile, and James's MessageParserImpl parses untrusted inbound mail with MimeConfig.PERMISSIVE, building the full recursive DOM: one BodyPart, Header and BodyDescriptor set per part, with large bodies spooled to disk, so the cost tracks the number of parts rather than the size of the message",
      "Demonstrated end to end against the apache/james 3.9.0 image over unauthenticated SMTP: a 3.5 MB message of 500,000 empty parts to a local recipient raised OutOfMemoryError in the delivery path and left mail delivery down until a restart, while a larger 23 MB single-part control was delivered normally. maxmessagesize does not help at any usable value",
      "Two identifiers: CVE-2026-85108 for the Mime4J library and CVE-2026-85111 for James server. Fixed in Mime4J 0.8.15, which enforces new limits with safer defaults, and James 3.9.1",
    ],
  },
  // Apache NiFi — two findings published together on 2026-12-02, each with a
  // CVSS 4.0 score in its record alongside Apache's word rating.
  {
    title:
      "Apache NiFi: missing authorization for Controller Service referencing-component updates lets an authenticated user start or stop flow components",
    short: "Empty revision map skips authorization → any authenticated user starts or stops a Controller Service's referencing components",
    vendor: "Apache NiFi",
    cwe: "CWE-862",
    type: "Missing authorization (authenticated user, component-level policies)",
    status: "CVE published",
    severity: "Medium · CVSS 6.1 (v4.0)",
    ref: "CVE-2026-97733",
    cveScores: {
      "CVE-2026-97733": { score: 6.1, version: "4.0" },
    },
    tagline:
      "NiFi's Controller Service references endpoint authorized a state change by iterating the referencing-component revisions supplied in the request, then acted on the full set of referencing components it resolved itself. An authenticated user could send an empty set, so nothing was authorized, and still enable or disable referencing Controller Services and start or stop referencing Processors, Reporting Tasks and Flow Analysis Rules. Affects deployments that use component-level authorization policies; fixed in 2.13.0.",
    links: [
      { label: "CVE-2026-97733", url: "https://www.cve.org/CVERecord?id=CVE-2026-97733" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-97733" },
      { label: "Apache advisory", url: "https://lists.apache.org/thread.html/9dmd3xbsosnb28vfq5fnvk2tpw8sjz0x" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache NiFi PMC",
      "PUT /nifi-api/controller-services/{id}/references rejected only a null referencingComponentRevisions map, and its authorization loop iterated that caller-supplied map; with an empty map nothing was checked, while the DAO resolved the service's whole transitive referencing closure server-side and changed its state",
      "Demonstrated on 2.11.0 with managed authorization: a user who could not create processors or even read the target service enabled three referencing Controller Services and started a transitive processor, and with no access policies at all the attack still enabled the whole closure; the same request with a non-empty map returned 403 and changed nothing",
      "Affects Apache NiFi 1.0.0 through 2.12.0 where component-level authorization policies separate users; fixed in 2.13.0",
    ],
  },
  {
    title:
      "Apache NiFi: Parameter Context update and validation requests authorize the identifier in the path but act on the identifier in the body",
    short: "JSON member order desyncs the Parameter Context ID check → edits to another tenant's context",
    vendor: "Apache NiFi",
    cwe: "CWE-639",
    type: "Authorization bypass through a user-controlled key",
    status: "CVE published",
    severity: "Low · CVSS 2.3 (v4.0)",
    ref: "CVE-2026-97734",
    cveScores: {
      "CVE-2026-97734": { score: 2.3, version: "4.0" },
    },
    tagline:
      "NiFi's Parameter Context update endpoint authorized the identifier in the request path, applied the change to the identifier in the request body, and guarded the two with an entity-level comparison that a setter side effect let the order of JSON members defeat. A user with read and write access to one Parameter Context could rename another tenant's context, rewrite its description and change its unreferenced parameters, while referenced parameters stayed protected. Fixed in 2.13.0, which requires the body identifier to match the path.",
    links: [
      { label: "CVE-2026-97734", url: "https://www.cve.org/CVERecord?id=CVE-2026-97734" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-97734" },
      { label: "Apache advisory", url: "https://lists.apache.org/thread.html/sv20mkwzgv3fnhlhgmv8n1kzwyc6t1dn" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache NiFi PMC",
      "ParameterContextEntity.setComponent() overwrote the entity id as a side effect, so a body that put component before id made the entity-level guard compare the caller's own id with itself while the update acted on the victim context named in the component",
      "Demonstrated on 2.11.0 with managed authorization: a user with read and write on only its own context renamed another tenant's context and changed an unreferenced parameter; the same request with id before component returned 400. Referenced parameters stayed protected by component authorization",
      "Affects Apache NiFi 1.10.0 through 2.12.0 where Parameter Contexts carry different authorization levels; fixed in 2.13.0",
    ],
  },
  {
    title:
      "Mongoose: plain objects with a forged _bsontype bypass ObjectId and String casting, replaying and leaking data from other requests' commands",
    short: "Forged _bsontype passes the ObjectId and String casts → another request's document read or deleted, past sanitizeFilter",
    vendor: "Mongoose",
    cwe: "CWE-843",
    type: "Type confusion (access of a resource using an incompatible type)",
    status: "CVE published",
    // Mongoose rates it Low. The record and the advisory carry CVSS 3.1 0.0 with
    // every impact None, which contradicts the read, change and delete impact they
    // describe, so the ledger shows the word rating instead of that number.
    severity: "Low",
    ref: "CVE-2026-142608",
    tagline:
      "Since 6.3.5, Mongoose 6 treated any plain object with a _bsontype property as a BSON value, so a JSON value such as {\"_bsontype\":\"ObjectID\",\"id\":\"\"} passed the ObjectId cast. bson 4.x then wrote no id bytes but still emitted 12 from its serialization buffer: a forged id could replay the id from another request's preceding command, reading, changing or deleting that document, or store fragments of other commands, and a forged BSONRegExp slipped a regular expression past String-path filtering. sanitizeFilter and the common MongoDB sanitizers did not stop it. Fixed in 6.13.13.",
    links: [
      { label: "CVE-2026-142608", url: "https://www.cve.org/CVERecord?id=CVE-2026-142608" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-142608" },
      { label: "GHSA-rxm2-55pg-68q6", url: "https://github.com/Automattic/mongoose/security/advisories/GHSA-rxm2-55pg-68q6" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Mongoose maintainers through Tidelift",
      "From 6.3.5, a plain object with an own _bsontype property passed Mongoose's ObjectId and String casts; bson 4.x serialized a forged ObjectID as 12 bytes it never wrote, so the database received whatever the previous command had left at that buffer offset",
      "Demonstrated on 6.13.12 with sanitizeFilter on: right after another user's read, findById with the forged id returned that user's document, and after their edit findByIdAndDelete deleted it; forged ids stored on ObjectId paths carried fragments of other requests' commands, including a whole password-reset code; a forged BSONRegExp matched a String path that refused a $regex operator",
      "Affects mongoose 6.3.5 through 6.13.12; fixed in 6.13.13. Mongoose 7 and later are not affected because bson 5 and later refuse such objects",
    ],
  },
  // IBM issued this record (CVE-2026-93879) and scores it CVSS 3.1 7.5 with
  // availability impact only. The ledger shows the upstream advisory's CWE-917
  // alongside the record's CWE-400.
  {
    title:
      "Hibernate Validator: message parameters such as @UniqueElements' {duplicates} are inserted unescaped and then evaluated as Expression Language",
    short: "Unescaped {duplicates} message parameter evaluated as EL → small request exhausts the JVM heap",
    vendor: "Hibernate Validator",
    cwe: "CWE-917 / CWE-400",
    type: "Expression Language injection leading to uncontrolled resource consumption (unauthenticated remote DoS)",
    status: "CVE published",
    severity: "High · CVSS 7.5",
    ref: "CVE-2026-93879",
    cveScores: {
      "CVE-2026-93879": { score: 7.5, version: "3.1" },
    },
    tagline:
      "Hibernate Validator substituted values passed to HibernateConstraintValidatorContext#addMessageParameter into the message verbatim and then interpolated the result as Expression Language, and the built-in @UniqueElements validator passed the request's duplicate values that way unescaped, unlike the escaped {regexp} and {script} parameters. Where an application overrode the @UniqueElements message to include {duplicates}, as the reference guide describes, a repeated JSON value of ${7*6} came back as 42, and an EL formatter expression let a 399-byte unauthenticated request drive the JVM to OutOfMemoryError. The CVE record rates it a remote denial of service; the upstream advisory also lists information disclosure, and remote code execution where the non-default BEAN_METHODS EL level is enabled. Affects 5.4.1.Final through 6.2.5.Final, 7.0.0.Alpha1 through 7.0.5.Final, 8.0.0.Alpha1 through 8.0.5.Final, 9.0.0.Beta2 through 9.0.1.Final and 9.1.0.Alpha1 through 9.1.4.Final; fixed in 6.2.6.Final, 7.0.6.Final, 8.0.6.Final, 9.0.2.Final and 9.1.5.Final.",
    links: [
      { label: "CVE-2026-93879", url: "https://www.cve.org/CVERecord?id=CVE-2026-93879" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-93879" },
      { label: "IBM", url: "https://www.ibm.com/support/pages/node/7293301" },
      { label: "GHSA-gv36-fx3r-29p5", url: "https://github.com/hibernate/hibernate-validator/security/advisories/GHSA-gv36-fx3r-29p5" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to IBM PSIRT through IBM's vulnerability disclosure program on HackerOne",
      "Values passed to HibernateConstraintValidatorContext#addMessageParameter were substituted verbatim when message parameters were resolved (ParameterTermResolver returns variable.toString()), and the result was then interpolated as EL. UniqueElementsValidator passed the joined duplicate values this way without the InterpolationHelper.escapeMessageParameter call that PatternValidator and the ScriptAssert validators apply to {regexp} and {script}; per the upstream advisory, custom validators that pass user input to addMessageParameter are exposed the same way",
      "Demonstrated on 9.1.3.Final in a Quarkus 3.39.1 app with Expressly on the classpath and the @UniqueElements message overridden to include {duplicates}: a repeated tag of ${7*6} came back as 42, and a repeated ${formatter.format('%1$Ns','x')} allocated N characters chosen in the request, so a 399-byte unauthenticated POST raised OutOfMemoryError on a 512 MB heap. It worked at every EL level except NONE; static-member probes came back literally and arbitrary method calls were refused at the default level, and the default @UniqueElements message is not affected",
      "Affects 5.4.1.Final through 6.2.5.Final, 7.0.0.Alpha1 through 7.0.5.Final, 8.0.0.Alpha1 through 8.0.5.Final, 9.0.0.Beta2 through 9.0.1.Final and 9.1.0.Alpha1 through 9.1.4.Final; fixed in 6.2.6.Final, 7.0.6.Final, 8.0.6.Final, 9.0.2.Final and 9.1.5.Final",
    ],
  },
  // IBM issued this record (CVE-2026-103499) and scores it CVSS 3.1 7.5 with
  // availability impact only; the public Open Liberty fix is APAR DT502944.
  {
    title:
      "Open Liberty: EncodingUtils caches every charset= name it checks from a request's Content-Type in a static map with no size limit or eviction, so unauthenticated requests can grow server memory until restart",
    short: "Content-Type charset= values cached with no bound or eviction → unauthenticated memory DoS",
    vendor: "Open Liberty",
    cwe: "CWE-400",
    type: "Uncontrolled resource consumption through an unbounded cache (unauthenticated remote DoS over HTTP)",
    status: "CVE published",
    severity: "High · CVSS 7.5",
    ref: "CVE-2026-103499",
    cveScores: {
      "CVE-2026-103499": { score: 7.5, version: "3.1" },
    },
    tagline:
      "Open Liberty's web container checked request character encodings with EncodingUtils.getCharsetForName, which stored every name it was asked about, supported or not, in a private static map (supportedEncodingsCache) that had no size limit and never evicted anything. SRTServletRequest.getCharacterEncoding() passed the charset= value from the request's Content-Type to that check with no length limit. So whenever the server looked up a request's encoding, as it does to decode the request's parameters or body, each new value an unauthenticated client sent added an entry that stayed until the server restarted. The CVE record rates it a remote unauthenticated denial of service from uncontrolled resource consumption. Affects Liberty 17.0.0.3 through 26.0.0.10 (servlet-3.1 to servlet-6.1 features) and WebSphere Application Server 8.5 and 9.0; fixed in Liberty 26.0.0.11, and in WebSphere 8.5 and 9.0 by the interim fixes or fix packs for APARs DT502944 and DT502943.",
    links: [
      { label: "CVE-2026-103499", url: "https://www.cve.org/CVERecord?id=CVE-2026-103499" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-103499" },
      { label: "IBM", url: "https://www.ibm.com/support/pages/node/7292214" },
      { label: "Fix commit", url: "https://github.com/OpenLiberty/open-liberty/commit/20a83b0624d35566fcf96efe4fdceb52a93daa39" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to IBM PSIRT through IBM's vulnerability disclosure program on HackerOne",
      "EncodingUtils.supportedEncodingsCache was a private static final ConcurrentHashMap that the class only ever read and added to, with no size limit or eviction. getCharsetForName put every name it was given into it, storing names that Charset.forName rejected as illegal or unsupported under a NOT_FOUND placeholder, so a value did not have to be a real charset to be kept. SRTServletRequest.getCharacterEncoding() cut the charset= value out of the request's Content-Type, with no length check, and passed it to setCharacterEncoding, which called EncodingUtils.isCharsetSupported and through it getCharsetForName. getReaderEncoding(), which parameter and body decoding use, calls getCharacterEncoding() unless the client.encoding.override system property is set. So whenever a request's encoding was looked up, each new value an unauthenticated client sent became a new entry, held until the server restarted",
      "The public fix (\"Bounded cache\") turns supportedEncodingsCache into a synchronized, access-ordered LinkedHashMap whose removeEldestEntry drops the least recently used entry once it holds more than 250 (SUPPORTED_ENCODINGS_CACHE_MAX_SIZE). getCharsetForName now returns null for a null name or one longer than 100 characters (MAX_CHARSET_NAME_LENGTH) before it touches the cache. SRTServletRequest.setCharacterEncoding and WebApp40.setRequestCharacterEncoding also cut the name to 100 characters in their unsupported-encoding messages",
      "Affects WebSphere Application Server Liberty 17.0.0.3 through 26.0.0.10 (servlet-3.1 to servlet-6.1 features) and WebSphere Application Server 8.5 and 9.0; fixed in Liberty 26.0.0.11, and in WebSphere 8.5 and 9.0 by the interim fixes or fix packs for APARs DT502944 and DT502943",
    ],
  },
  // Eclipse Grizzly — two findings published together on 2026-12-16 and a third
  // (CVE-2026-154219) on 2026-12-18, each scored CVSS 4.0 in its Eclipse-issued
  // record. The write-queue and Rapid Reset records list the product as Eclipse
  // GlassFish; their descriptions and fixes are Grizzly's.
  {
    title:
      "Eclipse Grizzly: a connection's asynchronous write queue has no hard limit, so the ACKs and PONGs the server sends in reply to HTTP/2 PING and SETTINGS frames or WebSocket PINGs pile up in memory while the client is not reading",
    short: "Advisory-only write-queue limit → ACKs and PONGs to a client that is not reading exhaust the heap",
    vendor: "Eclipse Grizzly",
    cwe: "CWE-770",
    type: "Allocation of resources without limits (unauthenticated remote DoS over HTTP/2 or WebSocket)",
    status: "CVE published",
    severity: "High · CVSS 8.7 (v4.0)",
    ref: "CVE-2026-104655",
    cveScores: {
      "CVE-2026-104655": { score: 8.7, version: "4.0" },
    },
    tagline:
      "Grizzly's per-connection maximum of pending asynchronous write bytes was only reported through the advisory canWrite() check. AbstractNIOAsyncQueueWriter.write() never compared the queue with that maximum, so writes from code that did not ask canWrite() first were queued without bound. The server's replies to HTTP/2 PING and SETTINGS frames and to WebSocket PINGs were written that way. A remote, unauthenticated client that flooded those frames while not reading from the socket could make the ACK or PONG replies build up in memory until the server ran out of heap. Affects Eclipse Grizzly before 5.0.3; fixed in 5.0.3 (the fix is not on the 4.1.x line).",
    links: [
      { label: "CVE-2026-104655", url: "https://www.cve.org/CVERecord?id=CVE-2026-104655" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-104655" },
      { label: "Eclipse report", url: "https://gitlab.eclipse.org/security/vulnerability-reports/-/work_items/865" },
      { label: "Fix PR #2324", url: "https://github.com/eclipse-ee4j/glassfish-grizzly/pull/2324" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Eclipse Foundation security team",
      "AbstractNIOAsyncQueueWriter.canWrite() compared the bytes in the connection's write queue (TaskQueue.spaceInBytes()) with NIOConnection.getMaxAsyncWriteQueueSize(). write() never made that comparison: for every record on an open connection it called reserveSpace() and then either wrote the record at once or offered it to the queue, so the maximum held back only callers that checked canWrite() first. The server's control-frame replies did not check it. Http2BaseFilter.processPingFrame sent back each PING that did not already carry the ACK flag, with the flag set, through Http2SessionOutputSink.writeDownStream, which hands the frame to the session's filter chain. processSettingsFrame called sendSettingsAck, which writes a SETTINGS ACK through FilterChainContext.write, for every well-formed non-ACK SETTINGS frame. SimpleWebSocket.onPing answered each WebSocket PING with a PONG through ProtocolHandler.send, which passes it to Connection.write. Per the CVE record, a client that sends these frames without reading from the socket makes the replies accumulate in memory until the heap runs out",
      "The fix (PR #2324, \"Add a hard limit for per-connection asynchronous write queues\") keeps the existing maximum as the soft limit for canWrite() and backpressure. It adds a hard limit equal to that maximum times a configurable multiplier, which defaults to 4 (AsyncQueueWriter.DEFAULT_PENDING_BYTES_HARD_LIMIT_MULTIPLIER); the soft limit itself defaults to four times the connection's write buffer size. When reserving space for a write would take the queue past the hard limit, write() releases the space, fails the write with \"Asynchronous write queue limit exceeded for connection\" and terminates the connection instead of closing it gracefully. canWrite() also now returns false for a closed connection. The multiplier can be set through NIOTransportBuilder, AsyncQueueWriter and NetworkListener, and is reported through the read-only JMX attribute pending-bytes-hard-limit-multiplier. The builder and NetworkListener reset values of zero or less to 4, and AsyncQueueWriter.setPendingBytesHardLimitMultiplier rejects values below 1. As before, a negative per-connection maximum means no limit, and the hard limit is not applied in that case",
      "Affects Eclipse Grizzly before 5.0.3; fixed in 5.0.3 (the fix is not on the 4.1.x line)",
    ],
  },
  {
    title:
      "Eclipse Grizzly: the HTTP/1.1 parser treats a request body as chunked when Transfer-Encoding starts with \"chunked\" instead of checking that chunked is the final complete coding, so it can disagree with a front-end proxy on where a request ends",
    short: "Transfer-Encoding read as chunked on a \"chunked\" prefix → request smuggling behind a proxy",
    vendor: "Eclipse Grizzly",
    cwe: "CWE-444",
    type: "HTTP request smuggling (unauthenticated, behind a front-end proxy that reuses backend connections)",
    status: "CVE published",
    severity: "High · CVSS 8.3 (v4.0)",
    ref: "CVE-2026-96458",
    cveScores: {
      "CVE-2026-96458": { score: 8.3, version: "4.0" },
    },
    tagline:
      "Eclipse Grizzly's HTTP/1.1 parser treated a request body as chunked whenever the Transfer-Encoding value started with \"chunked\", instead of checking that chunked was the final transfer coding and a complete token as RFC 9112 requires. A value such as \"chunkedX\" was read as chunked and overrode Content-Length, while a valid value such as \"gzip, chunked\" was not read as chunked. When Grizzly runs behind a front-end proxy that parses Transfer-Encoding as the RFC requires and reuses backend connections, the two disagree on where a request ends, which allows HTTP request smuggling. Affects Eclipse Grizzly before 4.1.0 and 5.0.0 through 5.0.2; fixed in 4.1.0 and 5.0.3.",
    links: [
      { label: "CVE-2026-96458", url: "https://www.cve.org/CVERecord?id=CVE-2026-96458" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-96458" },
      { label: "Eclipse report", url: "https://gitlab.eclipse.org/security/vulnerability-reports/-/work_items/867" },
      { label: "Fix PR #2317", url: "https://github.com/eclipse-ee4j/glassfish-grizzly/pull/2317" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Eclipse Foundation security team",
      "HttpCodecFilter.finalizeKnownHeaderValues decided whether a message was chunked with a prefix test on the Transfer-Encoding value. The byte-array path compared only the value's first seven bytes with \"chunked\" through ByteChunk.equalsIgnoreCaseLowerCase (commented in the source as a case-insensitive startsWith), and the Buffer path called BufferChunk.startsWith, a case-sensitive prefix match. On a match it set the content length to -1 and marked the header chunked, and a Content-Length header seen afterwards was skipped, so ChunkedTransferEncoding framed the body. A value whose last coding is chunked but that does not begin with it, such as \"gzip, chunked\", did not match",
      "The fix (PR #2317, \"Validate chunked Transfer-Encoding tokens more strictly\") replaces both prefix checks with a new endsWithValidDelimitedTokenIgnoreCaseLowerCase in ByteChunk and BufferChunk. Chunked must now be the final token, matched whole and case-insensitively on both paths, and must be either the entire value or come after a comma, with optional SP or HTAB around delimiters and no empty comma-separated tokens. Its tests accept \"chunked\", \"gzip, chunked\" and \"gzip, deflate, chunked\" and reject \"chunkedx\", \"xchunked\", \"chunked, gzip\" and \"gzip, , chunked\". The diff adds no configuration option, so the stricter match applies by default",
      "Affects Eclipse Grizzly before 4.1.0 and 5.0.0 through 5.0.2; fixed in 4.1.0 and 5.0.3",
    ],
  },
  {
    title:
      "Eclipse Grizzly: the HTTP/2 server does not limit the rate of client stream resets, and a reset stream frees its concurrent-stream slot although its request was already dispatched",
    short: "Unlimited RST_STREAM resets free stream slots at once → unbounded requests exhaust threads and heap",
    vendor: "Eclipse Grizzly",
    cwe: "CWE-770 / CWE-400",
    type: "Allocation of resources without limits or throttling (unauthenticated remote DoS over a single HTTP/2 connection)",
    status: "CVE published",
    severity: "High · CVSS 8.7 (v4.0)",
    ref: "CVE-2026-154219",
    cveScores: {
      "CVE-2026-154219": { score: 8.7, version: "4.0" },
    },
    tagline:
      "Eclipse Grizzly's HTTP/2 server did not limit how often a client could reset streams. When a client reset a stream with RST_STREAM, the stream was closed and stopped counting toward the maximum number of concurrent streams at once, although its request had already been dispatched, so that maximum did not bound how many requests one connection could start. A remote, unauthenticated client could open and reset streams in a loop on a single connection (the HTTP/2 Rapid Reset pattern, CVE-2023-44487) and make the server start an unbounded number of requests, exhausting worker threads, the task queue and heap memory. Affects Eclipse Grizzly before 5.0.4; fixed in 5.0.4.",
    links: [
      { label: "CVE-2026-154219", url: "https://www.cve.org/CVERecord?id=CVE-2026-154219" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-154219" },
      { label: "Eclipse report", url: "https://gitlab.eclipse.org/security/vulnerability-reports/-/work_items/866" },
      { label: "Fix PR #2416", url: "https://github.com/eclipse-ee4j/glassfish-grizzly/pull/2416" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Eclipse Foundation security team",
      "Http2BaseFilter.processRstStreamFrame handled every RST_STREAM for an open stream by calling Http2Stream.resetRemotely(), and nothing counted how many resets a connection sent. resetRemotely() marks the stream CLOSED and terminates its input buffer and output sink. Once both are closed the stream deregisters itself, and Http2Session.deregisterStream decrements concurrentStreamsCount, the count that Http2Session.acceptStream compares with getLocalMaxConcurrentStreams() before it accepts a new stream. Http2ServerFilter.processInRequest had already passed the request on for processing through sendUpstream, so a reset stream's slot was free again while its request might still be in progress. Per the CVE record, a remote, unauthenticated client that opens and resets streams in a loop on one connection makes the server start an unbounded number of requests (the HTTP/2 Rapid Reset pattern, CVE-2023-44487), exhausting worker threads, the task queue and heap memory",
      "The fix (PR #2416, commit a072585e \"Add configurable per-connection HTTP/2 frame limits\") gives every server connection a reset budget. It is a token bucket (TokenBucket) that holds Http2Configuration's maxResetBurst and refills at maxResetsPerSecond, which default to 1000 and 100 per second and can be set through the builder or setters. Every RST_STREAM received from the client counts, including resets of closed or unknown streams, and so does every stream the server resets because of a stream error in the client's frames. Two kinds of reset are not counted. One is the first RST_STREAM that declines a stream the server pushed. The other is a RST_STREAM the server sends in answer to a frame on a stream that is already closed: those come out of a second budget of the same size, and past it such frames are ignored without an answer. A connection that uses up the budget is ended with GOAWAY(ENHANCE_YOUR_CALM) and is logged once at INFO with the limit it exceeded. A burst of zero or less disables the budget, and a rate of zero or less means it is never refilled. The server now also always advertises SETTINGS_MAX_CONCURRENT_STREAMS, the default value included (before, it sent only a non-default value), so that a client knows the limit, as streams over it are refused and charged to the reset budget",
      "Affects Eclipse Grizzly before 5.0.4; fixed in 5.0.4",
    ],
  },
  // Apache Pinot — published 2026-12-17. Apache rates it "important" in words; the
  // score shown is CISA's, added to the same record.
  {
    title:
      "Apache Pinot: time-series broker queries skip the caller's table grants, so restricted users, and under ZooKeeper-backed Basic Auth callers with no credentials, can read other tables' time-series results",
    short: "Time-series broker queries skip table grants → reads of tables outside the caller's permissions",
    vendor: "Apache Pinot",
    cwe: "CWE-863",
    type: "Incorrect authorization (broker user with restricted table grants; no credentials needed under ZooKeeper-backed Basic Auth)",
    status: "CVE published",
    severity: "Important",
    ref: "CVE-2026-136583",
    cveScores: {
      "CVE-2026-136583": { score: 6.5, version: "3.1", source: "cisa", vendorRating: "Important" },
    },
    tagline:
      "Pinot's broker ran time-series queries without checking the caller's table grants; from 1.4.0 its only table check used a fine-grained hook that the bundled Basic Auth access controls leave at its allow-all default. With the time-series engine enabled (it is disabled by default), a user restricted to some tables could read metric and dimension values from a table outside their grants if the configured language plugin could query it, and on versions with row-level filters the results could include data those filters would exclude. Under ZooKeeper-backed Basic Auth the broker's first access check also passed requests with no credentials, so an unauthenticated caller could read the same results. Affects Apache Pinot 1.3.0 through 1.6.0; fixed in 1.6.1.",
    links: [
      { label: "CVE-2026-136583", url: "https://www.cve.org/CVERecord?id=CVE-2026-136583" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-136583" },
      { label: "Apache advisory", url: "https://lists.apache.org/thread/44swrbgon7xm75rq54fc72339h0lr2jt" },
      { label: "Fix PR #20369", url: "https://github.com/apache/pinot/pull/20369" },
      { label: "Fix PR #20370", url: "https://github.com/apache/pinot/pull/20370" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Apache Pinot PMC",
      "Before the fix, TimeSeriesRequestHandler made two checks: firstStageAccessControlCheck called authorize(requesterIdentity), and tableLevelAccessControlCheck, run from TimeSeriesQueryEnvironment.buildPhysicalPlan, called only the FineGrainedAccessControl overload authorize(httpHeaders, TargetType.TABLE, table, Actions.Table.QUERY). Neither the broker's BasicAuthAccessControlFactory nor ZkBasicAuthAccessControlFactory overrides that overload, whose default allows every action, and authorize(requesterIdentity, tables) and getRowColFilters(), where a principal's tables, excludeTables and row-level filters take effect, were never called. In ZkBasicAuthAccessControlFactory, authorize(requesterIdentity) went to the BrokerRequest overload, which returned success for a request without a table (\"no table restrictions? accept\") without looking for credentials. In 1.3.0 the handler made no access-control call at all",
      "Demonstrated on the official 1.3.0, 1.4.0, 1.5.0 and 1.5.1 images: a Basic Auth principal limited to one table got 403 for SQL on another table through both query engines, yet an m3ql query to GET /timeseries/api/v1/query_range returned that table's metric and dimension values with HTTP 200, as did POST /query/timeseries and the controller proxy. Adding excludeTables and permissions=read did not stop it, and on a table the principal could query, time-series results also included data its row-level filter would exclude (over SQL the same filter returned no rows). Under ZkBasicAuthAccessControlFactory, a caller with no credentials got 401 from /query/sql but 200 with the table's data from query_range. It needs the time-series engine, which is disabled by default, and a language plugin that can query the table, and the read with no credentials needs ZooKeeper-backed Basic Auth. #20369 checks authorize(requesterIdentity, tables) on every table in the query plan, rejects tables with row-level filters when row/column-level auth is enabled, keeps the fine-grained QUERY check on the resolved OFFLINE/REALTIME tables, and applies these checks to EXPLAIN and to queries whose time range has no buckets; #20370 makes ZkBasicAuthAccessControlFactory check credentials for requests without a table, so missing or wrong ones are refused",
      "Affects Apache Pinot 1.3.0 through 1.6.0; fixed in 1.6.1 (#20369 and #20370)",
    ],
  },
  // Undertow — Red Hat issued this record (published 2026-12-18) with CVSS 3.1 5.4
  // and its own rating Moderate; the record names no fixed version yet.
  {
    title:
      "Undertow: once a response's headers no longer fit the connection buffer, HttpResponseConduit writes header values through a slower path that skips the normal path's CR/LF neutralization",
    short: "Response headers over the ~16 KB buffer skip CR/LF neutralization → HTTP response splitting",
    vendor: "Undertow",
    cwe: "CWE-93",
    type: "HTTP response splitting through CRLF injection (remote, where an application reflects attacker-controlled data into a response header value)",
    status: "CVE published",
    severity: "Medium · CVSS 5.4",
    ref: "CVE-2026-149713",
    cveScores: {
      "CVE-2026-149713": { score: 5.4, version: "3.1" },
    },
    tagline:
      "Undertow's HttpResponseConduit wrote response header values in one of two ways: writeString(), used while the header block fit in the connection buffer, replaced CR and LF with spaces, but processStatefulWrite(), the slower path taken once the headers no longer fit, copied each value into the buffer byte for byte with no such check. Because the attacker controls a reflected value's length as well as its bytes, one value long enough to push the headers past the buffer (about 16 KB by default) could both force the slower path and carry CR/LF characters through unchanged. Per the CVE record, an attacker who can inject control characters into header values and trigger large response headers can use this for HTTP response splitting, injecting arbitrary headers and content into the response stream and potentially causing cache poisoning or cross-user content injection. Reported against the main, 2.4.x, 2.3.x and 2.2.x branches of undertow-core and tested on 2.4.3.Final; the CVE record lists JBoss EAP 8 and the EAP Expansion Pack, Data Grid 8, the Red Hat builds of Apache Camel for Spring Boot 4 and Camel HawtIO 4, and RHEL 8, 9 and 10 as affected, lists JBoss EAP 7, Fuse 7 and Single Sign-On 7 with an unknown status, and names no fixed version.",
    links: [
      { label: "CVE-2026-149713", url: "https://www.cve.org/CVERecord?id=CVE-2026-149713" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-149713" },
      { label: "Red Hat", url: "https://access.redhat.com/security/cve/CVE-2026-149713" },
      { label: "RHBZ#2491609", url: "https://bugzilla.redhat.com/show_bug.cgi?id=2491609" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the WildFly / Red Hat Product Security teams",
      "HttpResponseConduit.processWrite wrote each response header value with writeString(), which casts each char to a byte and puts a space in place of any CR or LF (the guard added for CVE-2016-4993 and hardened for CVE-2018-1067). When a value would leave fewer than 2 bytes of the pooled buffer free (remaining < 2), processWrite saved its state, flipped the buffer and called processStatefulWrite(STATE_HDR_VAL, ...), documented as the \"much slower code path\" for header data too big to fit into a buffer. Its STATE_HDR_VAL case wrote buffer.put((byte) string.charAt(charIndex++)) with no CR/LF check (line 436 in 2.4.3.Final), so the same value went out raw. The threshold is the connection's buffer size, 1024 * 16 - 20 = 16,364 bytes on a default Undertow.builder() server with at least 128 MB of heap; per the report, UndertowOptions.MAX_HEADER_SIZE does not limit HTTP/1.1 response headers, and a larger buffer moves the threshold rather than removing it",
      "Demonstrated against stock undertow-core 2.4.3.Final over HTTP/1.1, using a purpose-built handler that reflects a query parameter into one response header, so the attacker controlled the reflected value's length and bytes; one value, sent in a single request, supplied both the padding and the CR/LF. With identical payload bytes, CR and LF came out as spaces with 200 and 16,000 characters of padding and went out raw with 16,300 and 20,000, once the headers no longer fit the default 16,364-byte buffer. With the full-split payload, the wire carried a first response ended by Content-Length: 0, followed by a complete injected response with its own status line, headers and body ahead of the real one; a U+010D/U+000A narrowing payload split the same way. The report did not demonstrate a shipping application that reflects such data or cache poisoning, and it tested HTTP/1.1 only",
      "Per the report (September 2026), the unguarded write was on the main, 2.4.x, 2.3.x and 2.2.x branches of undertow-core; tested on 2.4.3.Final. The CVE record lists JBoss EAP 8 and the EAP Expansion Pack, Data Grid 8, the Red Hat builds of Apache Camel for Spring Boot 4 and Camel HawtIO 4, and RHEL 8, 9 and 10 as affected, and JBoss EAP 7, Fuse 7 and Single Sign-On 7 as unknown; it names no fixed version",
    ],
  },
  // Floci — two findings published together on 2026-12-20. VulnCheck's records
  // carry both CVSS 4.0 and 3.1 scores; the ledger shows the 4.0 score.
  {
    title:
      "Floci: CodeBuild emulation honors privilegedMode from unauthenticated CreateProject and StartBuild requests, running the build container with Docker's --privileged so the buildspec can take over the Docker host",
    short: "Unauthenticated CodeBuild privilegedMode → privileged build container takes over the Docker host",
    vendor: "Floci",
    cwe: "CWE-269",
    type: "Improper privilege management leading to Docker host takeover (unauthenticated caller who can reach the Floci API)",
    status: "CVE published",
    severity: "Critical · CVSS 9.3 (v4.0)",
    ref: "CVE-2026-156316",
    cveScores: {
      "CVE-2026-156316": { score: 9.3, version: "4.0" },
    },
    tagline:
      "Floci's CodeBuild emulation took privilegedMode from the API request, in a project's environment at CreateProject or as privilegedModeOverride at StartBuild, started the build container with Docker privilege and ran the buildspec inside it, with the image and buildspec also taken from the request. With Floci's default settings no Authorization header was needed, and in the advisory's test on 1.5.28 neither IAM enforcement nor signature validation stopped it. Per the CVE record, an unauthenticated caller could run privileged build containers, mount host block devices and execute commands as root, taking over the Docker host. Affects Floci 1.5.10 through 2.6.x; fixed in 2.7.0.",
    links: [
      { label: "CVE-2026-156316", url: "https://www.cve.org/CVERecord?id=CVE-2026-156316" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-156316" },
      { label: "GHSA-rx5g-fxx9-fc5r", url: "https://github.com/floci-io/floci/security/advisories/GHSA-rx5g-fxx9-fc5r" },
      { label: "Fix PR #10641", url: "https://github.com/floci-io/floci/pull/10641" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Floci maintainers through GitHub private vulnerability reporting",
      "CodeBuildJsonHandler read CreateProject's environment, privilegedMode and image included, straight into the project, and for StartBuild its buildEnvOverride copied privilegedModeOverride into the build's environment whenever the request also carried environmentVariablesOverride, while imageOverride replaced the image. CodeBuildService.startBuild recorded and launched the build without checking either flag, and CodeBuildRunner.runBuild set privileged when the project's or the build's environment had privilegedMode true and passed it to ContainerBuilder.Builder.withPrivileged, which ContainerLifecycleManager applies as HostConfig.Privileged = true. The runner then ran each buildspec phase in that container with docker exec. The buildspec came from the request too, inline in the project's source or as StartBuild's buildspecOverride, and RetryBuild and a CodePipeline CodeBuild action (CreatePipeline and StartPipelineExecution) took the same path",
      "The advisory's proof of concept, run against floci/floci:1.5.28 with iam.enforcement-enabled=true and validate-signatures=true, sent CreateProject and StartBuild as POST / with an X-Amz-Target of CodeBuild_20161006.* and no Authorization header: both returned 200, the build ended SUCCEEDED, the container ran with HostConfig.Privileged true and CapEff 000001ffffffffff, and its buildspec mounted the host's root block device and read /etc/shadow. The advisory names turning CodeBuild off (floci.services.codebuild.enabled=false) as the only setting that stopped it. The fix (PR #10641, commit 33ecf85e) adds floci.services.codebuild.allow-privileged-containers (FLOCI_SERVICES_CODEBUILD_ALLOW_PRIVILEGED_CONTAINERS), off by default. CodeBuildService.startBuild, and with it RetryBuild and a CodePipeline CodeBuild action, now works out the build's own environment as a copy of the project's with StartBuild's overrides applied, and unless the switch is on refuses a privileged one with InvalidInputException before the build is recorded. CodeBuildRunner takes privilege only from that fixed build environment, so a later UpdateProject cannot make a started build privileged. StartBuild now also reads a privilegedModeOverride sent on its own, and privilegedModeOverride: false runs a privileged project's build unprivileged without the switch",
      "Affects Floci 1.5.10 through 2.6.x (1.5.10 before 2.7.0); fixed in 2.7.0",
    ],
  },
  {
    title:
      "Floci: SNS Subscribe checks only an http or https endpoint's scheme, so an unauthenticated caller can make the emulator send blind POST requests to link-local and cloud metadata addresses",
    short: "SNS Subscribe checks only the endpoint scheme → blind POSTs to link-local and metadata addresses",
    vendor: "Floci",
    cwe: "CWE-918",
    type: "Blind server-side request forgery (unauthenticated caller that can reach Floci's SNS API)",
    status: "CVE published",
    severity: "Medium · CVSS 6.9 (v4.0)",
    ref: "CVE-2026-156315",
    cveScores: {
      "CVE-2026-156315": { score: 6.9, version: "4.0" },
    },
    tagline:
      "Floci's SNS Subscribe action checked an http or https endpoint only for the matching scheme. It then posted a SubscriptionConfirmation to that endpoint, and later each notification delivered to the subscription, without checking which address the endpoint's host resolved to. An unauthenticated caller could therefore create a topic, subscribe an endpoint on a link-local or cloud metadata address, and make the Floci host send POST requests to internal services that only it could reach. The requests were blind: Floci discarded the response body, so the caller could not read the reply or exfiltrate instance-metadata credentials, although the advisory describes timing and the logged status code as a way to tell whether an internal service answered. Affects Floci before 2.2.0; fixed in 2.2.0.",
    links: [
      { label: "CVE-2026-156315", url: "https://www.cve.org/CVERecord?id=CVE-2026-156315" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-156315" },
      { label: "GHSA-j629-qq6m-7q22", url: "https://github.com/floci-io/floci/security/advisories/GHSA-j629-qq6m-7q22" },
      { label: "Fix PR #4400", url: "https://github.com/floci-io/floci/pull/4400" },
    ],
    summary: [
      "Discovered and responsibly disclosed privately to the Floci maintainers through GitHub private vulnerability reporting",
      "SnsService.subscribe checked an http or https endpoint only for a matching http:// or https:// prefix (\"Endpoint scheme does not match protocol\") before storing the subscription. It then called sendSubscriptionConfirmation, which built a POST to URI.create(endpoint) carrying the SubscriptionConfirmation message and sent it with httpClient.sendAsync. deliverMessage posted each notification that Publish or PublishBatch delivered to the subscription to the same stored endpoint in the same way. Nothing resolved or screened the endpoint's host, so link-local and cloud metadata addresses were accepted along with loopback and private ones. Both requests used HttpResponse.BodyHandlers.discarding(), and logHttpResult kept only the response's status code, in Floci's own log (a non-2xx one as a warning), so the caller never saw the reply. Per the CVE record, an unauthenticated attacker could subscribe an http or https endpoint pointing to a link-local or cloud metadata address and trigger SubscriptionConfirmation and Publish POST requests to probe internal services",
      "In the advisory's proof of concept against the floci/floci:1.5.28 image, unauthenticated CreateTopic and Subscribe requests made Floci post to the subscribed endpoint. The listener received an inbound POST from the Floci host, and Floci logged that the request \"returned non-success status 501\". No Authorization header was needed, and per the advisory the POST still went out with IAM enforcement, signature validation and TLS enabled. The advisory states that the response body is discarded, so instance-metadata credentials cannot be exfiltrated. The fix (PR #4400, commit b18ddc2c \"fix(sns): refuse http endpoints on link-local and metadata addresses\") adds requireDeliverableEndpoint to Subscribe. It resolves an http or https endpoint's host and refuses the endpoint with InvalidParameter if any address is link-local or a cloud metadata address (169.254.0.0/16, fe80::/10, fd00:ec2::254), through SsrfProtection.rejectMetadataAddresses, and it also refuses an endpoint with no host. Loopback and private addresses stay allowed, since delivering to a neighbouring container is the normal case, and a host that does not resolve yet is accepted, as on AWS. The confirmation and notification POSTs now go through postScreenedAsync, which skips an endpoint that names a link-local or metadata address as an IPv4 or bracketed IPv6 literal, so a subscription to such an address stored before the fix is not posted to either. It does not resolve hostnames again, so a hostname that passed Subscribe and later resolves to a metadata address is not screened at delivery, and the SNS documentation treats the Subscribe check as the boundary. The diff adds no configuration option, so the check always applies",
      "Affects Floci before 2.2.0; fixed in 2.2.0",
    ],
  },
  // Apache Kafka — five findings published together on 2026-10-28. Apache rates
  // Kafka issues in words rather than CVSS, so each row shows the CVSS 3.1 score
  // CISA added to its record.
  {
    title: "Apache Kafka: Denial of service via unbounded memory allocation when decoding compressed record batches",
    short: "Compressed record decoder allocates attacker-declared body size → broker OOM",
    vendor: "Apache Kafka",
    cwe: "CWE-789 / CWE-400 / CWE-1284",
    type: "Uncontrolled memory allocation (broker OOM DoS)",
    status: "CVE published",
    severity: "Important",
    ref: "CVE-2026-114349",
    cveScores: {
      "CVE-2026-114349": { score: 6.5, version: "3.1", source: "cisa", vendorRating: "Important" },
    },
    tagline:
      "When a broker decodes a compressed record batch, the per-record decoder allocates a buffer of the body size declared in the decompressed stream before validating it, so a roughly 90-byte, CRC-valid compressed produce request can force the broker to attempt an allocation of up to about 2 GiB and raise OutOfMemoryError. An authenticated principal with Write on a topic can crash request-handler threads (when a batch's codec differs from the topic's compression.type and records are re-encoded) and fetching consumers, terminate the JVM on brokers run with -XX:+ExitOnOutOfMemoryError, and plant a record that kills the log-cleaner thread on a compacted topic; with the default single cleaner thread, compaction then stops broker-wide, including __consumer_offsets and __transaction_state, across restarts until the record is removed. Fixed in 4.2.2, 4.3.2 and 4.4.0, but upgrading alone is not sufficient: operators must also set max.decompressed.message.bytes to a bounded value, since it defaults to an effectively unlimited value (about 2 GiB).",
    links: [
      { label: "CVE-2026-114349", url: "https://www.cve.org/CVERecord?id=CVE-2026-114349" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-114349" },
      { label: "Kafka advisory", url: "https://kafka.apache.org/cve-list#CVE-2026-114349" },
    ],
    summary: [
      "Reported to the Apache Kafka security team under coordinated disclosure",
      "The per-record decoder reads a declared body size from the decompressed stream and allocates a buffer of that size before checking it against the bytes available or any configured limit; the batch CRC does not constrain it, and max.message.bytes, the request size limit and client/broker quotas bound only the compressed wire size, so a ~90-byte CRC-valid compressed produce request can declare up to about 2 GiB and raise OutOfMemoryError",
      "An authenticated principal with Write on a topic can crash request-handler threads (when a batch's codec differs from the topic's compression.type and records are re-encoded) and any consumer that fetches the record; on brokers run with -XX:+ExitOnOutOfMemoryError a single crafted request terminates the JVM, and on compacted topics the stored record kills the log-cleaner thread, which is not restarted, so with the default single cleaner thread compaction stops broker-wide (including __consumer_offsets and __transaction_state) across restarts until the record is removed; availability only; affects 0.11.0.0 through 4.1.2, 4.2.0 through 4.2.1 and 4.3.0 through 4.3.1",
      "Fixed in 4.2.2, 4.3.2 and 4.4.0; upgrading alone is not sufficient: operators must also set max.decompressed.message.bytes (broker and/or topic level) to a bounded value, as it defaults to an effectively unlimited value (about 2 GiB); until then, restrict Write access to trusted producers",
    ],
  },
  {
    title: "Apache Kafka: Broker OutOfMemoryError via array allocation amplification in code-generated protocol readers",
    short: "Generated protocol readers pre-size arrays from declared count → broker OOM",
    vendor: "Apache Kafka",
    cwe: "CWE-770 / CWE-789 / CWE-400",
    type: "Uncontrolled memory allocation (broker OOM DoS)",
    status: "CVE published",
    severity: "Important",
    ref: "CVE-2026-111108",
    cveScores: {
      "CVE-2026-111108": { score: 9.1, version: "3.1", source: "cisa", vendorRating: "Important" },
    },
    tagline:
      "Kafka's code-generated protocol readers pre-size each array's collection from the sender-declared element count, checked only against the bytes left in the request buffer, so for a keyed array a request of a few tens of megabytes can force an ImplicitLinkedHashCollection of capacity 2 * count + 1, a heap allocation several times larger, before any element is read. Because parsing happens before authorization, an unauthenticated attacker on a listener that does not require authentication (for example PLAINTEXT) can crash the broker with an OutOfMemoryError using a few concurrent requests, and on authenticated listeners valid credentials with no specific ACL are enough. Fixed in 4.2.2, 4.3.2 and 4.4.0.",
    links: [
      { label: "CVE-2026-111108", url: "https://www.cve.org/CVERecord?id=CVE-2026-111108" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-111108" },
      { label: "Kafka advisory", url: "https://kafka.apache.org/cve-list#CVE-2026-111108" },
    ],
    summary: [
      "Reported to the Apache Kafka security team under coordinated disclosure",
      "Code-generated protocol readers pre-size each array's collection from the sender-declared element count, checked only against the bytes remaining in the buffer (an assumption of about one byte per element); keyed arrays get an ImplicitLinkedHashCollection of capacity 2 * count + 1 before any element is read, and the pattern is in every generated reader, so all Kafka API types with an array field are affected",
      "Parsing precedes authorization: on a listener that does not require authentication (for example PLAINTEXT), an unauthenticated attacker can crash the broker with an OutOfMemoryError, demonstrated with three concurrent ~90 MB ProduceRequest (v3) connections exhausting a 1 GB heap (~8x amplification); on authenticated listeners the attacker needs valid credentials but no specific ACL; affects 3.3.0 through 4.1.2, 4.2.0 through 4.2.1 and 4.3.0 through 4.3.1",
      "Fixed in 4.2.2, 4.3.2 and 4.4.0, where generated readers cap the initial array pre-allocation at 1000 and grow it on demand, and reject declared array lengths above 1,000,000; until upgrading, lowering socket.request.max.bytes and restricting network access to broker listeners reduces but does not remove exposure",
    ],
  },
  {
    title: "Apache Kafka: Denial of service in Kafka Streams and client deserializers via unbounded memory allocation",
    short: "Streams and ListDeserializer unchecked size fields → oversized allocation, OOM",
    vendor: "Apache Kafka",
    cwe: "CWE-789 / CWE-400 / CWE-20",
    type: "Uncontrolled memory allocation (consumer / Kafka Streams OOM DoS)",
    status: "CVE published",
    severity: "Important",
    ref: "CVE-2026-111551",
    cveScores: {
      "CVE-2026-111551": { score: 7.5, version: "3.1", source: "cisa", vendorRating: "Important" },
    },
    tagline:
      "Kafka Streams' ProcessorRecordContext, ChangedDeserializer, CombinedKeySchema, ProcessorMetadata and AssignmentInfo decoding, and the clients' ListDeserializer, allocate directly from a size or count field without checking it against the bytes actually available, so a small crafted input can force a multi-gigabyte allocation and an OutOfMemoryError that crashes the consumer or Streams thread and can recur on restart, while the broker and the rest of the cluster are unaffected. Triggering it takes writing a crafted record to a Streams application's internal changelog or repartition topics, committing crafted offset metadata to its consumer group, writing a crafted record to a topic read with ListSerde, or returning crafted assignment data when elected leader as a member of a Streams consumer group. Fixed in 4.2.2, 4.3.2 and 4.4.0, which validate the declared size against the remaining input before allocating.",
    links: [
      { label: "CVE-2026-111551", url: "https://www.cve.org/CVERecord?id=CVE-2026-111551" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-111551" },
      { label: "Kafka advisory", url: "https://kafka.apache.org/cve-list#CVE-2026-111551" },
    ],
    summary: [
      "Reported to the Apache Kafka security team under coordinated disclosure",
      "Several deserialization paths read a size or count field and use it directly to allocate an array, collection or byte buffer, so a small crafted input can force a multi-gigabyte allocation: in Kafka Streams, ProcessorRecordContext (header count), ChangedDeserializer (varint value length), CombinedKeySchema (foreign-key length, which could also produce a negative size), ProcessorMetadata (key length) and AssignmentInfo group-assignment decoding; in the clients library, ListDeserializer (used by ListSerde)",
      "Reachable by writing a crafted record to a Streams application's internal changelog or repartition topics, committing crafted offset metadata to its consumer group, writing a crafted record to any topic a consumer reads with ListSerde, or, as a member of a Streams consumer group, returning crafted assignment data when elected leader; the OutOfMemoryError crashes the consumer or Streams thread and can recur on restart because the crafted record remains in its topic, max.message.bytes does not help, and the broker and rest of the cluster are unaffected",
      "Fixed in 4.2.2, 4.3.2 and 4.4.0 (affected: 0.10.0.0 through 4.1.2, 4.2.0 through 4.2.1, 4.3.0 through 4.3.1), which validate the declared size against the remaining input before allocating and reject input that fails the check; where authorization is enabled, Apache also advises restricting write access to each application's internal topics and consumer group to its own principal, and restricting who can produce to topics consumed with ListSerde",
    ],
  },
  {
    title: "Apache Kafka: Incorrect boolean operator in FetchSnapshot RPC handler allows authenticated network clients to crash the KRaft controller via a malformed request",
    short: "FetchSnapshot handler incorrect boolean operator → KRaft controller crash",
    vendor: "Apache Kafka",
    cwe: "CWE-480",
    type: "Incorrect boolean operator (KRaft controller crash DoS)",
    status: "CVE published",
    severity: "Low",
    ref: "CVE-2026-83525",
    cveScores: {
      "CVE-2026-83525": { score: 6.5, version: "3.1", source: "cisa", vendorRating: "Low" },
    },
    tagline:
      "The FetchSnapshot RPC handler uses an incorrect boolean operator (CWE-480). An authenticated client with CLUSTER_ACTION privilege can send a crafted FetchSnapshotRequest with an empty topics array, or with a topic that has no partitions, and terminate the KRaft controller process. Fixed in 4.2.2, 4.3.2 and 4.4.0.",
    links: [
      { label: "CVE-2026-83525", url: "https://www.cve.org/CVERecord?id=CVE-2026-83525" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-83525" },
      { label: "Kafka advisory", url: "https://kafka.apache.org/cve-list#CVE-2026-83525" },
      { label: "PR #23185", url: "https://github.com/apache/kafka/pull/23185" },
    ],
    summary: [
      "Reported to the Apache Kafka security team under coordinated disclosure",
      "An incorrect boolean operator (CWE-480) in the FetchSnapshot RPC handler lets a crafted FetchSnapshotRequest with an empty topics array, or with a topic that has no partitions, terminate the KRaft controller process",
      "Needs an authenticated attacker with CLUSTER_ACTION privilege; affects Apache Kafka 2.8.0 through 4.2.1 and 4.3.0 through 4.3.1 on all platforms",
      "Fixed in 4.2.2, 4.3.2 and 4.4.0; users on unsupported branches (4.1.x and earlier) should upgrade to 4.2.2 or later",
    ],
  },
  {
    title: "Apache Kafka: Kafka Streams StreamThread hang from integer overflow in stream-time punctuation",
    short: "PunctuationSchedule stream-time integer overflow → StreamThread hang",
    vendor: "Apache Kafka",
    cwe: "CWE-190 / CWE-835",
    type: "Integer overflow leading to an infinite loop (Kafka Streams application DoS)",
    status: "CVE published",
    severity: "Low",
    ref: "CVE-2026-111496",
    cveScores: {
      "CVE-2026-111496": { score: 9.1, version: "3.1", source: "cisa", vendorRating: "Low" },
    },
    tagline:
      "PunctuationSchedule.next() computes the next stream-time punctuation as timestamp + (intervalsMissed + 1) * interval with no overflow check, so a record timestamped at or near Long.MAX_VALUE advances stream time to that value and overflows the next punctuation to a negative time, which PunctuationQueue re-queues and loops on indefinitely while holding a lock, stalling the StreamThread. Triggering it needs write access to a source topic whose topology uses stream-time punctuation, plus a broker that stores the record (brokers from Apache Kafka 4.0.0 reject such a timestamp by default), and because the record stays in the topic the hang returns on restart. Fixed in Kafka Streams 4.2.2, 4.3.2 and 4.4.0.",
    links: [
      { label: "CVE-2026-111496", url: "https://www.cve.org/CVERecord?id=CVE-2026-111496" },
      { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-2026-111496" },
      { label: "Kafka advisory", url: "https://kafka.apache.org/cve-list#CVE-2026-111496" },
    ],
    summary: [
      "Reported to the Apache Kafka security team under coordinated disclosure",
      "PunctuationSchedule.next() computed timestamp + (intervalsMissed + 1) * interval with no overflow check, so a record timestamp at or near Long.MAX_VALUE advances stream time to that value and overflows the next stream-time punctuation to a negative time, which PunctuationQueue re-queues and loops on indefinitely while holding a lock",
      "Needs write access to a source topic whose topology uses stream-time punctuation, plus a broker that stores the record: brokers from Apache Kafka 4.0.0 reject such a timestamp by default (log.message.timestamp.after.max.ms, one hour), so it is reachable only on older brokers or where that bound has been relaxed; a single record stalls the affected StreamThread, the hang returns on restart, and an application whose partitions are all affected becomes unresponsive, while brokers and the cluster are not affected (affected: 1.1.0 through 4.1.2, 4.2.0 through 4.2.1, 4.3.0 through 4.3.1)",
      "Fixed in 4.2.2, 4.3.2 and 4.4.0, which compute the next punctuation time with overflow-checked arithmetic (clamped to Long.MAX_VALUE) and re-queue a rescheduled punctuation only when its time moves forward; upgrade Kafka Streams, and as defense in depth keep log.message.timestamp.after.max.ms bounded on source topics and restrict write access to them",
    ],
  },
  {
    title: "Quarkus 3.38.0: reintroduced CVE-2026-50559 path-normalization authorization bypass",
    short: "Reintroduced CVE-2026-50559 path-normalization bypass in 3.38.0 GA",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-863",
    type: "Authorization bypass (path normalization) — regression report",
    status: "Merged",
    ref: "GHSA-qcxp-gm7m-4j5v",
    url: "https://github.com/quarkusio/quarkus/security/advisories/GHSA-qcxp-gm7m-4j5v",
    summary: [
      "Reported that the fix for CVE-2026-50559 was reintroduced in Quarkus 3.38.0 GA",
      "Vendor confirmed the regression and updated the advisory metadata to mark 3.38.0 affected",
      "Refixed in Quarkus 3.38.1, 3.33.3.1, and 3.27.5.1",
    ],
  },
  {
    title: "Apache Kafka: CIDR ACL bypass in Authorizer.authorizeByResourceType() default impl",
    short: "CIDR ACL bypass in authorizeByResourceType()",
    vendor: "Apache Kafka",
    cwe: "CWE-863",
    type: "Authorization bypass (ACL)",
    status: "Merged",
    ref: "PR #22883",
    url: "https://github.com/apache/kafka/pull/22883",
    summary: [
      "Reported to Apache Kafka security team",
      "Maintainers confirmed the issue and pointed to an already-open fix PR",
      "Fix now merged upstream (PR #22883)",
    ],
  },
  {
    title: "Quarkus OIDC DPoP: no iat window / no jti replay cache (RFC 9449 conformance)",
    short: "OIDC DPoP proofs accepted with no iat window / jti replay cache",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-294",
    type: "Auth bypass by capture-replay",
    status: "Accepted (hardening)",
    ref: "issue #55916",
    url: "https://github.com/quarkusio/quarkus/issues/55916",
    links: [
      { label: "issue #55916", url: "https://github.com/quarkusio/quarkus/issues/55916" },
      { label: "issue #55917", url: "https://github.com/quarkusio/quarkus/issues/55917" },
    ],
    summary: [
      "RFC 9449 gap: DPoP proofs accepted with no iat freshness window and no jti replay cache",
      "Vendor declined a CVE (nonce checks are SHOULD/optional per spec)",
      'Opened enhancement issues #55916 and #55917, crediting me as "Mike Read"',
    ],
  },
  {
    title: "Remote dev mode: path traversal + unsafe deserialization",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-22 / CWE-502",
    type: "Path Traversal + Insecure Deserialization",
    status: "Merged",
    ref: "PR #55380",
    url: "https://github.com/quarkusio/quarkus/pull/55380",
    summary: [
      "Path-traversal escape from the application root via unnormalized path resolution",
      "Unsafe deserialization of network input through a raw ObjectInputStream with no filter",
      "Both hardened in one backported fix",
    ],
  },
  {
    title: "Pulsar extension silently skipped TLS hostname verification",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-297",
    type: "Improper Certificate Validation (MITM)",
    status: "Merged",
    ref: "PR #55308",
    url: "https://github.com/quarkusio/quarkus/pull/55308",
    summary: [
      "Pulsar extension skipped TLS hostname verification even when explicitly configured",
      "Enables man-in-the-middle exposure against Pulsar brokers",
      "Fixed by properly enabling verification and honoring the trust settings",
    ],
  },
  {
    title: "SmallRye GraphQL unauthenticated memory-exhaustion DoS",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-770",
    type: "Uncontrolled Resource Consumption",
    status: "Merged",
    ref: "PR #55361",
    url: "https://github.com/quarkusio/quarkus/pull/55361",
    summary: [
      "Unauthenticated deeply-nested queries against cyclic schemas balloon into multi-gigabyte heap allocation",
      "Resolved with a sensible default query-depth limit",
    ],
  },
  {
    title: "Dev MCP endpoints missing localhost / CORS / Host checks",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-346",
    type: "Origin Validation / Dev-endpoint Exposure",
    status: "Merged",
    ref: "PR #55353",
    url: "https://github.com/quarkusio/quarkus/pull/55353",
    summary: [
      "Dev MCP endpoints exposed without the localhost, CORS, and Host-header checks that guard other dev-mode endpoints",
      "Lockdown fix landed with credit to me (milestone 3.27.5)",
    ],
  },
  {
    title: "Dev-mode Host validation missing on sibling routes",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-346 / CWE-668",
    type: "Missing Origin / Host Validation",
    status: "Merged",
    ref: "PR #55431",
    url: "https://github.com/quarkusio/quarkus/pull/55431",
    summary: [
      "Sibling dev routes (/q/arc/*, /q/quarkus-oidc/*, /q/open-in-ide/*, /q/dev-mcp) reachable via DNS rebinding or an off-loopback bind",
      "New global Host-validation filter that covers every dev-mode route",
    ],
  },
  {
    title: "quarkus-security: @PermissionChecker with String[] parameter invoked with null (object-level auth silently no-ops)",
    short: "@PermissionChecker invoked with null — object-level auth silently no-ops",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-863",
    type: "Incorrect authorization (silent evaluation on empty data)",
    status: "Merged",
    ref: "PR #56066",
    url: "https://github.com/quarkusio/quarkus/pull/56066",
    summary: [
      "@PermissionChecker methods whose only object parameter is String[] were invoked with null at call time",
      "Object-level authorization silently evaluated against no data, defaulting to allow in common check patterns",
      "Vendor confirmed and merged the fix within three days of the report (Quarkus 3.38.2)",
    ],
  },
  {
    title: "quarkus-spring-security: @PostAuthorize / @PreFilter / @PostFilter silently ignored on Spring migration",
    short: "Spring @PostAuthorize / @PreFilter / @PostFilter silently ignored",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-863",
    type: "Incorrect authorization (dropped object-level checks)",
    status: "Fix in progress",
    ref: "issue #56070",
    url: "https://github.com/quarkusio/quarkus/issues/56070",
    summary: [
      "Spring @PostAuthorize / @PreFilter / @PostFilter annotations honored upstream are silently dropped when apps migrate to Quarkus via quarkus-spring-security",
      'Vendor opened public tracking issue #56070 crediting me as "Mike Read"',
      "Hardening / developer-experience fix in flight",
    ],
  },
  {
    title: "Quarkus OIDC: JWT token-type not checked on the server-less verification path (refresh token usable as a bearer token)",
    short: "OIDC server-less path skips the JWT token-type check (refresh token → bearer)",
    vendor: "Quarkus / Red Hat",
    cwe: "CWE-287",
    type: "Token-type confusion (refresh token accepted as a bearer token)",
    status: "Fix in progress",
    ref: "PR #56359",
    url: "https://github.com/quarkusio/quarkus/pull/56359",
    summary: [
      "Discovered and responsibly disclosed to the Quarkus / Red Hat security team",
      "On the server-less OIDC verification path (e.g. inlined public keys), Quarkus did not check the JWT token-type claim, so a refresh token in JWT format — verifiable by the same key — could be presented and accepted as a bearer/access token",
      'Maintainer opened fix PR #56359 (backported to 3.27 / 3.33 / 3.39), crediting me — "The issue was identified by Michael-JRead"',
    ],
  },
  {
    title: "Keycloak: username enumeration via empty-password login timing (dummyHash bypassed)",
    short: "Username enumeration via empty-password login timing",
    vendor: "Keycloak",
    cwe: "CWE-208",
    type: "Username enumeration (observable timing discrepancy)",
    status: "Fix in progress",
    ref: "issue #51887",
    url: "https://github.com/keycloak/keycloak/issues/51887",
    summary: [
      "Keycloak runs a dummy PBKDF2 hash for non-existent users to make login timing uniform — but the empty-password path early-returns for an existing user without hashing, so an existing username answers ~one PBKDF2 faster than a non-existent one",
      "Unauthenticated attacker can enumerate valid usernames from response latency alone; brute-force protection is off by default, so nothing masks it (Keycloak 26.7.2)",
      'Maintainer opened public tracking issue #51887, crediting "Mike Read for discovering the timing issue"',
    ],
  },
];

/** A published CVE surfaced as a compact chip (homepage hero strip). */
export interface PublishedCve {
  id: string;
  url: string;
  /** Short descriptor next to the id, e.g. "CVSS 8.7" or "Important". */
  label?: string;
}

/**
 * Every CVE identifier carried by a row, in order: the `ref` first, then any
 * further CVE ids that appear among its public records. A finding can carry two
 * identifiers: when a project assigns one per affected product (Apache James did
 * for Mime4J and James server), or when a vendor CNA and a coordinating CNA each
 * assign one to the same report. While both records stand, both are shown; one
 * rejected as a duplicate comes out of `links` and stops being counted.
 */
export function cveIdsOf(d: Disclosure): string[] {
  const ids: string[] = [];
  if (d.ref?.startsWith("CVE-")) ids.push(d.ref);
  for (const l of d.links ?? []) {
    if (l.label.startsWith("CVE-") && !ids.includes(l.label)) ids.push(l.label);
  }
  return ids;
}

/** The published CVSS for one identifier, if a citable source gives one. */
export function cveScoreOf(d: Disclosure, id: string): CvssScore | undefined {
  return d.cveScores?.[id];
}

/** The canonical record URL for one CVE id on a row. */
export function cveUrlOf(d: Disclosure, id: string): string {
  return (
    d.links?.find((l) => l.label === id)?.url ?? `https://www.cve.org/CVERecord?id=${id}`
  );
}

/**
 * Published CVE records, derived from DISCLOSURES so the homepage "CVEs
 * Discovered" counter and this ledger can never drift: add a `CVE published`
 * row above and the count moves with it. One entry per identifier, so a
 * finding that is genuinely tracked under two live ids would contribute both.
 */
export const PUBLISHED_CVES: PublishedCve[] = DISCLOSURES.filter(
  (d) => d.status === "CVE published",
).flatMap((d) =>
  cveIdsOf(d).map((id) => {
    const score = cveScoreOf(d, id);
    return { id, url: cveUrlOf(d, id), label: score && formatCvss(score) };
  }),
);
