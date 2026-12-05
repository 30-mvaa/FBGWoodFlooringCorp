# FBG Wood Flooring Corp. — Website

Bilingual static website (English and Spanish) prepared for Cloudflare Pages. The project has no Node build step and no `package.json` because the public website is plain HTML, CSS and JavaScript.

## Public pages

- `/` — English homepage.
- `/es/` — Spanish homepage.
- `/privacy.html` and `/es/privacidad.html` — privacy notice.
- `/terms.html` and `/es/terminos.html` — website terms.
- `/admin.html` — private owner login. It is marked `noindex`; the server-side OTP checks, not the hidden URL, provide access control.

## Cloudflare Pages

- Framework preset: `None`.
- Build command: leave empty.
- Build output directory: `.` (repository root).
- Root directory: `/`.
- `functions/` contains Pages Functions for the contact form, dynamic canonical/hreflang metadata, `robots.txt` and `sitemap.xml`.
- `_headers` and `_routes.json` configure security headers, caching and function routing.

The dynamic SEO functions derive the canonical host from the incoming request. They therefore work on the Cloudflare `pages.dev` preview hostname and on the custom domain once attached. The sitemap includes only public home, privacy and terms pages; it excludes the API and keeps `/admin.html` crawlable so search engines can read its `noindex` directive.

## Contact form

The English and Spanish contact forms send JSON to `/api/contact`. The Cloudflare Pages Function validates the request and forwards the inquiry to the configured private Telegram chat. A success response is returned only after Telegram confirms delivery.

Required encrypted Cloudflare Pages secrets:

- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_CHAT_ID`

The endpoint requires a same-origin `Origin` header. Add Cloudflare WAF/rate-limiting protection for `/api/contact`; the honeypot is an additional filter, not a replacement for rate limiting. Test Telegram delivery in a deployed Preview environment before enabling Production.

For local Pages Functions testing, copy `.dev.vars.example` to `.dev.vars`, fill in the values, and never commit `.dev.vars`.

## Supabase owner portal

The portal uses three Supabase Edge Functions:

- `admin-request-otp`
- `admin-verify-otp`
- `admin-check-session`

The owner allowlist is currently `fbgwflooring@gmail.com`. OTP codes are sent through Telegram, stored as HMAC hashes, expire after five minutes, allow at most three requests per ten minutes and five verification attempts (both enforced atomically in SQL). Admin sessions expire after eight hours. The database migration is in `supabase/migrations/` and enables RLS with no public table policies.

The current admin panel generates service receipts and estimates as PDFs in the browser. It does not implement a CRM, customer database, document history, or server-side storage of generated PDFs.

The Supabase publishable key in `admin-config.js` is public by design. Never put the service-role key, Telegram token, OTP hash secret, or other private credentials in frontend files.

## Local development

For the static frontend:

```bash
python3 -m http.server 8081
```

Open `http://localhost:8081/`. To test the Pages Function locally, use the Cloudflare Wrangler Pages dev workflow and a local `.dev.vars` file.

For Supabase functions, install Deno and the Supabase CLI, then run the checks documented in `README_CLOUDFLARE_PRODUCTION.md`.

## Gallery and media

- `gallery-data.js` contains bilingual photo captions and video sources.
- Project photos are WebP under `assets/imagenes/` to reduce transfer size.
- Videos are still local MP4 files under `assets/videos/`. Consider moving them to Cloudflare Stream or another video host if mobile performance remains slow.
- Add new photos as optimized WebP (recommended max width around 1600–1920 px) and update `gallery-data.js` with accurate captions.

## Business information currently displayed

- Business: FBG Wood Flooring Corp.
- Phone / WhatsApp: +1 917-861-1492
- Email: fbgwflooring@gmail.com
- Instagram: https://www.instagram.com/fbgwoodflooring/
- Public location description: Bronx, New York
- Hours shown: Monday–Friday 8:00 AM–5:00 PM; Saturday 9:00 AM–3:00 PM; Sunday closed (New York time)
- Services shown: hardwood and vinyl flooring installation, sanding, refinishing, buffing, staining, floor repair, and inquiries about door/window installation.

The website intentionally does not publish a street address or ZIP code because the uploaded project documents conflict on the ZIP code. The “Est. 2002” seal artwork also needs owner confirmation before the business's founding date is used as a factual SEO claim. The site copy no longer repeats the inconsistent “18 years” claim.

## Production blockers / owner confirmations

1. Rotate the Telegram bot token and `OTP_HASH_SECRET` because a local environment file containing them was included in the original archive. The clean package excludes it. Check Telegram BotFather and Supabase secrets before go-live.
2. Confirm whether the seal's “Est. 2002” is the correct founding year. The public site currently uses the logo instead of that seal in the page's social preview/chat avatar, but the supplied seal asset remains in the project for owner review.
3. Confirm current business hours and all listed service areas/services.
4. Confirm that the public contact email and phone are correct.
5. Connect the final custom domain to Cloudflare and test canonical URLs, sitemap, robots and HTTPS on that host.
6. Review the privacy notice and terms with the business and qualified counsel before treating them as legally approved policies.
7. Add a Cloudflare rate-limit rule for `/api/contact`, and test real Telegram delivery.
8. Verify the business profile and submit the dynamic sitemap in Google Search Console after the domain is active.
