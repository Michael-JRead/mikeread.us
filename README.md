# mikeread.us

Personal portfolio site for Michael Read.

This document is the maintenance guide for future updates so you can quickly change content, visuals, and link previews without breaking deployment.

## Stack and layout

- Frontend: React + Vite, plain CSS
- Package manager: `pnpm` via Corepack
- Source app root: `client/`
- Static Pages output: `dist/public`

Important paths:

- App HTML template: `client/index.html`
- Main content data: `client/src/data/siteContent.ts`
- CVE ledger: `client/src/data/offsec.ts`
- Routes: `client/src/routes.tsx`
- Page titles: `client/src/lib/titles.ts`; descriptions, structured data and the
  list of prerendered pages: `client/src/lib/head.ts`
- Styles: `client/src/styles/`, ten files in the order of `index.css` there
- Required public assets: `client/public/assets/`
- Pages workflow: `.github/workflows/deploy-pages.yml`

## Local setup

Install dependencies:

```bash
corepack pnpm install --frozen-lockfile
```

Run locally:

```bash
corepack pnpm dev
```

Local preview of production build:

```bash
corepack pnpm build:pages
corepack pnpm preview --host 127.0.0.1 --port 4173
```

## How the build works

`corepack pnpm build:pages` runs four steps:

1. `scripts/validate-required-assets.mjs` checks that required images exist.
2. `scripts/build-site.mjs` builds the browser bundle (`dist/public`) and the same
   app for Node (`dist/ssr`, never published).
3. `scripts/postbuild-pages.mjs` prerenders every page to static HTML with its own
   `<head>`, and writes `404.html`, the redirect pages, `sitemap.xml`, `rss.xml`,
   `robots.txt` and `security.txt`.
4. `scripts/check-dist.mjs` checks the result and fails the build, and so the
   deploy, if something is wrong. It prints what to fix.

In the browser, React takes over the prerendered HTML. With one of the page's own
filters in the query string (`query` in `routes.tsx`) or an unknown path, it renders
from scratch instead.

Numbers such as the CVE count are never typed: pages import them from
`virtual:site-facts` or `virtual:severity` (see `client/src/virtual.d.ts`), which
`scripts/vite-site-data.ts` works out from the data files. On the home page, put
each one inside an element with a `data-fact` attribute so the build can check it.

To add a page: a component in `client/src/pages/` that wraps its sections in
`<Page>`, has one `<h1>` and calls `useDocumentTitle`, then an entry in `routes.tsx`
and one in `lib/head.ts`.

Every link to another page is a plain `<a href>` that ends in a slash, and loads that
page's own HTML. In Chromium the two pages fade into each other
(`client/src/lib/transition.ts` and the end of `styles/10-modes.css`).

The Hack The Box figures come from `client/public/assets/htb-stats.json`. A workflow
updates that file daily and deploys the site, so the build prints them into the
pages.

## Daily update workflow

Use this checklist whenever updating the site:

1. Pull latest:

```bash
git checkout main
git pull --ff-only origin main
```

2. Make edits (content, styles, assets).
3. Run validation:

```bash
corepack pnpm check
corepack pnpm build:pages
```

4. Smoke test local preview on desktop and mobile width.
5. Commit and push:

```bash
git add -A
git commit -m "Your message"
git push origin main
```

6. Verify GitHub Actions deployment finished successfully.

## Content editing guide

### Primary profile content

Edit:

- `client/src/data/siteContent.ts`

This file controls:

- Name, role and the availability line
- Social links
- The header's items
- Experience, education, certifications

The documents on `/case-studies` are in `client/src/data/caseStudies.ts`.

### Add a CVE

Add a row to `DISCLOSURES` in `client/src/data/offsec.ts`:

```ts
{
  title: "Project: what goes wrong and what it allows",
  short: "What goes wrong and what it allows",
  vendor: "Apache Kafka",
  cwe: "CWE-400",
  severity: "Moderate",
  ref: "CVE-YYYY-NNNNN",
  cveScores: { "CVE-YYYY-NNNNN": { score: 6.5, version: "3.1" } },
  links: [
    { label: "CVE-YYYY-NNNNN", url: "https://www.cve.org/CVERecord?id=CVE-YYYY-NNNNN" },
    { label: "NVD", url: "https://nvd.nist.gov/vuln/detail/CVE-YYYY-NNNNN" },
  ],
},
```

- `ref`, `cveScores` and `links` must use the same ID. The build checks it.
- `short` is the text the ledger shows; without it, `title` is shown.
- `vendor` must match exactly one entry of `VENDORS` in the same file. For a new
  product, add an entry there. Keep its `name` to about 18 characters: a product with
  enough CVE IDs gets a row in the picture, where the name has room for no more.
- `cveScores` holds the score in the CVE record itself. If the record has only a word
  rating, leave `cveScores` out and put the word in `severity`; if CISA added the
  score, add `source: "cisa"` and the project's own word as `vendorRating`.

Every count, list of products and picture made of squares on the site, and the
severity bar on the home page, update themselves, and so do the page descriptions. That goes for everything below too.

### Change what the home page says about the company

The text and the example are written by hand in
`client/src/components/home/Company.tsx`. Keep them to what the company's own site says
in public.

### Add a Hack The Box write-up

Only for a retired machine. Three edits in `client/src/data/walkthroughs/`:

1. `my-machine.ts`: the write-up, a `WalkthroughDoc` (see `types.ts`). The file is
   named after its address, `/hackthebox/walkthroughs/my-machine/`.
2. `loaders.ts`: one line that imports it.
3. `summaries.ts`: its entry for the list, at its place by retirement date, newest
   first. `name`, `os` and `difficulty` must be the same as in the write-up. The build
   checks it.

A section's `id` is its #address, so keep it once the write-up is published.

### Add a job, a certification or a degree

All three are lists in `client/src/data/siteContent.ts`.

- **Job:** at the top of `EXPERIENCES`, with only its title, employer, years and place.
  The first entry is the current job: page titles, the home page and the structured
  data follow it. A long employer name can have a `short` one for the career line.
  Written by hand, so check them too: "Previously ..." in `client/src/lib/head.ts`, the
  sentence under the headline in `client/src/components/home/Hero.tsx`, the description
  in `client/public/manifest.webmanifest`, and the share image.
- **Certification:** in `CERTIFICATIONS`, beside the others from the same issuer. The
  home page shows four of them, named at the top of
  `client/src/components/home/Career.tsx`.
- **Degree:** in `EDUCATION`. While its `period` says "Expected", it is on
  `/credentials` but not in the descriptions and structured data.

### Add a blog post

Copy `client/src/content/blog/drafts/_template.md` to `client/src/content/blog/`, named
after its address (`my-first-post.md`), and write. The template says what works in it.
The list, sitemap and RSS feed follow, and the first post brings the Blog link into the
header. Files in `drafts/` are not published, but this repository is public.

### The parts of a page

- `client/src/components/Page.tsx`: what every page has around its own sections (skip
  link, header, closing band, footer)
- `client/src/components/home/`: the home page, one file per section
- `client/src/components/Lattice.tsx`: the picture with one square per CVE ID or
  write-up

### Colors, type and spacing

All of them are custom properties at the top of `client/src/styles/1-tokens.css`, each
with its one job in a comment.

## Required assets

Build will fail if these are missing (checked at the start of `build:pages`), all
in `client/public/assets/`:

- `portrait-520`, `portrait-760` and `portrait-1000`, each as `.avif` and `.webp`
- `profile-photo.webp`, which the structured data points to
- `og-card-v6.png`
- `htb-stats.json`

Validation script:

- `scripts/validate-required-assets.mjs`

To replace the portrait, cut the person out of a 1000 x 1500 px picture, save it as
`cutout.png` with a transparent ground, and make three sizes of it:

```bash
for w in 520 760 1000; do
  convert cutout.png -resize ${w}x -quality 80 client/public/assets/portrait-$w.webp
done
```

Make the same three sizes as `.avif` with an AVIF encoder such as `avifenc`; not every
ImageMagick can write that format.

Fonts are self-hosted in `client/public/fonts/` (Schibsted Grotesk, and Geist Mono for
code blocks; SIL Open Font License in `OFL.txt`).

## Link preview (text-message popup) guide

### Current preview asset and metadata

Current social preview image:

- `client/public/assets/og-card-v6.png`

Metadata source:

- `client/src/lib/titles.ts` and `client/src/lib/head.ts` (title, description and
  canonical URL of every page)
- `scripts/postbuild-pages.mjs` (writes the tags, the share image and the security
  policy)

### If preview is stale after deploy

Link previews are cached by messaging/social platforms. If old previews persist:

1. Change image filename version (example: `og-card-v7.png`).
2. Update `SHARE_IMAGE` in `scripts/postbuild-pages.mjs` and the list in
   `scripts/validate-required-assets.mjs`.
3. Rebuild and redeploy.
4. Re-share the link (or append a temporary query parameter when testing).

## OG image design standards

- Size: `1200x630`
- The home page's headline, name and title on the left, the portrait on the right, all
  large enough to read on a phone
- No counts: a number in a picture cannot update itself

## Deployment model (GitHub Pages)

Pages must use GitHub Actions deployment (not branch-root publishing).

Workflow:

- `.github/workflows/deploy-pages.yml`

Build command:

- `corepack pnpm build:pages`

Artifact path:

- `dist/public`

### Pages outputs expected each deploy

- `dist/public/index.html`
- `dist/public/404.html`
- `dist/public/CNAME`
- `dist/public/robots.txt`
- `dist/public/sitemap.xml`
- `dist/public/security.txt` and `dist/public/.well-known/security.txt`
- one `index.html` per page, plus a redirect page for each write-up's old address

## Troubleshooting

### Build stops with "not fit to publish"

`scripts/check-dist.mjs` lists each problem with its fix. If a budget is exceeded
on purpose, change it at the top of that file.

### 404 on live site

Check:

1. GitHub Pages source is set to `GitHub Actions`.
2. Latest workflow run succeeded.
3. `CNAME` exists in built artifact.

### UI looks broken only on phone

1. Test locally at mobile viewport before pushing.
2. Re-check touch targets and spacing in affected section.
3. Verify no section-specific background is fighting global background.

## Optional visual QA workflow

Use Playwright screenshots before commit:

```bash
corepack pnpm dlx playwright@1.51.1 screenshot --device="Desktop Chrome" --full-page http://127.0.0.1:4173/ .tmp-visual/desktop.png
corepack pnpm dlx playwright@1.51.1 screenshot --browser=chromium --viewport-size="393,852" --full-page http://127.0.0.1:4173/ .tmp-visual/mobile.png
```

Notes:

- `.tmp-visual/` is local scratch; do not commit it.

## Suggested commit hygiene

- Keep changes scoped per task (content vs theme vs metadata).
- Use clear commit messages:
  - `Refine contact section readability`
  - `Polish OG preview and social metadata`

## Repo quick commands

```bash
# status
git status -sb

# latest commits
git log --oneline --decorate -n 5

# sync local to remote
git fetch origin --prune
git pull --ff-only origin main
```
