import NewTabNote from "@/components/NewTabNote";
import Page from "@/components/Page";
import TextLink from "@/components/TextLink";
import { CASE_STUDIES, type CaseStudyItem } from "@/data/caseStudies";
import { groupBy } from "@/lib/groupBy";
import { TITLES, useDocumentTitle } from "@/lib/titles";

const GROUPS = [...groupBy(CASE_STUDIES, study => study.category)];

function Study({ title, url, description, format }: CaseStudyItem) {
  // The arrow is drawn after the last word and stays on its line.
  const last = title.lastIndexOf(" ") + 1;
  return (
    <li className="ref-row">
      <h3>
        <a href={url} target="_blank" rel="noopener">
          {title.slice(0, last)}
          <span className="ext">{title.slice(last)}</span>
          <NewTabNote />
        </a>
      </h3>
      {description && <p>{description}</p>}
      <span className="ref-meta">{format}</span>
    </li>
  );
}

export default function CaseStudies() {
  useDocumentTitle(TITLES.caseStudies);
  return (
    <Page>
      <section className="mast on-sand" aria-labelledby="page-h">
        <div className="wrap grid">
          <p className="mast-back">
            <TextLink back href="/credentials/#education">
              Education
            </TextLink>
          </p>
          <h1 id="page-h">Case studies</h1>
          <p className="lead">
            Reports, policies and architecture presentations.
          </p>
        </div>
      </section>
      <div className="ref band--ref">
        <div className="wrap">
          {GROUPS.map(([category, studies], i) => (
            <section
              key={category}
              className="ref-grp"
              aria-labelledby={`group-${i}`}
            >
              <h2 id={`group-${i}`}>{category}</h2>
              <ul className="ref-rows">
                {studies.map(study => (
                  <Study key={study.url} {...study} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </Page>
  );
}
