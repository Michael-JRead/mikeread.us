import { cveIdCount, productCount } from "virtual:site-facts";
import Lattice from "@/components/Lattice";
import Page from "@/components/Page";
import CategoryCoverage from "@/components/htb/CategoryCoverage";
import MachineIndex, { WRITE_UPS } from "@/components/htb/MachineIndex";
import ProfileBand from "@/components/htb/ProfileBand";
import { LEVELS, ROWS, type Difficulty } from "@/components/htb/machines";
import { useMachineIndex } from "@/components/htb/useMachineIndex";
import { ArrowGo } from "@/components/pictures";
import { TITLES, useDocumentTitle } from "@/lib/titles";

export default function HackTheBox() {
  useDocumentTitle(TITLES.hackTheBox);
  const index = useMachineIndex();
  const { state, dispatch, rows } = index;
  return (
    <Page current="/hackthebox/">
      <section className="mast mast--split on-dark" aria-labelledby="page-h">
        <div className="wrap grid">
          <div className="mast-say">
            <h1
              className="count"
              id="page-h"
              data-digits={String(ROWS.length).length}
            >
              <strong>{ROWS.length}</strong> <span>Hack The Box write-ups</span>
            </h1>
            <p className="lead">
              Retired machines, worked through step by step.
            </p>
          </div>
          <div className="mast-pic">
            <Lattice
              model={LEVELS}
              filter={{
                pressed: state.diff,
                onToggle: key =>
                  dispatch({ type: "toggleDiff", diff: key as Difficulty }),
                lit: new Set(rows.map(w => w.slug)),
                unit: WRITE_UPS,
                counts: true,
              }}
            />
          </div>
        </div>
      </section>
      <ProfileBand />
      <MachineIndex {...index} />
      <CategoryCoverage />
      <section className="band band--ref" aria-label="See also">
        <div className="wrap">
          <div className="cards">
            <a className="card on-dark" href="/offensive-security/" data-vt="">
              <span className="tile-k">Research</span>
              <h3>
                {`${cveIdCount} published CVE IDs in ${productCount} `}
                <span className="nb">open-source</span> products
              </h3>
              <ArrowGo />
            </a>
          </div>
        </div>
      </section>
    </Page>
  );
}
