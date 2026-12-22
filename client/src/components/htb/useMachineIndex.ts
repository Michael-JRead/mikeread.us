// The write-up index's state, shared by the lattice in the masthead and the list,
// and kept in the address: ?diff= ?os= ?q= ?sort=, and #slug for a row.

import { useMemo, useReducer } from "react";
import { flushSync } from "react-dom";
import {
  listReducer,
  newList,
  toggled,
  type ListAction,
  type ListState,
} from "@/components/dossier/listState";
import { useQueryString } from "@/components/dossier/useQueryString";
import { arriveAt, useHash } from "@/lib/arrival";
import {
  BY_SYSTEM,
  DIFFICULTIES,
  NO_FILTERS,
  ROWS,
  SORTS,
  filterRows,
  hasFilters,
  sortRows,
  type Difficulty,
  type Machine,
  type MachineFilters,
  type SortKey,
} from "./machines";

interface IndexState extends ListState, MachineFilters {
  sort: SortKey;
}

type IndexAction =
  | ListAction
  | { type: "toggleDiff"; diff: Difficulty }
  | { type: "toggleOs"; os: Machine["os"] }
  | { type: "setSort"; sort: SortKey }
  | { type: "clearFilters" }
  | { type: "arrive"; row: string; hidden: boolean };

const DEFAULT_SORT: SortKey = "difficulty";

function reducer(state: IndexState, action: IndexAction): IndexState {
  switch (action.type) {
    case "toggleDiff":
      return { ...state, diff: toggled(DIFFICULTIES, state.diff, action.diff) };
    case "toggleOs":
      return { ...state, os: state.os === action.os ? null : action.os };
    case "setSort":
      return { ...state, sort: action.sort };
    case "clearFilters":
      return { ...state, ...NO_FILTERS };
    case "arrive":
      return {
        ...state,
        ...(action.hidden && NO_FILTERS),
        showAllRows: true,
        arrival: action.row,
      };
    default:
      return listReducer(state, action);
  }
}

/** The state an address asks for. What it does not know, it ignores. */
function fromQuery(): IndexState {
  const state = { ...newList(), ...NO_FILTERS, sort: DEFAULT_SORT };
  if (typeof window === "undefined") return state;
  const params = new URLSearchParams(location.search);
  const levels = params.get("diff")?.toLowerCase().split(",") ?? [];
  const os = params.get("os")?.toLowerCase();
  const sort = params.get("sort");
  return {
    ...state,
    diff: DIFFICULTIES.filter(d => levels.includes(d.toLowerCase())),
    os: BY_SYSTEM.find(({ key }) => key.toLowerCase() === os)?.key ?? null,
    q: params.get("q")?.slice(0, 200) ?? "",
    sort: SORTS.find(([key]) => key === sort)?.[0] ?? DEFAULT_SORT,
  };
}

/**
 * Points this entry of the browser's history at a row. Called before leaving for
 * its write-up, so that Back returns to the same filters and to that row.
 */
export function rememberRow(slug: string) {
  const { pathname, search } = location;
  history.replaceState(history.state, "", `${pathname}${search}#${slug}`);
}

export function useMachineIndex() {
  const [state, dispatch] = useReducer(reducer, undefined, fromQuery);
  const { diff, os, q, sort } = state;
  const rows = useMemo(
    () => sortRows(filterRows({ diff, os, q }), sort),
    [diff, os, q, sort]
  );
  const filtered = hasFilters(state);

  useQueryString(
    {
      diff: diff.join(",").toLowerCase(),
      os: os?.toLowerCase() ?? "",
      q: q.trim(),
      sort: sort === DEFAULT_SORT ? "" : sort,
    },
    filtered
  );

  // #slug clears the filters only if they hide the row, and does not open it.
  useHash(slug => {
    const isRow = (w: Machine) => w.slug === slug;
    if (!ROWS.some(isRow)) return;
    flushSync(() =>
      dispatch({ type: "arrive", row: slug, hidden: !rows.some(isRow) })
    );
    arriveAt(document.getElementById(slug)!);
  });

  return { state, dispatch, rows, filtered };
}

export type IndexApi = ReturnType<typeof useMachineIndex>;
