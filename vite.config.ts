import { jsxLocPlugin } from "@builder.io/vite-plugin-jsx-loc";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { execSync } from "node:child_process";
import path from "node:path";
import { defineConfig } from "vite";
import { siteData } from "./scripts/vite-site-data";

function gitShortSha() {
  try {
    return execSync("git rev-parse --short HEAD").toString().trim();
  } catch {
    return "dev";
  }
}

// scripts/build-site.mjs sets this once for both of its builds, so the browser
// and the prerendered HTML print the same time.
const buildTime = process.env.SITE_BUILD_TIME ?? new Date().toISOString();

export default defineConfig(({ command }) => ({
  define: {
    __BUILD_SHA__: JSON.stringify(gitShortSha()),
    __BUILD_TIME__: JSON.stringify(buildTime.slice(0, 16) + "Z"),
  },
  plugins: [
    react(),
    tailwindcss(),
    siteData(),
    // Tags elements with their source position; an editor aid for dev only.
    command === "serve" && jsxLocPlugin(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  base: "/",
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    port: 3000,
    strictPort: false,
    host: true,
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
}));
