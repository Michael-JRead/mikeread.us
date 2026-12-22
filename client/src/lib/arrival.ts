// Scrolling to a #section: smoothly on a click, and exactly on arrival from
// another page. The lists on /offensive-security and /hackthebox add their own
// step for the #id of a row, which may have to be brought back or opened first.

import { useEffect, useEffectEvent } from "react";

if (typeof window !== "undefined") addEventListener("click", glideToSection);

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

/** What follows the "#" in the address. */
function hashId(): string {
  const id = window.location.hash.slice(1);
  try {
    return decodeURIComponent(id);
  } catch {
    return id;
  }
}

/**
 * A font that arrives after the browser has scrolled to a section can move the
 * section by a line or two. Anything further off is the visitor's own scrolling.
 */
function straighten(target: HTMLElement) {
  const { scrollMarginTop } = getComputedStyle(target);
  const { scrollPaddingTop } = getComputedStyle(document.documentElement);
  const off =
    target.getBoundingClientRect().top -
    (parseFloat(scrollMarginTop) || 0) -
    (parseFloat(scrollPaddingTop) || 0);
  if (Math.abs(off) < 100) target.scrollIntoView();
}

/** Call from the component that renders the page, once it is loaded. */
export function useArrival() {
  useEffect(() => {
    const target = document.getElementById(hashId());
    if (!target) return;
    // The browser has already scrolled a prerendered page to its #section. Only a
    // page that was drawn just now still needs it.
    if (window.scrollY === 0) target.scrollIntoView();
    document.fonts.ready.then(() => straighten(target));
  }, []);
}

/** Calls `onHash` with the id the page was opened at, and with each later one. */
export function useHash(onHash: (id: string) => void) {
  const handle = useEffectEvent(() => onHash(hashId()));
  useEffect(() => {
    // Once the page has loaded, the browser goes to the id itself and takes the
    // focus along. This has to come after that.
    const onLoad = () =>
      requestAnimationFrame(() => requestAnimationFrame(handle));
    if (document.readyState === "complete") onLoad();
    else addEventListener("load", onLoad);
    addEventListener("hashchange", handle);
    return () => {
      removeEventListener("load", onLoad);
      removeEventListener("hashchange", handle);
    };
  }, []);
}

/** Puts a row right under the bars at the top, and the focus on its first link. */
export function arriveAt(row: HTMLElement) {
  // Not smooth, even if a click on a #link led here.
  row.scrollIntoView({ block: "start", behavior: "instant" });
  row.querySelector("a")?.focus({ preventScroll: true });
  document.fonts.ready.then(() => straighten(row));
}
