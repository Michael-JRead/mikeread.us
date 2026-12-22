import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

const requiredAssets = [
  "profile-photo.webp",
  ...[520, 760, 1000].flatMap(w => [
    `portrait-${w}.avif`,
    `portrait-${w}.webp`,
  ]),
  "og-card-v6.png",
  "htb-stats.json",
].map(name => path.join(root, "client", "public", "assets", name));

const missing = requiredAssets.filter(assetPath => !fs.existsSync(assetPath));

if (missing.length > 0) {
  console.error("Missing required portfolio assets:");
  for (const assetPath of missing) {
    console.error(`- ${assetPath}`);
  }
  process.exit(1);
}

console.log("Required assets verified.");
