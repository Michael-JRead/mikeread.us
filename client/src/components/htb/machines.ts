// Pure derivations for the /hackthebox write-up index. No state here: every
// count, filter and ordering on the page is computed from WALKTHROUGH_SUMMARIES.

import { createElement } from "react";
import type { ReactNode } from "react";
import {
  WALKTHROUGH_SUMMARIES,
  type WalkthroughSummary,
} from "@/data/walkthroughs/summaries";

export type Machine = WalkthroughSummary;
export type Difficulty = Machine["difficulty"];
export type SortKey = "difficulty" | "retired" | "name";

/** Every write-up, in source order (most recently retired first). */
export const ROWS: Machine[] = WALKTHROUGH_SUMMARIES;

export const urlOf = (w: Machine) => `/hackthebox/walkthroughs/${w.slug}`;

/** Bar, chip and default sort order, hardest first. */
export const DIFFS: Difficulty[] = ["Insane", "Hard", "Medium", "Easy"];
export const SORT_KEYS: SortKey[] = ["difficulty", "retired", "name"];
export const DEFAULT_SORT: SortKey = "difficulty";

/** Above this many unfiltered rows the index condenses its tail into one-line entries. */
export const TAIL_THRESHOLD = 48;
/** Full rows kept above the condensed tail; never more than the threshold, so the tail is never empty. */
export const TAIL_HEAD = Math.min(36, TAIL_THRESHOLD);

// The two tone maps repeat the CVE ledger's severity literals (offsec/ledger.ts)
// instead of importing them, so this route never pulls the disclosure data.
export const DIFF_TONE: Record<Difficulty, string> = {
  Insane: "border-red-500/50 bg-red-500/15 text-red-200",
  Hard: "border-orange-400/40 bg-orange-500/10 text-orange-200",
  Medium: "border-amber-400/35 bg-amber-500/10 text-amber-200",
  Easy: "border-slate-600/60 bg-slate-800/50 text-slate-300",
};
export const DIFF_SOLID: Record<Difficulty, string> = {
  Insane: "bg-red-500",
  Hard: "bg-orange-400",
  Medium: "bg-amber-400",
  Easy: "bg-slate-500",
};

// ---------------------------------------------------------------------------
// Counts (always over the full list, never the filtered one)

export interface Count<T extends string> {
  key: T;
  count: number;
}

/** Difficulties with at least one write-up, hardest first. */
export const diffCounts: Count<Difficulty>[] = DIFFS.map(key => ({
  key,
  count: ROWS.filter(w => w.difficulty === key).length,
})).filter(c => c.count > 0);

const OS_ORDER: Machine["os"][] = ["Linux", "Windows", "Other"];

/** Operating systems with at least one write-up. */
export const osCounts: Count<Machine["os"]>[] = OS_ORDER.map(key => ({
  key,
  count: ROWS.filter(w => w.os === key).length,
})).filter(c => c.count > 0);

// ---------------------------------------------------------------------------
// Search and filters

const stripTicks = (s: string) => s.replace(/`/g, "");
const haystacks = new WeakMap<Machine, string>();

/** Everything a row or its detail panel prints, lower-cased, without backticks. */
export function haystack(w: Machine): string {
  const hit = haystacks.get(w);
  if (hit !== undefined) return hit;
  const text = stripTicks(
    [w.name, w.os, w.difficulty, w.retired, ...w.tags, w.summary, ...w.bullets]
      .join(" ")
      .toLowerCase()
  );
  haystacks.set(w, text);
  return text;
}

export interface MachineFilters {
  diff: Difficulty[];
  os: string | null;
  q: string;
}

export function hasFilters(f: MachineFilters): boolean {
  return f.diff.length > 0 || f.os !== null || f.q.trim() !== "";
}

/** Difficulties OR'd, then AND the OS, then AND every search term. Keeps source order. */
export function filterRows(all: Machine[], f: MachineFilters): Machine[] {
  const terms = stripTicks(f.q).toLowerCase().split(/\s+/).filter(Boolean);
  return all.filter(
    w =>
      (f.diff.length === 0 || f.diff.includes(w.difficulty)) &&
      (f.os === null || w.os === f.os) &&
      terms.every(t => haystack(w).includes(t))
  );
}

/**
 * Sorted copy of `rows`, which arrive in source order. Array.prototype.sort is
 * stable, so newest-retired-first is kept inside each difficulty. "retired" is
 * the source order itself: some dates are year-only and are never parsed.
 */
export function sortRows(rows: Machine[], sort: SortKey): Machine[] {
  const out = [...rows];
  if (sort === "difficulty")
    return out.sort(
      (a, b) => DIFFS.indexOf(a.difficulty) - DIFFS.indexOf(b.difficulty)
    );
  if (sort === "name") return out.sort((a, b) => a.name.localeCompare(b.name));
  return out;
}

// ---------------------------------------------------------------------------
// Copy

/** Text with `backticked` fragments as <code>; an unbalanced string is printed as it is. */
export function inlineCode(text: string): ReactNode {
  const parts = text.split("`");
  if (parts.length === 1 || parts.length % 2 === 0) return text;
  return parts.map((part, i) =>
    i % 2 === 0
      ? part
      : createElement(
          "code",
          {
            key: i,
            className:
              "rounded bg-white/[0.06] px-1 font-mono text-[0.92em] text-slate-100",
          },
          part
        )
  );
}
