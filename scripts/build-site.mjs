// Builds the site twice with the same configuration: dist/public is what gets
// published, and dist/ssr is the same app bundled for Node, which the next steps
// (postbuild-pages.mjs, check-dist.mjs) use to prerender and check it.

import path from "node:path";
import { build } from "vite";

const root = path.resolve(import.meta.dirname, "..");

process.env.NODE_ENV = "production";
// Printed in the footer. Both builds must agree, or React finds a mismatch.
process.env.SITE_BUILD_TIME ??= new Date().toISOString();

const configFile = path.join(root, "vite.config.ts");

await build({
  configFile,
  build: {
    // Tells postbuild-pages.mjs which chunks each page needs. Not published.
    manifest: true,
    modulePreload: { polyfill: false },
  },
});

await build({
  configFile,
  logLevel: "warn",
  build: {
    ssr: "src/entry-server.tsx",
    outDir: path.join(root, "dist/ssr"),
    copyPublicDir: false,
  },
});
