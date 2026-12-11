#!/usr/bin/env node
/* ============================================================================
   tools/set-domain.mjs — fija el dominio del sitio en TODO el SEO/GEO.

   Uso (cuando ya tengas dominio):
     node tools/set-domain.mjs https://www.tudominio.com

   Qué hace (se puede repetir si cambias de dominio):
     - canonical, og:url, og:image, twitter:image y hreflang absolutos en cada página
     - url / image / logo / @id absolutos en el JSON-LD (schema.org)
     - genera sitemap.xml (con alternates en/es)
     - añade la línea "Sitemap:" a robots.txt
     - vuelve absolutos los enlaces de llms.txt
   Sin dependencias: solo Node 18+.
   ========================================================================== */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const origin = (process.argv[2] || "").trim().replace(/\/+$/, "");
if (!/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(origin)) {
  console.error("Uso: node tools/set-domain.mjs https://www.tudominio.com   (con https:// y sin ruta)");
  process.exit(1);
}
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const P = (f) => path.join(root, f);

// página, ruta pública, alternativa de idioma (en/es)
const pages = [
  { f: "index.html",          url: "/",                   lang: "en", alt: { en: "/", es: "/es/" } },
  { f: "es/index.html",       url: "/es/",                lang: "es", alt: { en: "/", es: "/es/" } },
  { f: "privacy.html",        url: "/privacy.html",       lang: "en", alt: { en: "/privacy.html", es: "/es/privacidad.html" } },
  { f: "es/privacidad.html",  url: "/es/privacidad.html", lang: "es", alt: { en: "/privacy.html", es: "/es/privacidad.html" } },
  { f: "terms.html",          url: "/terms.html",         lang: "en", alt: { en: "/terms.html", es: "/es/terminos.html" } },
  { f: "es/terminos.html",    url: "/es/terminos.html",   lang: "es", alt: { en: "/terms.html", es: "/es/terminos.html" } },
  { f: "cookies.html",        url: "/cookies.html",       lang: "en" },
  { f: "refunds.html",        url: "/refunds.html",       lang: "en" },
].filter((p) => fs.existsSync(P(p.f)));

const START = "<!-- seo-domain:start -->", END = "<!-- seo-domain:end -->";
const IMG = origin + "/assets/og-fbg.webp?v=9";

for (const pg of pages) {
  let s = fs.readFileSync(P(pg.f), "utf8");
  // 1) quitar bloque anterior y etiquetas relativas/duplicadas
  s = s.replace(new RegExp(START + "[\\s\\S]*?" + END + "\\n?", "g"), "");
  s = s.replace(/<link rel="alternate" hreflang="[^"]*" href="[^"]*">/g, "");
  s = s.replace(/<link rel="canonical"[^>]*>/g, "");
  s = s.replace(/<meta property="og:url"[^>]*>/g, "");
  s = s.replace(/<meta property="og:image[^"]*"[^>]*>/g, "");
  s = s.replace(/<meta name="twitter:image"[^>]*>/g, "");
  // 2) bloque nuevo
  const lines = [START, `<link rel="canonical" href="${origin}${pg.url}">`, `<meta property="og:url" content="${origin}${pg.url}">`];
  if (pg.alt) {
    lines.push(`<link rel="alternate" hreflang="en" href="${origin}${pg.alt.en}">`,
               `<link rel="alternate" hreflang="es" href="${origin}${pg.alt.es}">`,
               `<link rel="alternate" hreflang="x-default" href="${origin}${pg.alt.en}">`);
  }
  lines.push(`<meta property="og:image" content="${IMG}">`, `<meta property="og:image:alt" content="FBG Wood Flooring Corp. hardwood and vinyl flooring">`,
             `<meta property="og:image:type" content="image/webp"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`,
             `<meta name="twitter:image" content="${IMG}">`, END);
  s = s.replace("</head>", lines.join("\n") + "\n</head>");
  // 3) JSON-LD principal
  s = s.replace(/(<script type="application\/ld\+json" id="ld-main">)([\s\S]*?)(<\/script>)/, (m, a, json, c) => {
    const j = JSON.parse(json), g = j["@graph"], biz = g[0];
    biz["@id"] = origin + "/#business"; biz.url = origin + pg.url;
    biz.image = IMG; biz.logo = origin + "/assets/logo-fbg.png";
    for (const n of g) {
      if (n.publisher) n.publisher["@id"] = biz["@id"];
      if (n["@type"] === "WebSite") n.url = origin + pg.url;
    }
    return a + JSON.stringify(j) + c;
  });
  fs.writeFileSync(P(pg.f), s);
}

// páginas por servicio y zona: se regeneran con el dominio nuevo y entran al sitemap
import { execFileSync } from "node:child_process";
let subPages = [];
if (fs.existsSync(P("tools/build-pages.mjs"))) {
  execFileSync(process.execPath, [P("tools/build-pages.mjs"), origin], { stdio: "inherit" });
  subPages = JSON.parse(fs.readFileSync(P("tools/pages.json"), "utf8"));
}

// sitemap.xml
const today = new Date().toISOString().slice(0, 10);
const alt = (a) => a ? ["en", "es"].map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${origin}${a[l]}"/>`).join("\n") + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${origin}${a.en}"/>\n` : "";
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
  [...pages, ...subPages].map((p) => `  <url>\n    <loc>${origin}${p.url}</loc>\n    <lastmod>${today}</lastmod>\n${alt(p.alt)}    <priority>${p.url === "/" ? "1.0" : p.url === "/es/" ? "0.9" : /^\/(es\/)?(services|areas|servicios|zonas|about|nosotros|projects|proyectos|guides|guias)\//.test(p.url) ? "0.8" : "0.3"}</priority>\n  </url>`).join("\n") + `\n</urlset>\n`;
fs.writeFileSync(P("sitemap.xml"), xml);

// robots.txt
let r = fs.existsSync(P("robots.txt")) ? fs.readFileSync(P("robots.txt"), "utf8") : "User-agent: *\nAllow: /\n";
r = r.replace(/^Sitemap:.*\n?/gim, "").replace(/\s+$/, "") + `\n\nSitemap: ${origin}/sitemap.xml\n`;
fs.writeFileSync(P("robots.txt"), r);

// llms.txt
if (fs.existsSync(P("llms.txt"))) {
  let l = fs.readFileSync(P("llms.txt"), "utf8");
  l = l.replace(/\]\((https?:\/\/[^/)]+)?\//g, `](${origin}/`);
  fs.writeFileSync(P("llms.txt"), l);
}
console.log(`Listo. Dominio fijado: ${origin}\n  páginas: ${pages.length + subPages.length} · sitemap.xml · robots.txt · llms.txt\nSiguiente: git add -A && git commit -m "SEO: dominio" && git push\nLuego, en Google Search Console, envía ${origin}/sitemap.xml`);
