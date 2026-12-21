// One ledger row per published finding: every CVE ID on its own line with the
// score its own record publishes, the finding, product, CWE, and the remaining
// public records behind an inline expander.

import {
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { Dispatch } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import {
  cveIdsOf,
  cveScoreOf,
  cveUrlOf,
  type Disclosure,
  type VendorInfo,
} from "@/data/offsec";
import { VENDOR_LOGOS } from "@/components/VendorLogos";
import {
  BAND_SOLID,
  ICON,
  RATING_TONE,
  VENDOR_RATING_TIP,
  bandOfScore,
  bandOfWord,
  cisaTip,
  displayTitle,
  extraRecords,
  plural,
  rowKey,
  scoreSentence,
  topBand,
  vendorOf,
  vendorWordOf,
} from "./ledger";
import type { LedgerAction } from "./useLedgerState";

/** Focus treatment shared by every interactive element on the page. */
export const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#16080a]";

/** Keeps anchored or focused row content clear of the navbar plus the sticky toolbar. */
export const ROW_SCROLL_MT =
  "scroll-mt-[calc(var(--offsec-nav-h,66px)+4.5rem)]";

/**
 * External links are described by one shared, hidden note instead of carrying
 * an sr-only suffix, so a CVE link's text is exactly its ID. The page renders
 * <NewTabNote /> once.
 */
export const NEW_TAB_NOTE_ID = "offsec-new-tab-note";
export const newTab = {
  target: "_blank",
  rel: "noopener noreferrer",
  "aria-describedby": NEW_TAB_NOTE_ID,
} as const;
export function NewTabNote() {
  return (
    <span id={NEW_TAB_NOTE_ID} hidden>
      opens in new tab
    </span>
  );
}

// ---------------------------------------------------------------------------
// VendorMark: logo (or monogram) tile tinted with the vendor's brand colour.

const TILE = {
  16: "h-4 w-4 rounded-[3px]",
  22: "h-[22px] w-[22px] rounded",
  36: "h-9 w-9 rounded-md",
} as const;
const MARK = { 16: "h-2.5 w-2.5", 22: "h-3.5 w-3.5", 36: "h-5 w-5" } as const;

export function VendorMark({
  vendor,
  size,
  className = "",
}: {
  vendor: VendorInfo;
  size: 16 | 22 | 36;
  className?: string;
}) {
  const Logo = VENDOR_LOGOS[vendor.key];
  const mono = vendor.mono ?? vendor.name.slice(0, 2).toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center border border-slate-700 bg-slate-950 ${TILE[size]} ${className}`}
    >
      {Logo ? (
        <Logo className={MARK[size]} style={{ color: vendor.brand }} />
      ) : (
        // Monogram drawn in the tile's own coordinate space so it scales with the tile.
        <svg viewBox="0 0 24 24" className="h-full w-full" focusable="false">
          <text
            x="12"
            y="12.5"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={11}
            fontWeight={700}
            fontFamily="'Geist Mono', monospace"
            fill={vendor.brand}
          >
            {mono}
          </text>
        </svg>
      )}
    </span>
  );
}

// ---------------------------------------------------------------------------
// ScoreSourceInfo: a toggletip for "CISA" / "vendor rating". Opens on focus,
// hover (hover-capable pointers only) and tap; Escape, blur or an outside tap
// close it. The panel is always in the DOM so aria-describedby resolves.

export function ScoreSourceInfo({
  label,
  text,
}: {
  label: "CISA" | "vendor rating";
  text: string;
}) {
  const tipId = useId();
  const [open, setOpen] = useState(false);
  const openedAt = useRef(0);
  const hovering = useRef(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);

  const show = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(o => {
      if (!o) openedAt.current = Date.now();
      return true;
    });
  };
  const hideSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 150);
  };

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!triggerRef.current?.contains(t) && !tipRef.current?.contains(t))
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-describedby={tipId}
        onFocus={show}
        onBlur={() => setOpen(false)}
        onPointerEnter={e => {
          if (
            e.pointerType !== "mouse" ||
            !window.matchMedia("(hover: hover)").matches
          )
            return;
          hovering.current = true;
          show();
        }}
        onPointerLeave={e => {
          if (e.pointerType !== "mouse") return;
          hovering.current = false;
          hideSoon();
        }}
        onClick={() => {
          // A click that follows the focus/hover that just opened it keeps it open;
          // otherwise click and tap toggle.
          if (open && (hovering.current || Date.now() - openedAt.current < 400))
            return;
          if (open) setOpen(false);
          else show();
        }}
        onKeyDown={e => {
          if (e.key === "Escape" && open) {
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
          }
        }}
        className={`inline-flex min-h-6 items-center rounded-sm px-0 font-mono text-[11px] lg:px-0.5 text-slate-300 underline decoration-dotted underline-offset-2 hover:text-white ${FOCUS_RING}`}
      >
        {label}
      </button>
      <span
        ref={tipRef}
        id={tipId}
        role="tooltip"
        onPointerEnter={() => window.clearTimeout(closeTimer.current)}
        onPointerLeave={e => {
          if (e.pointerType === "mouse") hideSoon();
        }}
        // Below lg it spans the row's content width (the IdLine's padding box),
        // so no fragments of the title show beside it.
        className={`absolute left-0 right-0 top-full z-20 mt-1 block w-auto max-w-full whitespace-normal rounded-md border border-slate-600 bg-slate-950 px-3 py-2 text-left font-sans text-xs normal-case leading-relaxed tracking-normal text-slate-100 shadow-xl shadow-black/70 transition-opacity duration-100 lg:right-auto lg:w-64 ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        {text}
      </span>
    </>
  );
}

// ---------------------------------------------------------------------------
// IdLine: score pill + linked CVE ID + CVSS version / provenance marker.
// The same markup serves full rows and the condensed tail.

// Fixed width at lg so the ID column aligns down the ledger; below lg (one row
// per card) it hugs its text so "v3.1 · CISA" can stay on the ID's line.
// Scored pills are start-aligned at lg with the score right-aligned in 4ch, so
// the digits and band words line up down the column; word-only pills centre.
const PILL =
  "inline-flex shrink-0 lg:w-[6.75rem] items-baseline gap-1.5 rounded border px-1.5 py-px font-mono text-[11px] whitespace-nowrap";

export function IdLine({
  d,
  id,
  onLinkBlur,
  className = "",
}: {
  d: Disclosure;
  id: string;
  onLinkBlur?: () => void;
  className?: string;
}) {
  const score = cveScoreOf(d, id);
  const word = vendorWordOf(d);
  const wordBand = score ? undefined : bandOfWord(word);
  return (
    <div
      id={id}
      className={`relative flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 lg:gap-x-2 ${ROW_SCROLL_MT} ${className}`}
    >
      {score ? (
        <span
          className={`${PILL} justify-center lg:justify-start ${RATING_TONE[bandOfScore(score.score)]}`}
        >
          <span className="font-semibold tabular-nums lg:w-[4ch] lg:text-right">
            {score.score.toFixed(1)}
          </span>
          <span className="uppercase tracking-wider">
            {bandOfScore(score.score)}
          </span>
        </span>
      ) : (
        wordBand && (
          <span className={`${PILL} justify-center ${RATING_TONE[wordBand]}`}>
            <span className="uppercase tracking-wider">{word}</span>
          </span>
        )
      )}
      <a
        href={cveUrlOf(d, id)}
        {...newTab}
        onBlur={onLinkBlur}
        className={`rounded-sm font-mono text-[12.5px] font-semibold whitespace-nowrap text-rose-300 hover:text-rose-200 hover:underline ${ROW_SCROLL_MT} ${FOCUS_RING}`}
      >
        {id}
      </a>
      {score ? (
        <span className="font-mono text-[11px] whitespace-nowrap text-slate-400">
          <span className="sr-only">CVSS </span>v{score.version}
          {score.source === "cisa" && (
            <>
              <span aria-hidden="true" className="mx-0.5 lg:mx-1">
                ·
              </span>
              <ScoreSourceInfo label="CISA" text={cisaTip(score)} />
            </>
          )}
        </span>
      ) : (
        wordBand && (
          <span className="font-mono text-[11px] whitespace-nowrap text-slate-400">
            <ScoreSourceInfo label="vendor rating" text={VENDOR_RATING_TIP} />
          </span>
        )
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// RowDetail: always mounted; closed = hidden="until-found", so find-in-page can
// reach the records and the beforematch event opens the row.

function RowDetail({
  d,
  panelId,
  open,
  onReveal,
}: {
  d: Disclosure;
  panelId: string;
  open: boolean;
  onReveal: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const vendor = vendorOf(d);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!open) {
      el.setAttribute("hidden", "until-found");
      el.style.opacity = "";
      return;
    }
    const wasHidden = el.hasAttribute("hidden");
    el.removeAttribute("hidden");
    if (!wasHidden) return;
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
  }, [open]);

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
      className="transition-opacity duration-150 ease-out print:!block print:![content-visibility:visible]"
    >
      <div className="border-t border-white/[0.07] bg-slate-950/50 px-4 py-3 lg:pl-[calc(20.5rem+2rem)]">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
          Public records
        </p>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {extraRecords(d).map((l, i) => (
            <li key={`${i}-${l.label}`} className="max-w-full">
              <a
                href={l.url}
                {...newTab}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded border border-slate-600 px-2 font-mono text-[11px] whitespace-nowrap text-slate-100 hover:border-red-400 lg:min-h-8 ${ROW_SCROLL_MT} ${FOCUS_RING}`}
              >
                {l.label}
                <ExternalLink
                  size={ICON.xs}
                  aria-hidden="true"
                  className="text-slate-400"
                />
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-3 space-y-1 text-xs leading-relaxed text-slate-300">
          {cveIdsOf(d).map(id => (
            <p key={id}>{scoreSentence(d, id)}</p>
          ))}
          {vendor && (
            <p>
              Product: {vendor.name} · {vendor.org}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// LedgerRow

/**
 * Desktop columns. Between lg and xl the CWE prints under the product name, so
 * the finding column keeps room; from xl it has its own column.
 */
export const LEDGER_COLS =
  "lg:grid-cols-[20.5rem_minmax(0,1fr)_9.5rem_2.75rem] xl:grid-cols-[20.5rem_minmax(0,1fr)_9.5rem_6.5rem_2.75rem]";
const ROW_GRID = `lg:grid ${LEDGER_COLS} lg:items-start lg:gap-x-4`;

function CweList({ cwe }: { cwe?: string }) {
  if (!cwe) return <span className="sr-only">no CWE listed</span>;
  const parts = cwe.split(" / ");
  return (
    <span className="flex flex-wrap gap-x-1 font-mono text-[11px] leading-5 text-red-300">
      {parts.map((p, i) => (
        <span key={p} className="whitespace-nowrap">
          {p}
          {i < parts.length - 1 && <span className="text-slate-400"> /</span>}
        </span>
      ))}
    </span>
  );
}

interface LedgerRowProps {
  d: Disclosure;
  open: boolean;
  arriving: boolean;
  reduced: boolean;
  dispatch: Dispatch<LedgerAction>;
}

export const LedgerRow = memo(function LedgerRow({
  d,
  open,
  arriving,
  reduced,
  dispatch,
}: LedgerRowProps) {
  const key = rowKey(d);
  const ids = cveIdsOf(d);
  const extras = extraRecords(d);
  const hasMore = extras.length > 0;
  const panelId = `records-${key.replace(/[^\w-]/g, "-")}`;
  const vendor = vendorOf(d);

  const onReveal = useCallback(
    () => dispatch({ type: "setRowOpen", key, open: true }),
    [dispatch, key]
  );

  // Deep-link arrival: a one-off rose wash that fades over 1.2s, or (reduced
  // motion) a static outline until the ID link loses focus.
  const [flash, setFlash] = useState(false);
  useLayoutEffect(() => {
    if (!arriving || reduced) return;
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
  }, [arriving, reduced, dispatch]);

  const arrivalClass = !arriving
    ? ""
    : reduced
      ? "outline outline-2 outline-rose-400 -outline-offset-2"
      : flash
        ? "bg-rose-500/20"
        : "transition-colors duration-[1200ms] ease-out";
  const onLinkBlur =
    arriving && reduced ? () => dispatch({ type: "clearArrival" }) : undefined;

  return (
    <li
      className={`group/row relative border-b border-white/[0.07] first:rounded-t-lg last:rounded-b-lg last:border-b-0 hover:bg-white/[0.03] ${arrivalClass}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 w-0.5 group-first/row:top-2 group-last/row:bottom-2 ${BAND_SOLID[topBand(d)]}`}
      />
      <div className={`px-3 py-3 lg:px-4 lg:py-2.5 ${ROW_GRID}`}>
        {/* Below lg the expander chip is pinned top-right. Only the first ID
            line reserves its corner (as right padding, so a toggletip can still
            span the full row width); the title and meta lines use the full
            width. (The button itself stays last in tab order.) */}
        <div className="flex min-w-0 flex-col gap-1.5">
          {ids.map((id, i) => (
            <IdLine
              key={id}
              d={d}
              id={id}
              onLinkBlur={onLinkBlur}
              className={hasMore && i === 0 ? "max-lg:pr-9" : ""}
            />
          ))}
        </div>

        <p
          onClick={
            hasMore
              ? () => {
                  if (window.getSelection()?.toString()) return;
                  dispatch({ type: "toggleRow", key });
                }
              : undefined
          }
          className={`mt-1.5 min-w-0 break-words text-sm leading-5 text-slate-100 lg:mt-0 ${hasMore ? "cursor-pointer" : ""}`}
        >
          <span className="sr-only">Finding: </span>
          {displayTitle(d)}
        </p>

        {/* Below lg: one meta line (logo + product · CWE). From lg to xl the
            wrapper is the product column with the CWE under the product name;
            from xl it dissolves (display: contents) into two grid columns. */}
        <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-slate-400 lg:mt-0 lg:flex-col lg:flex-nowrap lg:items-start xl:contents">
          <div className="flex min-w-0 items-center gap-1.5 lg:items-start lg:font-sans lg:text-[12px] lg:leading-5 lg:text-slate-300">
            <span className="sr-only">Product: </span>
            {vendor && (
              <VendorMark vendor={vendor} size={16} className="lg:mt-0.5" />
            )}
            <span className="min-w-0 break-words">{d.vendor}</span>
          </div>
          {d.cwe && (
            <span aria-hidden="true" className="lg:hidden">
              ·
            </span>
          )}
          <div className="min-w-0 lg:pl-[22px] xl:pl-0">
            <span className="sr-only">Weakness: </span>
            <CweList cwe={d.cwe} />
          </div>
        </div>

        {hasMore && (
          // Below lg the button is a 28px chip pinned top-right; its ::before
          // extends the tap target to 44px. At lg it sits in the last column.
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            aria-label={`More records for ${ids[0] ?? d.ref ?? displayTitle(d)}, ${plural(extras.length, "link", "links")}`}
            onClick={() => dispatch({ type: "toggleRow", key })}
            className={`absolute right-2 top-2.5 inline-flex h-7 items-center justify-center gap-1 rounded border px-1.5 font-mono text-[11px] tabular-nums transition-colors duration-[120ms] before:absolute before:-inset-x-1.5 before:-inset-y-[9px] before:content-[''] lg:static lg:-mt-1 lg:w-11 lg:px-0 lg:before:hidden ${
              open
                ? "border-red-400/70 bg-red-500/10 text-white"
                : "border-slate-600 text-slate-200 hover:border-slate-400"
            } ${ROW_SCROLL_MT} ${FOCUS_RING}`}
          >
            {extras.length}
            <ChevronDown
              size={ICON.md}
              aria-hidden="true"
              className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`}
            />
          </button>
        )}
      </div>
      {hasMore && (
        <RowDetail d={d} panelId={panelId} open={open} onReveal={onReveal} />
      )}
    </li>
  );
});
