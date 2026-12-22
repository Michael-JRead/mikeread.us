import { RECORD } from "virtual:record";
import { cveIdCount, productCount, writeUpCount } from "virtual:site-facts";
import Lattice from "@/components/Lattice";
import NewTabNote from "@/components/NewTabNote";
import Page from "@/components/Page";
import Arsenal from "@/components/offsec/Arsenal";
import Ledger, { CVE_IDS } from "@/components/offsec/Ledger";
import Method from "@/components/offsec/Method";
import { useLedgerState } from "@/components/offsec/useLedgerState";
import { ArrowGo, ArrowOut, StepsPicture } from "@/components/pictures";
import { SITE_META } from "@/data/siteContent";
import { TITLES, useDocumentTitle } from "@/lib/titles";

export default function OffensiveSecurity() {
  useDocumentTitle(TITLES.offensiveSecurity);
  const ledger = useLedgerState();
  const { state, dispatch, rows } = ledger;
  return (
    <Page current="/offensive-security/">
      <section className="mast mast--split on-dark" aria-labelledby="page-h">
        <div className="wrap grid">
          <div className="mast-say">
            <h1
              className="count"
              id="page-h"
              data-digits={String(cveIdCount).length}
            >
              <strong>{cveIdCount}</strong> <span>published CVE&nbsp;IDs</span>
            </h1>
            <p className="lead">
              {`Security flaws I found in ${productCount} `}
              <span className="nb">open-source</span> products. Every row links
              to its public record.
            </p>
          </div>
          <div className="mast-pic">
            <Lattice
              model={RECORD}
              filter={{
                pressed: state.vendorKey ? [state.vendorKey] : [],
                onToggle: key =>
                  dispatch({
                    type: "setVendor",
                    key: key === state.vendorKey ? null : key,
                  }),
                lit: new Set(rows.map(d => d.ref)),
                unit: CVE_IDS,
              }}
            />
          </div>
        </div>
      </section>
      <Ledger {...ledger} />
      <Method />
      <Arsenal />
      <section className="band band--ref band--join" aria-label="See also">
        <div className="wrap">
          <div className="cards">
            <a className="card card--7 on-dark" href="/hackthebox/" data-vt="">
              <span className="tile-k">Hack The Box</span>
              <h3>{`${writeUpCount} hacking labs, written up step by step`}</h3>
              <ArrowGo />
              <StepsPicture />
            </a>
            <a
              className="card card--5"
              href={SITE_META.social.github}
              target="_blank"
              rel="noopener"
            >
              <span className="tile-k">GitHub</span>
              <h3>
                Code and tools
                <NewTabNote />
              </h3>
              <ArrowOut />
            </a>
          </div>
        </div>
      </section>
    </Page>
  );
}
