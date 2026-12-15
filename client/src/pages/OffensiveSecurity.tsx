import { Fragment, useEffect, useState } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Boxes,
  Bug,
  ChevronDown,
  Code2,
  ExternalLink,
  GitPullRequest,
  Hammer,
  ShieldAlert,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import type { ReactNode } from "react";
import { SITE_META } from "@/data/siteContent";
import {
  DISCLOSURES,
  VENDORS,
  cveIdsOf,
  cveScoreOf,
  cveUrlOf,
  cvssRating,
  matchesVendor,
  type CvssRating,
  type CvssScore,
  type Disclosure,
  type DisclosureStatus,
  type VendorInfo,
} from "@/data/offsec";
import { VENDOR_LOGOS } from "@/components/VendorLogos";
import HackTheBoxIcon from "@/components/HackTheBoxIcon";
import Navbar from "@/components/Navbar";
import SkipLink from "@/components/SkipLink";
import Footer from "@/components/Footer";

// Disclosure-row status → leading icon. "Merged" (fix landed) + "Accepted (hardening)"
// (vendor accepted; typically credited) are green wins; "CVE published" is high-severity
// rose; the rest are amber (work-in-flight or embargo). Kept close to the renderers so
// future status values fail typecheck if unhandled.
function statusIcon(status: DisclosureStatus): ReactNode {
  switch (status) {
    case "Merged":
      return <GitPullRequest size={15} className="text-emerald-400 shrink-0" />;
    case "Accepted (hardening)":
      return <ShieldCheck size={15} className="text-emerald-400 shrink-0" />;
    case "CVE published":
      return <ShieldAlert size={15} className="text-rose-400 shrink-0" />;
    case "Fix in progress":
    case "Advisory pending":
    case "Confirmed — CVE pending":
      return <ShieldAlert size={15} className="text-amber-400 shrink-0" />;
  }
}

function statusBadgeClass(status: DisclosureStatus): string {
  switch (status) {
    case "Merged":
    case "Accepted (hardening)":
      return "bg-emerald-500/15 text-emerald-300 border border-emerald-400/40";
    case "CVE published":
      return "bg-rose-500/15 text-rose-200 border border-rose-400/40";
    case "Fix in progress":
    case "Advisory pending":
    case "Confirmed — CVE pending":
      return "bg-amber-500/15 text-amber-300 border border-amber-400/40";
  }
}

// Narrative order inside a vendor panel: headline CVEs first, then in-flight
// confirmations, then the merged pile, then remaining work-in-progress.
const STATUS_RANK: Record<DisclosureStatus, number> = {
  "CVE published": 0,
  "Confirmed — CVE pending": 1,
  "Advisory pending": 2,
  Merged: 3,
  "Fix in progress": 4,
  "Accepted (hardening)": 5,
};

function sortByStatus(rows: Disclosure[]): Disclosure[] {
  return rows
    .map((d, i) => ({ d, i }))
    .sort((a, b) => STATUS_RANK[a.d.status] - STATUS_RANK[b.d.status] || a.i - b.i)
    .map(({ d }) => d);
}

/** Every public record for a row, normalized to one list. */
function recordLinks(d: Disclosure): { label: string; url: string }[] {
  if (d.links) return d.links;
  if (d.url) return [{ label: d.ref ?? "public record", url: d.url }];
  return [];
}

// Score colour by CVSS band, so severity reads at a glance down the ledger.
const RATING_TONE: Record<CvssRating, string> = {
  Critical: "border-red-500/50 bg-red-500/15 text-red-200",
  High: "border-orange-400/40 bg-orange-500/10 text-orange-200",
  Medium: "border-amber-400/35 bg-amber-500/10 text-amber-200",
  Low: "border-slate-600/60 bg-slate-800/50 text-slate-300",
  None: "border-slate-700/60 bg-slate-900/50 text-slate-400",
};

/**
 * One identifier's CVSS: the score and its band, then the CVSS version — marked
 * CISA when the score is the one CISA added to the record because the issuing
 * vendor rated the issue only in words.
 */
function CvssBadge({ score }: { score: CvssScore }) {
  const rating = cvssRating(score.score);
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-[10px]">
      <span className={`inline-flex items-baseline gap-1.5 rounded border px-1.5 py-px ${RATING_TONE[rating]}`}>
        <span className="font-semibold tabular-nums">{score.score.toFixed(1)}</span>
        <span className="uppercase tracking-wider">{rating}</span>
      </span>
      <span className="text-slate-500">
        CVSS {score.version}
        {score.source === "cisa" && (
          <span
            title={`Scored by CISA in the CVE record. The vendor rates it ${score.vendorRating ?? "in words only"}.`}
            className="cursor-help"
          >
            {" "}
            · CISA
          </span>
        )}
      </span>
    </span>
  );
}

/** A vendor's word rating, mapped onto the CVSS band of the same name. */
function bandOfWord(word: string): CvssRating | undefined {
  const w = word.toLowerCase();
  if (w.startsWith("critical")) return "Critical";
  if (w.startsWith("high") || w.startsWith("important")) return "High";
  if (w.startsWith("moderate") || w.startsWith("medium")) return "Medium";
  if (w.startsWith("low")) return "Low";
  return undefined;
}

/** While a record carries no usable CVSS score: the vendor's own word rating, in the same badge. */
function VendorRatingBadge({ word }: { word: string }) {
  const band = bandOfWord(word);
  if (!band) return null;
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap font-mono text-[10px]">
      <span className={`rounded border px-1.5 py-px uppercase tracking-wider ${RATING_TONE[band]}`}>{word}</span>
      <span title="The CVE record carries no usable CVSS score; this is the vendor's own rating." className="cursor-help text-slate-500">
        vendor rating
      </span>
    </span>
  );
}

/**
 * A CVE identifier, linked to its record, with the score that record publishes,
 * or the vendor's word rating while the record has none. `stacked` puts the score under the id from md up (the ledger's id column).
 */
function CveIdWithScore({ d, id, stacked = false }: { d: Disclosure; id: string; stacked?: boolean }) {
  const score = cveScoreOf(d, id);
  const vendorWord = d.severity?.split("·")[0].trim();
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${stacked ? "md:flex-col md:items-start" : ""}`}>
      <a
        href={cveUrlOf(d, id)}
        target="_blank"
        rel="noopener noreferrer"
        className="font-mono text-[12px] font-semibold whitespace-nowrap text-rose-300 transition-colors hover:text-rose-200 hover:underline"
      >
        {id}
      </a>
      {score ? <CvssBadge score={score} /> : vendorWord && <VendorRatingBadge word={vendorWord} />}
    </div>
  );
}

/**
 * A finding's public records — NVD, advisories, errata, pull requests — as one
 * quiet line of links. CVE identifiers are left out: rows link each one beside
 * its score. A row with no record links falls back to its plain reference.
 */
function RecordLinks({ d }: { d: Disclosure }) {
  const links = recordLinks(d).filter((l) => !l.label.startsWith("CVE-"));
  if (links.length === 0) {
    if (!d.ref || d.ref.startsWith("CVE-")) return null;
    return <span className="font-mono text-[11px] text-slate-500">{d.ref}</span>;
  }
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1">
      {links.map((l) => (
        <a
          key={l.url}
          href={l.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400 transition-colors hover:text-red-200"
        >
          {l.label}
          <ExternalLink size={10} aria-hidden="true" className="opacity-60" />
        </a>
      ))}
    </div>
  );
}

function VendorLogoTile({
  vendor,
  size = "md",
}: {
  vendor: VendorInfo;
  size?: "sm" | "md";
}) {
  const Logo = VENDOR_LOGOS[vendor.key];
  const tile = size === "md" ? "w-14 h-14 rounded-xl" : "w-9 h-9 rounded-lg";
  const mark = size === "md" ? "w-8 h-8" : "w-5 h-5";
  return (
    <div
      className={`${tile} shrink-0 flex items-center justify-center border border-slate-700/60 bg-slate-950/80`}
      aria-hidden="true"
    >
      {Logo ? (
        <Logo className={mark} style={{ color: vendor.brand }} />
      ) : (
        <span
          className={`font-mono font-bold ${size === "md" ? "text-base" : "text-[11px]"}`}
          style={{ color: vendor.brand }}
        >
          {vendor.mono ?? vendor.name.slice(0, 2).toUpperCase()}
        </span>
      )}
    </div>
  );
}

// Titles on pending cards repeat the vendor ("Apache Kafka: unbounded …") — the card
// already names the vendor, so drop the prefix and re-capitalize what's left.
function stripVendorPrefix(title: string, vendor: VendorInfo): string {
  const idx = title.indexOf(": ");
  if (idx === -1) return title;
  const prefix = title.slice(0, idx).toLowerCase();
  const names = [vendor.name, ...[vendor.match].flat(), `${vendor.name} Streams`, "Apache Kafka Streams"];
  if (!names.some((n) => prefix.startsWith(n.toLowerCase()))) return title;
  const rest = title.slice(idx + 2);
  return rest.charAt(0).toUpperCase() + rest.slice(1);
}

/** Compact highlight card for a vendor-confirmed finding awaiting its CVE ID. */
function PendingCveCard({ d, vendor }: { d: Disclosure; vendor: VendorInfo }) {
  return (
    <div className="rounded-lg border border-amber-500/30 bg-slate-900/40 backdrop-blur-sm p-4">
      <div className="flex items-center gap-3">
        <VendorLogoTile vendor={vendor} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
            CVE pending · {vendor.name}
          </p>
          <p className="text-sm text-white font-medium leading-snug mt-0.5">
            {d.short ?? stripVendorPrefix(d.title, vendor)}
          </p>
        </div>
      </div>
    </div>
  );
}

function MetricTile({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: "rose" | "emerald" | "amber";
}) {
  const valueClass =
    accent === "rose"
      ? "text-rose-300"
      : accent === "emerald"
        ? "text-emerald-300"
        : accent === "amber"
          ? "text-amber-300"
          : "text-white";
  return (
    <div className="rounded-lg border border-red-500/25 bg-slate-900/40 backdrop-blur-sm px-4 py-3">
      <div className={`text-2xl md:text-3xl font-bold ${valueClass}`}>{value}</div>
      <div className="mt-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">{label}</div>
    </div>
  );
}

// Numeric weight for ordering published findings by how serious they are: use the
// CVSS score when the row carries one, otherwise rank the vendor's severity word.
function severityWeight(d: Disclosure): number {
  const scored = Object.values(d.cveScores ?? {}).map((s) => s.score);
  if (scored.length > 0) return Math.max(...scored);
  const m = d.severity?.match(/CVSS\s+([\d.]+)/i);
  if (m) return parseFloat(m[1]);
  const s = (d.severity ?? "").toLowerCase();
  if (s.includes("critical")) return 9.5;
  if (s.includes("high") || s.includes("important")) return 7.4;
  if (s.includes("moderate") || s.includes("medium")) return 5.4;
  if (s.includes("low")) return 3;
  return 0;
}

/**
 * One published finding, as a row: every CVE identifier with the score its own
 * record publishes, then the finding, its class and its public records.
 * Uniform across the whole ledger — no row is privileged over another.
 */
function PublishedRecordRow({ d }: { d: Disclosure }) {
  return (
    <li className="grid gap-x-6 gap-y-3 border-b border-slate-800/70 px-4 py-4 transition-colors last:border-0 hover:bg-slate-900/40 md:grid-cols-[12rem_minmax(0,1fr)] md:px-5">
      <div className="flex flex-col gap-2.5">
        {cveIdsOf(d).map((id) => (
          <CveIdWithScore key={id} d={d} id={id} stacked />
        ))}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium leading-snug text-white">{d.short ?? d.title}</p>
        <p className="mt-1 font-mono text-[10px] text-slate-500">
          <span className="text-slate-400">{d.vendor}</span>
          {d.cwe && (
            <>
              <span aria-hidden="true"> · </span>
              <span className="text-red-400/90">{d.cwe}</span>
            </>
          )}
        </p>
        <div className="mt-2">
          <RecordLinks d={d} />
        </div>
      </div>
    </li>
  );
}

/** Section 01 — metrics, the published-CVE record list, and the pending-CVE pipeline. */
function DisclosureHighlights() {
  const published = DISCLOSURES.filter((d) => d.status === "CVE published");
  // Counted per identifier rather than per row. Today those numbers agree, but
  // a finding picks up a second id whenever two CNAs assign one to the same
  // report, and the heading below says so explicitly when they diverge.
  const cveIdCount = published.reduce((n, d) => n + cveIdsOf(d).length, 0);
  // One uniform row per finding, most severe first — no card is privileged over
  // another, so the section keeps scaling as the ledger grows.
  const ranked = [...published].sort(
    (a, b) =>
      severityWeight(b) - severityWeight(a) ||
      recordLinks(b).length - recordLinks(a).length,
  );
  const pending = DISCLOSURES.filter((d) => d.status === "Confirmed — CVE pending");
  const merged = DISCLOSURES.filter((d) => d.status === "Merged").length;
  const vendorsCount = new Set(DISCLOSURES.map((d) => d.vendor)).size;
  return (
    <div>
      <p className="section-eyebrow mb-3">
        <span className="text-slate-500">01 /</span> disclosure
      </p>
      <h2 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
        <ShieldAlert size={26} className="text-red-500" />
        Responsible Disclosure &amp; Research
      </h2>
      <p className="text-gray-400 mb-6 max-w-3xl">
        Original vulnerability research across widely deployed open-source infrastructure —
        responsibly disclosed, vendor-confirmed, and backed by public records.
      </p>

      {/* Summary metrics strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <MetricTile label="Disclosures" value={DISCLOSURES.length} />
        <MetricTile label="CVE Published" value={cveIdCount} accent="rose" />
        <MetricTile label="Fixes Merged" value={merged} accent="emerald" />
        <MetricTile label="Vendors" value={vendorsCount} />
      </div>

      {/* Every published finding, one row each, most severe first. The homepage
          CVE counter links here by id. */}
      {ranked.length > 0 && (
        <div id="published-cves" className="mb-8 scroll-mt-24">
          <div className="mb-3 flex flex-wrap items-center gap-x-2 font-mono text-[11px] uppercase tracking-wider text-slate-500">
            <span className="font-bold text-rose-400">{cveIdCount}</span>
            <span>published CVE {cveIdCount === 1 ? "record" : "records"}</span>
            {cveIdCount !== ranked.length && (
              <>
                <span aria-hidden="true">·</span>
                <span>{ranked.length} distinct findings</span>
              </>
            )}
          </div>
          <ul className="overflow-hidden rounded-lg border border-rose-500/20 bg-slate-950/40 backdrop-blur-sm">
            {ranked.map((d) => (
              <PublishedRecordRow key={d.title} d={d} />
            ))}
          </ul>
        </div>
      )}

      {/* CVE pipeline — vendor-confirmed, IDs pending */}
      {pending.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3 font-mono text-[11px] uppercase tracking-wider text-slate-500">
            <span className="text-amber-400 font-bold">{pending.length}</span>
            <span>in the CVE pipeline — vendor-confirmed, IDs pending</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 items-start">
            {pending.map((d) => {
              const vendor = VENDORS.find((v) => matchesVendor(v, d.vendor));
              if (!vendor) return null;
              return <PendingCveCard key={d.title} d={d} vendor={vendor} />;
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * One finding inside an expanded vendor panel. Mirrors the main record list:
 * each CVE identifier links to its record beside the score that record
 * publishes. Findings without a CVE keep the vendor's own rating.
 */
function FindingRow({ d, vendor }: { d: Disclosure; vendor: VendorInfo }) {
  const ids = cveIdsOf(d);
  const rating = ids.length === 0 && d.severity ? d.severity.split("·")[0].trim() : undefined;
  return (
    <li className="grid gap-x-5 gap-y-2 border-b border-slate-800/70 px-4 py-3.5 transition-colors last:border-0 hover:bg-slate-900/40 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
      <div className="min-w-0">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5">{statusIcon(d.status)}</span>
          <span className="text-sm font-medium leading-snug text-white">
            {d.short ?? stripVendorPrefix(d.title, vendor)}
          </span>
        </div>
        <div className="mt-2 space-y-2 pl-[1.55rem]">
          {(ids.length > 0 || d.cwe || rating) && (
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              {ids.map((id) => (
                <CveIdWithScore key={id} d={d} id={id} />
              ))}
              {(d.cwe || rating) && (
                <p className="font-mono text-[10px] text-slate-500">
                  {d.cwe && <span className="text-red-400/90">{d.cwe}</span>}
                  {d.cwe && rating && <span aria-hidden="true"> · </span>}
                  {rating && <span className="text-slate-400">{rating}</span>}
                </p>
              )}
            </div>
          )}
          <RecordLinks d={d} />
        </div>
      </div>

      <span
        className={`justify-self-start whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium md:justify-self-end ${statusBadgeClass(d.status)}`}
      >
        {d.status}
      </span>
    </li>
  );
}

function VendorStatChips({ rows }: { rows: Disclosure[] }) {
  const merged = rows.filter((d) => d.status === "Merged").length;
  const published = rows
    .filter((d) => d.status === "CVE published")
    .reduce((n, d) => n + Math.max(cveIdsOf(d).length, 1), 0);
  const pendingCves = rows.filter((d) => d.status === "Confirmed — CVE pending").length;
  const chip = "inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider whitespace-nowrap";
  return (
    <div className="flex flex-wrap gap-1.5">
      <span className={`${chip} border-slate-600/60 bg-slate-950/40 text-slate-300`}>
        {rows.length} finding{rows.length === 1 ? "" : "s"}
      </span>
      {published > 0 && (
        <span className={`${chip} border-rose-400/40 bg-rose-500/10 text-rose-300`}>
          {published} CVE{published === 1 ? "" : "s"}
        </span>
      )}
      {pendingCves > 0 && (
        <span className={`${chip} border-amber-400/40 bg-amber-500/10 text-amber-300`}>
          {pendingCves} CVE{pendingCves === 1 ? "" : "s"} pending
        </span>
      )}
      {merged > 0 && (
        <span className={`${chip} border-emerald-400/40 bg-emerald-500/10 text-emerald-300`}>
          {merged} merged
        </span>
      )}
    </div>
  );
}

function VendorCard({
  vendor,
  rows,
  open,
  onToggle,
}: {
  vendor: VendorInfo;
  rows: Disclosure[];
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      className={`group w-full h-full text-left rounded-lg border p-5 backdrop-blur-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 ${
        open
          ? "border-red-400/70 bg-slate-900/70 shadow-[0_0_30px_rgba(239,68,68,0.14)]"
          : "border-red-500/25 bg-slate-900/40 hover:border-red-500/55 hover:bg-slate-900/60"
      }`}
    >
      <div className="flex items-start gap-4">
        <VendorLogoTile vendor={vendor} />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-white font-bold leading-tight group-hover:text-red-200 transition-colors">
                {vendor.name}
              </h3>
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500 mt-0.5">
                {vendor.org}
              </p>
            </div>
            <ChevronDown
              size={18}
              aria-hidden="true"
              className={`shrink-0 mt-0.5 text-slate-500 group-hover:text-red-300 transition-transform ${open ? "rotate-180" : ""}`}
            />
          </div>
          <p className="text-sm text-slate-400 leading-relaxed mt-2">{vendor.blurb}</p>
          <div className="mt-3">
            <VendorStatChips rows={rows} />
          </div>
        </div>
      </div>
    </button>
  );
}

function VendorDetailPanel({ vendor, rows }: { vendor: VendorInfo; rows: Disclosure[] }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.3, ease: "easeInOut" }}
      className="overflow-hidden"
    >
      <div
        role="region"
        aria-label={`${vendor.name} findings`}
        className="mt-4 rounded-lg border border-red-500/30 bg-slate-950/50 backdrop-blur-sm overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-red-500/20 bg-slate-900/40">
          <VendorLogoTile vendor={vendor} size="sm" />
          <div>
            <p className="text-white font-semibold leading-tight">{vendor.name}</p>
            <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              {rows.length} finding{rows.length === 1 ? "" : "s"} · click a reference for the full record
            </p>
          </div>
        </div>
        <ul>
          {rows.map((d) => (
            <FindingRow key={d.title} d={d} vendor={vendor} />
          ))}
        </ul>
      </div>
    </motion.div>
  );
}

/** Section 02 — one interactive card per product; click to open the full body of work. */
function VendorShowcase() {
  const [openKey, setOpenKey] = useState<string | null>(null);

  const grouped = VENDORS.map((vendor) => ({
    vendor,
    rows: sortByStatus(DISCLOSURES.filter((d) => matchesVendor(vendor, d.vendor))),
  })).filter((g) => g.rows.length > 0);

  const active = grouped.find((g) => g.vendor.key === openKey) ?? null;
  const toggle = (key: string) => setOpenKey((cur) => (cur === key ? null : key));

  return (
    <div>
      <p className="section-eyebrow mb-3">
        <span className="text-slate-500">02 /</span> upstream contributions
      </p>
      <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Products I've Helped Harden</h2>
      <p className="text-gray-400 mb-6 max-w-3xl">
        Select a product to see every finding I've reported there — status, severity, and its
        public record.
      </p>

      <div className="grid md:grid-cols-2 gap-4 items-stretch">
        {grouped.map(({ vendor, rows }) => (
          <Fragment key={vendor.key}>
            <VendorCard
              vendor={vendor}
              rows={rows}
              open={openKey === vendor.key}
              onToggle={() => toggle(vendor.key)}
            />
            {/* Mobile: the panel opens right under the tapped card. */}
            <div className="md:hidden">
              <AnimatePresence initial={false}>
                {openKey === vendor.key && <VendorDetailPanel vendor={vendor} rows={rows} />}
              </AnimatePresence>
            </div>
          </Fragment>
        ))}
      </div>

      {/* Desktop: one shared panel below the card grid. */}
      <div className="hidden md:block">
        <AnimatePresence initial={false} mode="wait">
          {active && (
            <VendorDetailPanel key={active.vendor.key} vendor={active.vendor} rows={active.rows} />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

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
  { name: "SecretHound", desc: "Offline, zero-dependency loot analyzer — 300+ AD/Kerberos/ADCS detectors correlate dumps, potfiles & configs into a ranked, OSCP+-legal attack path", url: "https://github.com/Michael-JRead/Secrethound" },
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
  { group: "ad-network", tools: ["bloodhound", "impacket", "netexec", "responder"] },
  { group: "loot", tools: ["hashcat", "john"] },
  { group: "exploit", tools: ["metasploit", "pwntools", "sliver"] },
];

export default function OffensiveSecurity() {
  useEffect(() => {
    const prev = document.title;
    document.title = "Offensive Security — Michael Read";
    // Land on an anchored section when the link carries one (the homepage CVE
    // counter links to #published-cves); otherwise start at the top. Deferred a
    // frame so the lazily loaded page has laid out before measuring.
    const id = window.location.hash.slice(1);
    requestAnimationFrame(() => {
      const target = id ? document.getElementById(id) : null;
      if (target) target.scrollIntoView();
      else window.scrollTo(0, 0);
    });
    return () => {
      document.title = prev;
    };
  }, []);

  return (
    <div className="page-gradient min-h-screen flex flex-col">
      <SkipLink />
      <div className="site-grid" aria-hidden="true" />
      <div className="site-grain" aria-hidden="true" />
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="pt-16 pb-20 relative">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              {/* Breadcrumb / back */}
              <Link
                href="/"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.15em] text-slate-400 hover:text-red-300 transition-colors"
              >
                <ArrowLeft size={14} />
                cd ~/portfolio
              </Link>

              {/* Header */}
              <div className="mt-8 mb-12">
                <p className="section-eyebrow mb-3">
                  <span className="text-slate-500">//</span> research dossier
                </p>
                <h1 className="text-4xl md:text-6xl font-bold text-white tracking-tight">
                  Offensive Security
                </h1>
                <div className="section-rule mt-5" />
              </div>

              <div className="space-y-16">
                {/* Headline research: metrics, CVE hero, pipeline */}
                <DisclosureHighlights />

                {/* Interactive vendor cards */}
                <VendorShowcase />

                {/* Methodology */}
                <div>
                  <p className="section-eyebrow mb-3">
                    <span className="text-slate-500">03 /</span> methodology
                  </p>
                  <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">How I Work</h2>
                  <p className="text-gray-400 mb-6 max-w-2xl">
                    Two disciplines, two playbooks — scoped bug-bounty testing, and the
                    source-driven research that turns into upstream CVEs.
                  </p>
                  <div className="grid lg:grid-cols-2 gap-5 items-start">
                    {METHOD_TRACKS.map((track) => {
                      const Icon = track.key === "bounty" ? Bug : Code2;
                      return (
                        <div
                          key={track.key}
                          className="rounded-lg border border-red-500/25 bg-slate-900/40 backdrop-blur-sm p-5 md:p-6"
                        >
                          <div className="flex items-start gap-3 mb-5 pb-4 border-b border-red-500/15">
                            <div className="w-10 h-10 shrink-0 rounded-lg border border-red-500/30 bg-slate-950/70 flex items-center justify-center text-red-400">
                              <Icon size={18} aria-hidden="true" />
                            </div>
                            <div>
                              <h3 className="text-white font-bold leading-tight">{track.label}</h3>
                              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500 mt-0.5">
                                {track.sub}
                              </p>
                              <p className="font-mono text-[10px] text-red-300/80 mt-1.5">{track.frameworks}</p>
                            </div>
                          </div>
                          <ol className="space-y-4">
                            {track.steps.map((step, i) => (
                              <li key={step.name} className="flex gap-3.5">
                                <span className="font-mono text-sm text-red-500 font-bold shrink-0 tabular-nums mt-0.5">
                                  {String(i + 1).padStart(2, "0")}
                                </span>
                                <div>
                                  <h4 className="text-sm font-semibold text-white leading-snug">{step.name}</h4>
                                  <p className="text-[13px] text-gray-400 mt-1 leading-relaxed">{step.desc}</p>
                                </div>
                              </li>
                            ))}
                          </ol>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Toolchain */}
                <div>
                  <p className="section-eyebrow mb-3">
                    <span className="text-slate-500">04 /</span> toolchain
                  </p>
                  <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">Arsenal</h2>
                  <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    {/* Authored */}
                    <div className="lg:col-span-2">
                      <div className="flex items-center gap-2 mb-3 text-red-300">
                        <Hammer size={16} />
                        <span className="font-mono text-xs uppercase tracking-widest">authored</span>
                      </div>
                      <div className="space-y-3">
                        {AUTHORED.map((tool) => (
                          <a
                            key={tool.name}
                            href={tool.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group block p-4 rounded-lg border border-red-500/30 bg-slate-900/40 backdrop-blur-sm hover:border-red-500/60 hover:bg-slate-900/60 transition-all"
                          >
                            <div className="flex items-center gap-2">
                              <Boxes size={16} className="text-red-400" />
                              <span className="font-mono font-semibold text-white group-hover:text-red-300 transition-colors">{tool.name}</span>
                              <ExternalLink size={12} className="text-slate-500 ml-auto" />
                            </div>
                            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{tool.desc}</p>
                          </a>
                        ))}
                      </div>
                      {/* Contributed — the repo and the merged contribution are separate links */}
                      <div className="flex items-center gap-2 mt-6 mb-3 text-red-300">
                        <GitPullRequest size={16} />
                        <span className="font-mono text-xs uppercase tracking-widest">contributed</span>
                      </div>
                      <div className="space-y-3">
                        {CONTRIBUTED.map((tool) => (
                          <div
                            key={tool.name}
                            className="p-4 rounded-lg border border-red-500/30 bg-slate-900/40 backdrop-blur-sm"
                          >
                            <a
                              href={tool.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group flex items-center gap-2"
                            >
                              <Boxes size={16} className="text-red-400" />
                              <span className="font-mono font-semibold text-white group-hover:text-red-300 transition-colors">{tool.name}</span>
                              <ExternalLink size={12} className="text-slate-500 ml-auto" />
                            </a>
                            <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{tool.desc}</p>
                            <a
                              href={tool.contribution.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-300/90 hover:text-emerald-200 transition-colors"
                            >
                              <GitPullRequest size={12} aria-hidden="true" />
                              {tool.contribution.label}
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                    {/* Operated */}
                    <div className="lg:col-span-3">
                      <div className="flex items-center gap-2 mb-3 text-slate-300">
                        <Wrench size={16} />
                        <span className="font-mono text-xs uppercase tracking-widest">operated</span>
                      </div>
                      <div className="relative scanlines rounded-lg overflow-hidden border border-red-500/40 bg-slate-950/80 backdrop-blur-sm p-6 font-mono text-sm">
                        {OPERATED.map((row, i) => (
                          <div key={row.group} className="flex flex-wrap items-baseline gap-x-2 gap-y-1 py-1">
                            <span className="text-slate-600">{i === OPERATED.length - 1 ? "└──" : "├──"}</span>
                            <span className="text-red-400 w-28">{row.group}/</span>
                            <span className="text-slate-300">{row.tools.join("  ·  ")}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* See also: Hack The Box */}
                <div className="rounded-lg border border-red-500/25 bg-slate-900/30 backdrop-blur-sm p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <HackTheBoxIcon size={24} className="text-red-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500 mb-1">
                        See also
                      </p>
                      <p className="text-white font-medium">Hack The Box — live rank, stats, and machine walkthroughs</p>
                    </div>
                  </div>
                  <Link
                    href="/hackthebox"
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-lg border border-red-500/40 text-red-300 hover:bg-red-500/10 hover:border-red-400/70 hover:text-red-200 transition-colors font-mono text-xs uppercase tracking-wider whitespace-nowrap"
                  >
                    Open HTB dossier
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>

              {/* CTA */}
              <div className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-4">
                <a
                  href={SITE_META.social.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-8 py-3 rounded-lg bg-red-600 text-white font-semibold transition-all hover:bg-red-500 shadow-lg shadow-red-600/40"
                >
                  View GitHub
                  <ExternalLink size={16} />
                </a>
                <Link
                  href="/"
                  className="glass-readable-button inline-flex items-center gap-2 px-8 py-3 rounded-lg transition-all font-semibold hover:bg-red-500"
                >
                  <ArrowLeft size={18} />
                  Back to Portfolio
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
