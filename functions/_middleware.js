const PUBLIC_PAGES = {
  "/": { canonical: "/", lang: "en", title: "FBG Wood Flooring Corp. — Hardwood & Vinyl Flooring", description: "Hardwood and vinyl flooring installation, sanding, refinishing, buffing and repair in the Bronx and nearby New York and New Jersey communities." },
  "/index.html": { canonical: "/", lang: "en", title: "FBG Wood Flooring Corp. — Hardwood & Vinyl Flooring", description: "Hardwood and vinyl flooring installation, sanding, refinishing, buffing and repair in the Bronx and nearby New York and New Jersey communities." },
  "/es/": { canonical: "/es/", lang: "es", title: "FBG Wood Flooring Corp. — Pisos de madera y vinilo", description: "Instalación de pisos de madera y vinilo, lijado, restauración, pulido y reparación en Bronx y comunidades cercanas de Nueva York y Nueva Jersey." },
  "/es/index.html": { canonical: "/es/", lang: "es", title: "FBG Wood Flooring Corp. — Pisos de madera y vinilo", description: "Instalación de pisos de madera y vinilo, lijado, restauración, pulido y reparación en Bronx y comunidades cercanas de Nueva York y Nueva Jersey." },
  "/privacy.html": { canonical: "/privacy.html", lang: "en", title: "Privacy Policy — FBG Wood Flooring Corp.", description: "Privacy information for inquiries submitted to FBG Wood Flooring Corp." },
  "/terms.html": { canonical: "/terms.html", lang: "en", title: "Terms of Use — FBG Wood Flooring Corp.", description: "Website terms of use for FBG Wood Flooring Corp." },
  "/es/privacidad.html": { canonical: "/es/privacidad.html", lang: "es", title: "Política de privacidad — FBG Wood Flooring Corp.", description: "Información de privacidad para consultas enviadas a FBG Wood Flooring Corp." },
  "/es/terminos.html": { canonical: "/es/terminos.html", lang: "es", title: "Términos de uso — FBG Wood Flooring Corp.", description: "Términos de uso del sitio web de FBG Wood Flooring Corp." }
};

function escapeAttribute(value) {
  return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

export async function onRequest(context) {
  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("text/html")) return response;

  const requestUrl = new URL(context.request.url);
  const page = PUBLIC_PAGES[requestUrl.pathname];
  if (!page) return response;

  const origin = requestUrl.origin;
  const canonical = origin + page.canonical;
  const image = origin + "/assets/og-fbg.webp?v=9";
  const alternates = page.canonical === "/" || page.canonical === "/es/"
    ? `<link rel="alternate" hreflang="en" href="${origin}/"><link rel="alternate" hreflang="es" href="${origin}/es/"><link rel="alternate" hreflang="x-default" href="${origin}/">`
    : "";
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": page.title,
    "description": page.description,
    "url": canonical,
    "inLanguage": page.lang,
    "isPartOf": { "@type": "WebSite", "name": "FBG Wood Flooring Corp.", "url": origin + "/" }
  };
  const injection = [
    `<link rel="canonical" href="${escapeAttribute(canonical)}">`,
    alternates,
    `<meta property="og:url" content="${escapeAttribute(canonical)}">`,
    `<meta property="og:image" content="${escapeAttribute(image)}">`,
    `<meta property="og:image:alt" content="FBG Wood Flooring Corp. hardwood and vinyl flooring">`,
    `<meta property="og:image:type" content="image/webp">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:site_name" content="FBG Wood Flooring Corp.">`,
    `<meta property="og:locale" content="${page.lang === "es" ? "es_US" : "en_US"}">`,
    `<script type="application/ld+json">${JSON.stringify(webPageSchema)}</script>`
  ].join("");

  return new HTMLRewriter()
    .on('link[rel="alternate"][hreflang]', { element(element) { element.remove(); } })
    .on('link[rel="canonical"]', { element(element) { element.remove(); } })
    .on('meta[property="og:url"]', { element(element) { element.remove(); } })
    .on('meta[property="og:image"]', { element(element) { element.remove(); } })
    .on("head", { element(element) { element.append(injection, { html: true }); } })
    .transform(response);
}
