import { useLayoutEffect, useRef } from "react";
import type { ReactNode, RefObject } from "react";
import { flushSync } from "react-dom";
import { useMediaQuery } from "@/lib/media";
import { plural } from "@/lib/plural";
import { useStickyBar } from "@/lib/useStickyBar";
import { useEarlyValue } from "./useEarlyValue";

interface ToolBarProps {
  toolLabel: string;
  chips: ReactNode;
  /** The search box: its name, and the hint in it on wide and narrow screens. */
  search: { label: string; hint: string; shortHint: string };
  q: string;
  onSearch: (q: string) => void;
  selects: ReactNode;
}

function ToolBar({
  section,
  toolLabel,
  chips,
  search,
  q,
  onSearch,
  selects,
}: ToolBarProps & { section: RefObject<HTMLElement | null> }) {
  const stuck = useStickyBar(section);
  const part = (name: string) => (name === stuck ? `${name} stuck` : name);
  const wide = useMediaQuery("(min-width: 62rem)");
  const box = useEarlyValue<HTMLInputElement>(q, onSearch);

  // A search from far down shortens the list, which would leave the box and its
  // results above the screen: go back to where the list starts.
  const start = useRef<HTMLDivElement>(null);
  const searched = useRef(q);
  useLayoutEffect(() => {
    if (searched.current === q) return;
    searched.current = q;
    const header = document.querySelector("[data-site-header]")!;
    const { top } = start.current!.getBoundingClientRect();
    if (top < header.getBoundingClientRect().height)
      start.current!.scrollIntoView({ block: "start", behavior: "instant" });
  }, [q]);

  return (
    <>
      <div className="idx-sentinel" aria-hidden="true" ref={start} />
      <div className={part("idx-tool")} role="search" aria-label={toolLabel}>
        {chips}
        <div className={part("idx-find")}>
          <div className={part("idx-q")}>
            <label className="field">
              <span className="vh">{search.label}</span>
              <input
                ref={box}
                type="search"
                autoComplete="off"
                // Phones: product names are not words to correct.
                autoCorrect="off"
                autoCapitalize="none"
                enterKeyHint="search"
                spellCheck={false}
                placeholder={wide ? search.hint : search.shortHint}
                value={q}
                onChange={event => onSearch(event.target.value)}
                onKeyDown={event => {
                  // The list has followed the typing: this puts the phone's
                  // keyboard away so that it can be seen.
                  if (
                    event.key === "Enter" &&
                    !event.nativeEvent.isComposing &&
                    matchMedia("(hover: none)").matches
                  )
                    event.currentTarget.blur();
                  if (event.key !== "Escape" || !q) return;
                  event.preventDefault();
                  onSearch("");
                }}
              />
            </label>
          </div>
          <div className="idx-picks">{selects}</div>
        </div>
      </div>
    </>
  );
}

/** The end of a very long list: only what each row is called, on its own link. */
function Tail({
  heading,
  button,
  onShowAll,
  children,
}: {
  heading: string;
  button: string;
  onShowAll: () => void;
  children: ReactNode;
}) {
  const names = useRef<HTMLDivElement>(null);
  const showAll = () => {
    // The names keep their ids when they become rows.
    const { id } = names.current!.firstElementChild!;
    flushSync(onShowAll);
    document.getElementById(id)!.querySelector("a")!.focus();
  };
  return (
    <div className="idx-tail">
      <div className="idx-tail-h">
        <p>{heading}</p>
        <button
          type="button"
          className="btn btn--ink btn--plain"
          onClick={showAll}
        >
          {button}
        </button>
      </div>
      <div className="idx-tail-g" ref={names}>
        {children}
      </div>
    </div>
  );
}

/**
 * The filterable list on /offensive-security and /hackthebox. The page keeps its
 * state and draws the rows; this is everything around them.
 */
export default function RowIndex({
  id,
  title,
  unit,
  total,
  shown,
  filtered,
  context,
  onClear,
  rows,
  tail,
  onShowAll,
  empty,
  back,
  ...bar
}: ToolBarProps & {
  id: string;
  /** For screen readers. */
  title: string;
  /** What `total` and `shown` count. */
  unit: [one: string, many: string];
  total: number;
  shown: number;
  filtered: boolean;
  /** What to say about the filter besides the count. */
  context?: ReactNode;
  onClear: () => void;
  rows: ReactNode;
  /** The rows that a very long list only names, and how much they stand for. */
  tail?: { count: number; names: ReactNode };
  onShowAll: () => void;
  /** Said when nothing matches. */
  empty: string;
  /** The link back up. */
  back: string;
}) {
  const [one, many] = unit;
  const section = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const all = plural(total, one, many);
  const count = filtered ? `${shown} of ${all}` : all;

  const focusHeading = () => heading.current!.focus({ preventScroll: true });
  // Clearing removes the button that was pressed, so the focus needs a place.
  const clear = () => {
    onClear();
    focusHeading();
  };

  return (
    <section className="idx" id={id} aria-labelledby="idx-h" ref={section}>
      <div className="wrap">
        <h2 className="vh" id="idx-h" tabIndex={-1} ref={heading}>
          {title}
        </h2>
        <ToolBar section={section} {...bar} />
        <p className="vh" role="status" aria-live="polite">
          {count}
        </p>
        {filtered && (
          <div className="idx-status">
            <p aria-hidden="true">{count}</p>
            {context}
            {shown > 0 && (
              <button type="button" className="link" onClick={clear}>
                Clear filters
              </button>
            )}
          </div>
        )}
        {shown > 0 ? (
          <ul className="idx-rows">{rows}</ul>
        ) : (
          <div className="idx-empty">
            <p>{empty}</p>
            <button
              type="button"
              className="btn btn--ink btn--plain"
              onClick={clear}
            >
              Clear filters
            </button>
          </div>
        )}
        {tail && (
          <Tail
            heading={`${plural(tail.count, `more ${one}`, `more ${many}`)}, in the same order`}
            button={`Show all ${shown} as rows`}
            onShowAll={onShowAll}
          >
            {tail.names}
          </Tail>
        )}
        <div className="idx-foot">
          <p>{shown > 0 && count}</p>
          <a
            className="link link--back"
            href={`#${id}`}
            onClick={event => {
              event.preventDefault();
              section.current!.scrollIntoView();
              focusHeading();
            }}
          >
            {back}
          </a>
        </div>
      </div>
    </section>
  );
}
