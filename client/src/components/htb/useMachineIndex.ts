// Index state: one reducer, synced to the query string (replaceState, defaults
// omitted) and to the hash (#walkthroughs, #challenges, #{slug}). Modelled on
// offsec/useLedgerState.ts.

import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
import { flushSync } from "react-dom";
import {
  DEFAULT_SORT,
  ROWS,
  SORT_KEYS,
  diffCounts,
  filterRows,
  hasFilters,
  osCounts,
  sortRows,
  type Difficulty,
  type Machine,
  type SortKey,
} from "./machines";

export interface IndexState {
  diff: Difficulty[];
  os: string | null;
  q: string;
  sort: SortKey;
  open: Set<string>;
  showAllRows: boolean;
  /** Slug that a deep link just landed on (drives the one-off highlight). */
  arrival: string | null;
}

export type IndexAction =
  | { type: "toggleDiff"; diff: Difficulty }
  | { type: "toggleOs"; os: string }
  | { type: "setQ"; q: string }
  | { type: "setSort"; sort: SortKey }
  | { type: "toggleRow"; slug: string }
  | { type: "setRowOpen"; slug: string; open: boolean }
  | { type: "showAll" }
  | { type: "clearFilters" }
  | { type: "arriveAtIndex" }
  | { type: "arriveAtMachine"; slug: string }
  | { type: "clearArrival" };

const NO_FILTERS = {
  diff: [] as Difficulty[],
  os: null,
  q: "",
  sort: DEFAULT_SORT,
};

function reducer(state: IndexState, action: IndexAction): IndexState {
  switch (action.type) {
    case "toggleDiff": {
      const on = state.diff.includes(action.diff);
      return {
        ...state,
        diff: diffCounts
          .map(c => c.key)
          .filter(d => (d === action.diff ? !on : state.diff.includes(d))),
      };
    }
    case "toggleOs":
      return { ...state, os: state.os === action.os ? null : action.os };
    case "setQ":
      return { ...state, q: action.q };
    case "setSort":
      return { ...state, sort: action.sort };
    case "toggleRow": {
      const open = new Set(state.open);
      if (!open.delete(action.slug)) open.add(action.slug);
      return { ...state, open };
    }
    case "setRowOpen": {
      if (state.open.has(action.slug) === action.open) return state;
      const open = new Set(state.open);
      if (action.open) open.add(action.slug);
      else open.delete(action.slug);
      return { ...state, open };
    }
    case "showAll":
      return { ...state, showAllRows: true };
    case "clearFilters":
      // Also restores the default sort, so the URL returns to /hackthebox.
      return { ...state, ...NO_FILTERS };
    case "arriveAtIndex":
      return { ...state, ...NO_FILTERS, arrival: null };
    case "arriveAtMachine":
      return { ...state, showAllRows: true, arrival: action.slug };
    case "clearArrival":
      return state.arrival === null ? state : { ...state, arrival: null };
  }
}

/** Initial state from the query string; unknown keys and values are ignored. */
function fromQuery(): IndexState {
  const state: IndexState = {
    ...NO_FILTERS,
    open: new Set(),
    showAllRows: false,
    arrival: null,
  };
  if (typeof window === "undefined") return state;
  const p = new URLSearchParams(window.location.search);
  const diffs = (p.get("diff") ?? "").toLowerCase().split(",");
  const os = (p.get("os") ?? "").toLowerCase();
  const sort = p.get("sort");
  return {
    ...state,
    diff: diffCounts
      .map(c => c.key)
      .filter(d => diffs.includes(d.toLowerCase())),
    os: osCounts.find(c => c.key.toLowerCase() === os)?.key ?? null,
    q: (p.get("q") ?? "").slice(0, 200),
    sort: SORT_KEYS.find(k => k === sort) ?? DEFAULT_SORT,
  };
}

function urlFor(
  s: Pick<IndexState, "diff" | "os" | "q" | "sort">,
  hash: string
): string {
  const p = new URLSearchParams();
  if (s.diff.length) p.set("diff", s.diff.map(d => d.toLowerCase()).join(","));
  if (s.os) p.set("os", s.os.toLowerCase());
  if (s.q.trim()) p.set("q", s.q.trim());
  if (s.sort !== DEFAULT_SORT) p.set("sort", s.sort);
  const qs = p.toString().replace(/%2C/g, ",");
  return `${window.location.pathname}${qs ? `?${qs}` : ""}${hash}`;
}

const linkedBy = (hash: string) => (w: Machine) => hash === `#${w.slug}`;

// The site sets scroll-behavior: smooth, so every scroll here says otherwise.
export const instant = "instant" as ScrollBehavior;

/** Scroll the index section under the navbar and move focus to its heading. */
export function goToIndex() {
  document
    .getElementById("walkthroughs")
    ?.scrollIntoView({ block: "start", behavior: instant });
  document.getElementById("index-heading")?.focus({ preventScroll: true });
}

/** Move focus to the index heading (used when the control that had focus unmounts). */
export function focusIndexHeading() {
  requestAnimationFrame(() => {
    const heading = document.getElementById("index-heading");
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "nearest", behavior: instant });
  });
}

/** Bring a row into view, clear of the navbar and toolbar, and focus its name link. */
export function focusRow(slug: string, block: ScrollLogicalPosition) {
  const row = document.getElementById(slug);
  row?.scrollIntoView({ block, behavior: instant });
  row
    ?.querySelector<HTMLAnchorElement>("a[href]")
    ?.focus({ preventScroll: true });
}

/**
 * Point the current history entry at a row before leaving for its write-up, so
 * Back returns to the same filters and lands on that row.
 */
export function rememberRow(slug: string) {
  const { pathname, search } = window.location;
  window.history.replaceState(
    window.history.state,
    "",
    `${pathname}${search}#${slug}`
  );
}

export function useMachineIndex() {
  const [state, dispatch] = useReducer(reducer, undefined, fromQuery);

  const { diff, os, q, sort } = state;
  const rows = useMemo(
    () => sortRows(filterRows(ROWS, { diff, os, q }), sort),
    [diff, os, q, sort]
  );
  const filtered = hasFilters(state);

  // --- query string -------------------------------------------------------
  const writtenQ = useRef(q);
  /** Set once the hash the page was opened with has been handled. */
  const landed = useRef(false);
  useEffect(() => {
    const write = () => {
      writtenQ.current = q;
      const { pathname, search, hash } = window.location;
      // A row hash goes once the filters hide that row: on reload it would win
      // over them and clear them.
      const stale =
        landed.current &&
        ROWS.some(linkedBy(hash)) &&
        !rows.some(linkedBy(hash));
      const next = urlFor({ diff, os, q, sort }, stale ? "" : hash);
      if (next !== `${pathname}${search}${hash}`)
        window.history.replaceState(window.history.state, "", next);
    };
    // Typing is debounced; clearing the search is not.
    if (q !== writtenQ.current && q !== "") {
      const t = window.setTimeout(write, 250);
      return () => window.clearTimeout(t);
    }
    write();
  }, [diff, os, q, sort, rows]);

  // --- arrivals -----------------------------------------------------------
  /** Reset to the default index, scroll to it and focus its heading. */
  const arriveAtIndex = useCallback(() => {
    // A row hash left by an earlier arrival would bring a reload back to that row.
    const { pathname, search, hash } = window.location;
    if (ROWS.some(linkedBy(hash)))
      window.history.replaceState(
        window.history.state,
        "",
        `${pathname}${search}`
      );
    flushSync(() => dispatch({ type: "arriveAtIndex" }));
    goToIndex();
  }, []);

  const rowsRef = useRef(rows);
  useEffect(() => {
    rowsRef.current = rows;
  }, [rows]);

  /** Show the row for `slug`, dropping the filters only if they hide it. */
  const arriveAtMachine = useCallback((slug: string) => {
    flushSync(() => {
      if (!rowsRef.current.some(w => w.slug === slug))
        dispatch({ type: "clearFilters" });
      dispatch({ type: "arriveAtMachine", slug });
    });
    requestAnimationFrame(() => focusRow(slug, "start"));
  }, []);

  useEffect(() => {
    const handle = (initial: boolean) => {
      let id = window.location.hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        /* keep the raw hash */
      }
      if (id === "walkthroughs") return goToIndex();
      if (id === "challenges") {
        document
          .getElementById(id)
          ?.scrollIntoView({ block: "start", behavior: instant });
        return;
      }
      if (ROWS.some(w => w.slug === id)) return arriveAtMachine(id);
      if (initial) window.scrollTo({ top: 0, behavior: instant });
    };
    const raf = requestAnimationFrame(() => {
      landed.current = true;
      handle(true);
    });
    const onHash = () => handle(false);
    window.addEventListener("hashchange", onHash);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", onHash);
    };
  }, [arriveAtMachine]);

  return { state, dispatch, rows, filtered, arriveAtIndex };
}

export type IndexApi = ReturnType<typeof useMachineIndex>;
