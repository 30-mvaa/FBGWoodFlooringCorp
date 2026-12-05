const URLS = [
  { path: "/", lang: "en", alternates: [{ lang: "en", path: "/" }, { lang: "es", path: "/es/" }, { lang: "x-default", path: "/" }] },
  { path: "/es/", lang: "es", alternates: [{ lang: "en", path: "/" }, { lang: "es", path: "/es/" }, { lang: "x-default", path: "/" }] },
  { path: "/privacy.html", lang: "en" },
  { path: "/terms.html", lang: "en" },
  { path: "/es/privacidad.html", lang: "es" },
  { path: "/es/terminos.html", lang: "es" }
];

export async function onRequest({ request }) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response("Method not allowed", { status: 405, headers: { "Allow": "GET, HEAD" } });
  }
  const origin = new URL(request.url).origin;
  const entries = URLS.map((item) => {
    const alternates = (item.alternates || []).map((alt) =>
      `<xhtml:link rel="alternate" hreflang="${alt.lang}" href="${origin}${alt.path}"/>`
    ).join("");
    return `<url><loc>${origin}${item.path}</loc>${alternates}</url>`;
  }).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries}</urlset>`;
  return new Response(request.method === "HEAD" ? null : xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff"
    }
  });
}
