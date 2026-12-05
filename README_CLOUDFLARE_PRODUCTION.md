# FBG Wood Flooring Corp. — Guía de despliegue y salida a producción

Esta carpeta está preparada para Cloudflare Pages. El sitio público es HTML/CSS/JavaScript sin compilación. La autenticación administrativa permanece en Supabase Edge Functions.

## 1. Preparación segura del repositorio

1. Extrae el ZIP limpio en una carpeta nueva.
2. Copia los archivos a tu repositorio local conservando el `.git` original de tu repositorio local; no copies el historial Git desde el ZIP.
3. No copies `.env.local`, `.dev.vars`, `.wrangler`, `supabase/.temp`, `supabase/.branches` ni archivos `*.backup`.
4. Ejecuta `git status --short` y confirma que no aparecen secretos.
5. Ejecuta `git check-ignore -v supabase/.env.local .dev.vars` para confirmar que se ignoran.
6. Revisa el diff y crea un commit.

La versión original contenía un `supabase/.env.local` con secretos no vacíos. El archivo no está en el paquete limpio y no aparece como archivo rastreado en el historial Git incluido en el ZIP original. Aun así, rota el token del bot Telegram y `OTP_HASH_SECRET` antes de producción, y configura los valores nuevos en Supabase y Cloudflare.

## 2. Despliegue Cloudflare Pages

1. Abre Cloudflare Dashboard → **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**.
2. Conecta `30-mvaa/FBGWoodFlooringCorp`.
3. Selecciona la rama que usarás como producción (normalmente `main`).
4. Configura:
   - Framework preset: `None`.
   - Build command: vacío.
   - Build output directory: `.`.
   - Root directory: `/`.
5. Guarda y espera el despliegue.
6. Abre el dominio `*.pages.dev` generado y prueba primero en Preview.
7. Después agrega el dominio personalizado en **Pages → Custom domains** y sigue las instrucciones DNS de Cloudflare.

No se necesita `npm install`, `npm run build` ni `package.json` para el despliegue estático. Para probar Pages Functions en local, instala Wrangler, copia `.dev.vars.example` a `.dev.vars`, completa los secretos de prueba y ejecuta `wrangler pages dev . --port 8788`. No subas `.dev.vars`.

## 3. Secretos Cloudflare para el formulario

En **Pages → Settings → Variables and Secrets**, crea estos secretos cifrados para Preview y Production según el entorno:

- `TELEGRAM_BOT_TOKEN`: token nuevo del bot.
- `TELEGRAM_CHAT_ID`: chat privado que recibirá las consultas.

No uses los valores antiguos del archivo local. La función `/api/contact` exige `POST`, JSON, un `Origin` del mismo sitio, campos válidos y un límite de tamaño. Telegram debe confirmar el envío antes de que el formulario muestre éxito.

### Protección contra spam

Crea una regla de rate limiting/WAF para `/api/contact`. Como punto de partida, limita solicitudes por IP a una cantidad baja por ventana de 10 minutos y ajusta según el tráfico real. El honeypot no sustituye este límite ni Turnstile.

### Pruebas del formulario

- Enviar un formulario de prueba en inglés y confirmar el mensaje en Telegram.
- Repetir en español.
- Probar nombre, teléfono o servicio vacíos.
- Probar correo inválido.
- Probar honeypot.
- Probar una solicitud sin `Origin` o con `Origin` distinto y confirmar respuesta 403.
- Retirar temporalmente un secreto en Preview y comprobar que el frontend muestra error, no éxito.

## 4. SEO dinámico en Cloudflare

`functions/_middleware.js` genera las URLs absolutas en tiempo de solicitud utilizando el host real que recibió la petición. Esto permite que canonical, hreflang, Open Graph y el JSON-LD de WebPage usen automáticamente el hostname `pages.dev` o el dominio personalizado.

También se generan dinámicamente:
- `/sitemap.xml`: páginas públicas en inglés y español, privacidad y términos.
- `/robots.txt`: permite rastreo público, excluye `/api/` y deja `/admin.html` rastreable para que los buscadores lean su directiva `noindex`; también publica la URL absoluta del sitemap.

Después de que el dominio esté activo, verifica:

1. `https://TU-DOMINIO/robots.txt`
2. `https://TU-DOMINIO/sitemap.xml`
3. El código fuente renderizado de `/` y `/es/` para comprobar canonical y hreflang.
4. `og:image` apunta a `https://TU-DOMINIO/assets/og-fbg.webp`.
5. El panel `/admin.html` tiene `noindex,nofollow`.
6. La función de middleware no transforma el JSON de `/api/contact` ni otros recursos que no sean HTML.

Luego verifica el dominio en Google Search Console y envía `/sitemap.xml`. La indexación y el posicionamiento no son instantáneos ni garantizados.

## 5. GEO / motores de respuesta con IA

La base implementada es contenido empresarial claro y rastreable, no una etiqueta que garantice recomendaciones:

- Identidad, teléfono, correo, Instagram y ubicación general del Bronx.
- Servicios y áreas de servicio descritos en el sitio y datos estructurados.
- Preguntas frecuentes bilingües basadas en información existente.
- Sitemap dinámico que excluye el panel administrativo; `robots.txt` deja que los buscadores lean la etiqueta `noindex` de `/admin.html`.

Mantén consistentes los datos del sitio y Google Business Profile. Solicita reseñas auténticas y publica fotos de proyectos con descripciones reales. No inventes reseñas, años de experiencia, certificaciones, direcciones ni áreas de servicio.

## 6. Supabase: migración, secretos y funciones

Antes de modificar la base remota, revisa si las tablas `admin_otp_challenges` y `admin_sessions` existen y si sus columnas coinciden con la migración incluida. Si existen tablas manuales, compara y reconcilia el esquema antes de ejecutar `db push`.

Desde la raíz:

```bash
supabase login
supabase link --project-ref mkwbrfggdasbnumuxnwj
supabase db push
```

Configura secretos nuevos:

```bash
supabase secrets set TELEGRAM_BOT_TOKEN='NEW_BOT_TOKEN'
supabase secrets set TELEGRAM_CHAT_ID='PRIVATE_CHAT_ID'
supabase secrets set OTP_HASH_SECRET='NEW_RANDOM_SECRET'
```

Despliega:

```bash
supabase functions deploy admin-request-otp
supabase functions deploy admin-verify-otp
supabase functions deploy admin-check-session
```

Comprueba con Deno:

```bash
deno check --config supabase/functions/admin-request-otp/deno.json supabase/functions/admin-request-otp/index.ts
deno check --config supabase/functions/admin-verify-otp/deno.json supabase/functions/admin-verify-otp/index.ts
deno check --config supabase/functions/admin-check-session/deno.json supabase/functions/admin-check-session/index.ts
```

En VS Code instala la extensión oficial Deno, abre la carpeta raíz del proyecto y ejecuta **Deno: Restart Language Server** si persisten diagnósticos TypeScript que no aparecen en `deno check`. No desactives `strict` ni ocultes los errores.

No coloques la clave `service_role` en el frontend. La clave publishable de `admin-config.js` es pública por diseño.

## 7. Pruebas de producción obligatorias

### Sitio público

- Navegación y menú móvil en `/` y `/es/`.
- Enlaces de teléfono, WhatsApp, correo e Instagram.
- Galería, lightbox y videos.
- Formulario en ambos idiomas.
- Páginas de privacidad y términos.
- Página 404 y enlaces internos.

### Portal administrativo

- OTP autorizado y no autorizado.
- Código erróneo, vencido, reutilizado y cinco intentos fallidos.
- Sesión válida, expirada y revocada.
- Recibo PDF en inglés y español.
- Presupuesto PDF en inglés y español.
- Área fraccionaria en ft², tarifa por ft², conceptos, descuento y total.
- Descarga y compartir PDF en móvil y escritorio.

### Calidad y seguridad

- Sin errores en la consola del navegador.
- Sin solicitudes 404 para CSS, JS, imágenes o fuentes.
- Sin secretos en DevTools, HTML, JS, GitHub ni archivos descargables.
- `/admin.html` no indexable y sin dashboard sin sesión válida.
- `/api/contact` con rate limiting y entrega real confirmada en Telegram.
- Revisar Core Web Vitals y velocidad con red móvil limitada.

## 8. Pendientes de validación del propietario

- Confirmar que el sello corporativo “Est. 2002” representa el año real de fundación. El texto de la web ya no afirma “18 años” porque los datos del proyecto eran contradictorios.
- Confirmar horarios, servicios y ciudades de cobertura.
- Confirmar teléfono y correo públicos.
- La dirección postal y el ZIP no se publican: los archivos del proyecto contenían códigos postales contradictorios (10469 y 10461) y no incluyen una dirección pública confirmada.
- Revisar legalmente la política de privacidad y los términos antes de tratarlos como documentos jurídicos aprobados.

## 9. Alcance real del panel

El panel implementa autenticación OTP, recibos PDF y presupuestos PDF. No implementa todavía CRM, clientes persistentes, historial de documentos ni almacenamiento de PDFs. No debe anunciarse ni usarse como si esas funciones existieran.
