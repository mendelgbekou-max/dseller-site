/**
 * PRÉ-RENDU — exécuté automatiquement à la fin de « npm run build ».
 *
 * Pour chaque page listée dans src/content/facts.ts (pages) :
 *  1. React produit le HTML complet de la page ;
 *  2. on l'insère dans dist/index.html avec le bon titre, la bonne description et les données structurées ;
 *  3. on écrit le fichier (dist/index.html, dist/mentions-legales/index.html, …).
 * Puis on génère dist/sitemap.xml et dist/llms.txt.
 *
 * Résultat : Google et les assistants IA lisent le contenu sans exécuter de JavaScript.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

// Rendu en mode production (plus rapide, sans messages de développement)
process.env.NODE_ENV = process.env.NODE_ENV || "production";

const root = process.cwd();
const distDir = path.join(root, "dist");
const ssrDir = path.join(root, "dist-ssr");
const SITE_URL = "https://dseller.site";

const entry = await import(pathToFileURL(path.join(ssrDir, "entry-server.js")).href);
const { renderPage, buildJsonLd, buildLlmsTxt, pages } = entry;

const template = fs.readFileSync(path.join(distDir, "index.html"), "utf-8");

const escapeAttr = (v) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const escapeText = (v) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;");

const setMeta = (html, attr, key, value) => {
  const re = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`);
  if (!re.test(html)) throw new Error(`Balise introuvable : ${attr}="${key}"`);
  return html.replace(re, `$1${escapeAttr(value)}$2`);
};

for (const page of pages) {
  const url = page.path === "/" ? `${SITE_URL}/` : `${SITE_URL}${page.path}`;
  const appHtml = await renderPage(page.path);

  let html = template;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeText(page.title)}</title>`);
  html = setMeta(html, "name", "description", page.description);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "property", "og:title", page.title);
  html = setMeta(html, "property", "og:description", page.description);
  html = setMeta(html, "name", "twitter:url", url);
  html = setMeta(html, "name", "twitter:title", page.title);
  html = setMeta(html, "name", "twitter:description", page.description);
  html = html.replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
  html = html.replace(/<link rel="alternate" hreflang="fr" href="[^"]*" \/>/, `<link rel="alternate" hreflang="fr" href="${url}" />`);
  html = html.replace("<!--jsonld-->", `<script type="application/ld+json">\n${buildJsonLd(page.path)}\n    </script>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

  if (!html.includes(appHtml) || appHtml.length < 200) {
    throw new Error(`Pré-rendu vide pour ${page.path}`);
  }

  const outFile = page.path === "/" ? path.join(distDir, "index.html") : path.join(distDir, page.path.slice(1), "index.html");
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html);
  console.log(`✓ ${page.path} → ${path.relative(root, outFile)} (${Math.round(html.length / 1024)} Ko)`);
}

// Sitemap
const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (p) => `  <url>
    <loc>${p.path === "/" ? `${SITE_URL}/` : `${SITE_URL}${p.path}`}</loc>
    <lastmod>${today}</lastmod>
    <priority>${p.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemap);
console.log("✓ sitemap.xml");

// llms.txt
fs.writeFileSync(path.join(distDir, "llms.txt"), buildLlmsTxt());
console.log("✓ llms.txt");

// Nettoyage du dossier temporaire
fs.rmSync(ssrDir, { recursive: true, force: true });
