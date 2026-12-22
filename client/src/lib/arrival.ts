// What a full page load does for free and a client-side route change does not:
// start at the top (or at the #section in the URL) and move focus to the new
// page. Back and forward keep the browser's own scroll restoration.
//
// /offensive-security and /hackthebox also handle their own hashes (a CVE ID, a
// machine) just after this runs, because those open a row first.

import { useEffect, useRef } from "react";

let move: "load" | "push" | "pop" = "load";

if (typeof window !== "undefined") {
  // wouter dispatches pushState and replaceState events when it navigates.
  addEventListener("pushState", () => (move = "push"));
  addEventListener("replaceState", () => (move = "push"));
  addEventListener("popstate", () => (move = "pop"));
  addEventListener("click", glideToSection);
}

/**
 * A click on a link to a section of the same page scrolls there smoothly. This is
 * not a scroll-behavior rule in the stylesheet, because the browser would obey
 * that on Back, on Forward and on page load too, and slide the whole way.
 */
function glideToSection(event: MouseEvent) {
  const link = (event.target as Element).closest?.('a[href^="#"]');
  if (!link || event.defaultPrevented) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { style } = document.documentElement;
  style.scrollBehavior = "smooth";
  // The browser follows the link, and starts the scroll, right after this event.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => (style.scrollBehavior = ""))
  );
}

function hashTarget(): HTMLElement | null {
  const id = window.location.hash.slice(1);
  if (!id) return null;
  try {
    return document.getElementById(decodeURIComponent(id));
  } catch {
    return document.getElementById(id);
  }
}

/**
 * A font that arrives after the browser has scrolled to a section can move the
 * section by a line or two. Anything further off is the visitor's own scrolling.
 */
function straighten(target: HTMLElement) {
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop);
  const off = target.getBoundingClientRect().top - margin;
  if (Math.abs(off) < 100) target.scrollIntoView();
}

/** Call from the component that renders the page for `path`, once it is loaded. */
export function useArrival(path: string) {
  const shown = useRef<string | null>(null);
  useEffect(() => {
    const first = shown.current === null;
    if (shown.current === path) return;
    shown.current = path;
    const target = hashTarget();
    if (first) {
      if (!target) return;
      // The browser has already scrolled a prerendered page to its #section.
      // Only a page that was drawn just now still needs it.
      if (window.scrollY === 0) target.scrollIntoView();
      document.fonts.ready.then(() => straighten(target));
      return;
    }
    if (move !== "pop") {
      if (target) target.scrollIntoView();
      else window.scrollTo(0, 0);
    }
    document.getElementById("main-content")?.focus({ preventScroll: true });
  }, [path]);
}
