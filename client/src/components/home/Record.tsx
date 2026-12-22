import { RECORD } from "virtual:record";
import { cveIdCount, productCount } from "virtual:site-facts";
import Lattice from "@/components/Lattice";
import TextLink from "@/components/TextLink";

/** The count, whose block steps up into the hero, and the ledger as a picture. */
export default function Record() {
  return (
    <section className="rec on-dark" id="offensive-security">
      <div className="wrap grid">
        <h2 className="count" data-digits={String(cveIdCount).length}>
          <strong data-fact="cve-ids">{cveIdCount}</strong>{" "}
          <span>published CVE&nbsp;IDs</span>
        </h2>
        <div className="rec-say">
          <p className="lead">
            {"Security flaws I found in "}
            <span data-fact="products">{productCount}</span>{" "}
            <span className="nb">open-source</span> products, one block per
            CVE&nbsp;ID.
          </p>
          <TextLink href="/offensive-security/" vt="#offensive-security">
            See every CVE
          </TextLink>
        </div>
        <div className="rec-pic">
          <Lattice model={RECORD} />
          {/* For the pointer only: the picture leads where the link above does. */}
          <a
            href="/offensive-security/"
            tabIndex={-1}
            aria-hidden="true"
            data-vt="#offensive-security"
          />
        </div>
      </div>
    </section>
  );
}
