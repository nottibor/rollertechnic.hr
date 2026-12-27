import { defineConfig, triggers } from "cf/config";

// Only the public site. The quote form and customer portal deploy independently.
export default defineConfig({
  worker: {
    name: "rollertechnic-site",
    compatibilityDate: "2026-12-17",
    workersDev: false,
    previewUrls: false,
    triggers: [triggers.fetch({ pattern: "rollertechnic.hr/*" })],
    assets: { htmlHandling: "none", notFoundHandling: "none" },
  },
});
