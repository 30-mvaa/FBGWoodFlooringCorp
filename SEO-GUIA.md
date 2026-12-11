# Guía SEO local — FBG Wood Flooring Corp.
(No se publica: `*.md` está en `.assetsignore`.)

## 1. Google Business Profile (lo que más pesa en búsquedas locales)
1. Entra a business.google.com y reclama/verifica el perfil (el mismo del enlace https://maps.app.goo.gl/BVhJynXMCQsc19nG7).
2. **Sitio web:** https://fbgwoodflooringcorp.com
3. **Categoría principal:** "Hardwood floor installer" (o la más cercana disponible). Secundarias: "Floor sanding and polishing service", "Flooring contractor", "Floor refinishing service".
4. **Servicios:** crea uno por servicio con el mismo nombre de la web: Hardwood Installation, Vinyl Flooring Installation, Sanding & Refinishing, Buffing, Wood Staining, Floor Repair.
5. **Áreas de servicio:** Bronx, Queens, Manhattan, Pelham Manor, Eastchester, Fort Lee, Tenafly, Edgewater.
6. **Datos (NAP) idénticos en todos lados:** nombre "FBG Wood Flooring Corp.", teléfono +1 917-861-1492, mismo texto de dirección/zona que en Google. Horario: Mon–Fri 8–5, Sat 9–3, Sun cerrado (como en la web).
7. **Fotos:** sube 2–3 por semana de trabajos reales (antes/después, máquina lijando, acabado final). Nombres de archivo descriptivos. Solo fotos propias.
8. **Publicaciones:** 1 por semana (trabajo terminado + botón "Llamar").
9. **Mensajes/Q&A:** responde en menos de 1 día.

## 2. Reseñas (sin inventar ni comprar)
- Al terminar cada trabajo, envía por WhatsApp el enlace de reseña (Perfil → "Pedir reseñas" → copiar enlace corto) con un mensaje corto: "Gracias por confiar en nosotros. ¿Nos dejas una reseña? Nos ayuda mucho: [enlace]".
- Pide a todos los clientes, no solo a los contentos; no ofrezcas pagos ni descuentos por reseñas (Google lo prohíbe).
- Responde TODAS las reseñas, con nombre de servicio y zona cuando sea natural ("Gracias, fue un gusto lijar su piso en Queens").
- Meta inicial: 10 reseñas en 60 días, luego 2–4 al mes.

## 3. Google Search Console
1. search.google.com/search-console → **Añadir propiedad → Dominio** → `fbgwoodflooringcorp.com`.
2. Verifica con el registro TXT: Cloudflare → el dominio → DNS → Add record → tipo TXT, nombre `@`, valor el que te da Google. (Como el dominio está en Cloudflare suele ser un clic con "Verificar automáticamente").
3. **Sitemaps** → envía `https://fbgwoodflooringcorp.com/sitemap.xml` (22 URLs: home EN/ES, 7 páginas EN + 7 ES de servicios/zonas, legales).
4. **Inspección de URLs** → pega `https://fbgwoodflooringcorp.com/` y cada página nueva → "Solicitar indexación".
5. Revisa en 1–2 semanas: Páginas → indexadas; Mejoras → FAQ/Migas de pan sin errores.

## 4. Bing Webmaster Tools (también alimenta ChatGPT/Copilot)
1. bing.com/webmasters → **Importar desde Google Search Console** (lo más rápido).
2. Envía el mismo sitemap.
3. Activa IndexNow si te lo ofrece (opcional).

## 5. Cuando cambies textos o dominio
`node tools/set-domain.mjs https://fbgwoodflooringcorp.com` → regenera canonical, hreflang, sitemap **y las páginas por servicio/zona**. Edita los textos de esas páginas en `tools/pages-content.mjs` y vuelve a ejecutarlo.

## 6. Comprobaciones rápidas (después de publicar)
- https://fbgwoodflooringcorp.com/sitemap.xml y /robots.txt abren bien.
- Prueba de resultados enriquecidos: search.google.com/test/rich-results con la home y una página de servicio.
- Cloudflare → Speed/Rendimiento: activa "Auto Minify" y Brotli si no están.
