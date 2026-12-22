import Page from "@/components/Page";
import PlainText from "@/components/PlainText";
import Tags from "@/components/Tags";
import TextLink from "@/components/TextLink";
import { ArrowBack, ArrowGo } from "@/components/pictures";
import Contents from "@/components/walkthrough/Contents";
import RichText from "@/components/walkthrough/RichText";
import { Blocks } from "@/components/walkthrough/blocks";
import { SITE_META } from "@/data/siteContent";
import { loadedWalkthrough } from "@/data/walkthroughs/loaders";
import { WALKTHROUGH_SUMMARIES } from "@/data/walkthroughs/summaries";
import type { WalkthroughDoc } from "@/data/walkthroughs/types";
import { withoutMarkdown } from "@/lib/markdown";
import { useDocumentTitle, walkthroughTitle } from "@/lib/titles";
import NotFound from "@/pages/NotFound";
import type { PageProps } from "@/routes";

const ALL = "/hackthebox/#walkthroughs";

/** The write-ups before and after this one, in the order /hackthebox has them by date. */
function Neighbours({ slug }: { slug: string }) {
  const i = WALKTHROUGH_SUMMARIES.findIndex(w => w.slug === slug);
  const previous = WALKTHROUGH_SUMMARIES[i - 1];
  const next = WALKTHROUGH_SUMMARIES[i + 1];
  return (
    <nav className="band band--ref" aria-label="More write-ups">
      <div className="wrap">
        <div className="cards">
          {previous && (
            <a
              className="card card--7 pn-prev"
              href={`/hackthebox/walkthroughs/${previous.slug}/`}
            >
              <span className="tile-k">Previous write-up</span>
              <h3>{previous.name}</h3>
              <ArrowBack />
            </a>
          )}
          {next && (
            <a
              className="card card--5 on-dark pn-next"
              href={`/hackthebox/walkthroughs/${next.slug}/`}
            >
              <span className="tile-k">Next write-up</span>
              <h3>{next.name}</h3>
              <ArrowGo />
            </a>
          )}
        </div>
      </div>
    </nav>
  );
}

function Masthead({ doc }: { doc: WalkthroughDoc }) {
  return (
    <header className="mast art-mast">
      <div className="wrap grid">
        <p className="mast-back">
          <TextLink back href={ALL}>
            All write-ups
          </TextLink>
        </p>
        <h1>{doc.name}</h1>
        <p className="lead">
          <RichText text={doc.summary} />
        </p>
        <dl className="art-facts">
          <div>
            <dt>Difficulty</dt>
            <dd>
              <span className="lvl" data-band={doc.difficulty}>
                {doc.difficulty}
              </span>
            </dd>
          </div>
          <div>
            <dt>Operating system</dt>
            <dd>{doc.os}</dd>
          </div>
          <div>
            <dt>Retired</dt>
            <dd>{doc.retired}</dd>
          </div>
          {doc.ip && (
            <div>
              <dt>Address</dt>
              <dd>{doc.ip}</dd>
            </div>
          )}
        </dl>
      </div>
    </header>
  );
}

function Walkthrough({ doc }: { doc: WalkthroughDoc }) {
  useDocumentTitle(walkthroughTitle(doc));
  return (
    <Page current="/hackthebox/">
      <article>
        <Masthead doc={doc} />
        <div className="art on-white">
          <div className="wrap">
            <Contents sections={doc.sections} />
            <div className="prose">
              <p className="art-epi">
                <RichText text={doc.lede} />
              </p>
              <Tags tags={doc.tags} label="Techniques" />
              {doc.sections.map(({ id, num, title, blocks }) => (
                <section key={id} id={id} aria-labelledby={`h-${id}`}>
                  <h2 id={`h-${id}`}>
                    <span className="num">{num}</span>
                    <PlainText text={withoutMarkdown(title)} />
                  </h2>
                  <Blocks blocks={blocks} />
                </section>
              ))}
              <p className="art-end">
                <TextLink back href={ALL}>
                  All write-ups
                </TextLink>
                <TextLink href={SITE_META.social.hackthebox}>
                  Hack The Box profile
                </TextLink>
              </p>
            </div>
          </div>
        </div>
      </article>
      <Neighbours slug={doc.slug} />
    </Page>
  );
}

export default function WalkthroughPage({ path, params }: PageProps) {
  // The route loads the write-up before this renders (see routes.tsx).
  const doc = loadedWalkthrough(params.slug);
  return doc ? <Walkthrough doc={doc} /> : <NotFound path={path} />;
}
