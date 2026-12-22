import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { EXAMPLE } from "virtual:record";

/**
 * When a part of the drawing appears and how long it takes, in ms. The pause
 * after the grey route has reached the sign-in is the story.
 */
const at = (start: number, duration?: number) =>
  ({
    "--at": `${start}ms`,
    "--dur": duration && `${duration}ms`,
  }) as CSSProperties;

const SEVERITY = `Severity ${EXAMPLE.score.toFixed(1)} out of 10`;
const LABEL = `Diagram of Apache Pulsar Manager, ${SEVERITY.toLowerCase()}. The normal route passes a sign-in before it reaches an administrator account. The first-account setup route has no sign-in, so anyone who can reach it gets a new administrator account.`;

// Both drawings are on an 8-unit grid: see "DRAWING" in styles/5-pictures.css.

function WideDrawing() {
  return (
    <svg
      className="d cve--wide"
      viewBox="0 0 768 400"
      role="img"
      aria-label={LABEL}
    >
      <rect className="f-ink" x="144" y="0" width="624" height="400" />
      <text className="on-ink" x="168" y="52">
        Apache Pulsar Manager
      </text>
      <text className="on-ink t-end" x="744" y="52">
        {SEVERITY}
      </text>
      <rect className="f-stone" x="0" y="124" width="24" height="24" />
      <rect
        className="f-stone run"
        style={at(0, 360)}
        x="24"
        y="132"
        width="368"
        height="8"
      />
      <rect
        className="f-stone run"
        style={at(600, 160)}
        x="472"
        y="132"
        width="64"
        height="8"
      />
      <rect className="f-white" x="384" y="96" width="96" height="80" />
      <text className="t-mid" x="432" y="143">
        Sign in
      </text>
      <rect className="f-stone-d" x="528" y="96" width="216" height="80" />
      <text className="on-ink" x="552" y="143">
        Administrator
      </text>
      <text className="on-ink" x="168" y="268">
        First-account setup
      </text>
      <rect className="absent" x="384" y="248" width="96" height="80" />
      <text className="on-ink" x="384" y="360">
        No sign-in
      </text>
      <rect className="f-red" x="0" y="276" width="24" height="24" />
      <rect
        className="f-red run"
        style={at(900, 640)}
        x="24"
        y="284"
        width="512"
        height="8"
      />
      <rect
        className="f-red run"
        style={at(1540, 260)}
        x="528"
        y="248"
        width="216"
        height="80"
      />
      <text className="on-ink land" style={at(1660)} x="552" y="295">
        New administrator
      </text>
      <text x="0" y="336">
        Anyone who
      </text>
      <text x="0" y="360">
        can reach it
      </text>
    </svg>
  );
}

function TallDrawing() {
  return (
    <svg
      className="d cve--tall"
      viewBox="0 0 368 544"
      role="img"
      aria-label={LABEL}
    >
      <rect className="f-ink" x="0" y="80" width="368" height="464" />
      <rect className="f-stone" x="16" y="24" width="24" height="24" />
      <rect className="f-red" x="192" y="24" width="24" height="24" />
      <text x="232" y="34">
        Anyone who
      </text>
      <text x="232" y="58">
        can reach it
      </text>
      <rect
        className="f-stone run run--y"
        style={at(0, 360)}
        x="24"
        y="48"
        width="8"
        height="144"
      />
      <rect
        className="f-stone run run--y"
        style={at(600, 160)}
        x="24"
        y="256"
        width="8"
        height="96"
      />
      <rect className="f-white" x="16" y="184" width="160" height="80" />
      <text className="t-mid" x="96" y="231">
        Sign in
      </text>
      <rect className="f-stone-d" x="16" y="344" width="160" height="80" />
      <text className="on-ink" x="32" y="391">
        Administrator
      </text>
      <text className="on-ink" x="224" y="124">
        First-account
      </text>
      <text className="on-ink" x="224" y="148">
        setup
      </text>
      <rect className="absent" x="192" y="184" width="160" height="80" />
      <text className="on-ink" x="224" y="231">
        No sign-in
      </text>
      <rect
        className="f-red run run--y"
        style={at(900, 640)}
        x="200"
        y="48"
        width="8"
        height="304"
      />
      <rect
        className="f-red run"
        style={at(1540, 260)}
        x="192"
        y="344"
        width="160"
        height="80"
      />
      <text className="on-ink land" style={at(1660)} x="208" y="379">
        New
      </text>
      <text className="on-ink land" style={at(1660)} x="208" y="403">
        administrator
      </text>
      <text className="on-ink" x="16" y="476">
        Apache Pulsar Manager
      </text>
      <text className="on-ink" x="16" y="504">
        {SEVERITY}
      </text>
    </svg>
  );
}

/**
 * Draws the route once, when 40% of the drawing is first in view. A drawing that
 * is already on screen when the page loads stays as it is, and so does every
 * drawing without this script.
 */
function useDrawOnce() {
  const figure = useRef<HTMLElement>(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      entries => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          target.classList.add("in");
          observer.unobserve(target);
        }
      },
      { threshold: 0.4 }
    );
    for (const drawing of figure.current!.children) {
      if (drawing.getBoundingClientRect().top < innerHeight) continue;
      drawing.classList.add("seq");
      observer.observe(drawing);
    }
    return () => observer.disconnect();
  }, []);
  return figure;
}

/** One CVE as a sentence and a picture, both written by hand from its public record. */
export default function Example() {
  const figure = useDrawOnce();
  return (
    <section className="ex band">
      <div className="wrap grid">
        <div className="ex-say">
          <h2>An administrator account for anyone who asks</h2>
          <p className="lead">
            Anyone who can reach Apache Pulsar Manager 0.3 or later, now retired
            unfixed, can add an administrator without signing in.
          </p>
          <a className="link" href={`/offensive-security/#${EXAMPLE.id}`}>
            Read <span className="num">{EXAMPLE.id}</span>
          </a>
        </div>
        <figure className="ex-pic" ref={figure}>
          <WideDrawing />
          <TallDrawing />
        </figure>
      </div>
    </section>
  );
}
