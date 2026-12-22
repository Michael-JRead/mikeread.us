import { certificationCount } from "virtual:site-facts";
import TextLink from "@/components/TextLink";
import { CERTIFICATIONS, EXPERIENCES } from "@/data/siteContent";

/** Oldest first, as the line is read. */
const JOBS = [...EXPERIENCES].reverse();

/** Short names in CERTIFICATIONS, and what to print where that is too short. */
const TOP_CERTIFICATIONS = [
  { shortName: "CISSP" },
  { shortName: "CISM" },
  { shortName: "CCSP" },
  {
    shortName: "Solutions Architect Pro",
    as: "AWS Solutions Architect Professional",
  },
].map(({ shortName, as }) => {
  if (!CERTIFICATIONS.some(c => c.shortName === shortName))
    throw new Error(
      `client/src/components/home/Career.tsx shows the certification "${shortName}", which is not in CERTIFICATIONS in client/src/data/siteContent.ts.`
    );
  return as ?? shortName;
});

export default function Career() {
  return (
    <section className="road-band band on-white" id="experience">
      <div className="wrap">
        <h2>{`From the Marine Corps to ${EXPERIENCES[0].company}`}</h2>
        <ol className="road" data-jobs="">
          {JOBS.map(({ role, company, short, period }) => (
            <li key={period}>
              <span className="road-y">{period.replace(/\s*-\s*/, "–")}</span>
              <b className="road-r">{role}</b>
              <span className="road-c">{short ?? company}</span>
            </li>
          ))}
        </ol>
        <div className="cred" id="certifications">
          <ul>
            {TOP_CERTIFICATIONS.map(name => (
              <li key={name}>{name}</li>
            ))}
          </ul>
          <div className="cred-base on-dark" id="education">
            <span>Active Secret clearance</span>
            <p className="cred-links" id="case-studies">
              <TextLink href="/credentials/" vt="">
                {`See all ${certificationCount} certifications and my degrees`}
              </TextLink>
              <TextLink href="/case-studies/">Case studies</TextLink>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
