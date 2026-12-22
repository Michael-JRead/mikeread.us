import { jsxLocPlugin } from "@builder.io/vite-plugin-jsx-loc";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";
import { siteData } from "./scripts/vite-site-data";

// scripts/build-site.mjs sets this once for both of its builds, so the browser
// and the prerendered HTML print the same year.
const buildTime = process.env.SITE_BUILD_TIME ?? new Date().toISOString();

export default defineConfig(({ command }) => ({
  define: {
    __BUILD_YEAR__: JSON.stringify(buildTime.slice(0, 4)),
  },
  plugins: [
    react(),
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
