import { memo } from "react";
import Tags from "@/components/Tags";
import Row, { type RowState } from "@/components/dossier/Row";
import RichText from "@/components/walkthrough/RichText";
import type { Machine } from "./machines";
import { rememberRow } from "./useMachineIndex";

const linkTo = ({ slug }: Machine) => ({
  href: `/hackthebox/walkthroughs/${slug}/`,
  onClick: () => rememberRow(slug),
});

/** The machine with its difficulty. `id` is for where it stands without a row. */
export function MachineName({ w, id }: { w: Machine; id?: string }) {
  return (
    <div className="idx-name" id={id}>
      <span className="lvl" data-band={w.difficulty}>
        <span className="vh">Difficulty: </span>
        {w.difficulty}
      </span>
      <a {...linkTo(w)}>{w.name}</a>
    </div>
  );
}

function Chain({ w }: { w: Machine }) {
  return (
    <>
      <h3>Attack chain</h3>
      <ol className="chain">
        {w.bullets.map(step => (
          <li key={step}>
            <span>
              <RichText text={step} />
            </span>
          </li>
        ))}
      </ol>
      <Tags tags={w.tags} label="Techniques" />
      <a
        className="btn btn--ink"
        {...linkTo(w)}
        aria-label={`Read the ${w.name} write-up`}
      >
        Read the write-up
      </a>
    </>
  );
}

/** One write-up: the machine, how it falls, its system and when it retired. */
export default memo(function MachineRow({
  w,
  ...state
}: RowState & { w: Machine }) {
  return (
    <Row
      {...state}
      row={w.slug}
      id={w.slug}
      name={<MachineName w={w} />}
      title={<RichText text={w.summary} />}
      titleClass="idx-ttl idx-sum"
      facts={
        <p className="idx-prod">
          <b>{w.os}</b>
          <small>{`Retired ${w.retired}`}</small>
        </p>
      }
      more={{
        button: "Chain",
        label: `Attack chain and techniques for ${w.name}`,
        panel: <Chain w={w} />,
      }}
    />
  );
});
