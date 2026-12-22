import Page from "@/components/Page";
import TextLink from "@/components/TextLink";
import {
  CERTIFICATIONS,
  EDUCATION,
  type CertificationItem,
} from "@/data/siteContent";
import { groupBy } from "@/lib/groupBy";
import { TITLES, useDocumentTitle } from "@/lib/titles";

const BY_ISSUER = [...groupBy(CERTIFICATIONS, c => c.issuer)];

/** The full name, where it says more than the short one. */
function fullName({ name, shortName }: CertificationItem) {
  return name.replace(/^CompTIA /, "") === shortName ? null : name;
}

export default function Credentials() {
  useDocumentTitle(TITLES.credentials);
  return (
    <Page current="/credentials/">
      <section className="mast on-white" aria-labelledby="page-h">
        <div className="wrap grid">
          <h1 id="page-h">Credentials</h1>
          <p className="cred-flag on-dark">Active Secret clearance</p>
        </div>
      </section>
      <div className="ref band--ref band--join on-white">
        <div className="wrap">
          <div id="certifications">
            {BY_ISSUER.map(([issuer, certifications]) => (
              <section
                key={issuer}
                className="ref-grp"
                aria-labelledby={`issuer-${issuer}`}
              >
                <h2 id={`issuer-${issuer}`}>
                  {issuer === "AWS" ? "Amazon Web Services" : issuer}
                </h2>
                <ul className="ref-cells">
                  {certifications.map(certification => (
                    <li key={certification.name}>
                      <b>{certification.shortName}</b>
                      {fullName(certification) && (
                        <span>{certification.name}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <section className="ref-grp" id="education" aria-labelledby="edu-h">
            <h2 id="edu-h">Education</h2>
            <ul className="ref-rows">
              {EDUCATION.map(({ degree, institution, honors, period }) => (
                <li key={degree} className="ref-row">
                  <h3>{degree}</h3>
                  <p>{honors ? `${institution}, ${honors}` : institution}</p>
                  <span className="ref-meta">{period}</span>
                </li>
              ))}
              <li className="ref-row ref-row--link" id="case-studies">
                <TextLink href="/case-studies/">Case studies</TextLink>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </Page>
  );
}
