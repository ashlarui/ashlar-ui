import { defineConfig } from "cf/config";

/*
 * The docs site on Cloudflare: an assets-only Worker serving Astro's static build. There is no
 * Worker code, so no entrypoint; `cf deploy ./dist` uploads the built files as they are.
 * The account comes from CLOUDFLARE_ACCOUNT_ID, so nothing account-specific is committed.
 */
export default defineConfig({
  worker: {
    name: "ashlarui",
    compatibilityDate: "2026-12-10",
    assets: {
      // Astro writes every page as <path>/index.html, so /docs/button serves /docs/button/index.html.
      htmlHandling: "auto-trailing-slash",
    },
  },
});
