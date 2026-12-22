// Pure derivations for the /hackthebox write-up index: every count, filter and
// order on the page comes from WALKTHROUGH_SUMMARIES.

import { latticeCols, type LatticeModel } from "@/data/lattice";
import {
  WALKTHROUGH_SUMMARIES,
  type WalkthroughSummary,
} from "@/data/walkthroughs/summaries";

export type Machine = WalkthroughSummary;
export type Difficulty = Machine["difficulty"];
export type SortKey = "difficulty" | "retired" | "name";

/** Every write-up, the most recently retired machine first. */
export const ROWS: Machine[] = WALKTHROUGH_SUMMARIES;

/** Hardest first. */
export const DIFFICULTIES: Difficulty[] = ["Insane", "Hard", "Medium", "Easy"];
const SYSTEMS: Machine["os"][] = ["Linux", "Windows", "Other"];

export const SORTS: [SortKey, string][] = [
  ["difficulty", "Difficulty, hardest first"],
  ["retired", "Retired, newest first"],
  ["name", "Machine, A to Z"],
];

/** Above this many unfiltered rows the index only names the last ones. */
export const TAIL_THRESHOLD = 48;
/** Full rows kept above those. */
export const TAIL_HEAD = 36;

/** The operating systems that occur, with their write-ups counted. */
export const BY_SYSTEM = SYSTEMS.map(key => ({
  key,
  count: ROWS.filter(w => w.os === key).length,
})).filter(({ count }) => count > 0);

const LEVEL_ROWS = DIFFICULTIES.map(key => ({
  key,
  label: key,
  blocks: ROWS.filter(w => w.difficulty === key).map(w => w.slug),
})).filter(({ blocks }) => blocks.length > 0);

/** The index as a picture: one square per write-up, one row per difficulty. */
export const LEVELS: LatticeModel = {
  cols: latticeCols(LEVEL_ROWS, 12, 18),
  rows: LEVEL_ROWS,
  summary: `${ROWS.length} write-ups by difficulty, one block each: ${LEVEL_ROWS.map(
    ({ label, blocks }) => `${label} ${blocks.length}`
  ).join(", ")}.`,
};

// ---------------------------------------------------------------------------
// Search and filters

const searchable = (text: string) => text.toLowerCase().replaceAll("`", "");

/** Everything a row prints, open or closed. */
const TEXT = new Map(
  ROWS.map(w => {
    const text = [w.name, w.os, w.difficulty, w.retired, w.summary];
    return [w, searchable([...text, ...w.tags, ...w.bullets].join(" "))];
  })
);

export interface MachineFilters {
  diff: Difficulty[];
  os: Machine["os"] | null;
  q: string;
}

export const NO_FILTERS: MachineFilters = { diff: [], os: null, q: "" };

export const hasFilters = ({ diff, os, q }: MachineFilters) =>
  diff.length > 0 || os !== null || q.trim() !== "";

/** The rows that match every filter, in the order of the data. */
export function filterRows({ diff, os, q }: MachineFilters) {
  const terms = searchable(q).split(/\s+/);
  return ROWS.filter(
    w =>
      (diff.length === 0 || diff.includes(w.difficulty)) &&
      (os === null || w.os === os) &&
      terms.every(term => TEXT.get(w)!.includes(term))
  );
}

/**
 * A sorted copy. Rows that are equal keep the order they came in, so a
 * difficulty has its newest first. "retired" is the order of the data itself:
 * some of its dates are only a year.
 */
export function sortRows(rows: Machine[], sort: SortKey) {
  const level = (w: Machine) => DIFFICULTIES.indexOf(w.difficulty);
  const orders = {
    difficulty: (a, b) => level(a) - level(b),
    retired: () => 0,
    name: (a, b) => a.name.localeCompare(b.name),
  } satisfies Record<SortKey, (a: Machine, b: Machine) => number>;
  return [...rows].sort(orders[sort]);
}
