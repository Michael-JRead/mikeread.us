import { useEffect, useRef, useState } from "react";
import NewTabNote from "@/components/NewTabNote";

/**
 * The document in the picture starts out right and goes out of date once, when
 * its sheet is first in view. If the picture is already on screen when the page
 * loads, or without this script, it is out of date from the start.
 */
function useFirstMeeting() {
  const sheet = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLInputElement>(null);
  const [upToDate, setUpToDate] = useState(false);

  useEffect(() => {
    if (
      box.current!.checked ||
      sheet.current!.parentElement!.getBoundingClientRect().top <=
        innerHeight ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    setUpToDate(true);
    const observer = new IntersectionObserver(
      entries => {
        if (!entries.some(e => e.isIntersecting)) return;
        setUpToDate(false);
        observer.disconnect();
      },
      { threshold: 0.9 }
    );
    observer.observe(sheet.current!);
    return () => observer.disconnect();
  }, []);

  /** Using or reaching the control ends the wait. */
  const end = () => setUpToDate(false);
  return { sheet, box, upToDate, end };
}

/**
 * My company and its product, shown by one wrong digit. The checkbox corrects it:
 * every state is CSS on :checked (styles/6-home.css), so the box has to stay a
 * sibling in front of the picture. The example is the product's own public one.
 */
export default function Company() {
  const { sheet, box, upToDate, end } = useFirstMeeting();
  return (
    <section className="co" id="company" aria-labelledby="co-h">
      <div className="wrap grid">
        <div className="co-say">
          <p className="co-k">My company, Vaelith LLC, builds</p>
          <h2 id="co-h">Archsilient</h2>
        </div>
        <div className="co-show">
          <input
            ref={box}
            className="co-in"
            type="checkbox"
            id="co-fix"
            autoComplete="off"
            aria-describedby="co-eg"
            onChange={end}
            onFocus={end}
          />
          <div className={upToDate ? "co-art co-was" : "co-art"} aria-hidden>
            <div className="co-code">
              <p>
                <b>In the code</b> <span>infra/database.tf, line&nbsp;22</span>
              </p>
              <div className="co-n">
                <b>5</b>
                <b>4</b>
                <b>3</b>
                <b>2</b>
              </div>
            </div>
            <div className="co-doc" ref={sheet}>
              <div className="co-n">
                <b className="co-w">
                  <i>5</i>
                  <i>6</i>
                </b>
                <b>4</b>
                <b>3</b>
                <b>2</b>
              </div>
              <p>
                <span className="co-st">
                  <span>Drifted</span>
                  <span>Matches the code</span>
                </span>{" "}
                <span>database-runbook.docx</span>
              </p>
            </div>
          </div>
          <label className="co-fix" htmlFor="co-fix">
            Correct it
          </label>
          <p className="co-eg" id="co-eg">
            Made-up example
            <span className="vh">
              : the code says port 5432 and a document says port 6432, until you
              correct it.
            </span>
          </p>
        </div>
        <div className="co-why">
          <p className="co-claim">
            When a document and the code disagree, the code settles it.
          </p>
          <p className="lead">
            Archsilient reads your code, checks every document against it, then
            builds your architecture diagram, secure baseline and threat model.
          </p>
          <a
            className="link co-go"
            href="https://www.vaelith.ai/"
            target="_blank"
            rel="noopener"
          >
            <span>See it at vaelith.ai</span>
            <NewTabNote />
          </a>
        </div>
      </div>
    </section>
  );
}
