# mikeread.us

Personal portfolio site for Michael Read.

This document is the maintenance guide for future updates so you can quickly change content, visuals, and link previews without breaking deployment.

## Stack and layout

- Frontend: React + Vite + Tailwind CSS
- Package manager: `pnpm` via Corepack
- Source app root: `client/`
- Static Pages output: `dist/public`

Important paths:

- App HTML template: `client/index.html`
- Main content data: `client/src/data/siteContent.ts`
- CVE ledger: `client/src/data/offsec.ts` (`client/src/data/featured.ts` lists the
  ones the home page may feature)
- Routes: `client/src/routes.tsx`
- Page titles: `client/src/lib/titles.ts`; descriptions, structured data and the
  list of prerendered pages: `client/src/lib/head.ts`
- Global styles: `client/src/index.css`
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
`virtual:site-facts` (see `client/src/virtual.d.ts`), which
`scripts/vite-site-data.ts` works out from the data files. On the home page, put
each one inside an element with a `data-fact` attribute so the build can check it.

To add a page: a component in `client/src/pages/` with one `<h1>` that calls
`useDocumentTitle`, then an entry in `routes.tsx` and one in `lib/head.ts`.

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

- Name, role, summary
- Social links
- Experience, education, certifications, projects

The documents on `/case-studies` are in `client/src/data/caseStudies.ts`.

When the job changes, add it at the top of `EXPERIENCES`: the site's title line, page
titles and structured data follow. Three things are written by hand: the "Previously"
part of the home description in `client/src/lib/head.ts`, the description in
`client/public/manifest.webmanifest`, and the share image.

### Add a CVE

Add a row to `DISCLOSURES` in `client/src/data/offsec.ts`:

```ts
{
  title: "Project: what goes wrong and what it allows",
  short: "What goes wrong and what it allows",
  vendor: "Apache Kafka",
  cwe: "CWE-400",
  type: "Uncontrolled resource consumption",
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
  product, add an entry there. A logo in `client/src/components/VendorLogos.tsx` is
  optional: without one the product gets a monogram, which `mono` sets.
- `cveScores` holds the score in the CVE record itself. If the record has only a word
  rating, leave `cveScores` out and put the word in `severity`; if CISA added the
  score, add `source: "cisa"` and the project's own word as `vendorRating`.

Every count and list of products on the site, and in its descriptions, updates
itself.

### Section-level UI

Edit components under:

- `client/src/components/`

High-impact files:

- `HeroSection.tsx`
- `ExperienceSection.tsx`
- `PortfolioSection.tsx`
- `CertificationsSection.tsx`
- `ContactSection.tsx`

### Global colors and theme

Edit:

- `client/src/index.css`

Current design direction:

- Dark premium background
- Red-accent theme
- Glass-card style

## Required assets

Build will fail if these are missing (checked at the start of `build:pages`), all
in `client/public/assets/`:

- `profile-photo.webp`, `portrait-480.webp`, `portrait-720.webp`
- `og-preview-v5.jpg`
- `htb-stats.json`

Validation script:

- `scripts/validate-required-assets.mjs`

To replace the portrait, make a 1000 px wide `profile-photo.webp` from the new
picture (2:3), then the two sizes the page loads from it:

```bash
cd client/public/assets
for w in 480 720; do convert profile-photo.webp -resize ${w}x -quality 84 portrait-$w.webp; done
```

Fonts are self-hosted in `client/public/fonts/` (Geist and Geist Mono, SIL Open
Font License in `OFL.txt`).

## Link preview (text-message popup) guide

### Current preview asset and metadata

Current social preview image:

- `client/public/assets/og-preview-v5.jpg`

Metadata source:

- `client/src/lib/titles.ts` and `client/src/lib/head.ts` (title, description and
  canonical URL of every page)
- `scripts/postbuild-pages.mjs` (writes the tags, the share image and the security
  policy)

### If preview is stale after deploy

Link previews are cached by messaging/social platforms. If old previews persist:

1. Change image filename version (example: `og-preview-v6.jpg`).
2. Update `SHARE_IMAGE` in `scripts/postbuild-pages.mjs` and the list in
   `scripts/validate-required-assets.mjs`.
3. Rebuild and redeploy.
4. Re-share the link (or append a temporary query parameter when testing).

## OG image design standards

For professional mobile text previews:

- Size: `1200x630`
- Keep text minimal (headline + role only)
- Keep face centered with safe top headroom
- High contrast typography
- Avoid dense paragraphs or too many badges

Current approved style:

- Executive portrait on right
- Clean text block on left
- Minimal copy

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
