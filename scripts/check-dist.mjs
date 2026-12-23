// Last step of `pnpm build:pages`: reads the finished site in dist/public and
// fails the build, and so the deploy, if something is wrong with it. Every
// problem is printed with what to change. Adding a CVE, a write-up, a post or a
// new Hack The Box snapshot never needs an edit here.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import zlib from "node:zlib";
import { build } from "esbuild";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist", "public");

/** Kilobytes. The first two are gzipped, as GitHub Pages sends them. */
const BUDGET_KB = {
  homeScript: 76,
  homeHtml: 8,
  // One file per picture on the home page: the largest a browser may choose.
  homeImages: 60,
};

/** Addresses on the home page that other sites and old bookmarks use. */
const HOME_ANCHORS = [
  "hero",
  "main-content",
  "about",
  "experience",
  "education",
  "case-studies",
  "portfolio",
  "offensive-security",
  "certifications",
  "contact",
];

const problems = [];
const problem = (where, what, fix) =>
  problems.push(`${where}: ${what}\n    Fix: ${fix}`);

// ---------------------------------------------------------------------------
// Inputs: the published files, and the same data the pages were built from.

const files = fs
  .readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile())
  .map(entry => path.relative(dist, path.join(entry.parentPath, entry.name)));
const exists = file => fs.existsSync(path.join(dist, file));
const read = file => fs.readFileSync(path.join(dist, file), "utf8");
const gzipKb = file => zlib.gzipSync(read(file)).length / 1024;

/** Bundles one of the site's TypeScript data files for Node and imports it. */
async function load(source) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "check-dist-"));
  const outfile = path.join(dir, "module.mjs");
  try {
    await build({
      entryPoints: [path.join(root, source)],
      outfile,
      bundle: true,
      format: "esm",
      platform: "node",
      logLevel: "error",
    });
    return await import(pathToFileURL(outfile).href);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const { EXPERIENCES, ORIGIN, PAGES, REDIRECTS, SITE_META, addressOf } =
  await import(
    pathToFileURL(path.join(root, "dist", "ssr", "entry-server.js")).href
  );
const { siteFacts, severityCounts } = await load("client/src/data/facts.ts");
const facts = siteFacts();

// ---------------------------------------------------------------------------
// HTML helpers. The build writes this HTML itself, so patterns are enough.

const unescape = text =>
  text
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
const attributes = (html, tag, name) =>
  [
    ...html.matchAll(new RegExp(`<${tag}\\b[^>]*?\\s${name}="([^"]*)"`, "g")),
  ].map(m => unescape(m[1]));
const first = (html, pattern) => {
  const m = html.match(pattern);
  return m ? unescape(m[1]) : undefined;
};
/** What a reader sees, one line per element. */
const textOf = html =>
  unescape(
    html
      .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "")
      .replace(/<[^>]*>/g, "\n")
  );
/** The addresses in every srcset of these elements, smallest image first. */
const candidates = (html, tag) =>
  attributes(html, tag, "srcSet").map(set =>
    set.split(/,\s*/).map(entry => entry.split(" ")[0])
  );
const isExternal = url => /^(https?:)?\/\//.test(url);

const htmlFileOf = page =>
  page.path === "/404"
    ? "404.html"
    : path.posix.join(page.path, "index.html").replace(/^\//, "");

// ---------------------------------------------------------------------------
// Every page

const pages = new Map();
for (const page of PAGES) {
  const file = htmlFileOf(page);
  if (!exists(file)) {
    problem(file, "was not written", "run the whole of `pnpm build:pages`.");
    continue;
  }
  pages.set(page.path, { ...page, file, html: read(file) });
}

const seen = { title: new Map(), canonical: new Map() };
for (const page of pages.values()) {
  const { file, html } = page;

  const h1 = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1 !== 1)
    problem(
      file,
      `has ${h1} <h1> elements`,
      "give the page component exactly one <h1>, the page's own heading."
    );

  if (!html.includes(`<div id="app_root" data-path="${page.path}"><`))
    problem(
      file,
      "was not prerendered",
      "check the postbuild-pages.mjs output for this page."
    );
  if (!html.includes('http-equiv="Content-Security-Policy"'))
    problem(file, "has no security policy", "keep it in postbuild-pages.mjs.");

  const title = first(html, /<title>([^<]*)<\/title>/);
  const canonical = first(html, /<link rel="canonical" href="([^"]*)"/);
  for (const [name, value] of Object.entries({ title, canonical })) {
    if (value === undefined) {
      if (name === "title" || page.canonical)
        problem(file, `has no ${name}`, "see client/src/lib/head.ts.");
      continue;
    }
    if (seen[name].has(value))
      problem(
        file,
        `has the same ${name} as ${seen[name].get(value)}: ${value}`,
        "give each page its own in client/src/lib/titles.ts or head.ts."
      );
    seen[name].set(value, file);
  }
  if (canonical && canonical !== `${ORIGIN}${addressOf(page.path)}`)
    problem(
      file,
      `has the canonical address ${canonical}, which redirects or is another page`,
      "build it with addressOf() in client/src/lib/head.ts."
    );
  if (
    page.noindex !== /<meta name="robots" content="noindex"/.test(html) &&
    (page.noindex || /name="robots"/.test(html))
  )
    problem(
      file,
      "has the wrong robots tag",
      "see noindex in client/src/lib/head.ts."
    );

  // Nothing may load from another site: the security policy would block it.
  const loaded = [
    ...attributes(html, "script", "src"),
    ...attributes(html, "img", "src"),
    ...candidates(html, "img").flat(),
    ...candidates(html, "source").flat(),
    ...[...html.matchAll(/<link\b[^>]*>/g)]
      .filter(([tag]) => !/rel="(canonical|alternate)"/.test(tag))
      .flatMap(([tag]) => [
        first(tag, /href="([^"]*)"/),
        ...(first(tag, /imageSrcSet="([^"]*)"/i)?.split(/,\s*/) ?? []),
      ])
      .filter(Boolean),
  ].map(url => url.split(" ")[0]);
  for (const url of new Set(loaded)) {
    if (url.startsWith("data:")) continue;
    if (isExternal(url))
      problem(
        file,
        `loads ${url} from another site`,
        "put a copy of the file under client/public/assets and use that path."
      );
    else if (!exists(url.replace(/^\//, "")))
      problem(
        file,
        `loads ${url}, which does not exist`,
        "add the file under client/public or correct the path."
      );
  }

  for (const data of html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
  )) {
    const json = data[1];
    try {
      JSON.parse(json);
    } catch {
      problem(
        file,
        "has broken structured data",
        "see client/src/lib/head.ts."
      );
    }
    if (/"(email|telephone)"/.test(json))
      problem(
        file,
        "has contact details in its structured data",
        "remove them in client/src/lib/head.ts; LinkedIn is the contact."
      );
  }
}

// ---------------------------------------------------------------------------
// Links within the site, including #sections

/** A broken link and the pages that have it: a navigation link is on all of them. */
const broken = new Map();
for (const { path: from, file, html } of pages.values()) {
  for (const href of new Set(attributes(html, "a", "href"))) {
    if (isExternal(href) || !/^[/#]/.test(href)) continue;
    const [location, id] = href.split("#");
    const target = location.split("?")[0].replace(/(.)\/$/, "$1") || from;
    const page = pages.get(target);
    const works = page
      ? !id || page.html.includes(`id="${id}"`)
      : exists(target.replace(/^\//, ""));
    if (works) continue;
    const link = `${target}${id ? `#${id}` : ""}`;
    broken.set(link, [...(broken.get(link) ?? []), file]);
  }
}
for (const [link, from] of broken)
  problem(
    from.length > 1 ? `${from.length} pages, such as ${from[0]}` : from[0],
    `link to ${link}, which does not exist`,
    link.includes("#")
      ? "correct the link, or put that id on the element it should land on."
      : "correct the link, or add the page to client/src/routes.tsx and client/src/lib/head.ts."
  );

for (const { from, to } of REDIRECTS) {
  const file = path.posix.join(from, "index.html").replace(/^\//, "");
  if (
    !exists(file) ||
    !read(file).includes(`url=${addressOf(to)}"`) ||
    !pages.has(to)
  )
    problem(
      file,
      `does not redirect to a page at ${to}`,
      "see REDIRECTS in client/src/lib/head.ts."
    );
}

const home = pages.get("/");
for (const id of HOME_ANCHORS)
  if (!home.html.includes(`id="${id}"`))
    problem(
      home.file,
      `has nothing at /#${id}, an address that is already in use`,
      `add id="${id}" to the element people following it should land on.`
    );

// ---------------------------------------------------------------------------
// Numbers. A page marks each one with data-fact, and it has to match the data.

const severity = severityCounts();
const FACTS = {
  "cve-ids": facts.cveIdCount,
  ...Object.fromEntries(
    severity.map(({ band, count }) => [`cves-${band.toLowerCase()}`, count])
  ),
};
for (const [name, value] of Object.entries(FACTS)) {
  const shown = [
    ...home.html.matchAll(new RegExp(`data-fact="${name}"[^>]*>([^<]*)<`, "g")),
  ].map(m => m[1]);
  if (shown.length === 0)
    problem(
      home.file,
      `does not show the ${name} count`,
      `print it from virtual:site-facts or virtual:severity inside an element with data-fact="${name}".`
    );
  for (const text of shown)
    if (text !== String(value))
      problem(
        home.file,
        `shows "${text}" for ${name}, but the data gives ${value}`,
        "print the value from virtual:site-facts or virtual:severity instead of typing it."
      );
}

// ---------------------------------------------------------------------------
// Lists that have to match the data

const jobList = first(
  home.html,
  /<ol\b[^>]*\bdata-jobs\b[^>]*>([\s\S]*?)<\/ol>/
);
const sameDashes = text => text.replace(/\s*[-–—]\s*/g, "-");
const jobs = [...(jobList ?? "").matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(
  m => sameDashes(textOf(m[1]))
);
/**
 * Whether an entry is its job's title, employer and years and, apart from them,
 * no words. The place may be there too.
 */
const isJob = (text, { role, company, short, period, location }) => {
  const fields = [role, short ?? company, period].map(sameDashes);
  const rest = [...fields, sameDashes(location)].reduce(
    (left, field) => left.replace(field, ""),
    text
  );
  return fields.every(field => text.includes(field)) && !/[a-z\d]/i.test(rest);
};
const oldestFirst = [...EXPERIENCES].reverse();
if (
  jobs.length !== oldestFirst.length ||
  !jobs.every((text, i) => isJob(text, oldestFirst[i]))
)
  problem(
    home.file,
    "the career line does not match EXPERIENCES",
    "print one <li> per entry of EXPERIENCES in client/src/data/siteContent.ts in an <ol data-jobs>, oldest first, with its role, its company (or short name) and its period, and nothing else."
  );

const ledger = pages.get("/offensive-security");
const linkedCves = new Set(
  [...ledger.html.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)]
    .map(m => first(textOf(m[1]).trim(), /^(CVE-\d{4}-\d+)/))
    .filter(Boolean)
);
const ledgerCves = new Set(facts.cveIds);
for (const id of new Set([...ledgerCves, ...linkedCves])) {
  if (ledgerCves.has(id) && linkedCves.has(id)) continue;
  problem(
    ledger.file,
    linkedCves.has(id)
      ? `links ${id}, which is not in the ledger's data`
      : `does not link ${id}`,
    "render the ledger from virtual:cve-ledger, one link per CVE ID."
  );
}

// ---------------------------------------------------------------------------
// Write-ups

const { loadWalkthrough, loadedWalkthrough } = await load(
  "client/src/data/walkthroughs/loaders.ts"
);
for (const { from } of REDIRECTS) {
  const slug = path.posix.basename(from);
  await loadWalkthrough(slug);
  for (const { num, blocks } of loadedWalkthrough(slug).sections)
    for (const { label, lang, lines, highlight = [] } of blocks)
      for (const index of highlight)
        if (index >= lines.length)
          problem(
            `client/src/data/walkthroughs/${slug}.ts`,
            `highlights line ${index} of the "${label ?? lang}" block in section ${num}, which ends at line ${lines.length - 1}`,
            "correct the highlight list; it counts from 0."
          );
}

// ---------------------------------------------------------------------------
// Budgets

/** A script and every script it cannot start without. */
function withImports(file, found = new Set()) {
  if (found.has(file)) return found;
  found.add(file);
  for (const m of read(file).matchAll(
    /(?:\bfrom|\bimport)\s*["']\.\/([^"']+\.js)["']/g
  ))
    withImports(path.posix.join(path.posix.dirname(file), m[1]), found);
  return found;
}
const homeScripts = new Set();
for (const url of [
  ...attributes(home.html, "script", "src"),
  ...[
    ...home.html.matchAll(/<link rel="modulepreload"[^>]*href="([^"]*)"/g),
  ].map(m => m[1]),
])
  withImports(url.slice(1), homeScripts);
const imageKb = file =>
  exists(file) ? fs.statSync(path.join(dist, file)).size / 1024 : 0;
/** One file per picture: the largest that a browser may choose. */
const homeImages = new Set(
  [...home.html.matchAll(/<picture\b[\s\S]*?<\/picture>|<img\b[^>]*>/g)].map(
    ([html]) =>
      [
        ...candidates(html, "source").map(set => set.at(-1)),
        ...candidates(html, "img").map(set => set.at(-1)),
        ...attributes(html, "img", "src"),
      ]
        .map(url => url.slice(1))
        .sort((a, b) => imageKb(b) - imageKb(a))[0]
  )
);
const sum = (list, size) => [...list].reduce((n, file) => n + size(file), 0);
const sizes = {
  homeScript: sum(homeScripts, gzipKb),
  homeHtml: gzipKb(home.file),
  homeImages: sum(homeImages, imageKb),
};
const BUDGET_FIX = {
  homeScript: `the home page loads ${[...homeScripts].join(", ")}. Find what a recent change imports into it; data is usually better taken from virtual:site-facts (client/src/virtual.d.ts).`,
  homeHtml:
    "find what a recent change added to the home page; link to long content instead of including it.",
  homeImages:
    "resize or convert the images the home page uses, or drop some of them.",
};
for (const [name, kb] of Object.entries(sizes))
  if (kb > BUDGET_KB[name])
    problem(
      name,
      `${kb.toFixed(1)} KB, over the budget of ${BUDGET_KB[name]} KB`,
      BUDGET_FIX[name]
    );

// ---------------------------------------------------------------------------
// Text that does not belong in the published files. This repository and its build
// logs are public, so a match is reported by file and rule, never quoted.

/** Undoes the encodings that can hide an address from the rules below. */
const decode = text =>
  text
    .replace(/&#(\d{2,3});/g, (_, n) => String.fromCodePoint(n))
    .replace(/&#x([\da-f]{2});/gi, (_, n) => String.fromCodePoint(`0x${n}`))
    .replace(/&commat;|%40|\\x40|\\u0040/gi, "@");

// Area codes and exchanges start at 2, which keeps most other long numbers out.
const AREA = String.raw`[2-9]\d{2}`;
const PHONE_END = String.raw`(?![\w-]|\.\d)`;

const RULES = [
  {
    name: "a personal email address",
    pattern:
      /[\w.+-]+@(gmail|googlemail|outlook|hotmail|live|yahoo|icloud|me|aol|proton|protonmail|pm|mikeread)\.(com|me|us)\b/i,
    fix: "remove it. LinkedIn is the way to get in touch; use an example.com address in examples.",
  },
  {
    name: "a mailto: or tel: link",
    pattern: /["'`](mailto:[\w.%+$-]|tel:[\d+$])/i,
    fix: "link to SITE_META.social.linkedin instead.",
  },
  {
    name: "something that looks like a phone number",
    pattern: new RegExp(
      [
        // (202) 555-0143, 202-555-0143, 202.555.0143, with or without a 1
        String.raw`(?<![\w.-])(1[ .-])?(\(${AREA}\) ?|${AREA}[.-])${AREA}[.-]\d{4}${PHONE_END}`,
        // +1 and ten digits, however they are grouped
        String.raw`\+1[ .-]?\(?${AREA}\)?[ .-]?${AREA}[ .-]?\d{4}(?!\d)`,
      ].join("|")
    ),
    // Ten digits grouped with spaces or not at all. In scripts and icons that is
    // almost always something else, so only the text on a page is checked. The
    // largest 32-bit integers read like phone numbers, and write-ups name them.
    visible: new RegExp(
      String.raw`(?<![\w.-])(?!214748364[78]|429496729[56])\(?${AREA}\)?[ .-]?${AREA}[ .-]?\d{4}${PHONE_END}`
    ),
    fix: "remove it, or write it so that it does not read as a phone number.",
  },
  {
    name: "source positions (data-loc)",
    pattern: /data-loc\b/,
    fix: "keep jsxLocPlugin to the dev server in vite.config.ts.",
  },
  {
    name: "a Google Drive or Docs link",
    pattern: /\b(drive|docs)\.google\.com/,
    fix: "only /case-studies may link there. Import @/data/caseStudies from that page alone.",
    allow: file => /^(case-studies\/|assets\/CaseStudies-)/.test(file),
  },
  {
    name: "an account id in a Google link (ouid=)",
    pattern: /\bouid=\d/,
    fix: "end the link at ?usp=sharing in client/src/data/caseStudies.ts.",
  },
  {
    name: "a job title that is not the current one",
    pattern: /(?<!Certified )Information Security Manager|Cybersecurity Leader/,
    fix: "use SITE_META.role.",
  },
  {
    name: "a campus name",
    pattern: /College Park/,
    fix: 'write "University of Maryland".',
  },
  {
    name: "a scroll-behavior: smooth rule",
    pattern: /scroll-behavior:\s*smooth/,
    allow: file => !file.endsWith(".css"),
    fix: "remove it: Back, Forward and page loads would slide too. client/src/lib/arrival.ts already makes clicks on #links smooth.",
  },
];

for (const file of files) {
  if (!/\.(html|js|css|json|xml|txt|webmanifest)$/.test(file)) continue;
  const text = decode(read(file));
  const visibleText = file.endsWith(".html") ? textOf(text) : "";
  for (const { name, pattern, visible, fix, allow } of RULES)
    if ((pattern.test(text) || visible?.test(visibleText)) && !allow?.(file))
      problem(file, `contains ${name}`, fix);
}

// ---------------------------------------------------------------------------
// Files around the pages

for (const file of [
  "CNAME",
  "robots.txt",
  "sitemap.xml",
  "rss.xml",
  "security.txt",
  ".well-known/security.txt",
  "manifest.webmanifest",
  "fonts/OFL.txt",
])
  if (!exists(file))
    problem(file, "is missing", "check client/public and postbuild-pages.mjs.");

const shareImage = first(
  home.html,
  /<meta property="og:image" content="https?:\/\/[^/]+\/([^"]*)"/
);
if (!shareImage || !exists(shareImage))
  problem(
    home.file,
    "names a share image that does not exist",
    "see SHARE_IMAGE in scripts/postbuild-pages.mjs."
  );

if (
  !JSON.parse(read("manifest.webmanifest")).description.includes(SITE_META.role)
)
  problem(
    "manifest.webmanifest",
    `does not say "${SITE_META.role}"`,
    "update its description by hand; the share image has the title in it too."
  );

const expires = Date.parse(
  read("security.txt").match(/^Expires: (.+)$/m)?.[1] ?? ""
);
const year = 365 * 24 * 60 * 60 * 1000;
if (!(expires > Date.now() && expires < Date.now() + year))
  problem(
    "security.txt",
    "does not expire within the next year",
    "see security.txt in scripts/postbuild-pages.mjs."
  );

// ---------------------------------------------------------------------------

if (problems.length > 0) {
  console.error(
    `\nThe build is not fit to publish (${problems.length} ${problems.length === 1 ? "problem" : "problems"}):\n\n${problems.map(p => `  - ${p}`).join("\n\n")}\n`
  );
  process.exit(1);
}
console.log(
  `Checked ${pages.size} pages, ${REDIRECTS.length} redirects and ${files.length} files. Home: ${Object.entries(
    sizes
  )
    .map(([name, kb]) => `${name} ${kb.toFixed(1)}/${BUDGET_KB[name]} KB`)
    .join(", ")}.`
);
