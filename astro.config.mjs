import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://tracepanic.com",
  trailingSlash: "never",
  build: { format: "file" },
  markdown: { syntaxHighlight: false },
});
