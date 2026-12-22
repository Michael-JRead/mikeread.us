// One index row per write-up: difficulty, linked name, the attack-chain summary,
// OS and retirement date, with the bullets and techniques behind an expander.

import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { Dispatch } from "react";
import { Link } from "wouter";
import { ArrowRight, ChevronDown } from "lucide-react";
import {
  CONTROL,
  FOCUS_RING,
  ICON,
  PILL,
  ROW_SCROLL_MT,
  SELECTED,
  TOUCH_HIT,
} from "@/components/dossier/shared";
import {
  DIFF_SOLID,
  DIFF_TONE,
  inlineCode,
  urlOf,
  type Machine,
} from "./machines";
import { rememberRow, type IndexAction } from "./useMachineIndex";

/** Desktop columns, shared with the column headers. The third fits "OS · Retired". */
export const INDEX_COLS =
  "lg:grid-cols-[15.5rem_minmax(0,1fr)_6.25rem_2.75rem]";

const MONO_LABEL =
  "font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400";

export function DifficultyPill({ w }: { w: Machine }) {
  return (
    // PILL is sized for the CVE ledger's scores; a word alone needs less.
    <span
      className={`${PILL} justify-center lg:!w-[4.75rem] ${DIFF_TONE[w.difficulty]}`}
    >
      <span className="sr-only">Difficulty: </span>
      <span className="uppercase tracking-wider">{w.difficulty}</span>
    </span>
  );
}

/** The one-click route to a write-up. Its text is exactly the machine name. */
export function MachineLink({
  w,
  onBlur,
}: {
  w: Machine;
  onBlur?: () => void;
}) {
  return (
    <Link
      href={urlOf(w)}
      onClick={() => rememberRow(w.slug)}
      onBlur={onBlur}
      className={`inline-flex min-h-6 items-center rounded-sm text-[15px] font-semibold text-rose-300 hover:text-rose-200 hover:underline ${TOUCH_HIT} ${ROW_SCROLL_MT} ${FOCUS_RING}`}
    >
      {w.name}
    </Link>
  );
}

// ---------------------------------------------------------------------------
// RowDetail: always mounted; closed = hidden="until-found", so find-in-page can
// reach the text and the beforematch event opens the row.

function RowDetail({
  w,
  panelId,
  open,
  reduced,
  onReveal,
}: {
  w: Machine;
  panelId: string;
  open: boolean;
  reduced: boolean;
  onReveal: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Closed in the prerendered HTML too. Never updated, so React leaves the
  // attribute to the effect below.
  const [hidden] = useState(!open);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!open) {
      el.setAttribute("hidden", "until-found");
      return;
    }
    const wasHidden = el.hasAttribute("hidden");
    el.removeAttribute("hidden");
    if (!wasHidden || reduced) return;
    el.style.opacity = "0";
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        el.style.opacity = "";
      });
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
      el.style.opacity = "";
    };
  }, [open, reduced]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.addEventListener("beforematch", onReveal);
    return () => el.removeEventListener("beforematch", onReveal);
  }, [onReveal]);

  return (
    // The hidden="until-found" element carries no box styling: Chrome closes it
    // with content-visibility, which would otherwise leave padding and border.
    <div
      ref={ref}
      id={panelId}
      hidden={hidden}
      className="transition-opacity duration-150 ease-out motion-reduce:transition-none print:!block print:![content-visibility:visible]"
    >
      <div className="border-t border-white/[0.07] bg-slate-950/50 px-3 py-3 group-last/row:rounded-b-lg lg:px-4 lg:pl-[calc(15.5rem+2rem)]">
        {/* Without tags the row itself already prints the summary below lg. */}
        {w.tags.length > 0 && (
          <p className="mb-4 break-words text-sm leading-relaxed text-slate-100 lg:hidden">
            {inlineCode(w.summary)}
          </p>
        )}
        {w.bullets.length > 0 && (
          <div className="mb-4">
            <p className={MONO_LABEL}>Attack chain</p>
            <ul className="mt-2 space-y-1.5">
              {w.bullets.map(b => (
                <li
                  key={b}
                  className="flex gap-2.5 text-[13px] leading-relaxed text-slate-200"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[0.55em] h-1 w-1 shrink-0 bg-red-400"
                  />
                  <span className="min-w-0 break-words">{inlineCode(b)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {w.tags.length > 0 && (
          <div className="mb-4">
            <p className={MONO_LABEL}>Techniques</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {w.tags.map(t => (
                <li
                  key={t}
                  className="rounded border border-slate-700 px-1.5 py-0.5 font-mono text-[11px] text-slate-200"
                >
                  {inlineCode(t)}
                </li>
              ))}
            </ul>
          </div>
        )}
        <Link
          href={urlOf(w)}
          onClick={() => rememberRow(w.slug)}
          aria-label={`Read the ${w.name} write-up`}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-sm font-mono text-xs uppercase tracking-[0.12em] text-rose-300 hover:text-rose-200 lg:min-h-6 ${ROW_SCROLL_MT} ${FOCUS_RING}`}
        >
          Read the write-up
          <ArrowRight size={ICON.md} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MachineRow

interface MachineRowProps {
  w: Machine;
  open: boolean;
  arrived: boolean;
  reduced: boolean;
  dispatch: Dispatch<IndexAction>;
}

export const MachineRow = memo(function MachineRow({
  w,
  open,
  arrived,
  reduced,
  dispatch,
}: MachineRowProps) {
  const { slug, tags } = w;
  const hasMore = w.bullets.length > 0 || tags.length > 0;
  const panelId = `chain-${slug}`;

  const onReveal = useCallback(
    () => dispatch({ type: "setRowOpen", slug, open: true }),
    [dispatch, slug]
  );

  // Deep-link arrival: a one-off rose wash that fades over 1.2s, or (reduced
  // motion) a static outline until the name link loses focus.
  const [flash, setFlash] = useState(false);
  useLayoutEffect(() => {
    if (!arrived || reduced) return;
    setFlash(true);
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setFlash(false));
    });
    const done = window.setTimeout(
      () => dispatch({ type: "clearArrival" }),
      1500
    );
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
      window.clearTimeout(done);
    };
  }, [arrived, reduced, dispatch]);

  const arrivalClass = !arrived
    ? ""
    : reduced
      ? "outline outline-1 outline-rose-400/60 -outline-offset-1"
      : flash
        ? "bg-rose-500/20"
        : "transition-colors duration-[1200ms] ease-out";
  const onLinkBlur =
    arrived && reduced ? () => dispatch({ type: "clearArrival" }) : undefined;

  return (
    <li
      id={slug}
      className={`group/row relative border-b border-white/[0.07] first:rounded-t-lg last:rounded-b-lg last:border-b-0 hover:bg-white/[0.03] ${ROW_SCROLL_MT} ${arrivalClass}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-0.5 group-first/row:top-2 group-last/row:bottom-2 ${DIFF_SOLID[w.difficulty]}`}
      />
      <div
        className={`px-3 py-3 lg:grid lg:items-start lg:gap-x-4 lg:px-4 lg:py-2.5 ${INDEX_COLS}`}
      >
        <div className="flex items-center gap-3 pr-12 lg:pr-0">
          <DifficultyPill w={w} />
          <MachineLink w={w} onBlur={onLinkBlur} />
        </div>

        <p
          onClick={
            hasMore
              ? () => {
                  if (window.getSelection()?.toString()) return;
                  dispatch({ type: "toggleRow", slug });
                }
              : undefined
          }
          className={`min-w-0 break-words text-sm leading-5 text-slate-100 max-lg:mt-1 ${tags.length > 0 ? "hidden lg:block" : ""} ${hasMore ? "cursor-pointer" : ""}`}
        >
          <span className="sr-only">Summary: </span>
          {inlineCode(w.summary)}
        </p>
        {/* Below lg the first techniques stand in for the summary, which moves
            into the detail panel. */}
        {tags.length > 0 && (
          <p className="mt-1 break-words text-[13px] leading-5 text-slate-200 lg:hidden">
            <span className="sr-only">Techniques: </span>
            {tags.slice(0, 3).map((t, i) => (
              <span key={t}>
                {i > 0 && " · "}
                {inlineCode(t)}
              </span>
            ))}
          </p>
        )}

        <p className="mt-1 font-mono text-[11px] text-slate-400 lg:mt-0">
          <span className="lg:block lg:font-sans lg:text-xs lg:leading-5 lg:text-slate-300">
            <span className="sr-only">OS: </span>
            {w.os}
          </span>
          <span aria-hidden="true" className="lg:hidden">
            {" · "}
          </span>
          <span className="whitespace-nowrap tabular-nums lg:block">
            <span className="sr-only">Retired: </span>
            {w.retired}
          </span>
        </p>

        {hasMore && (
          // Below lg the button is a chip pinned top-right, level with the name;
          // its ::before extends the tap target to 44px. At lg it sits in the
          // last column.
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={`Attack chain and techniques for ${w.name}`}
            onClick={() => dispatch({ type: "toggleRow", slug })}
            className={`absolute right-3 top-2.5 inline-flex h-7 w-9 items-center justify-center rounded border transition-colors duration-[120ms] before:absolute before:-inset-x-1.5 before:-inset-y-[9px] before:content-[''] lg:static lg:justify-self-end lg:before:hidden ${open ? SELECTED : CONTROL} ${ROW_SCROLL_MT} ${FOCUS_RING}`}
          >
            <ChevronDown
              size={ICON.lg}
              aria-hidden="true"
              className={`transition-transform duration-150 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </div>
      {hasMore && (
        <RowDetail
          w={w}
          panelId={panelId}
          open={open}
          reduced={reduced}
          onReveal={onReveal}
        />
      )}
    </li>
  );
});
