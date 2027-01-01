import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { absoluteUrl, seoPages } from "./src/data/siteMetadata";

/** Writes sitemap.xml at build time, with one entry for each page in seoPages. */
function sitemap(): Plugin {
  return {
    name: "sitemap",
    apply: "build",
    generateBundle() {
      const urls = Object.values(seoPages).map(({ path }) => {
        const isHome = path === "/";
        return `  <url>
    <loc>${absoluteUrl(path)}</loc>
    <changefreq>${isHome ? "weekly" : "monthly"}</changefreq>
    <priority>${isHome ? "1.0" : "0.8"}</priority>
  </url>`;
      });
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`,
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), sitemap()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
