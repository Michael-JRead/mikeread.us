// The tool bar above a filterable list (/offensive-security and /hackthebox).
// What sticks under the header depends on the width: the search box alone
// (.idx-q) on a phone, the search row (.idx-find), the whole bar (.idx-tool), or
// nothing on a very low screen. The stylesheet decides; this follows it.

import { useEffect, useState, type RefObject } from "react";

const PARTS = ["idx-tool", "idx-find", "idx-q"] as const;
export type StickyPart = (typeof PARTS)[number];

/**
 * Call with the section that holds the tool bar and its list. Writes the height
 * of the part that sticks to --tool-h, which keeps rows clear of it when they are
 * scrolled to. Returns that part's class name while it is stuck, so the page can
 * add "stuck" to it.
 */
export function useStickyBar(
  section: RefObject<HTMLElement | null>
): StickyPart | null {
  const [stuck, setStuck] = useState<StickyPart | null>(null);

  useEffect(() => {
    const header = document.querySelector("[data-site-header]")!;
    let observer: IntersectionObserver | undefined;

    const measure = () => {
      observer?.disconnect();
      const bars = PARTS.map(part => ({
        part,
        element: section.current!.querySelector<HTMLElement>(`.${part}`)!,
      }));
      const bar = bars.find(({ element }) => {
        const { display, position } = getComputedStyle(element);
        return display !== "contents" && position === "sticky";
      });
      document.documentElement.style.setProperty(
        "--tool-h",
        `${bar?.element.offsetHeight ?? 0}px`
      );
      if (!bar) return setStuck(null);
      // A stuck bar touches the header. The observer's box starts 1 px lower, so
      // the bar leaves it, by that pixel, at the moment it sticks. The box has no
      // lower end, so a jump from far above the bar counts too.
      const edge = header.getBoundingClientRect().height + 1;
      observer = new IntersectionObserver(
        entries =>
          setStuck(
            entries.at(-1)!.boundingClientRect.top < edge ? bar.part : null
          ),
        { rootMargin: `-${edge}px 0px 100000px`, threshold: 1 }
      );
      observer.observe(bar.element);
    };

    // Also when only the header grows or shrinks. It reports once at the start.
    const size = new ResizeObserver(measure);
    size.observe(header);
    addEventListener("resize", measure);
    return () => {
      size.disconnect();
      removeEventListener("resize", measure);
      observer?.disconnect();
    };
  }, [section]);

  return stuck;
}
