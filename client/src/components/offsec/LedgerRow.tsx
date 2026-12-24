import { memo } from "react";
import NewTabNote from "@/components/NewTabNote";
import PlainText from "@/components/PlainText";
import Toggletip from "@/components/Toggletip";
import Row, { type RowState } from "@/components/dossier/Row";
import {
  bandOfId,
  bandOfWord,
  cveIdsOf,
  cveScoreOf,
  cveUrlOf,
  vendorWordOf,
  type PublishedFinding,
} from "@/data/cve";
import { plural } from "@/lib/plural";
import {
  cisaTip,
  extraRecords,
  productOf,
  scoreSentence,
  unscoredTip,
} from "./ledger";

/** Where the score beside a CVE ID comes from. */
function ScoreNote({ d, id }: { d: PublishedFinding; id: string }) {
  const score = cveScoreOf(d, id);
  if (score) {
    const byCisa = score.source === "cisa";
    return (
      <>
        <span className="vh">Severity </span>
        {`${bandOfId(d, id)} · CVSS ${score.version}${byCisa ? " · " : ""}`}
        {byCisa && <Toggletip word="CISA" text={cisaTip(score)} />}
      </>
    );
  }
  const word = vendorWordOf(d);
  if (word && bandOfWord(word))
    return (
      <>
        <span className="vh">Severity </span>
        {`${bandOfId(d, id)} · `}
        <Toggletip word="No score yet" text={unscoredTip(word)} />
      </>
    );
  return "No score yet";
}

/** A CVE ID with the score in its own record: a dash in the severity's colour until there is one. */
export function IdLine({ d, id }: { d: PublishedFinding; id: string }) {
  const score = cveScoreOf(d, id);
  return (
    <div className="idx-id" id={id} data-band={bandOfId(d, id)}>
      {score ? (
        <span className="idx-score">{score.score.toFixed(1)}</span>
      ) : (
        <span className="idx-score" aria-hidden="true">
          –
        </span>
      )}
      <span className="idx-idt">
        <a href={cveUrlOf(d, id)} target="_blank" rel="noopener">
          {id}
          <NewTabNote />
        </a>
        <small>
          <ScoreNote d={d} id={id} />
        </small>
      </span>
    </div>
  );
}

function Records({ d }: { d: PublishedFinding }) {
  const { name, org } = productOf(d);
  return (
    <>
      <h3>Public records</h3>
      <ul className="idx-recs">
        {extraRecords(d).map(({ label, url }) => (
          <li key={url}>
            <a className="plain" href={url} target="_blank" rel="noopener">
              {label}
              <NewTabNote />
            </a>
          </li>
        ))}
      </ul>
      <div className="idx-fine">
        {cveIdsOf(d).map(id => (
          <p key={id}>{scoreSentence(d, id)}</p>
        ))}
        <p>{`Product: ${name}, ${org}`}</p>
      </div>
    </>
  );
}

/** One published finding: its CVE IDs, what it is, the product and the CWE. */
export default memo(function LedgerRow({
  d,
  ...state
}: RowState & { d: PublishedFinding }) {
  const records = extraRecords(d).length;
  return (
    <Row
      {...state}
      row={d.ref}
      name={
        <div className="idx-ids">
          {cveIdsOf(d).map(id => (
            <IdLine key={id} d={d} id={id} />
          ))}
        </div>
      }
      title={
        <>
          <span className="vh">Finding: </span>
          <PlainText text={d.title} />
        </>
      }
      facts={
        <p className="idx-prod">
          <span className="vh">Product: </span>
          <b>{d.vendor}</b>
          {d.cwe && <small>{d.cwe}</small>}
        </p>
      }
      more={
        records > 0
          ? {
              button: (
                <>
                  {plural(records, "record", "records")}
                  <span className="vh">{` for ${d.ref}`}</span>
                </>
              ),
              panel: <Records d={d} />,
            }
          : undefined
      }
    />
  );
});
