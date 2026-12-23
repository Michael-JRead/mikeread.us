import { useEffect, useRef, useState } from "react";
import type { FocusEvent, MouseEvent, PointerEvent } from "react";

/** A finger that rests this long reads the part under it; ms. */
const REST = 140;
/** A finger that moves this far sideways is sliding along the bar; px. */
const SLIDE = 6;

/** The part that belongs to an element of the bar: the block or its label. */
const partOf = (element: Element | null) =>
  element?.closest<HTMLElement>("[data-b]")?.dataset.b;

/**
 * What the severity bar adds to four links that work without it. The count above
 * the bar answers the part that is pointed at, held, slid over or reached by
 * keyboard, and reads the total again on leaving.
 *
 * - A mouse has to move: a page that scrolls under it changes nothing.
 * - A finger has to rest or slide sideways: a scroll that starts on the bar
 *   changes nothing, and a slide opens nothing.
 * - A press on a block is a press on its label's link, modifier keys included.
 */
export function useSeverityBar() {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<string>();
  /** The bar's first meeting: a dark track that fills once from the left. */
  const [arrival, setArrival] = useState<"wait" | "fill">();
  const pointer = useRef({ x: NaN, y: NaN, startX: 0, slid: false, rest: 0 });

  const read = (part: string | undefined) => {
    setActive(part);
    // A part that is pointed at is never dark.
    if (part) setArrival(undefined);
  };

  /** The total again, unless the keyboard is on a label. */
  const leave = () => {
    clearTimeout(pointer.current.rest);
    const focused = document.activeElement;
    read(
      focused?.matches(":focus-visible") && root.current?.contains(focused)
        ? partOf(focused)
        : undefined
    );
  };

  const readAt = (x: number, y: number) => {
    const element = document.elementFromPoint(x, y);
    const part = partOf(element);
    if (part) read(part);
    // Between two labels the last answer stays.
    else if (!element?.closest(".sv-bar, .sv-k")) leave();
  };

  useEffect(() => {
    setReady(true);
    const remember = ({ clientX, clientY }: globalThis.PointerEvent) => {
      pointer.current.x = clientX;
      pointer.current.y = clientY;
    };
    document.addEventListener("pointermove", remember);
    // Back can restore this very page.
    addEventListener("pageshow", leave);
    return () => {
      document.removeEventListener("pointermove", remember);
      removeEventListener("pageshow", leave);
    };
  }, []);

  useEffect(() => {
    if (bar.current!.getBoundingClientRect().top <= innerHeight) return;
    setArrival("wait");
    const observer = new IntersectionObserver(
      entries => {
        if (!entries.some(e => e.isIntersecting)) return;
        setArrival(now => now && "fill");
        observer.disconnect();
      },
      { threshold: 0.5 }
    );
    observer.observe(bar.current!);
    return () => observer.disconnect();
  }, []);

  /** The link that a press on a block stands for. */
  const linkOf = (target: EventTarget) =>
    target instanceof Element && target.parentElement === bar.current
      ? root.current!.querySelector<HTMLAnchorElement>(
          `a[data-b="${partOf(target)}"]`
        )
      : null;

  const handlers = {
    onPointerMove({ pointerType, clientX, clientY }: PointerEvent) {
      const p = pointer.current;
      if (pointerType === "mouse") {
        const known = !Number.isNaN(p.x);
        if (known && (clientX !== p.x || clientY !== p.y))
          readAt(clientX, clientY);
      } else if (Math.abs(clientX - p.startX) > SLIDE) {
        p.slid = true;
        clearTimeout(p.rest);
        readAt(clientX, clientY);
      } else if (active) readAt(clientX, clientY);
    },
    onPointerDown({ pointerType, clientX, clientY }: PointerEvent) {
      const p = pointer.current;
      p.slid = false;
      clearTimeout(p.rest);
      if (pointerType === "mouse") return readAt(clientX, clientY);
      p.startX = clientX;
      p.rest = window.setTimeout(readAt, REST, clientX, clientY);
    },
    onPointerUp({ pointerType }: PointerEvent) {
      if (pointerType !== "mouse") leave();
    },
    onPointerLeave: leave,
    onPointerCancel: leave,
    onBlur: leave,
    onFocus({ target }: FocusEvent) {
      if (target.matches(":focus-visible") && partOf(target))
        read(partOf(target));
    },
    onClick(event: MouseEvent) {
      const { slid } = pointer.current;
      pointer.current.slid = false;
      // The click that ends a slide. One from a key or assistive technology has
      // no detail and always counts.
      if (slid && event.detail > 0) event.preventDefault();
      else
        linkOf(event.target)?.dispatchEvent(
          new window.MouseEvent("click", event.nativeEvent)
        );
    },
    onAuxClick({ button, target }: MouseEvent) {
      const link = linkOf(target);
      if (link && button === 1) open(link.href);
    },
  };

  return {
    root,
    bar,
    ready,
    active,
    arrival,
    onArrived: () => setArrival(undefined),
    handlers,
  };
}
