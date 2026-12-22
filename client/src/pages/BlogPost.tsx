import MarkdownArticle from "@/components/MarkdownArticle";
import Page from "@/components/Page";
import Tags from "@/components/Tags";
import TextLink from "@/components/TextLink";
import { getPost } from "@/content/blog";
import { formatPostDate, type BlogPost as BlogPostData } from "@/lib/blog";
import { plural } from "@/lib/plural";
import { postTitle, useDocumentTitle } from "@/lib/titles";
import type { PageProps } from "@/routes";
import NotFound from "./NotFound";

function Post({ post }: { post: BlogPostData }) {
  useDocumentTitle(postTitle(post));
  return (
    <Page current="/blog/">
      <article>
        <header className="mast art-mast">
          <div className="wrap grid">
            <p className="mast-back">
              <TextLink back href="/blog/">
                Blog
              </TextLink>
            </p>
            <h1 className="art-h1--post">{post.title}</h1>
            <p className="lead">{post.summary}</p>
            <dl className="art-facts">
              <div>
                <dt>Published</dt>
                <dd>
                  <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                </dd>
              </div>
              <div>
                <dt>Reading time</dt>
                <dd>{plural(post.readingMinutes, "minute", "minutes")}</dd>
              </div>
            </dl>
            <Tags tags={post.tags} />
          </div>
        </header>
        <div className="art art--post on-white">
          <div className="wrap">
            <div className="prose">
              <MarkdownArticle markdown={post.body} />
              <p className="art-end">
                <TextLink back href="/blog/">
                  All posts
                </TextLink>
              </p>
            </div>
          </div>
        </div>
      </article>
    </Page>
  );
}

export default function BlogPost({ path, params }: PageProps) {
  const post = getPost(params.slug);
  return post ? <Post post={post} /> : <NotFound path={path} />;
}
