// @ts-check
import { fileURLToPath } from "node:url";
import mdx from "@astrojs/mdx";
import solid from "@astrojs/solid-js";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import rehypeHeadingAnchors from "./lib/rehype-heading-anchors.mjs";

/** @param {string} p */
const r = (p) => fileURLToPath(new URL(p, import.meta.url));

// Static site served at the domain root. BASE_PATH supports subpath previews (e.g. GitHub Pages).
export default defineConfig({
  site: process.env.SITE_URL || "https://sinhong2011.github.io",
  base: process.env.BASE_PATH || "/",
  trailingSlash: "always",
  build: { format: "directory" },
  integrations: [solid(), mdx()],
  markdown: {
    rehypePlugins: [rehypeHeadingAnchors],
    // Both themes as CSS variables; globals.css picks one per mode.
    shikiConfig: { themes: { light: "github-light", dark: "github-dark" }, defaultColor: false },
  },
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    resolve: { alias: [{ find: /^@\//, replacement: r("./") }] },
    // Workspace packages ship TypeScript source; let Vite compile them for SSR.
    ssr: { noExternal: [/^@solid-ashlar\//, /^@kobalte\//, /^@ui-sdk\//] },
  },
});
