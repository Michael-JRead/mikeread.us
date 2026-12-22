// Build-time entry: scripts/postbuild-pages.mjs and scripts/check-dist.mjs import
// the bundle made from this file (dist/ssr, never published).

import { renderToString } from "react-dom/server";
import App from "./App";
import { renderedTitle } from "./lib/titles";
import { pageFor } from "./routes";

export { ORIGIN, PAGES, REDIRECTS } from "./lib/head";
export { addressOf } from "./lib/nav";
export { POSTS } from "./content/blog";
export { EXPERIENCES, SITE_META } from "./data/siteContent";

/**
 * The HTML of one page, exactly as the browser's first render produces it, and
 * the document title that page will set.
 */
export async function render(
  path: string
): Promise<{ html: string; title: string }> {
  await pageFor(path).ready;
  const html = renderToString(<App path={path} />);
  return { html, title: renderedTitle };
}
