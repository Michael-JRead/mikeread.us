import { useId } from "react";
import type { CSSProperties } from "react";
import type { LatticeModel, LatticeRow } from "@/data/lattice";
import { plural } from "@/lib/plural";

/** What turns the picture into the page's filter. */
export interface LatticeFilter {
  /** Keys of the rows whose names are pressed. */
  pressed: string[];
  onToggle: (key: string) => void;
  /** Keys of the list rows on show; the squares of all others are outlines. */
  lit: Set<string>;
  /** What a square stands for, for the spoken name: "Netty, 7 CVE IDs". */
  unit: [one: string, many: string];
  /** Prints each row's count after its name. */
  counts?: boolean;
}

/**
 * One square per thing in a list, in rows that carry a name (see
 * @/data/lattice). On its own it is a picture; with `filter`, the names are
 * toggle buttons and the squares follow the list.
 */
export default function Lattice({
  model: { cols, rows, rest, summary },
  filter,
}: {
  model: LatticeModel;
  filter?: LatticeFilter;
}) {
  const captionId = useId();
  const squares = (blocks: string[]) =>
    blocks.map((key, i) => (
      <li key={i} className={!filter || filter.lit.has(key) ? "b" : "b off"} />
    ));

  return (
    <figure
      className="lat"
      style={{ "--cols": cols } as CSSProperties}
      {...(filter
        ? { "aria-labelledby": captionId }
        : { role: "img", "aria-label": summary })}
    >
      {filter && (
        <figcaption className="vh" id={captionId}>
          {summary}
        </figcaption>
      )}
      <div className="lat-in" aria-hidden={!filter || undefined}>
        {rows.map(row => (
          <div key={row.key} className="lat-row">
            {filter ? (
              <RowButton row={row} filter={filter} />
            ) : (
              <p className="lat-k">{row.label}</p>
            )}
            <ul className="lat-run" aria-hidden="true">
              {squares(row.blocks)}
            </ul>
          </div>
        ))}
        {rest && (
          <div className="lat-row lat-row--rest">
            <p className="lat-k">{rest.label}</p>
            <div className="lat-tail" aria-hidden="true">
              {rest.clusters.map((blocks, i) => (
                <ul key={i} className="lat-cl">
                  {squares(blocks)}
                </ul>
              ))}
            </div>
          </div>
        )}
      </div>
    </figure>
  );
}

function RowButton({
  row: { key, label, blocks },
  filter: { pressed, onToggle, unit, counts },
}: {
  row: LatticeRow;
  filter: LatticeFilter;
}) {
  return (
    <button
      type="button"
      className="lat-k"
      aria-pressed={pressed.includes(key)}
      aria-label={`${label}, ${plural(blocks.length, ...unit)}`}
      onClick={() => onToggle(key)}
    >
      <span>{label}</span>
      {counts && (
        <span className="n" aria-hidden="true">
          {blocks.length}
        </span>
      )}
    </button>
  );
}
