// The CVE ledger section (#published-cves) and the severity distribution used by
// the summary band. CVE-only: every row is a finding whose status is "CVE published".

import { useEffect, useRef, useState } from "react";
import type { Dispatch, ReactNode } from "react";
import { flushSync } from "react-dom";
import { Search, X } from "lucide-react";
import {
  cveIdsOf,
  matchesVendor,
  type Disclosure,
  type VendorInfo,
} from "@/data/offsec";
import {
  BANDS,
  BAND_SOLID,
  ICON,
  PUBLISHED,
  RAIL_COLLAPSED,
  TAIL_HEAD,
  TAIL_THRESHOLD,
  idCountOf,
  plural,
  rowKey,
  vendorOf,
  type Band,
  type LedgerSummary,
  type SortKey,
  type VendorCount,
} from "./ledger";
import {
  RAIL,
  SUMMARY,
  focusLedgerHeading,
  type LedgerAction,
  type LedgerApi,
  type LedgerState,
} from "./useLedgerState";
import {
  FOCUS_RING,
  IdLine,
  LEDGER_COLS,
  LedgerRow,
  VendorMark,
} from "./LedgerRow";

const SELECTED = "border-red-400/70 bg-red-500/10 text-white";
const CONTROL =
  "border-slate-600 bg-slate-950/50 text-slate-200 hover:border-slate-400";

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return matches;
}

function idsAndFindings(ids: number, findings: number): string {
  return ids === findings
    ? plural(ids, "CVE ID", "CVE IDs")
    : `${plural(ids, "CVE ID", "CVE IDs")} · ${plural(findings, "finding", "findings")}`;
}

/** Result summary: totals when unfiltered, "{shown} of {total} findings · {ids} CVE IDs" when filtered. */
export function resultSummary(rows: Disclosure[], filtered: boolean): string {
  if (!filtered)
    return idsAndFindings(SUMMARY.cveIdCount, SUMMARY.cveFindingCount);
  return `${rows.length} of ${plural(SUMMARY.cveFindingCount, "finding", "findings")} · ${plural(idCountOf(rows), "CVE ID", "CVE IDs")}`;
}

// ---------------------------------------------------------------------------
// SeverityDistribution (rendered in the summary band; its legend is the severity filter)

const HATCH =
  "repeating-linear-gradient(135deg, rgb(2 6 23 / 0.65) 0 2px, transparent 2px 5px)";

export function SeverityDistribution({
  summary,
  sev,
  onToggle,
}: {
  summary: LedgerSummary;
  sev: Band[];
  onToggle: (band: Band) => void;
}) {
  const { perBand, cveIdCount } = summary;
  const bands = BANDS.filter(b => perBand[b].ids > 0);
  const anyWordOnly = bands.some(b => perBand[b].wordOnly > 0);
  return (
    <div role="group" aria-labelledby="sev-label" className="min-w-0">
      <p
        id="sev-label"
        className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-400"
      >
        Severity, per CVE ID
      </p>
      <div
        aria-hidden="true"
        className="mt-2 flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full"
      >
        {bands.map(b => {
          const { ids, wordOnly } = perBand[b];
          return (
            <div
              key={b}
              className={`flex min-w-2 transition-opacity duration-[120ms] ${sev.length > 0 && !sev.includes(b) ? "opacity-35" : ""}`}
              style={{ flexGrow: ids, flexBasis: 0 }}
            >
              {ids - wordOnly > 0 && (
                <div
                  className={BAND_SOLID[b]}
                  style={{ flexGrow: ids - wordOnly, flexBasis: 0 }}
                />
              )}
              {wordOnly > 0 && (
                <div
                  className={BAND_SOLID[b]}
                  style={{
                    flexGrow: wordOnly,
                    flexBasis: 0,
                    backgroundImage: HATCH,
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {bands.map(b => {
          const pressed = sev.includes(b);
          return (
            <button
              key={b}
              type="button"
              aria-pressed={pressed}
              aria-label={`${b}, ${plural(perBand[b].ids, "CVE ID", "CVE IDs")}`}
              onClick={() => onToggle(b)}
              className={`inline-flex h-11 items-center gap-2 rounded-md border px-2.5 font-mono text-xs transition-colors duration-[120ms] sm:h-9 ${pressed ? SELECTED : CONTROL} ${FOCUS_RING}`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 shrink-0 rounded-sm ${BAND_SOLID[b]}`}
              />
              {b}
              <span className="tabular-nums text-white">{perBand[b].ids}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs leading-relaxed text-slate-400">
        Each CVE ID is counted by the score on its own record.
        {anyWordOnly &&
          " Hatched: no CVSS on the record, so the vendor's word rating sets the band."}
      </p>
      <p className="sr-only">
        {`${plural(cveIdCount, "CVE ID", "CVE IDs")}: ${bands.map(b => `${perBand[b].ids} ${b.toLowerCase()}`).join(", ")}.`}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// VendorRail: single-select product filter.

function RailToggle({
  open,
  total,
  onToggle,
  className,
}: {
  open: boolean;
  total: number;
  onToggle: () => void;
  className: string;
}) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls="vendor-rail"
      onClick={onToggle}
      className={`h-9 shrink-0 items-center rounded-md border border-dashed border-slate-600 px-2.5 font-mono text-xs text-slate-300 hover:border-slate-400 hover:text-white ${FOCUS_RING} ${className}`}
    >
      {open ? "Show fewer" : `All ${total} products`}
    </button>
  );
}

function VendorRail({
  rail,
  vendorKey,
  railOpen,
  dispatch,
}: {
  rail: VendorCount[];
  vendorKey: string | null;
  railOpen: boolean;
  dispatch: Dispatch<LedgerAction>;
}) {
  const needsToggle = rail.length > RAIL_COLLAPSED;
  let list = rail;
  // Collapsed at md+: a selected product beyond the first chips takes the last visible slot.
  if (!railOpen && needsToggle && vendorKey) {
    const i = rail.findIndex(c => c.vendor.key === vendorKey);
    if (i >= RAIL_COLLAPSED) {
      list = [
        ...rail.slice(0, RAIL_COLLAPSED - 1),
        rail[i],
        ...rail
          .slice(RAIL_COLLAPSED - 1)
          .filter(c => c.vendor.key !== vendorKey),
      ];
    }
  }
  const toggle = () => dispatch({ type: "toggleRail" });
  return (
    <div role="group" aria-label="Filter by product" className="mt-4">
      <div className="relative">
        <div
          id="vendor-rail"
          className={
            railOpen
              ? "flex flex-wrap gap-1.5 py-1"
              : "-mx-4 flex snap-x gap-1.5 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 print:mx-0 print:flex-wrap print:overflow-visible print:px-0 [&::-webkit-scrollbar]:hidden"
          }
        >
          {list.map(({ vendor, count }, i) => {
            const pressed = vendor.key === vendorKey;
            return (
              <button
                key={vendor.key}
                type="button"
                aria-pressed={pressed}
                aria-label={`${vendor.name}, ${plural(count, "finding", "findings")}`}
                onClick={() =>
                  dispatch({ type: "toggleVendor", key: vendor.key })
                }
                className={`inline-flex h-9 shrink-0 snap-start items-center gap-2 rounded-md border pl-1.5 pr-2.5 text-[13px] transition-colors duration-[120ms] ${pressed ? SELECTED : CONTROL} ${FOCUS_RING} ${
                  !railOpen && needsToggle && i >= RAIL_COLLAPSED
                    ? "md:hidden"
                    : ""
                }`}
              >
                <VendorMark vendor={vendor} size={22} />
                <span className="whitespace-nowrap">{vendor.name}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${pressed ? "text-red-200" : "text-slate-400"}`}
                >
                  {count}
                </span>
              </button>
            );
          })}
          {needsToggle && (
            <RailToggle
              open={railOpen}
              total={rail.length}
              onToggle={toggle}
              className="hidden md:inline-flex"
            />
          )}
        </div>
        {!railOpen && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -right-4 w-8 bg-gradient-to-l from-[#16080a] to-transparent md:hidden"
          />
        )}
      </div>
      {needsToggle && (
        <RailToggle
          open={railOpen}
          total={rail.length}
          onToggle={toggle}
          className="mt-2 inline-flex md:hidden"
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// LedgerToolbar: sticky search + sort.

const SORT_LABELS: Record<SortKey, [long: string, short: string]> = {
  severity: ["Severity, high to low", "Severity"],
  product: ["Product", "Product"],
  id: ["CVE ID, highest number first", "CVE ID"],
};

function LedgerToolbar({
  q,
  sort,
  navH,
  dispatch,
}: {
  q: string;
  sort: SortKey;
  navH: number;
  dispatch: Dispatch<LedgerAction>;
}) {
  const isLg = useMediaQuery("(min-width: 1024px)");
  const sentinel = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) =>
        setStuck(
          !e.isIntersecting &&
            e.boundingClientRect.top < navH + 1 &&
            !window.matchMedia("(max-height: 600px)").matches
        ),
      // The root extends far below the viewport, so "below the navbar line"
      // always counts as intersecting and a jump scroll across it (deep link,
      // End key, scrollbar drag) still fires the callback.
      { rootMargin: `-${navH + 1}px 0px 100000px 0px`, threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [navH]);

  return (
    <>
      <div ref={sentinel} aria-hidden="true" className="h-px" />
      <div
        role="search"
        aria-label="Filter the ledger"
        // Stuck: an opaque surface with a square top, so rows passing beneath
        // it never show through.
        className={`sticky top-[var(--offsec-nav-h,66px)] z-30 mt-3 flex h-12 items-center gap-2 rounded-lg border px-2 transition-[border-color,box-shadow] duration-150 max-lg:h-[52px] print:static [@media(max-height:600px)]:static ${
          stuck
            ? "rounded-t-none border-red-500/40 bg-[#16080a] shadow-lg shadow-black/50"
            : "border-red-500/25 bg-[#16080a]/95 backdrop-blur-md"
        }`}
      >
        <label className="sr-only" htmlFor="ledger-q">
          Search the ledger
        </label>
        <div className="relative min-w-0 flex-1 lg:w-96 lg:flex-none">
          <Search
            size={ICON.lg}
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            id="ledger-q"
            type="search"
            autoComplete="off"
            spellCheck={false}
            value={q}
            placeholder={
              isLg ? "Search CVE ID, product, CWE, keyword" : "Search CVEs"
            }
            onChange={e => dispatch({ type: "setQ", q: e.target.value })}
            onKeyDown={e => {
              if (e.key === "Escape" && q) {
                e.preventDefault();
                dispatch({ type: "setQ", q: "" });
              }
            }}
            className={`h-10 w-full rounded-md border border-slate-600 bg-slate-950/70 pl-8 pr-2 text-base text-white placeholder:text-slate-400 focus-visible:border-red-400 lg:h-9 lg:text-sm ${FOCUS_RING}`}
          />
        </div>
        <div className="hidden lg:block lg:flex-1" />
        <label className="sr-only" htmlFor="ledger-sort">
          Sort
        </label>
        <select
          id="ledger-sort"
          value={sort}
          onChange={e =>
            dispatch({ type: "setSort", sort: e.target.value as SortKey })
          }
          className={`h-10 shrink-0 rounded-md border border-slate-600 bg-slate-950/70 px-2 font-mono text-xs text-slate-200 lg:h-9 ${FOCUS_RING}`}
        >
          {(Object.keys(SORT_LABELS) as SortKey[]).map(k => (
            <option key={k} value={k} className="bg-slate-950">
              {SORT_LABELS[k][isLg ? 0 : 1]}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// FilterTokens and VendorContextHeader

function FilterTokens({
  state,
  dispatch,
}: {
  state: LedgerState;
  dispatch: Dispatch<LedgerAction>;
}) {
  const tokens: { id: string; label: string; remove: () => void }[] = [
    ...state.sev.map(b => ({
      id: `sev-${b}`,
      label: b as string,
      remove: () => dispatch({ type: "toggleSev", band: b }),
    })),
  ];
  if (state.vendorKey) {
    const v = RAIL.find(c => c.vendor.key === state.vendorKey)?.vendor;
    if (v)
      tokens.push({
        id: "vendor",
        label: v.name,
        remove: () => dispatch({ type: "setVendor", key: null }),
      });
  }
  if (state.q.trim())
    tokens.push({
      id: "q",
      label: `"${state.q.trim()}"`,
      remove: () => dispatch({ type: "setQ", q: "" }),
    });
  if (tokens.length === 0) return null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      {tokens.map(t => (
        <span
          key={t.id}
          className="inline-flex h-7 max-w-full items-center gap-1 rounded border border-red-400/50 bg-red-500/10 pl-2 pr-1 font-mono text-[11px] text-red-100"
        >
          <span className="min-w-0 truncate">{t.label}</span>
          <button
            type="button"
            aria-label={`Remove filter: ${t.label}`}
            onClick={() => {
              t.remove();
              focusLedgerHeading();
            }}
            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded hover:bg-red-500/20 ${FOCUS_RING}`}
          >
            <X size={ICON.md} aria-hidden="true" />
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={() => {
          dispatch({ type: "clearFilters" });
          focusLedgerHeading();
        }}
        className={`h-7 rounded px-2 font-mono text-[11px] text-slate-300 underline underline-offset-2 hover:text-white ${FOCUS_RING}`}
      >
        Clear filters
      </button>
    </div>
  );
}

/** Name, org, blurb and the product's total; the token above is its clear control. */
function VendorContextHeader({ vendor }: { vendor: VendorInfo }) {
  const rows = PUBLISHED.filter(d => matchesVendor(vendor, d.vendor));
  return (
    <div className="mt-3 flex items-start gap-3 rounded-lg border border-red-500/25 bg-slate-900/40 px-4 py-3">
      <VendorMark vendor={vendor} size={36} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 leading-tight">
          <span className="font-semibold text-white">{vendor.name}</span>
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            {vendor.org}
          </span>
          <span className="whitespace-nowrap font-mono text-[11px] tabular-nums text-slate-400">
            <span aria-hidden="true" className="mr-2">
              ·
            </span>
            {idsAndFindings(idCountOf(rows), rows.length)} in total
          </span>
        </p>
        <p className="mt-1 text-sm text-slate-300">{vendor.blurb}</p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// List pieces

function VendorGroupHeading({
  vendor,
  count,
}: {
  vendor: VendorInfo;
  count: number;
}) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-0.5 border-b border-white/[0.07] bg-slate-900/60 px-4 py-2 first:rounded-t-lg">
      <VendorMark vendor={vendor} size={22} />
      <h3 className="text-sm font-semibold text-white">{vendor.name}</h3>
      <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
        {vendor.org}
      </span>
      <span className="ml-auto font-mono text-[11px] tabular-nums text-slate-300">
        {plural(count, "finding", "findings")}
      </span>
    </li>
  );
}

function CondensedTail({
  rows,
  total,
  dispatch,
}: {
  rows: Disclosure[];
  total: number;
  dispatch: Dispatch<LedgerAction>;
}) {
  const tailIds = idCountOf(rows);
  const showAll = () => {
    const first = cveIdsOf(rows[0])[0];
    flushSync(() => dispatch({ type: "showAll" }));
    if (first)
      document
        .getElementById(first)
        ?.querySelector<HTMLAnchorElement>("a[href]")
        ?.focus();
  };
  return (
    <div className="mt-4 rounded-lg border border-red-500/20 bg-slate-950/40 px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
          {plural(tailIds, "more CVE ID", "more CVE IDs")}, in the same order
        </p>
        <button
          type="button"
          onClick={showAll}
          className={`h-8 rounded border border-slate-600 px-3 font-mono text-xs text-slate-200 hover:border-slate-400 hover:text-white ${FOCUS_RING}`}
        >
          Show all {total} as rows
        </button>
      </div>
      <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 md:grid-cols-2 lg:grid-cols-3">
        {rows.flatMap(d =>
          cveIdsOf(d).map(id => <IdLine key={id} d={d} id={id} />)
        )}
      </div>
    </div>
  );
}

function EmptyState({ dispatch }: { dispatch: Dispatch<LedgerAction> }) {
  return (
    <div className="mt-3 rounded-lg border border-slate-700 bg-slate-950/40 px-4 py-8 text-center">
      <p className="text-sm text-white">No findings match these filters.</p>
      <button
        type="button"
        onClick={() => {
          dispatch({ type: "clearFilters" });
          focusLedgerHeading();
        }}
        className={`mt-4 h-9 rounded-md border border-slate-600 px-3 text-sm text-slate-100 hover:border-slate-400 ${FOCUS_RING}`}
      >
        Clear filters
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Ledger section

export function Ledger({
  api,
  navH,
  reduced,
}: {
  api: LedgerApi;
  navH: number;
  reduced: boolean;
}) {
  const { state, dispatch, rows, filtered } = api;
  const tailActive =
    !filtered && rows.length > TAIL_THRESHOLD && !state.showAllRows;
  const headRows = tailActive ? rows.slice(0, TAIL_HEAD) : rows;
  const tailRows = tailActive ? rows.slice(TAIL_HEAD) : [];
  const summaryText = resultSummary(rows, filtered);
  const selectedVendor = state.vendorKey
    ? RAIL.find(c => c.vendor.key === state.vendorKey)?.vendor
    : undefined;
  const grouped = state.sort === "product" && !state.vendorKey;

  const items: ReactNode[] = [];
  let lastGroup: string | undefined;
  for (const d of headRows) {
    if (grouped) {
      const v = vendorOf(d);
      if (v && v.key !== lastGroup) {
        lastGroup = v.key;
        items.push(
          <VendorGroupHeading
            key={`group-${v.key}`}
            vendor={v}
            count={headRows.filter(r => matchesVendor(v, r.vendor)).length}
          />
        );
      }
    }
    const key = rowKey(d);
    items.push(
      <LedgerRow
        key={key}
        d={d}
        open={state.open.has(key)}
        arriving={state.arrival !== null && cveIdsOf(d).includes(state.arrival)}
        reduced={reduced}
        dispatch={dispatch}
      />
    );
  }

  return (
    <section
      id="published-cves"
      aria-labelledby="ledger-heading"
      className="mt-12 scroll-mt-[calc(var(--offsec-nav-h,66px)+1rem)]"
    >
      <div className="flex flex-col gap-y-1 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-x-6">
        <div>
          <p className="section-eyebrow">
            <span className="text-slate-400">01 /</span> cve ledger
          </p>
          <h2
            id="ledger-heading"
            tabIndex={-1}
            className="mt-1 scroll-mt-[calc(var(--offsec-nav-h,66px)+1rem)] text-xl font-bold text-white focus:outline-none md:text-2xl"
          >
            Published CVEs
          </h2>
        </div>
        {/* The one live region. Unfiltered, the summary band above already
            shows these totals, so it is visible only while a filter is on. */}
        <p
          role="status"
          aria-live="polite"
          className={
            filtered ? "font-mono text-xs tabular-nums text-slate-300" : "sr-only"
          }
        >
          {summaryText}
        </p>
      </div>

      <VendorRail
        rail={RAIL}
        vendorKey={state.vendorKey}
        railOpen={state.railOpen}
        dispatch={dispatch}
      />
      <LedgerToolbar
        q={state.q}
        sort={state.sort}
        navH={navH}
        dispatch={dispatch}
      />
      <FilterTokens state={state} dispatch={dispatch} />
      {selectedVendor && (
        <VendorContextHeader vendor={selectedVendor} />
      )}

      {rows.length > 0 ? (
        <>
          <div
            aria-hidden="true"
            className={`mt-4 hidden gap-x-4 px-4 pb-2 font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400 lg:grid ${LEDGER_COLS}`}
          >
            <span>Score · CVE ID</span>
            <span>Finding</span>
            <span>
              Product<span className="xl:hidden"> · CWE</span>
            </span>
            <span className="hidden xl:block">CWE</span>
            <span className="justify-self-end whitespace-nowrap">Records</span>
          </div>
          <ul className="mt-3 rounded-lg border border-red-500/20 bg-slate-950/40 lg:mt-0">
            {items}
          </ul>
          {tailActive && (
            <CondensedTail
              rows={tailRows}
              total={rows.length}
              dispatch={dispatch}
            />
          )}
        </>
      ) : (
        <EmptyState dispatch={dispatch} />
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-400">
        {rows.length > 0 && <p className="tabular-nums">{summaryText}</p>}
        <a
          href="#published-cves"
          onClick={e => {
            e.preventDefault();
            document
              .getElementById("published-cves")
              ?.scrollIntoView({ block: "start" });
            document
              .getElementById("ledger-heading")
              ?.focus({ preventScroll: true });
          }}
          className={`ml-auto inline-flex min-h-6 items-center rounded-sm text-slate-300 underline underline-offset-2 hover:text-white ${FOCUS_RING}`}
        >
          Back to top of ledger
        </a>
      </div>
    </section>
  );
}
