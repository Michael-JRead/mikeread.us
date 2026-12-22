import Page from "@/components/Page";
import Tags from "@/components/Tags";
import TextLink from "@/components/TextLink";
import { POSTS } from "@/content/blog";
import { formatPostDate } from "@/lib/blog";
import { TITLES, useDocumentTitle } from "@/lib/titles";

const Feed = () => <TextLink href="/rss.xml">RSS feed</TextLink>;

export default function Blog() {
  useDocumentTitle(TITLES.blog);
  return (
    <Page current="/blog/">
      <section className="mast" aria-labelledby="page-h">
        <div className="wrap grid">
          <h1 id="page-h">Blog</h1>
          <p className="lead">
            Notes on vulnerability research, disclosure, and the security work
            behind the CVEs.
          </p>
        </div>
      </section>
      <div className="ref band--ref band--join">
        <div className="wrap">
          {POSTS.length === 0 ? (
            <div className="ref-none">
              <p>No posts yet.</p>
              <Feed />
            </div>
          ) : (
            <>
              <ul className="ref-rows ref-posts">
                {POSTS.map(post => (
                  <li key={post.slug} className="ref-row">
                    <h2>
                      <a href={`/blog/${post.slug}/`}>{post.title}</a>
                    </h2>
                    <p>{post.summary}</p>
                    <Tags tags={post.tags} />
                    <span className="ref-meta">
                      <time dateTime={post.date}>
                        {formatPostDate(post.date)}
                      </time>
                      {` · ${post.readingMinutes} min read`}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="ref-feed">
                <Feed />
              </p>
            </>
          )}
        </div>
      </div>
    </Page>
  );
}
