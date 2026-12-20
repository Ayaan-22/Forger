import process from "node:process";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

function resolveSiteUrl(env) {
  const raw =
    env.VITE_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "");

  return raw.trim().replace(/\/+$/, "");
}

function buildStructuredData(siteUrl) {
  const base = siteUrl || "";
  const imageUrl = base ? `${base}/forger-social.png` : "/forger-social.png";

  const graph = [
    {
      "@type": "WebSite",
      "@id": `${base}/#website`,
      ...(base ? { url: `${base}/` } : {}),
      name: "Forger Chat",
      description:
        "A real-time chat application for direct messaging, online status, image sharing, and customizable themes.",
      inLanguage: "en",
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${base}/#software`,
      name: "Forger Chat",
      applicationCategory: "CommunicationApplication",
      operatingSystem: "Web",
      ...(base ? { url: `${base}/` } : {}),
      description:
        "A real-time chat application for direct messaging, online status, image sharing, and customizable themes.",
      image: imageUrl,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@type": "SoftwareSourceCode",
      "@id": `${base}/#source`,
      name: "Forger Chat source code",
      codeRepository: "https://github.com/Ayaan-22/Forger",
      programmingLanguage: "JavaScript",
      targetProduct: {
        "@id": `${base}/#software`,
      },
    },
  ];

  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
}

function buildRobotsTxt(siteUrl) {
  const lines = ["User-agent: *", "Allow: /", "Disallow: /profile"];
  if (siteUrl) {
    lines.push("", `Sitemap: ${siteUrl}/sitemap.xml`);
  }
  return `${lines.join("\n")}\n`;
}

function buildSitemapXml(siteUrl) {
  const routes = ["/", "/login", "/signup", "/settings"];
  const urls = routes
    .map((route) => `  <url>\n    <loc>${siteUrl}${route}</loc>\n  </url>`)
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function seoPlugin(siteUrl) {
  const robotsTxt = buildRobotsTxt(siteUrl);
  const sitemapXml = siteUrl ? buildSitemapXml(siteUrl) : null;

  return {
    name: "forger-seo",
    transformIndexHtml(html) {
      const imageUrl = siteUrl ? `${siteUrl}/forger-social.png` : "/forger-social.png";
      const canonicalTag = siteUrl
        ? `<link rel="canonical" href="${siteUrl}/" />`
        : "";
      const ogUrlTag = siteUrl
        ? `<meta property="og:url" content="${siteUrl}/" />`
        : "";

      return html
        .replace("<!--__CANONICAL_TAG__-->", canonicalTag)
        .replace("<!--__OG_URL_TAG__-->", ogUrlTag)
        .replaceAll("__OG_IMAGE_URL__", imageUrl)
        .replace("<!--__JSON_LD__-->", `<script type="application/ld+json">${buildStructuredData(siteUrl)}</script>`);
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === "/robots.txt") {
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          res.end(robotsTxt);
          return;
        }
        if (req.url === "/sitemap.xml" && sitemapXml) {
          res.setHeader("Content-Type", "application/xml; charset=utf-8");
          res.end(sitemapXml);
          return;
        }
        next();
      });
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "robots.txt",
        source: robotsTxt,
      });
      if (sitemapXml) {
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: sitemapXml,
        });
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const siteUrl = resolveSiteUrl(env);

  return {
    plugins: [react(), seoPlugin(siteUrl)],
  };
});
