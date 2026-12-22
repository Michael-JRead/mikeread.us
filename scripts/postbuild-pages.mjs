// Turns the client build into the published site: prerenders every page with its
// own <head>, and writes the redirect pages, sitemap, RSS feed, robots.txt and
// security.txt. Runs after build-site.mjs; check-dist.mjs then verifies the result.

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

process.env.NODE_ENV = "production"; // React's server renderer reads it on import.

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "dist", "public");
const ssrEntry = path.join(root, "dist", "ssr", "entry-server.js");
const manifestPath = path.join(outDir, ".vite", "manifest.json");

for (const file of [ssrEntry, manifestPath]) {
  if (!fs.existsSync(file)) {
    console.error(`${file} is missing. Run node scripts/build-site.mjs first.`);
    process.exit(1);
  }
}

const { ORIGIN, PAGES, POSTS, REDIRECTS, SITE_META, addressOf, render } =
  await import(pathToFileURL(ssrEntry).href);

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
fs.rmSync(path.dirname(manifestPath), { recursive: true });

function write(relative, content) {
  const file = path.join(outDir, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

const xml = v =>
  String(v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// --- <head> -------------------------------------------------------------------

const SHARE_IMAGE = {
  url: `${ORIGIN}/assets/og-card-v6.png`,
  type: "image/png",
  width: 1200,
  height: 630,
  alt: `${SITE_META.fullName}, ${SITE_META.role}`,
};

// The published pages load nothing from other sites and run no inline script.
// Inline style attributes are allowed because React writes them into the
// prerendered HTML; <style> elements are not. (frame-ancestors has no effect in a
// <meta> policy, so it is left out.)
const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "style-src-attr 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

const meta = (key, name, content) =>
  `<meta ${key}="${name}" content="${xml(content)}" />`;

const securityTags = policy => [
  meta("http-equiv", "Content-Security-Policy", policy),
  meta("name", "referrer", "strict-origin-when-cross-origin"),
];

function headTags(page) {
  const { title, description, canonical, noindex, structuredData } = page;
  return [
    ...securityTags(CONTENT_SECURITY_POLICY),
    `<title>${xml(title)}</title>`,
    meta("name", "description", description),
    canonical && `<link rel="canonical" href="${xml(canonical)}" />`,
    noindex && meta("name", "robots", "noindex"),
    meta("property", "og:title", title),
    meta("property", "og:description", description),
    meta("property", "og:type", structuredData ? "profile" : "website"),
    canonical && meta("property", "og:url", canonical),
    meta("property", "og:site_name", SITE_META.fullName),
    meta("property", "og:image", SHARE_IMAGE.url),
    meta("property", "og:image:type", SHARE_IMAGE.type),
    meta("property", "og:image:width", SHARE_IMAGE.width),
    meta("property", "og:image:height", SHARE_IMAGE.height),
    meta("property", "og:image:alt", SHARE_IMAGE.alt),
    meta("name", "twitter:card", "summary_large_image"),
    meta("name", "twitter:title", title),
    meta("name", "twitter:description", description),
    meta("name", "twitter:image", SHARE_IMAGE.url),
    meta("name", "twitter:image:alt", SHARE_IMAGE.alt),
    // Data, not script: the policy above does not apply to it.
    structuredData &&
      `<script type="application/ld+json">${JSON.stringify(structuredData).replace(/</g, "\\u003c")}</script>`,
  ].filter(Boolean);
}

// --- Pages --------------------------------------------------------------------

const template = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
const TITLE =
  /[ \t]*<!--(?:(?!-->)[\s\S])*postbuild-pages[\s\S]*?-->\s*<title>[^<]*<\/title>/;
const ROOT = '<div id="app_root"></div>';
if (!TITLE.test(template) || !template.includes(ROOT)) {
  console.error(
    'client/index.html must keep its <title> (with the comment above it) and an empty <div id="app_root"></div>: the build fills them in.'
  );
  process.exit(1);
}

/** The scripts a page needs beyond the main one. */
function pageChunks({ path: page, modules }) {
  const scripts = new Set();
  const visit = key => {
    const chunk = manifest[key];
    if (!chunk)
      throw new Error(
        `${page} lists the module ${key}, which has no chunk of its own. Correct "modules" for that page in client/src/lib/head.ts.`
      );
    if (chunk.isEntry || scripts.has(chunk.file)) return;
    scripts.add(chunk.file);
    chunk.imports?.forEach(visit);
  };
  modules.forEach(visit);
  return [...scripts];
}

for (const page of PAGES) {
  const rendered = await render(page.path);
  const { title } = rendered;
  // React puts preload hints for important images ahead of the page's own HTML.
  // They do more good in the <head>.
  const [hints] = rendered.html.match(/^(?:<link rel="preload"[^>]*>)*/);
  const html = rendered.html.slice(hints.length);
  if (title !== page.title) {
    console.error(
      `${page.path}: the page sets the title "${title}" but its <head> says "${page.title}". They must match: see client/src/lib/titles.ts${page.path.includes("/walkthroughs/") ? "; the write-up has to be in loaders.ts, and its name, os and difficulty the same in its own file and in summaries.ts" : ""}.`
    );
    process.exit(1);
  }
  const tags = [
    ...headTags(page),
    ...(hints.match(/<link[^>]*>/g) ?? []),
    // The chunks the main script is about to ask for, fetched alongside it.
    ...pageChunks(page).map(
      file => `<link rel="modulepreload" crossorigin href="/${file}" />`
    ),
  ];
  // Replacement functions, so a "$&" in page text is not read as a pattern.
  const document = template
    .replace(TITLE, () => tags.map(tag => `    ${tag}`).join("\n"))
    .replace(
      ROOT,
      () => `<div id="app_root" data-path="${page.path}">${html}</div>`
    );
  write(
    page.path === "/404" ? "404.html" : path.join(page.path, "index.html"),
    document
  );
}
console.log(`Prerendered ${PAGES.length} pages.`);

for (const { from, to } of REDIRECTS) {
  const address = addressOf(to);
  write(
    path.join(from, "index.html"),
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="only light" />
    ${securityTags("default-src 'none'; base-uri 'none'; form-action 'none'").join("\n    ")}
    <title>This page has moved | ${xml(SITE_META.fullName)}</title>
    <link rel="canonical" href="${ORIGIN}${address}" />
    <meta http-equiv="refresh" content="0; url=${address}" />
  </head>
  <body>
    <p>This page has moved to <a href="${address}">${ORIGIN}${address}</a>.</p>
  </body>
</html>
`
  );
}
console.log(`Wrote ${REDIRECTS.length} redirect pages.`);

// --- sitemap.xml, robots.txt --------------------------------------------------

const lastmod = new Date().toISOString().slice(0, 10);
const indexed = PAGES.filter(p => !p.noindex);
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexed
  .map(
    ({ canonical, priority }) => `  <url>
    <loc>${xml(canonical)}</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>${priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`
);
write(
  "robots.txt",
  `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`
);
console.log(`Wrote sitemap.xml (${indexed.length} URLs) and robots.txt.`);

// --- rss.xml --------------------------------------------------------------------
// Always written, so the <link rel="alternate"> in index.html never 404s; an
// empty channel is valid RSS.

const pubDate = post => new Date(`${post.date}T12:00:00Z`).toUTCString();
const items = POSTS.map(post => {
  const link = `${ORIGIN}${addressOf(`/blog/${post.slug}`)}`;
  return [
    "    <item>",
    `      <title>${xml(post.title)}</title>`,
    `      <link>${link}</link>`,
    `      <guid isPermaLink="true">${link}</guid>`,
    `      <pubDate>${pubDate(post)}</pubDate>`,
    `      <description>${xml(post.summary.replace(/\s+/g, " ").trim())}</description>`,
    ...post.tags.map(tag => `      <category>${xml(tag)}</category>`),
    "    </item>",
  ].join("\n");
});
write(
  "rss.xml",
  [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">`,
    `  <channel>`,
    `    <title>${xml(SITE_META.fullName)} — Blog</title>`,
    `    <link>${ORIGIN}${addressOf("/blog")}</link>`,
    `    <description>Notes on vulnerability research, coordinated disclosure, and the security work behind published CVEs.</description>`,
    `    <language>en-us</language>`,
    `    <atom:link href="${ORIGIN}/rss.xml" rel="self" type="application/rss+xml" />`,
    ...(POSTS.length > 0
      ? [`    <lastBuildDate>${pubDate(POSTS[0])}</lastBuildDate>`]
      : []),
    ...items,
    `  </channel>`,
    `</rss>`,
    ``,
  ].join("\n")
);
console.log(`Wrote rss.xml (${POSTS.length} posts).`);

// --- security.txt (RFC 9116) ----------------------------------------------------
// Rebuilt with every deploy, so the expiry date keeps moving. The RFC asks for
// less than a year.

const DAY = 24 * 60 * 60 * 1000;
const securityTxt = [
  `Contact: ${SITE_META.social.linkedin}`,
  `Expires: ${new Date(Date.now() + 330 * DAY).toISOString().slice(0, 19)}Z`,
  `Preferred-Languages: en`,
  `Canonical: ${ORIGIN}/.well-known/security.txt`,
  `Canonical: ${ORIGIN}/security.txt`,
  ``,
].join("\n");
write(".well-known/security.txt", securityTxt);
write("security.txt", securityTxt);
console.log("Wrote security.txt.");
