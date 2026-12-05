# FBG Wood Flooring Corp. — Technical audit report

**Audit package date:** December 4, 2026  
**Package status:** corrected production candidate; external account verification and deployment still required.

## Corrections applied

### Website and Cloudflare
- Added Cloudflare Pages Functions for the contact form, dynamic canonical URLs, hreflang, Open Graph metadata, WebPage structured data, `robots.txt` and `sitemap.xml`.
- Contact form now validates same-origin requests, JSON content type, body size, required fields, email format and honeypot; Telegram delivery has an eight-second timeout and success is returned only after Telegram confirms delivery.
- Added `_headers` and `_routes.json` for security headers, caching and Pages Function routing.
- Added bilingual privacy and terms pages and working footer links.
- Added bilingual FAQ sections based on information already present in the site.
- Removed the Facebook search-result link because it was not the business's verified Facebook profile.
- Removed the unsupported “18 years” claim from public copy. Rebuilt favicon and app icons from the supplied logo rather than the seal carrying “Est. 2002”.
- Added descriptive alt text to the featured refinishing image.
- Converted 32 project photos from JPEG to WebP and updated references.
- Added a dedicated 1200×630 Open Graph image.
- Kept the admin page `noindex`; robots permits crawlers to read that directive while the sitemap excludes the admin page.

### Admin panel
- Fixed the estimate module's download button variable mismatch.
- Added defensive checks for required estimate form elements.
- Made estimate form labels, placeholders, buttons, validation messages and PDF output bilingual.
- Added default local date to new estimates.
- Supports decimal floor area in square feet and calculates area × price per square foot.
- Preserved discount validation and total calculation.
- Kept responsive layout rules for receipt and estimate panels.

### Supabase authentication
- Kept the existing Supabase `npm:@supabase/server@^1` import; it is not replaced with an unverified package.
- Added a new SQL migration with atomic OTP request limiting (three per ten minutes) and atomic failed-attempt counting (five attempts maximum).
- Added a minimum 32-character check for `OTP_HASH_SECRET`.
- Kept OTP expiry at five minutes and admin session expiry at eight hours.
- Retained RLS with no public table policies; the RPC functions are executable only by `service_role`.
- Kept Deno editor settings and extension recommendation.

### Repository hygiene
- Expanded `.gitignore` for secrets, `.dev.vars`, Supabase local state, Wrangler state and backup files.
- Added `.dev.vars.example` as a safe template.
- Removed Git history, local state, backups and environment files from this delivery archive.

## Local checks completed

- Node syntax check passed for all public JS and Cloudflare Pages Function JS files.
- TypeScript transpilation/parsing passed for all three Supabase Edge Function files. This is a syntax check only, not a replacement for `deno check`.
- JSON and JSON-LD parsing passed.
- Eight HTML documents checked for duplicate IDs and missing local scripts, styles and images.
- All 53 gallery photo references resolve to files.
- CSS parser reported no syntax errors in `styles.css`, `admin.css` and `legal.css`.
- Simulated contact endpoint tests passed for Telegram success, cross-origin rejection and form validation.
- Dynamic sitemap and robots function simulations passed.
- Dynamic canonical, hreflang, Open Graph and WebPage metadata injection simulation passed.
- Delivery archive contains no `.env.local`, `.dev.vars`, `.git`, Supabase local state or backup files.

## Not performed from this environment

- `deno check` against the actual Deno runtime (Deno CLI is not installed in this audit container).
- Applying Supabase migrations to the remote database.
- Deploying Supabase Edge Functions.
- Deploying Cloudflare Pages or configuring DNS, WAF rate limiting and encrypted Cloudflare secrets.
- Sending a real Telegram message with the owner's rotated token.
- Real owner OTP login tests against the remote Supabase project.
- Browser visual regression testing on physical mobile devices.
- Legal review of privacy and terms pages.

## Owner actions before Production

1. Rotate the Telegram bot token in BotFather and replace it in Supabase and Cloudflare Pages.
2. Generate a new random `OTP_HASH_SECRET` of at least 32 characters and set it in Supabase.
3. Review the two migrations and remote table schema, then run `supabase db push`.
4. Deploy all three Supabase Edge Functions and run the three `deno check` commands in the deployment guide.
5. Configure Cloudflare Pages encrypted secrets `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` for Preview and Production.
6. Add a Cloudflare WAF/rate-limiting rule for `/api/contact`.
7. Deploy to a Pages Preview URL and test real form delivery and owner OTP login.
8. Connect the final custom domain. SEO metadata and sitemap derive their absolute URLs dynamically from the active host.
9. Confirm hours, service areas, public contact details and whether “Est. 2002” is factually correct before using it in business copy.
10. Have the business review the privacy notice and terms with qualified counsel.

See `README_CLOUDFLARE_PRODUCTION.md` for the exact deployment commands and ordered go-live procedure.
