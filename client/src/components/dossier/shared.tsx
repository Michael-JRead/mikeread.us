// Shared by the two dossier pages (/offensive-security and /hackthebox): focus
// and control styles, the "opens in new tab" note, and two small hooks. Imports
// react only, so neither page pulls the other's data into its route chunk.

import { useEffect, useState } from "react";
import type { RefObject } from "react";

/** Icon sizes (px) shared by the ledger components. */
export const ICON = { xs: 10, sm: 11, md: 12, lg: 14, xl: 16 } as const;

export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

/** Focus treatment shared by every interactive element on the page. */
export const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#16080a]";

/** Keeps anchored or focused row content clear of the navbar plus the sticky toolbar. */
export const ROW_SCROLL_MT =
  "scroll-mt-[calc(var(--offsec-nav-h,66px)+4.5rem)]";

/** Keeps sections, and links outside the rows, clear of the navbar when anchored or focused. */
export const SECTION_SCROLL_MT =
  "scroll-mt-[calc(var(--offsec-nav-h,66px)+1rem)]";

/** Below lg, extends a 24px-tall text link to a 44px tap target without moving anything. */
export const TOUCH_HIT =
  "relative max-lg:before:absolute max-lg:before:inset-x-0 max-lg:before:-inset-y-2.5 max-lg:before:content-['']";

/** Pressed / unpressed looks of a toggle chip. */
export const SELECTED = "border-red-400/70 bg-red-500/10 text-white";
export const CONTROL =
  "border-slate-600 bg-slate-950/50 text-slate-200 hover:border-slate-400";

// Fixed width at lg so the ID column aligns down the ledger; below lg (one row
// per card) it hugs its text so "v3.1 · CISA" can stay on the ID's line.
// Scored pills are start-aligned at lg with the score right-aligned in 4ch, so
// the digits and band words line up down the column; word-only pills centre.
export const PILL =
  "inline-flex shrink-0 lg:w-[6.75rem] items-baseline gap-1.5 rounded border px-1.5 py-px font-mono text-[11px] whitespace-nowrap";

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

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatches(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return matches;
}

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
