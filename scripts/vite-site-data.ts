// Vite plugin behind the virtual: modules (typed in client/src/virtual.d.ts). It
// works out the site's numbers from the data files at build and in dev, so no page
// ships data just to count it. The ledger page gets its rows and its counts, not
// the whole of offsec.ts.
//
// The data files are imported here, so they are part of the Vite config: in dev,
// saving one restarts the server with fresh numbers.

import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";
import { ledgerData, siteFacts } from "../client/src/data/facts";
import { htbSnapshot } from "../client/src/lib/htb";

const HTB_STATS = path.resolve(
  import.meta.dirname,
  "../client/public/assets/htb-stats.json"
);

type Exports = Record<string, unknown>;

const MODULES: Record<string, () => Exports> = {
  "virtual:cve-ledger": () => {
    const { findings, products } = ledgerData();
    return { FINDINGS: findings, PRODUCTS: products };
  },
  "virtual:htb-snapshot": () => ({ SNAPSHOT: htbSnapshot(htbStats()) }),
  "virtual:site-facts": () => {
    const { products: _p, cves: _c, featured: _f, ...counts } = facts();
    return counts;
  },
  "virtual:site-facts/products": () => ({ products: facts().products }),
  "virtual:site-facts/cves": () => ({ cves: facts().cves }),
  "virtual:site-facts/featured": () => ({ featured: facts().featured }),
};

function htbStats() {
  return JSON.parse(fs.readFileSync(HTB_STATS, "utf8"));
}

function facts() {
  return siteFacts(htbStats());
}

export function siteData(): Plugin {
  return {
    name: "site-data",
    buildStart() {
      // A bad row, featured ID or snapshot fails the build even if no page uses it.
      facts();
    },
    resolveId: id => (Object.hasOwn(MODULES, id) ? `\0${id}` : null),
    load(id) {
      if (!id.startsWith("\0virtual:")) return null;
      const make = MODULES[id.slice(1)];
      if (!make) return null;
      this.addWatchFile(HTB_STATS);
      return Object.entries(make())
        .map(
          ([name, value]) => `export const ${name} = ${JSON.stringify(value)};`
        )
        .join("\n");
    },
  };
}
