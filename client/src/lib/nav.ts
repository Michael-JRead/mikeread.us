import { HAS_BLOG_POSTS } from "@/content/blog/count";
import { NAV_ITEMS } from "@/data/siteContent";

/**
 * The header's items. The Blog link appears once a post is published, so no link
 * points at an empty page.
 */
export const SITE_NAV = NAV_ITEMS.filter(
  item => item.href !== "/blog/" || HAS_BLOG_POSTS
);

/**
 * A page's address as GitHub Pages serves it: every page is a folder, and the
 * address without the last slash only redirects to the one with it. A #section
 * stays, and so does the address of a file.
 */
export const addressOf = (path: string) =>
  path.replace(/^((?:\/[^/?#.]+)+)(?=[?#]|$)/, "$1/");
