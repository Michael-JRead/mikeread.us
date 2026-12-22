// The ledger's state, shared by the lattice in the masthead and the list, and
// kept in the address: ?sev= ?vendor= ?sort= ?q=, and #CVE-YYYY-N for a row.

import { useMemo, useReducer } from "react";
import { flushSync } from "react-dom";
import { FINDINGS } from "virtual:cve-ledger";
import {
  listReducer,
  newList,
  toggled,
  type ListAction,
  type ListState,
} from "@/components/dossier/listState";
import { useQueryString } from "@/components/dossier/useQueryString";
import { BANDS, cveIdsOf, type Band } from "@/data/cve";
import { arriveAt, useHash } from "@/lib/arrival";
import {
  BY_BAND,
  BY_PRODUCT,
  NO_FILTERS,
  SORTS,
  filterRows,
  hasFilters,
  sortRows,
  type LedgerFilters,
  type SortKey,
} from "./ledger";

interface LedgerState extends ListState, LedgerFilters {
  sort: SortKey;
}

type LedgerAction =
  | ListAction
  | { type: "toggleSev"; band: Band }
  | { type: "setVendor"; key: string | null }
  | { type: "setSort"; sort: SortKey }
  | { type: "clearFilters" }
  | { type: "arrive"; row: string };

const DEFAULT_SORT: SortKey = "severity";

function reducer(state: LedgerState, action: LedgerAction): LedgerState {
  switch (action.type) {
    case "toggleSev":
      return { ...state, sev: toggled(BANDS, state.sev, action.band) };
    case "setVendor":
      return { ...state, vendorKey: action.key };
    case "setSort":
      return { ...state, sort: action.sort };
    case "clearFilters":
      return { ...state, ...NO_FILTERS };
    case "arrive":
      return {
        ...state,
        ...NO_FILTERS,
        showAllRows: true,
        open: new Set(state.open).add(action.row),
        arrival: action.row,
      };
    default:
      return listReducer(state, action);
  }
}

/** The state an address asks for. What it does not know, it ignores. */
function fromQuery(): LedgerState {
  const state = { ...newList(), ...NO_FILTERS, sort: DEFAULT_SORT };
  if (typeof window === "undefined") return state;
  const params = new URLSearchParams(location.search);
  const bands = params.get("sev")?.toLowerCase().split(",") ?? [];
  const product = params.get("vendor")?.toLowerCase();
  const sort = params.get("sort");
  return {
    ...state,
    sev: BY_BAND.map(b => b.key).filter(b => bands.includes(b.toLowerCase())),
    vendorKey:
      BY_PRODUCT.find(({ vendor }) => vendor.key === product)?.vendor.key ??
      null,
    q: params.get("q")?.slice(0, 200) ?? "",
    sort: SORTS.find(([key]) => key === sort)?.[0] ?? DEFAULT_SORT,
  };
}

export function useLedgerState() {
  const [state, dispatch] = useReducer(reducer, undefined, fromQuery);
  const { sev, vendorKey, q, sort } = state;
  const rows = useMemo(
    () => sortRows(filterRows({ sev, vendorKey, q }), sort),
    [sev, vendorKey, q, sort]
  );
  const filtered = hasFilters(state);

  useQueryString(
    {
      sev: sev.join(",").toLowerCase(),
      vendor: vendorKey ?? "",
      sort: sort === DEFAULT_SORT ? "" : sort,
      q: q.trim(),
    },
    filtered
  );

  // #CVE-YYYY-N clears every filter and opens the row that carries the ID.
  useHash(id => {
    const row = FINDINGS.find(d => cveIdsOf(d).includes(id));
    if (!row) return;
    flushSync(() => dispatch({ type: "arrive", row: row.ref }));
    arriveAt(document.getElementById(id)!);
  });

  return { state, dispatch, rows, filtered };
}

export type LedgerApi = ReturnType<typeof useLedgerState>;
