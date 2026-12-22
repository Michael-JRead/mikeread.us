import { HAS_BLOG_POSTS } from "@/content/blog/count";
import { SITE_META } from "@/data/siteContent";
import ProfileLinks from "./ProfileLinks";

export default function Footer() {
  return (
    <footer className="foot on-dark">
      <div className="wrap">
        <p>{`© ${__BUILD_YEAR__} ${SITE_META.fullName}`}</p>
        <nav aria-label="Elsewhere">
          {HAS_BLOG_POSTS && (
            <a className="foot-rss" href="/rss.xml">
              RSS
            </a>
          )}
          <ProfileLinks />
        </nav>
      </div>
    </footer>
  );
}
