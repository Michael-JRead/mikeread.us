import type { CSSProperties } from "react";
import { SEVERITY } from "virtual:severity";
import { cveIdCount } from "virtual:site-facts";
import { useSeverityBar } from "./useSeverityBar";

/** One part of the bar, and the link under it. */
const PARTS = SEVERITY.map(({ band, count }, i) => ({
  key: band.toLowerCase(),
  band,
  count,
  unit: count === 1 ? "CVE" : "CVEs",
  /** How many CVEs stand before it: the bar fills in this order. */
  before: SEVERITY.slice(0, i).reduce((n, s) => n + s.count, 0),
}));

/**
 * The last label ends with the bar and the one before it gives way. That needs
 * the last two parts to be about a fifth of the bar and no part before them to be
 * thinner than its word. Otherwise the labels simply follow each other.
 */
const share = (count: number) => count / cveIdCount;
const FLOW =
  PARTS.length > 4 ||
  (PARTS.length > 2 &&
    (share(PARTS.at(-2)!.count + PARTS.at(-1)!.count) < 0.18 ||
      PARTS.slice(0, -2).some(({ count }) => share(count) < 0.14)));

const vars = (values: Record<`--${string}`, number>) => values as CSSProperties;

/**
 * The count, whose block steps up into the hero, and the same CVEs as one bar cut
 * by severity. The heading always says the total: the answer to a part of the bar
 * is a second line laid over it, for the eye only, because the links say it too.
 */
export default function Record() {
  const { root, bar, ready, active, arrival, onArrived, handlers } =
    useSeverityBar();
  const answer = PARTS.find(({ key }) => key === active);
  const on = (key: string) => (key === active ? "on" : undefined);
  return (
    <section className="rec on-dark" id="offensive-security" data-sv={active}>
      <div className="wrap grid">
        <h2 className="count sv-h" data-digits={String(cveIdCount).length}>
          <span className="sv-now">
            <strong data-fact="cve-ids">{cveIdCount}</strong>{" "}
            <span>published CVEs</span>
          </span>
          <span className="sv-now sv-alt" aria-hidden>
            <b data-t={cveIdCount}>
              {/* The key: every new answer rises into the numeral afresh. */}
              <i
                key={active}
                className={
                  answer &&
                  (String(answer.count).length < String(cveIdCount).length
                    ? "go r"
                    : "go")
                }
                data-n={answer?.count}
              />
            </b>{" "}
            <span>{answer && `${answer.key} ${answer.unit}`}</span>
          </span>
        </h2>
        <div
          ref={root}
          className={ready ? "sv sv-js" : "sv"}
          role="group"
          aria-label={`${cveIdCount} CVEs by severity`}
          style={vars({ "--t": cveIdCount, "--k": PARTS.length })}
          {...handlers}
        >
          <div
            ref={bar}
            className={arrival ? `sv-bar sv-${arrival}` : "sv-bar"}
            aria-hidden
            onAnimationEnd={onArrived}
          >
            {PARTS.map(({ key, count, before }) => (
              <i
                key={key}
                className={on(key)}
                data-b={key}
                style={vars({ "--n": count, "--a": before })}
              />
            ))}
          </div>
          {/* Safari drops the list role along with the bullets. */}
          <ul className={FLOW ? "sv-k sv-flow" : "sv-k"} role="list">
            {PARTS.map(({ key, band, count, unit }) => (
              <li key={key} style={vars({ "--n": count })}>
                <a
                  className={on(key)}
                  href={`/offensive-security/?sev=${key}`}
                  data-b={key}
                  data-n={count}
                >
                  <b data-fact={`cves-${key}`}>{count}</b> <span>{band}</span>
                  <span className="vh"> {unit}</span>
                </a>
              </li>
            ))}
          </ul>
          <a
            className="link sv-all"
            href="/offensive-security/"
            data-vt="#offensive-security"
          >
            <span>See all</span>
            <span className="vh"> {cveIdCount} CVEs</span>
          </a>
        </div>
      </div>
    </section>
  );
}
