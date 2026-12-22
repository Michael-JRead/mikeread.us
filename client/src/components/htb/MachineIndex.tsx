// Section 01 (#walkthroughs): every retired-machine write-up as one dense row,
// with difficulty and OS chips, search and sort. Twin of offsec/Ledger.tsx.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Dispatch, ReactNode } from "react";
import { flushSync } from "react-dom";
import { ArrowUp, Search, X } from "lucide-react";
import {
  CONTROL,
  FOCUS_RING,
  ICON,
  ROW_SCROLL_MT,
  SECTION_SCROLL_MT,
  SELECTED,
  plural,
} from "@/components/dossier/shared";
import { useMediaQuery } from "@/lib/media";
import {
  DIFF_SOLID,
  ROWS,
  SORT_KEYS,
  TAIL_HEAD,
  TAIL_THRESHOLD,
  diffCounts,
  osCounts,
  type Difficulty,
  type Machine,
  type SortKey,
} from "./machines";
import {
  DifficultyPill,
  INDEX_COLS,
  MachineLink,
  MachineRow,
} from "./MachineRow";
import {
  focusIndexHeading,
  focusRow,
  goToIndex,
  instant,
  type IndexAction,
  type IndexApi,
  type IndexState,
} from "./useMachineIndex";

const MONO_LABEL = "font-mono text-[11px] uppercase text-slate-400";

const writeUps = (n: number) => plural(n, "write-up", "write-ups");

// ---------------------------------------------------------------------------
// DifficultyFilter: the difficulty mix as a bar, whose legend is the filter,
// plus the OS chips. Counts are over all write-ups, whatever is filtered.

function FilterChip({
  word,
  count,
  pressed,
  swatch,
  className = "",
  onClick,
}: {
  word: string;
  count: number;
  pressed: boolean;
  swatch?: string;
  className?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={`${word}, ${writeUps(count)}`}
      onClick={onClick}
      className={`inline-flex h-11 items-center gap-2 rounded-md border px-2.5 font-mono text-xs transition-colors duration-[120ms] lg:h-9 ${pressed ? SELECTED : CONTROL} ${SECTION_SCROLL_MT} ${FOCUS_RING} ${className}`}
    >
      {swatch && (
        <span
          aria-hidden="true"
          className={`h-2 w-2 shrink-0 rounded-sm ${swatch}`}
        />
      )}
      {word}
      <span className="tabular-nums text-white">{count}</span>
    </button>
  );
}

function DifficultyFilter({
  diff,
  os,
  dispatch,
}: {
  diff: Difficulty[];
  os: string | null;
  dispatch: Dispatch<IndexAction>;
}) {
  return (
    <div role="group" aria-label="Filter write-ups" className="mt-5">
      <p className={`${MONO_LABEL} tracking-[0.16em]`}>Difficulty</p>
      <div
        aria-hidden="true"
        className="mt-2 flex h-2.5 gap-px overflow-hidden rounded-sm"
      >
        {diffCounts.map(({ key, count }) => (
          <div
            key={key}
            className={`min-w-[6px] transition-opacity duration-[120ms] motion-reduce:transition-none ${DIFF_SOLID[key]} ${diff.length > 0 && !diff.includes(key) ? "opacity-35" : ""}`}
            style={{ flexGrow: count, flexBasis: 0 }}
          />
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        {diffCounts.map(({ key, count }) => (
          <FilterChip
            key={key}
            word={key}
            count={count}
            pressed={diff.includes(key)}
            swatch={DIFF_SOLID[key]}
            onClick={() => dispatch({ type: "toggleDiff", diff: key })}
          />
        ))}
        <span
          aria-hidden="true"
          className="hidden h-5 w-px bg-slate-700 sm:block"
        />
        {osCounts.map(({ key, count }, i) => (
          <FilterChip
            key={key}
            word={key}
            count={count}
            pressed={os === key}
            className={i === 0 ? "col-start-1" : ""}
            onClick={() => dispatch({ type: "toggleOs", os: key })}
          />
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// IndexToolbar: sticky search + sort.

const SORT_LABELS: Record<SortKey, [long: string, short: string]> = {
  difficulty: ["Difficulty, hardest first", "Difficulty"],
  retired: ["Retired, newest first", "Retired"],
  name: ["Machine, A to Z", "Machine"],
};

function IndexToolbar({
  q,
  sort,
  navH,
  dispatch,
}: {
  q: string;
  sort: SortKey;
  navH: number;
  dispatch: Dispatch<IndexAction>;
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
      // The root extends far below the viewport, so a jump scroll across the
      // navbar line (deep link, End key) still fires the callback.
      { rootMargin: `-${navH + 1}px 0px 100000px 0px`, threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [navH]);

  // Searching from deep in the list shortens it, which would leave the reader
  // past its end with this toolbar gone; return to the top of the results.
  const lastQ = useRef(q);
  useLayoutEffect(() => {
    if (lastQ.current === q) return;
    lastQ.current = q;
    const el = sentinel.current;
    if (el && el.getBoundingClientRect().top < navH)
      el.scrollIntoView({ block: "start", behavior: instant });
  }, [q, navH]);

  return (
    <>
      <div
        ref={sentinel}
        aria-hidden="true"
        className="h-px scroll-mt-[var(--offsec-nav-h,66px)]"
      />
      <div
        role="search"
        aria-label="Filter the write-ups"
        // Stuck: an opaque surface with a square top, so rows passing beneath
        // it never show through.
        className={`sticky top-[var(--offsec-nav-h,66px)] z-30 mt-3 flex h-12 items-center gap-2 rounded-lg border px-2 transition-[border-color,box-shadow] duration-150 max-lg:h-[52px] print:static [@media(max-height:600px)]:static ${
          stuck
            ? "rounded-t-none border-red-500/40 bg-[#16080a] shadow-lg shadow-black/50"
            : "border-red-500/25 bg-[#16080a]/95 backdrop-blur-md"
        }`}
      >
        <div className="relative min-w-0 flex-1 lg:w-96 lg:flex-none">
          <Search
            size={ICON.lg}
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            id="index-q"
            type="search"
            aria-label="Search write-ups"
            autoComplete="off"
            spellCheck={false}
            value={q}
            placeholder={
              isLg ? "Search machine, technique, CVE" : "Search write-ups"
            }
            onChange={e => dispatch({ type: "setQ", q: e.target.value })}
            onKeyDown={e => {
              if (e.key === "Escape" && q) {
                e.preventDefault();
                dispatch({ type: "setQ", q: "" });
              }
            }}
            className={`h-11 w-full rounded-md border border-slate-600 bg-slate-950/70 pl-8 pr-2 text-base text-white placeholder:text-slate-400 focus-visible:border-red-400 lg:h-9 lg:text-sm ${SECTION_SCROLL_MT} ${FOCUS_RING}`}
          />
        </div>
        <div className="hidden lg:block lg:flex-1" />
        <select
          id="index-sort"
          aria-label="Sort write-ups"
          value={sort}
          onChange={e =>
            dispatch({ type: "setSort", sort: e.target.value as SortKey })
          }
          className={`h-11 shrink-0 rounded-md border border-slate-600 bg-slate-950/70 px-2 font-mono text-xs text-slate-200 lg:h-9 ${SECTION_SCROLL_MT} ${FOCUS_RING}`}
        >
          {SORT_KEYS.map(k => (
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
// FilterTokens and EmptyState. Both unmount the control that was used, so focus
// moves to the index heading.

function FilterTokens({
  state,
  dispatch,
}: {
  state: IndexState;
  dispatch: Dispatch<IndexAction>;
}) {
  const { diff, os } = state;
  const q = state.q.trim();
  const tokens: { label: string; action: IndexAction }[] = diff.map(d => ({
    label: d,
    action: { type: "toggleDiff", diff: d },
  }));
  if (os) tokens.push({ label: os, action: { type: "toggleOs", os } });
  if (q)
    tokens.push({ label: `\u201c${q}\u201d`, action: { type: "setQ", q: "" } });
  const run = (action: IndexAction) => {
    dispatch(action);
    focusIndexHeading();
  };
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      {tokens.map(({ label, action }) => (
        <span
          key={`${action.type}-${label}`}
          className="inline-flex min-h-11 max-w-full items-center gap-1 rounded border border-red-400/50 bg-red-500/10 pl-2.5 font-mono text-[11px] text-red-100 lg:min-h-9"
        >
          <span className="min-w-0 py-1 [overflow-wrap:anywhere]">{label}</span>
          <button
            type="button"
            aria-label={`Remove filter: ${label}`}
            onClick={() => run(action)}
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded hover:bg-red-500/20 lg:h-8 lg:w-8 ${ROW_SCROLL_MT} ${FOCUS_RING}`}
          >
            <X size={ICON.md} aria-hidden="true" />
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={() => run({ type: "clearFilters" })}
        className={`min-h-11 rounded px-2 font-mono text-[11px] text-slate-300 underline underline-offset-2 hover:text-white lg:min-h-9 ${ROW_SCROLL_MT} ${FOCUS_RING}`}
      >
        Clear filters
      </button>
    </div>
  );
}

function EmptyState({ dispatch }: { dispatch: Dispatch<IndexAction> }) {
  return (
    <div className="mt-3 rounded-lg border border-slate-700 bg-slate-950/40 px-4 py-8 text-center">
      <p className="text-sm text-white">No write-ups match these filters.</p>
      <button
        type="button"
        onClick={() => {
          dispatch({ type: "clearFilters" });
          focusIndexHeading();
        }}
        className={`mt-4 h-11 rounded-md border px-4 text-sm ${CONTROL} ${ROW_SCROLL_MT} ${FOCUS_RING}`}
      >
        Clear filters
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// List pieces

function ColumnHeaders() {
  return (
    <div
      aria-hidden="true"
      className={`hidden gap-x-4 px-4 pb-2 pt-4 tracking-[0.14em] lg:grid ${MONO_LABEL} ${INDEX_COLS}`}
    >
      <span>Difficulty · Machine</span>
      <span>Summary</span>
      <span className="whitespace-nowrap">OS · Retired</span>
      <span className="justify-self-end">Chain</span>
    </div>
  );
}

/** One line per write-up past TAIL_HEAD. Only used above TAIL_THRESHOLD rows. */
function CondensedTail({
  rows,
  dispatch,
}: {
  rows: Machine[];
  dispatch: Dispatch<IndexAction>;
}) {
  const showAll = () => {
    flushSync(() => dispatch({ type: "showAll" }));
    focusRow(rows[0].slug, "nearest");
  };
  return (
    <div className="mt-4 rounded-lg border border-slate-700/70 bg-slate-950/30 px-3 py-3 lg:px-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={`${MONO_LABEL} tracking-[0.14em]`}>
          More write-ups, in the same order
        </p>
        <button
          type="button"
          onClick={showAll}
          className={`h-11 rounded-md border px-3 font-mono text-xs ${CONTROL} ${ROW_SCROLL_MT} ${FOCUS_RING}`}
        >
          Show all as rows
        </button>
      </div>
      <ul className="mt-2 grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map(w => (
          <li
            key={w.slug}
            className="flex min-h-11 flex-wrap items-center gap-x-2.5 lg:min-h-9"
          >
            <DifficultyPill w={w} />
            <MachineLink w={w} />
            <span className="font-mono text-[11px] text-slate-400">
              {w.os} · {w.retired}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Index section

export function MachineIndex({
  api,
  navH,
  reduced,
}: {
  api: IndexApi;
  navH: number;
  reduced: boolean;
}) {
  const { state, dispatch, rows, filtered } = api;
  const tailActive =
    !filtered && rows.length > TAIL_THRESHOLD && !state.showAllRows;
  const headRows = tailActive ? rows.slice(0, TAIL_HEAD) : rows;

  let body: ReactNode;
  if (ROWS.length === 0) {
    body = (
      <p className="mt-2 text-sm text-slate-300">
        No write-ups published yet. Only retired machines are documented.
      </p>
    );
  } else {
    body = (
      <>
        <p className="mt-2 text-sm text-slate-300">
          Only retired machines are documented, per Hack The Box policy.
        </p>
        <DifficultyFilter diff={state.diff} os={state.os} dispatch={dispatch} />
        <IndexToolbar
          q={state.q}
          sort={state.sort}
          navH={navH}
          dispatch={dispatch}
        />
        {filtered && <FilterTokens state={state} dispatch={dispatch} />}
        {rows.length === 0 ? (
          <EmptyState dispatch={dispatch} />
        ) : (
          <>
            <ColumnHeaders />
            <ul className="rounded-lg border border-slate-700/70 bg-slate-950/30 max-lg:mt-3">
              {headRows.map(w => (
                <MachineRow
                  key={w.slug}
                  w={w}
                  open={state.open.has(w.slug)}
                  arrived={state.arrival === w.slug}
                  reduced={reduced}
                  dispatch={dispatch}
                />
              ))}
            </ul>
            {tailActive && (
              <CondensedTail rows={rows.slice(TAIL_HEAD)} dispatch={dispatch} />
            )}
          </>
        )}
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={goToIndex}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-sm font-mono text-xs text-slate-300 hover:text-white lg:min-h-6 ${ROW_SCROLL_MT} ${FOCUS_RING}`}
          >
            Back to top of index
            <ArrowUp size={ICON.md} aria-hidden="true" />
          </button>
        </div>
      </>
    );
  }

  return (
    <section
      id="walkthroughs"
      aria-labelledby="index-heading"
      className={`mt-12 ${SECTION_SCROLL_MT}`}
    >
      <p className="section-eyebrow">
        <span className="text-slate-400">01 /</span> write-ups
      </p>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2
          id="index-heading"
          tabIndex={-1}
          className={`mt-1 text-xl font-bold text-white focus:outline-none md:text-2xl ${SECTION_SCROLL_MT}`}
        >
          Retired machine write-ups
        </h2>
        {/* The one live region. Unfiltered, the band above already shows the
            total, so it is visible only while a filter is on. */}
        <p
          role="status"
          aria-live="polite"
          className={
            filtered
              ? "font-mono text-xs tabular-nums text-slate-300"
              : "sr-only"
          }
        >
          {filtered
            ? `${rows.length} of ${writeUps(ROWS.length)}`
            : `Showing all ${writeUps(ROWS.length)}`}
        </p>
      </div>
      {body}
    </section>
  );
}
