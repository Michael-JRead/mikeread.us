import { useEffect, useRef, useState } from "react";
import PlainText from "@/components/PlainText";
import type { WalkSection } from "@/data/walkthroughs/types";
import { withoutMarkdown } from "@/lib/markdown";

// The width at which the list stands beside the text (9-article.css).
const BESIDE = "(min-width: 62rem)";

/**
 * The section being read: the last one that has reached the upper third of the
 * screen. None until the script runs, so without one no section is marked.
 */
function useSectionInView(sections: WalkSection[]) {
  const [current, setCurrent] = useState<string>();
  useEffect(() => {
    const update = () => {
      const reached = sections.findLast(
        ({ id }) =>
          document.getElementById(id)!.getBoundingClientRect().top <=
          innerHeight * 0.3
      );
      setCurrent((reached ?? sections[0]).id);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
  }, [sections]);
  return current;
}

/**
 * The contents of a write-up: beside the text, or on a narrow screen a <details>
 * above it that a tap on a link closes again.
 */
export default function Contents({ sections }: { sections: WalkSection[] }) {
  const toc = useRef<HTMLDetailsElement>(null);
  const current = useSectionInView(sections);

  useEffect(() => {
    const beside = matchMedia(BESIDE);
    const sync = () => {
      toc.current!.open = beside.matches;
    };
    sync();
    beside.addEventListener("change", sync);
    return () => beside.removeEventListener("change", sync);
  }, []);

  // Beside the text the list scrolls by itself: keep the marked link in sight.
  useEffect(() => {
    if (!current || !matchMedia(BESIDE).matches) return;
    const list = toc.current!;
    const link = list.querySelector("[aria-current]")!.getBoundingClientRect();
    const box = list.getBoundingClientRect();
    if (link.top < box.top + 48) list.scrollTop -= box.top + 48 - link.top;
    else if (link.bottom > box.bottom - 8)
      list.scrollTop += link.bottom - box.bottom + 8;
  }, [current]);

  return (
    <details className="toc" ref={toc}>
      <summary
        onClick={event => {
          if (matchMedia(BESIDE).matches) event.preventDefault();
        }}
      >
        Contents
      </summary>
      <ol
        onClick={() => {
          if (!matchMedia(BESIDE).matches) toc.current!.open = false;
        }}
      >
        {sections.map(({ id, num, title }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={id === current || undefined}>
              <span className="num">{num}</span>
              <span>
                <PlainText text={withoutMarkdown(title)} />
              </span>
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}
