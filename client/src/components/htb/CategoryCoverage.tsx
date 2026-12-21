// Section 02 (#challenges): solved/total for every challenge category in the
// snapshot. Nothing is keyed by category name, so new ones appear by themselves.

import { ExternalLink } from "lucide-react";
import { SITE_META } from "@/data/siteContent";
import {
  FOCUS_RING,
  ICON,
  SECTION_SCROLL_MT,
  TOUCH_HIT,
  newTab,
} from "@/components/dossier/shared";
import type { ChallengeCategory } from "@/lib/htb";
import type { SnapshotStatus } from "./useHtbSnapshot";

// The placeholders fill the same rows as 16 to 18 categories do.
const PLACEHOLDERS = Array.from({ length: 18 }, (_, i) => i);
// Padding, not margin: a margin is dropped at a column break, which would make
// the panel's height depend on how full the last column is.
const ITEM = "break-inside-avoid pb-3.5";
const NAME_LINE = "flex min-h-5 justify-between gap-2 leading-5";
const TRACK = "mt-1.5 h-[3px] rounded-full bg-slate-800";

/** Most solved first; zero-solved categories land last. A missing count is 0, as in the sync script. */
function ranked(categories: ChallengeCategory[]): ChallengeCategory[] {
  return categories
    .map(c => ({ ...c, solved: c.solved ?? 0, total: c.total ?? 0 }))
    .sort(
      (a, b) =>
        b.solved - a.solved || b.total - a.total || a.name.localeCompare(b.name)
    );
}

function CategoryItem({ name, solved, total }: ChallengeCategory) {
  const fill = total > 0 ? Math.min(solved / total, 1) * 100 : 0;
  return (
    <li className={ITEM}>
      <p className={`${NAME_LINE} items-baseline`}>
        <span
          className={`min-w-0 break-words text-[13px] ${solved === 0 ? "text-slate-400" : "text-slate-100"}`}
        >
          {name}
        </span>
        <span className="font-mono text-xs leading-none tabular-nums text-white">
          <span aria-hidden="true">
            {solved}
            <span className="text-slate-300">/{total}</span>
          </span>
          <span className="sr-only">{`: ${solved} of ${total} solved`}</span>
        </span>
      </p>
      <div aria-hidden="true" className={TRACK}>
        <div
          className="h-full rounded-full bg-red-500"
          style={{ width: `${fill}%` }}
        />
      </div>
    </li>
  );
}

function Placeholder() {
  return (
    <li
      aria-hidden="true"
      className={`${ITEM} animate-pulse motion-reduce:animate-none`}
    >
      <div className={`${NAME_LINE} items-center`}>
        <span className="h-3 w-20 rounded bg-slate-800" />
      </div>
      <div className={TRACK} />
    </li>
  );
}

export function CategoryCoverage({
  status,
  categories,
}: {
  status: SnapshotStatus;
  categories: ChallengeCategory[] | null | undefined;
}) {
  const loading = status === "loading";
  const list = categories == null ? [] : ranked(categories);
  return (
    <section
      id="challenges"
      aria-labelledby="challenges-heading"
      className={`mt-12 ${SECTION_SCROLL_MT}`}
    >
      <p className="section-eyebrow">
        <span className="text-slate-400">02 /</span> challenges
      </p>
      <h2
        id="challenges-heading"
        className="mt-1 text-xl font-bold text-white md:text-2xl"
      >
        Challenges by category
      </h2>
      <div className="mt-4 rounded-lg border border-slate-700 bg-slate-900/40 p-4 sm:p-5">
        {loading || list.length > 0 ? (
          // CSS columns, so the ranking reads down each column.
          <ul
            aria-busy={loading}
            className="-mb-3.5 columns-2 gap-x-6 lg:columns-3 lg:gap-x-10"
          >
            {loading
              ? PLACEHOLDERS.map(i => <Placeholder key={i} />)
              : list.map(c => <CategoryItem key={c.name} {...c} />)}
          </ul>
        ) : (
          <p className="text-sm leading-6 text-slate-200">
            {status === "error"
              ? "Stats did not load. The category breakdown is on the Hack The Box profile."
              : "The category breakdown is not in the current snapshot. It is on the Hack The Box profile."}{" "}
            <a
              href={SITE_META.social.hackthebox}
              {...newTab}
              className={`inline-flex min-h-6 items-center gap-1.5 whitespace-nowrap rounded-sm font-mono text-xs text-rose-300 hover:text-rose-200 ${TOUCH_HIT} ${SECTION_SCROLL_MT} ${FOCUS_RING}`}
            >
              Verify on HTB
              <ExternalLink size={ICON.md} aria-hidden="true" />
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
