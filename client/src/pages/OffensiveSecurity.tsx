import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import { Link } from "wouter";
import { useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Bug,
  Code2,
  ExternalLink,
  GitPullRequest,
  Hammer,
  Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SITE_META } from "@/data/siteContent";
import HackTheBoxIcon from "@/components/HackTheBoxIcon";
import Navbar from "@/components/Navbar";
import SkipLink from "@/components/SkipLink";
import Footer from "@/components/Footer";
import { ICON } from "@/components/offsec/ledger";
import { Ledger, SeverityDistribution } from "@/components/offsec/Ledger";
import { FOCUS_RING, NewTabNote, newTab } from "@/components/offsec/LedgerRow";
import {
  SUMMARY,
  useLedgerState,
  useNavHeight,
  type LedgerApi,
} from "@/components/offsec/useLedgerState";

const SECTION_SCROLL_MT = "scroll-mt-[calc(var(--offsec-nav-h,66px)+1rem)]";

// Two very different disciplines, each with its own playbook: scoped bug-bounty
// testing, and the source-driven research that turns into upstream CVEs.
const METHOD_TRACKS: {
  key: "bounty" | "oss";
  label: string;
  sub: string;
  frameworks: string;
  steps: { name: string; desc: string }[];
}[] = [
  {
    key: "bounty",
    label: "Bug Bounties",
    sub: "scoped programs · web, API & cloud targets",
    frameworks: "PTES · OWASP WSTG · MITRE ATT&CK",
    steps: [
      {
        name: "Scope & rules of engagement",
        desc: "Read the program policy end to end — in-scope assets, exclusions, safe harbor, and reward tiers — so every test stays inside the lines.",
      },
      {
        name: "Recon & attack surface",
        desc: "Enumerate subdomains, discover content and endpoints, fingerprint the stack, and mine JavaScript and historical URLs for the surface others walk past.",
      },
      {
        name: "Vulnerability discovery",
        desc: "Hunt high-impact classes first — broken access control (IDOR/BOLA), auth and session flaws, injection, SSRF, and business-logic abuse — not low-signal noise.",
      },
      {
        name: "Validate & prove impact",
        desc: "Turn a finding into a minimal, safe proof of concept, score it honestly with CVSS, and never touch another user's data.",
      },
      {
        name: "Report & follow through",
        desc: "One clear bug per report — repro steps, impact, remediation — then work the triage thread until it's confirmed and resolved.",
      },
    ],
  },
  {
    key: "oss",
    label: "Open-Source Research",
    sub: "source-driven CVE hunting · coordinated disclosure",
    frameworks: "ISO/IEC 29147 · 30111",
    steps: [
      {
        name: "Read the source",
        desc: "Pick widely-deployed OSS and review its security-sensitive paths — TLS integration, authentication and authorization, deserialization, and resource limits.",
      },
      {
        name: "Find the defect in code",
        desc: "Trace the flaw to a specific method and commit, and confirm it's a framework defect present on the latest release and main — not application misuse.",
      },
      {
        name: "Build a reproducer",
        desc: "Stand up a self-contained PoC — often a Dockerized victim and attacker — with minimal dependencies and deterministic, verbatim output.",
      },
      {
        name: "Disclose responsibly",
        desc: "Email the vendor's security team privately with the write-up, PoC, severity assessment, and a suggested fix; hold the details under embargo.",
      },
      {
        name: "Drive the fix & CVE",
        desc: "Clarify the mechanism with maintainers, verify the patch actually closes it, and see it through to a merged fix, an assigned CVE, and credit.",
      },
    ],
  },
];

// Tools split into what was BUILT, CONTRIBUTED to, and OPERATED — an honest
// build/use distinction.
const AUTHORED: { name: string; desc: string; url: string }[] = [
  {
    name: "SecretHound",
    desc: "Offline, zero-dependency loot analyzer — 300+ AD/Kerberos/ADCS detectors correlate dumps, potfiles & configs into a ranked, OSCP+-legal attack path",
    url: "https://github.com/Michael-JRead/Secrethound",
  },
];
const CONTRIBUTED: {
  name: string;
  desc: string;
  url: string;
  contribution: { label: string; url: string };
}[] = [
  {
    name: "ARTEX",
    desc: "Self-hosted AI pentesting platform — an LLM planner drives real tools, ties each finding to captured HTTP evidence, and gates actions behind scope rules and approvals",
    url: "https://github.com/BaaRai/ARTEX",
    contribution: {
      label: "Merged PR #328 — provider-refusal reporting",
      url: "https://github.com/BaaRai/ARTEX/pull/328",
    },
  },
];
const OPERATED: { group: string; tools: string[] }[] = [
  { group: "recon", tools: ["nmap", "ffuf", "gobuster", "amass", "nuclei"] },
  { group: "web", tools: ["burp suite", "sqlmap", "wfuzz"] },
  {
    group: "ad-network",
    tools: ["bloodhound", "impacket", "netexec", "responder"],
  },
  { group: "loot", tools: ["hashcat", "john"] },
  { group: "exploit", tools: ["metasploit", "pwntools", "sliver"] },
];

function SectionHeading({
  id,
  index,
  eyebrow,
  title,
}: {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
}) {
  return (
    <>
      <p className="section-eyebrow">
        <span className="text-slate-400">{index} /</span> {eyebrow}
      </p>
      <h2 id={id} className="mt-1 text-xl font-bold text-white md:text-2xl">
        {title}
      </h2>
    </>
  );
}

function PageHeader() {
  return (
    <div className="pt-12 md:pt-14">
      <Link
        href="/"
        className={`inline-flex min-h-6 items-center gap-2 rounded-sm font-mono text-xs uppercase tracking-[0.2em] text-slate-300 hover:text-white ${FOCUS_RING}`}
      >
        <ArrowLeft size={ICON.lg} aria-hidden="true" />
        cd ~/portfolio
      </Link>
      <p className="section-eyebrow mt-8">
        <span className="text-slate-400">//</span> research dossier
      </p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight text-white md:text-5xl">
        Offensive Security
      </h1>
      <p className="mt-3 max-w-3xl text-sm text-slate-300 md:text-base">
        Original vulnerability research across widely deployed open-source
        infrastructure — responsibly disclosed, vendor-confirmed, and backed by
        public records.
      </p>
      <div className="section-rule mt-6" />
    </div>
  );
}

/** CVE figures + the per-CVE-ID severity distribution (whose legend filters the ledger). */
function SummaryBand({ api }: { api: LedgerApi }) {
  const { cveIdCount, cveFindingCount, productsWithCve } = SUMMARY;
  const label =
    "mt-2 block font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400";
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end lg:gap-12">
      <div className="flex items-start gap-6 sm:gap-8">
        <a
          href="#published-cves"
          onClick={e => {
            e.preventDefault();
            api.arriveAtLedger();
            document
              .getElementById("ledger-heading")
              ?.focus({ preventScroll: true });
          }}
          className={`group block rounded-sm ${FOCUS_RING}`}
        >
          <span className="flex h-12 items-end md:h-15">
            <span className="text-5xl font-bold leading-none tracking-tight tabular-nums text-rose-300 md:text-6xl">
              {cveIdCount}
            </span>
          </span>
          <span
            className={`${label} underline-offset-2 group-hover:underline group-focus-visible:underline`}
          >
            CVE IDs published
          </span>
          {cveIdCount !== cveFindingCount && (
            <span className="mt-0.5 block font-mono text-[11px] tabular-nums text-slate-400">
              {cveFindingCount} findings
            </span>
          )}
        </a>
        <div>
          <span className="flex h-12 items-end md:h-15">
            <span className="text-3xl font-bold leading-none tabular-nums text-white md:text-4xl">
              {productsWithCve}
            </span>
          </span>
          <span className={label}>Products</span>
        </div>
      </div>
      <SeverityDistribution
        summary={SUMMARY}
        sev={api.state.sev}
        onToggle={band => api.dispatch({ type: "toggleSev", band })}
      />
    </div>
  );
}

// Open-Source Research first: it is the track the CVE ledger above comes from.
const TAB_ORDER = ["oss", "bounty"] as const;
type TrackKey = (typeof TAB_ORDER)[number];

function MethodTabs() {
  const [selected, setSelected] = useState<TrackKey>("oss");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tracks = TAB_ORDER.map(k => METHOD_TRACKS.find(t => t.key === k)!);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = tracks.length - 1;
    const next =
      e.key === "ArrowRight"
        ? i === last
          ? 0
          : i + 1
        : e.key === "ArrowLeft"
          ? i === 0
            ? last
            : i - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : -1;
    if (next < 0) return;
    e.preventDefault();
    setSelected(tracks[next].key);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      id="methodology"
      aria-labelledby="methodology-heading"
      className={`mt-12 ${SECTION_SCROLL_MT}`}
    >
      <SectionHeading
        id="methodology-heading"
        index="02"
        eyebrow="methodology"
        title="How I Work"
      />
      <p className="mt-2 text-sm text-slate-300">
        Two playbooks: one for source-driven open-source research, one for
        scoped bug bounty programs.
      </p>
      <div className="mt-5 rounded-lg border border-red-500/20 bg-slate-900/40">
        <div
          role="tablist"
          aria-label="Methodology tracks"
          className="flex border-b border-white/10"
        >
          {tracks.map((t, i) => {
            const isSel = t.key === selected;
            const Icon = t.key === "bounty" ? Bug : Code2;
            return (
              <button
                key={t.key}
                ref={el => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`method-tab-${t.key}`}
                aria-selected={isSel}
                aria-controls={`method-panel-${t.key}`}
                tabIndex={isSel ? 0 : -1}
                onClick={() => setSelected(t.key)}
                onKeyDown={e => onKeyDown(e, i)}
                className={`-mb-px flex h-14 min-w-0 flex-1 items-center gap-2.5 border-b-2 px-4 text-left transition-colors duration-[120ms] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-400 sm:flex-none sm:px-5 ${
                  isSel
                    ? "border-red-500 text-white"
                    : "border-transparent text-slate-300 hover:text-white"
                }`}
              >
                <Icon
                  size={ICON.xl}
                  aria-hidden="true"
                  className="shrink-0 text-red-400"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold leading-tight">
                    {t.label}
                  </span>
                  <span className="mt-0.5 hidden font-mono text-[11px] text-slate-400 sm:block">
                    {t.sub}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        {tracks.map(t => (
          <div
            key={t.key}
            role="tabpanel"
            id={`method-panel-${t.key}`}
            aria-labelledby={`method-tab-${t.key}`}
            tabIndex={0}
            hidden={t.key !== selected}
            className="rounded-b-lg p-4 sm:p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-400"
          >
            <p className="mb-1 font-mono text-[11px] text-slate-400 sm:hidden">
              {t.sub}
            </p>
            <p className="font-mono text-[11px] text-red-300">{t.frameworks}</p>
            <ol className="mt-4 grid gap-4 sm:gap-5 lg:grid-cols-5">
              {t.steps.map((step, i) => (
                <li
                  key={step.name}
                  className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-2 lg:block"
                >
                  <span className="font-mono text-xs tabular-nums leading-5 text-red-400">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-5 text-white lg:mt-1">
                      {step.name}
                    </p>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-slate-300">
                      {step.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}

function ArsenalPanel({
  icon: Icon,
  label,
  className = "",
  children,
}: {
  icon: LucideIcon;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`min-w-0 rounded-lg border border-slate-700 bg-slate-900/40 p-4 sm:p-5 ${className}`}
    >
      <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
        <Icon size={ICON.lg} aria-hidden="true" className="text-red-400" />
        {label}
      </p>
      <div className="mt-3">{children}</div>
    </div>
  );
}

const TOOL_LINK = `inline-flex items-center gap-1.5 rounded-sm text-base font-semibold text-white hover:text-rose-200 ${FOCUS_RING}`;

function ArsenalRow() {
  return (
    <section
      id="arsenal"
      aria-labelledby="arsenal-heading"
      className={`mt-12 ${SECTION_SCROLL_MT}`}
    >
      <SectionHeading
        id="arsenal-heading"
        index="03"
        eyebrow="toolchain"
        title="Arsenal"
      />
      <div className="mt-5 grid gap-4 sm:gap-5 lg:grid-cols-[1fr_1fr_1.35fr]">
        <ArsenalPanel icon={Hammer} label="Authored">
          {AUTHORED.map(tool => (
            <div key={tool.name}>
              <a href={tool.url} {...newTab} className={TOOL_LINK}>
                {tool.name}
                <ExternalLink
                  size={ICON.md}
                  aria-hidden="true"
                  className="text-slate-400"
                />
              </a>
              <p className="mt-1.5 text-[13px] leading-relaxed text-slate-300">
                {tool.desc}
              </p>
            </div>
          ))}
        </ArsenalPanel>
        <ArsenalPanel icon={GitPullRequest} label="Contributed">
          {CONTRIBUTED.map(tool => (
            <div key={tool.name}>
              <a href={tool.url} {...newTab} className={TOOL_LINK}>
                {tool.name}
                <ExternalLink
                  size={ICON.md}
                  aria-hidden="true"
                  className="text-slate-400"
                />
              </a>
              <p className="mt-1.5 text-[13px] leading-relaxed text-slate-300">
                {tool.desc}
              </p>
              <a
                href={tool.contribution.url}
                {...newTab}
                className={`mt-3 inline-flex items-center gap-1.5 rounded-sm font-mono text-xs text-emerald-300 underline underline-offset-2 hover:text-emerald-200 ${FOCUS_RING}`}
              >
                <GitPullRequest
                  size={ICON.md}
                  aria-hidden="true"
                  className="shrink-0"
                />
                {tool.contribution.label}
              </a>
            </div>
          ))}
        </ArsenalPanel>
        <ArsenalPanel
          icon={Wrench}
          label="Operated"
          className="relative overflow-hidden scanlines font-mono"
        >
          <ul className="text-[12px] sm:text-[13px]">
            {OPERATED.map((row, i) => (
              <li key={row.group} className="flex items-baseline gap-2 py-1">
                <span aria-hidden="true" className="shrink-0 text-slate-400">
                  {i === OPERATED.length - 1 ? "└──" : "├──"}
                </span>
                <span className="w-20 shrink-0 text-red-300 sm:w-24">
                  {row.group}/
                </span>
                {/* Each tool carries its leading separator in one unbreakable
                    unit, so a wrapped list never leaves a dot hanging. */}
                <span className="flex min-w-0 flex-wrap gap-x-2 text-slate-200">
                  {row.tools.map((tool, j) => (
                    <span key={tool} className="whitespace-nowrap">
                      {j > 0 && (
                        <span
                          aria-hidden="true"
                          className="mr-2 text-slate-400"
                        >
                          ·
                        </span>
                      )}
                      {tool}
                    </span>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </ArsenalPanel>
      </div>
    </section>
  );
}

function ClosingBand() {
  return (
    <div className="mt-12 flex flex-col gap-4 rounded-lg border border-red-500/20 bg-slate-900/30 p-4 md:flex-row md:items-center md:p-5">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span aria-hidden="true" className="shrink-0 text-red-400">
          <HackTheBoxIcon size={28} />
        </span>
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400">
            See also
          </p>
          <p className="mt-0.5 text-sm text-slate-200">
            Hack The Box — live rank, stats, and machine walkthroughs
          </p>
          <Link
            href="/hackthebox"
            className={`mt-1 inline-flex min-h-6 items-center gap-1.5 rounded-sm font-mono text-xs uppercase tracking-[0.12em] text-rose-300 hover:text-rose-200 ${FOCUS_RING}`}
          >
            Open HTB dossier
            <ArrowRight size={ICON.md} aria-hidden="true" />
          </Link>
        </div>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <a
          href={SITE_META.social.github}
          {...newTab}
          className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-red-600 px-5 text-sm font-medium text-white hover:bg-red-500 ${FOCUS_RING}`}
        >
          View GitHub
          <ExternalLink size={ICON.lg} aria-hidden="true" />
        </a>
        <Link
          href="/"
          className={`inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-600 bg-transparent px-5 text-sm text-slate-200 hover:border-slate-400 hover:text-white ${FOCUS_RING}`}
        >
          <ArrowLeft size={ICON.lg} aria-hidden="true" />
          Back to Portfolio
        </Link>
      </div>
    </div>
  );
}

export default function OffensiveSecurity() {
  const rootRef = useRef<HTMLDivElement>(null);
  const navH = useNavHeight(rootRef);
  const api = useLedgerState();
  const reduced = useReducedMotion() ?? false;

  useEffect(() => {
    const prev = document.title;
    document.title = "Offensive Security — Michael Read";
    return () => {
      document.title = prev;
    };
  }, []);

  return (
    <div ref={rootRef} className="page-gradient flex min-h-screen flex-col">
      <SkipLink />
      <div className="site-grid" aria-hidden="true" />
      <div className="site-grain" aria-hidden="true" />
      <Navbar />

      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 focus:outline-none"
      >
        <div className="container mx-auto px-4 pb-16">
          <div className="mx-auto max-w-6xl">
            <PageHeader />
            <SummaryBand api={api} />
            <Ledger api={api} navH={navH} reduced={reduced} />
            <MethodTabs />
            <ArsenalRow />
            <ClosingBand />
          </div>
        </div>
      </main>

      <Footer />
      <NewTabNote />
    </div>
  );
}
