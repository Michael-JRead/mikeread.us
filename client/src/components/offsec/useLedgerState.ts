// Ledger state: one reducer shared by the summary band and the ledger section,
// synced to the query string (replaceState, defaults omitted) and to the hash
// (#published-cves, #CVE-YYYY-N, #methodology, #arsenal).

import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import type { RefObject } from "react";
import { flushSync } from "react-dom";
import { DISCLOSURES, cveIdsOf } from "@/data/offsec";
import {
  BANDS,
  PUBLISHED,
  SORT_KEYS,
  filterRows,
  hasFilters,
  sortRows,
  summarize,
  vendorCounts,
  type Band,
  type SortKey,
} from "./ledger";

export interface LedgerState {
  sev: Band[];
  vendorKey: string | null;
  q: string;
  sort: SortKey;
  open: Set<string>;
  showAllRows: boolean;
  railOpen: boolean;
  /** CVE ID that a deep link just landed on (drives the one-off highlight). */
  arrival: string | null;
}

export type LedgerAction =
  | { type: "toggleSev"; band: Band }
  | { type: "setVendor"; key: string | null }
  | { type: "toggleVendor"; key: string }
  | { type: "setQ"; q: string }
  | { type: "setSort"; sort: SortKey }
  | { type: "toggleRow"; key: string }
  | { type: "setRowOpen"; key: string; open: boolean }
  | { type: "showAll" }
  | { type: "toggleRail" }
  | { type: "clearFilters" }
  | { type: "arriveAtLedger" }
  | { type: "arriveAtCve"; id: string; key: string }
  | { type: "clearArrival" };

const DEFAULTS: LedgerState = {
  sev: [],
  vendorKey: null,
  q: "",
  sort: "severity",
  open: new Set(),
  showAllRows: false,
  railOpen: false,
  arrival: null,
};

// Static data: derived once per module load.
export const SUMMARY = summarize(DISCLOSURES);
export const RAIL = vendorCounts(DISCLOSURES);
const PUBLISHED_IDS = new Set(PUBLISHED.flatMap(cveIdsOf));

function reducer(state: LedgerState, action: LedgerAction): LedgerState {
  switch (action.type) {
    case "toggleSev": {
      const sev = state.sev.includes(action.band)
        ? state.sev.filter(b => b !== action.band)
        : BANDS.filter(b => b === action.band || state.sev.includes(b));
      return { ...state, sev };
    }
    case "setVendor":
      return { ...state, vendorKey: action.key };
    case "toggleVendor":
      return {
        ...state,
        vendorKey: state.vendorKey === action.key ? null : action.key,
      };
    case "setQ":
      return { ...state, q: action.q };
    case "setSort":
      return { ...state, sort: action.sort };
    case "toggleRow": {
      const open = new Set(state.open);
      if (open.has(action.key)) open.delete(action.key);
      else open.add(action.key);
      return { ...state, open };
    }
    case "setRowOpen": {
      if (state.open.has(action.key) === action.open) return state;
      const open = new Set(state.open);
      if (action.open) open.add(action.key);
      else open.delete(action.key);
      return { ...state, open };
    }
    case "showAll":
      return { ...state, showAllRows: true };
    case "toggleRail":
      return { ...state, railOpen: !state.railOpen };
    case "clearFilters":
      // Also restores the default sort, so the URL returns to /offensive-security.
      return { ...state, sev: [], vendorKey: null, q: "", sort: "severity" };
    case "arriveAtLedger":
      return {
        ...state,
        sev: [],
        vendorKey: null,
        q: "",
        sort: "severity",
        arrival: null,
      };
    case "arriveAtCve": {
      const open = new Set(state.open);
      open.add(action.key);
      return {
        ...state,
        sev: [],
        vendorKey: null,
        q: "",
        showAllRows: true,
        open,
        arrival: action.id,
      };
    }
    case "clearArrival":
      return state.arrival === null ? state : { ...state, arrival: null };
  }
}

/** Initial state from the query string; unknown keys and values are ignored (?scope included). */
function fromQuery(): LedgerState {
  if (typeof window === "undefined") return DEFAULTS;
  const p = new URLSearchParams(window.location.search);
  const sevParam = (p.get("sev") ?? "").toLowerCase().split(",");
  const sev = BANDS.filter(
    b => SUMMARY.perBand[b].ids > 0 && sevParam.includes(b.toLowerCase())
  );
  const vendorParam = p.get("vendor");
  const vendorKey = RAIL.some(c => c.vendor.key === vendorParam)
    ? vendorParam
    : null;
  const sortParam = p.get("sort");
  const sort =
    SORT_KEYS.find(k => k !== "severity" && k === sortParam) ?? "severity";
  const q = (p.get("q") ?? "").slice(0, 200);
  return { ...DEFAULTS, open: new Set(), sev, vendorKey, sort, q };
}

function urlFor(
  s: Pick<LedgerState, "sev" | "vendorKey" | "sort" | "q">
): string {
  const p = new URLSearchParams();
  if (s.sev.length) p.set("sev", s.sev.map(b => b.toLowerCase()).join(","));
  if (s.vendorKey) p.set("vendor", s.vendorKey);
  if (s.sort !== "severity") p.set("sort", s.sort);
  if (s.q.trim()) p.set("q", s.q.trim());
  const qs = p.toString().replace(/%2C/g, ",");
  return `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
}

const instant = "instant" as ScrollBehavior;

export function useLedgerState() {
  const [state, dispatch] = useReducer(reducer, undefined, fromQuery);

  const { sev, vendorKey, q, sort } = state;
  const rows = useMemo(
    () => sortRows(filterRows(PUBLISHED, { sev, vendorKey, q }), sort, RAIL),
    [sev, vendorKey, q, sort]
  );
  const filtered = hasFilters(state);

  // --- query string -------------------------------------------------------
  const writtenQ = useRef(state.q);
  useEffect(() => {
    const write = () => {
      const next = urlFor({ sev, vendorKey, sort, q });
      const cur = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (next !== cur)
        window.history.replaceState(window.history.state, "", next);
    };
    if (q !== writtenQ.current) {
      const t = window.setTimeout(() => {
        writtenQ.current = q;
        write();
      }, 250);
      return () => window.clearTimeout(t);
    }
    write();
  }, [sev, vendorKey, sort, q]);

  // --- arrivals -----------------------------------------------------------
  /** Reset to the default ledger and scroll its section under the navbar. */
  const arriveAtLedger = useCallback(() => {
    flushSync(() => dispatch({ type: "arriveAtLedger" }));
    document
      .getElementById("published-cves")
      ?.scrollIntoView({ block: "start", behavior: instant });
  }, []);

  /** Clear filters, open the row carrying `id`, scroll its ID line into view and focus its link. */
  const arriveAtCve = useCallback((id: string) => {
    const d = PUBLISHED.find(r => cveIdsOf(r).includes(id));
    if (!d) return false;
    flushSync(() => dispatch({ type: "arriveAtCve", id, key: cveIdsOf(d)[0] }));
    requestAnimationFrame(() => {
      const line = document.getElementById(id);
      if (!line) return;
      line.scrollIntoView({ block: "start", behavior: instant });
      line
        .querySelector<HTMLAnchorElement>("a[href]")
        ?.focus({ preventScroll: true });
    });
    return true;
  }, []);

  useEffect(() => {
    const handle = (initial: boolean) => {
      let id = window.location.hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        /* keep the raw hash */
      }
      if (id === "published-cves") return arriveAtLedger();
      if (/^CVE-\d{4}-\d+$/.test(id) && PUBLISHED_IDS.has(id)) {
        arriveAtCve(id);
        return;
      }
      if (id === "methodology" || id === "arsenal") {
        document
          .getElementById(id)
          ?.scrollIntoView({ block: "start", behavior: instant });
        return;
      }
      if (initial) window.scrollTo({ top: 0, behavior: instant });
    };
    const raf = requestAnimationFrame(() => handle(true));
    const onHash = () => handle(false);
    window.addEventListener("hashchange", onHash);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", onHash);
    };
  }, [arriveAtLedger, arriveAtCve]);

  return { state, dispatch, rows, filtered, arriveAtLedger };
}

export type LedgerApi = ReturnType<typeof useLedgerState>;

/**
 * Measures the site navbar (Navbar.tsx is not edited) into --offsec-nav-h on the
 * page root, so the sticky toolbar and scroll margins clear it at every width.
 */
export function useNavHeight(rootRef: RefObject<HTMLElement | null>): number {
  const [h, setH] = useState(66);
  useEffect(() => {
    const root = rootRef.current;
    const nav = document.querySelector("nav");
    if (!root || !nav) return;
    const set = () => {
      const px = Math.round(nav.getBoundingClientRect().height) || 66;
      root.style.setProperty("--offsec-nav-h", `${px}px`);
      setH(px);
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(nav);
    return () => ro.disconnect();
  }, [rootRef]);
  return h;
}

/** Move focus to the ledger heading (used when the control that had focus unmounts). */
export function focusLedgerHeading() {
  requestAnimationFrame(() =>
    document.getElementById("ledger-heading")?.focus()
  );
}
