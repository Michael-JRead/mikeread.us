import { SNAPSHOT } from "virtual:htb-snapshot";

/**
 * Most solved first. Nothing goes by a category's name, so a new one appears by
 * itself. A missing count is 0, as in the sync script.
 */
const CATEGORIES = (SNAPSHOT.challengeCategories ?? [])
  .map(({ name, solved, total }) => ({
    name,
    solved: solved ?? 0,
    total: total ?? 0,
  }))
  .sort(
    (a, b) =>
      b.solved - a.solved || b.total - a.total || a.name.localeCompare(b.name)
  );

/** Every challenge category, solved out of total. */
export default function CategoryCoverage() {
  if (CATEGORIES.length === 0) return null;
  return (
    <section
      className="band band--ref on-white"
      id="challenges"
      aria-labelledby="ch-h"
    >
      <div className="wrap">
        <div className="sec-h">
          <h2 id="ch-h">Challenges by category</h2>
        </div>
        <ul className="cats">
          {CATEGORIES.map(({ name, solved, total }) => (
            <li key={name}>
              <p>
                {name}
                <span>
                  {`${solved} of ${total}`}
                  <span className="vh"> solved</span>
                </span>
              </p>
              <i aria-hidden="true">
                <b
                  style={{
                    width: `${(total && Math.min(solved / total, 1) * 100).toFixed(1)}%`,
                  }}
                />
              </i>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
