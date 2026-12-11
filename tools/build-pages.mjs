#!/usr/bin/env node
/* ============================================================================
   tools/build-pages.mjs — genera las páginas por servicio y zona (EN + ES).

   Uso:   node tools/build-pages.mjs [https://tudominio.com]
   - Si no pasas dominio, lo toma del canonical de index.html.
   - Usa el encabezado, pie, chat y scripts de index.html / es/index.html,
     así que si cambias esas partes, vuelve a ejecutarlo.
   - Escribe: /services/*, /areas/*, /es/servicios/*, /es/zonas/* y tools/pages.json
   Sin dependencias: solo Node 18+.
   ========================================================================== */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { services, areas } from "./pages-content.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const R = (f) => fs.readFileSync(path.join(root, f), "utf8");

const homeEn = R("index.html"), homeEs = R("es/index.html");
let origin = (process.argv[2] || "").replace(/\/+$/, "");
if (!origin) {
  const m = homeEn.match(/<link rel="canonical" href="(https:\/\/[^"]+?)\/?">/);
  if (!m) { console.error("No encuentro el dominio. Usa: node tools/build-pages.mjs https://tudominio.com"); process.exit(1); }
  origin = m[1];
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const T = {
  en: { home: "Home", services: "Services", areas: "Areas", crumbHome: "/", crumbServices: "/#services", crumbAreas: "/#areas",
        call: "Call", wa: "WhatsApp", est: "Free estimate", rel: "More services", relA: "Areas we serve", also: "Also serving", moreFaq: "Questions",
        photos: "Recent work", locale: "en_US", otherLabel: "ES", contactH: "Get your free estimate", contactP: `Call or text <a href="tel:+19178611492">+1 917-861-1492</a>, or write to us.`, contactEb: "Contact", serv: "Services" },
  es: { home: "Inicio", services: "Servicios", areas: "Zonas", crumbHome: "/es/", crumbServices: "/es/#services", crumbAreas: "/es/#areas",
        call: "Llamar", wa: "WhatsApp", est: "Presupuesto gratis", rel: "Más servicios", relA: "Zonas que atendemos", also: "También servimos", moreFaq: "Preguntas",
        photos: "Trabajos recientes", locale: "es_US", otherLabel: "EN", contactH: "Pide tu presupuesto gratis", contactP: `Llama o escribe al <a href="tel:+19178611492">+1 917-861-1492</a>, o mándanos un mensaje.`, contactEb: "Contacto", serv: "Servicios" },
};

// ---------- piezas reutilizadas de la home ----------
function parts(html, lang) {
  const b = html.indexOf("<body>") + 6;
  const h0 = html.indexOf("<header"), h1 = html.indexOf("</header>") + 9;
  const f0 = html.indexOf("<footer"), f1 = html.indexOf("</footer>") + 9;
  const cc = html.match(/<div class="cc">[\s\S]*?<\/div>/)[0];
  return { pre: html.slice(b, h0), header: html.slice(h0, h1), footer: html.slice(f0, f1), tail: html.slice(f1), cc };
}
function absolutize(html, lang) {
  const base = lang === "es" ? "/es/" : "/";
  return html
    .replace(/(href|src)="(\.\.\/)([^"]*)"/g, (m, a, _d, rest) => `${a}="/${rest}"`)
    .replace(/(href|src)="(?!https?:|\/|#|tel:|mailto:|data:|javascript:)([^"]*)"/g, (m, a, rest) => `${a}="${base}${rest}"`)
    .replace(/href="#([^"]+)"/g, (m, id) => (id === "" ? m : `href="${base}#${id}"`));
}
function build(lang) {
  const p = parts(lang === "es" ? homeEs : homeEn, lang);
  return { pre: absolutize(p.pre, lang), header: absolutize(p.header, lang), footer: absolutize(p.footer, lang), tail: absolutize(p.tail, lang), cc: absolutize(p.cc, lang) };
}
const P = { en: build("en"), es: build("es") };

// ---------- páginas ----------
const manifest = [];
const urlOf = (slug) => "/" + slug + "/";
const pagesIndex = {};   // id -> {en:{slug,..}, es:{...}}
services.forEach((s) => (pagesIndex["s:" + s.id] = s));
areas.forEach((a) => (pagesIndex["a:" + a.id] = a));
const areaPath = (a, lang) => urlOf(a[lang].slug);

function relatedHtml(lang, currentId) {
  const t = T[lang];
  const sv = services.filter((s) => "s:" + s.id !== currentId).map((s) => `<a href="${urlOf(s[lang].slug)}">${esc(s[lang].nav)}</a>`).join("");
  const ar = areas.filter((a) => "a:" + a.id !== currentId).map((a) => `<a href="${areaPath(a, lang)}">${esc(a.name)}</a>`).join("");
  return `<section class="s soft"><div class="w"><div class="rel"><div><h3>${t.rel}</h3><div class="sp">${sv}</div></div><div><h3>${t.relA}</h3><div class="sp">${ar}</div></div></div></div></section>`;
}
function photosHtml(list, lang) {
  if (!list || !list.length) return "";
  const t = T[lang];
  const imgs = list.map(([n, alt]) => `<figure><img src="/assets/imagenes/proyecto-${n}.webp" alt="${esc(alt)}" width="1600" height="1200" loading="lazy" decoding="async"></figure>`).join("");
  return `<section class="s"><div class="w"><div class="hd"><p class="eb">${t.photos}</p></div><div class="pg-gal">${imgs}</div></div></section>`;
}
function faqHtml(title, faq, lang) {
  const items = faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
  return `<section class="s soft" id="faq"><div class="w nrw"><div class="hd"><p class="eb">FAQ</p><h2>${esc(title)}</h2></div><div class="faq-list">${items}</div></div></section>`;
}
function stepsHtml(title, steps) {
  const li = steps.map(([h, p], i) => `<li><b>${i + 1}</b><div><h4>${esc(h)}</h4><p>${esc(p)}</p></div></li>`).join("");
  return `<section class="s"><div class="w nrw"><div class="hd"><h2>${esc(title)}</h2></div><ol class="steps">${li}</ol></div></section>`;
}
function ctaHtml(lang) {
  const t = T[lang];
  return `<div class="sub-cta"><a class="btn" href="tel:+19178611492">${t.call} +1 917-861-1492</a><a class="btn o" href="#" data-wa target="_blank" rel="noopener">${t.wa}</a><a class="btn o" href="#contact">${t.est}</a></div>`;
}
function contactHtml(lang) {
  const t = T[lang];
  return `<section class="s dark" id="contact"><div class="w"><div class="hd"><p class="eb">${t.contactEb}</p><h2>${t.contactH}</h2><p class="lead">${t.contactP}</p></div>${P[lang].cc}</div></section>`;
}
function headHtml(o) {
  const { lang, title, desc, url, alt, schema } = o;
  const t = T[lang], U = origin + url;
  const alts = `<link rel="alternate" hreflang="en" href="${origin}${alt.en}"><link rel="alternate" hreflang="es" href="${origin}${alt.es}"><link rel="alternate" hreflang="x-default" href="${origin}${alt.en}">`;
  const img = origin + "/assets/og-fbg.webp";
  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<meta name="theme-color" content="#050813">
<link rel="canonical" href="${U}">
${alts}
<meta property="og:type" content="website"><meta property="og:url" content="${U}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:site_name" content="FBG Wood Flooring Corp."><meta property="og:locale" content="${t.locale}"><meta property="og:image" content="${img}"><meta property="og:image:alt" content="FBG Wood Flooring Corp. hardwood and vinyl flooring">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${img}">
<meta name="geo.region" content="US-NY"><meta name="geo.placename" content="Bronx, New York"><meta name="geo.position" content="40.8448;-73.8648"><meta name="ICBM" content="40.8448, -73.8648">
<link rel="icon" type="image/png" href="/assets/favicon.png"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">
<script type="application/ld+json" id="ld-page">${JSON.stringify(schema)}</script>
<script>document.documentElement.classList.add("js")</script><link rel="stylesheet" href="/styles.css?v=7"></head>`;
}
function provider() {
  return { "@type": "HomeAndConstructionBusiness", "@id": origin + "/#business", name: "FBG Wood Flooring Corp.", telephone: "+1-917-861-1492", url: origin + "/" };
}
const AREAS_SERVED = ["Bronx, NY", "Queens, NY", "Manhattan, NY", "New York City, NY", "Pelham Manor, NY", "Eastchester, NY", "Fort Lee, NJ", "Tenafly, NJ", "Edgewater, NJ"];
function schemaFor({ lang, url, name, desc, faq, crumbs, areaServed, serviceType }) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Service", name, serviceType, description: desc, url: origin + url, inLanguage: lang, provider: provider(), areaServed },
      { "@type": "BreadcrumbList", itemListElement: crumbs.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: origin + u })) },
      { "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };
}
function write(slug, html) {
  const f = path.join(root, slug, "index.html");
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
}
function shell(lang, head, main) {
  const hp = P[lang];
  const other = lang === "en" ? "es" : "en";
  return { head, hp, other, main };
}
function assemble(lang, headStr, mainStr, altUrls) {
  const hp = P[lang];
  let header = hp.header.replace(/<a class="lng"[^>]*>[^<]*<\/a>/, `<a class="lng" href="${lang === "en" ? altUrls.es : altUrls.en}" hreflang="${lang === "en" ? "es" : "en"}" lang="${lang === "en" ? "es" : "en"}">${T[lang].otherLabel}</a>`);
  header = header.replace(new RegExp(`href="${lang === "es" ? "/es/" : "/"}#contact"`), 'href="#contact"');
  let footer = hp.footer.replace(/<a href="[^"]*" hreflang="(es|en)" lang="(es|en)">([^<]*)<\/a>/, (m, a, b, label) => `<a href="${lang === "en" ? altUrls.es : altUrls.en}" hreflang="${a}" lang="${b}">${label}</a>`);
  return `${headStr}<body>${hp.pre}${header}\n<main id="main">\n${mainStr}\n</main>\n${footer}${hp.tail}`;
}

function pageService(s, lang) {
  const c = s[lang], t = T[lang];
  const url = urlOf(c.slug);
  const alt = { en: urlOf(s.en.slug), es: urlOf(s.es.slug) };
  const crumbsHtml = `<nav class="crumbs" aria-label="Breadcrumb"><a href="${t.crumbHome}">${t.home}</a><i>›</i><a href="${t.crumbServices}">${t.services}</a><i>›</i><span>${esc(c.nav)}</span></nav>`;
  const hero = `<section class="s sub-hero"><div class="w">${crumbsHtml}<p class="eb">${esc(c.eb)}</p><h1>${esc(c.h1)}</h1><p class="lead">${esc(c.lead)}</p>${ctaHtml(lang)}</div></section>`;
  const intro = `<section class="s soft"><div class="w two"><div><h2>${esc(c.h2)}</h2><p class="lead">${esc(c.intro)}</p></div><div><p class="eb">${esc(c.incTitle)}</p><ul class="ck2">${c.inc.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div></div></section>`;
  const tips = `<section class="s soft"><div class="w"><div class="hd"><h2>${esc(c.tipsTitle)}</h2></div><div class="g3">${c.tips.map(([h, p]) => `<div class="cd"><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("")}</div></div></section>`;
  const main = [hero, intro, stepsHtml(c.stepsTitle, c.steps), tips, photosHtml(c.photos, lang), faqHtml(c.faqTitle, c.faq, lang), relatedHtml(lang, "s:" + s.id), contactHtml(lang)].join("\n");
  const schema = schemaFor({ lang, url, name: c.h1, desc: c.desc, faq: c.faq, serviceType: c.nav,
    crumbs: [[t.home, t.crumbHome], [t.services, t.crumbServices.replace("/#", "/#")], [c.nav, url]], areaServed: AREAS_SERVED });
  fs.mkdirSync(path.join(root, c.slug), { recursive: true });
  write(c.slug, assemble(lang, headHtml({ lang, title: c.title, desc: c.desc, url, alt, schema }), main, alt));
  manifest.push({ f: c.slug + "/index.html", url, lang, alt });
}
function pageArea(a, lang) {
  const c = a[lang], t = T[lang];
  const url = urlOf(c.slug);
  const alt = { en: urlOf(a.en.slug), es: urlOf(a.es.slug) };
  const crumbsHtml = `<nav class="crumbs" aria-label="Breadcrumb"><a href="${t.crumbHome}">${t.home}</a><i>›</i><a href="${t.crumbAreas}">${t.areas}</a><i>›</i><span>${esc(a.name)}</span></nav>`;
  const hero = `<section class="s sub-hero"><div class="w">${crumbsHtml}<p class="eb">${esc(a.name)}, NY</p><h1>${esc(c.h1)}</h1><p class="lead">${esc(c.lead)}</p>${ctaHtml(lang)}</div></section>`;
  const svc = services.map((s) => `<li><a href="${urlOf(s[lang].slug)}">${esc(s[lang].nav)}</a></li>`).join("");
  const intro = `<section class="s soft"><div class="w two"><div><h2>${esc(c.h2)}</h2><p class="lead">${esc(c.p1)}</p><p class="lead" style="margin-top:14px">${esc(c.p2)}</p></div><div><p class="eb">${T[lang].serv}</p><ul class="ck2">${svc}</ul><div class="sp"><span class="sl">${esc(c.nearTitle)}</span>${c.near.map((x) => `<span>${esc(x)}</span>`).join("")}</div></div></div></section>`;
  const photos = lang === "es" ? a.photosEs : a.photos;
  const main = [hero, intro, stepsHtml(c.stepsTitle, c.steps), photosHtml(photos, lang), faqHtml(c.faqTitle, c.faq, lang), relatedHtml(lang, "a:" + a.id), contactHtml(lang)].join("\n");
  const schema = schemaFor({ lang, url, name: c.h1, desc: c.desc, faq: c.faq, serviceType: lang === "es" ? "Servicios de pisos" : "Flooring services",
    crumbs: [[t.home, t.crumbHome], [t.areas, t.crumbAreas], [a.name, url]], areaServed: [{ "@type": "City", name: a.name, containedInPlace: { "@type": "State", name: "New York" } }] });
  fs.mkdirSync(path.join(root, c.slug), { recursive: true });
  write(c.slug, assemble(lang, headHtml({ lang, title: c.title, desc: c.desc, url, alt, schema }), main, alt));
  manifest.push({ f: c.slug + "/index.html", url, lang, alt });
}

for (const lang of ["en", "es"]) {
  services.forEach((s) => pageService(s, lang));
  areas.forEach((a) => pageArea(a, lang));
}
fs.writeFileSync(path.join(root, "tools", "pages.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Páginas generadas: ${manifest.length} (dominio ${origin})`);
