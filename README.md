# FBG Wood Flooring Corp. website

Static site (HTML, CSS, JS). No build step or dependencies.

## Languages
English (`index.html`) and Spanish (`es/index.html`, served at `/es/`). Both share `styles.css`, `script.js` and `assets/`. `script.js` detects `<html lang>` and switches its texts (chat, open-now badge, form messages, quiz, floor names). A visitor whose browser is in Spanish sees a small suggestion to switch. When you edit copy, update both pages.

## Gallery and videos (carousels)
Edit **`gallery-data.js`** (no other file needs changes):
1. **Photos:** copy your photos to `assets/` (JPG/WebP, about 1600 px wide, under 300 KB each) and add one line per photo to `FBG_GALLERY` with `src`, `cat` (hardwood, vinyl, refinishing or repair), and a caption in English (`en`) and Spanish (`es`). The file names already used in your project (`project-hardwood.jpg`, `project-sanding.jpg`, etc.) are preloaded.
2. **Videos:** add entries to `FBG_VIDEOS`. Recommended: upload to **YouTube** (can be "unlisted") and use `{type:"youtube", id:"CODE", en:"...", es:"..."}`. Also supported: Vimeo, short MP4 files in `assets/videos/` (under about 20 MB), or a link to your Instagram.
3. If a file is missing, a wood-texture placeholder is shown, so nothing breaks. Empty `FBG_VIDEOS` hides the Videos section.
4. Click a photo to open the full-size viewer (arrows, swipe/keys, Esc to close). Optional hero background photo: `assets/hero.jpg`.

## Structure
- `index.html` / `es/index.html`: content and SEO (meta tags, Open Graph, LocalBusiness schema)
- `styles.css`: styles. Brand colors are CSS variables in `:root`
- `gallery-data.js`: your photos and videos (edit this)
- `script.js`: gallery and video carousels, lightbox, open-now badge, WhatsApp link, email chat, contact form
- `assets/`: `seal.png`, `logo-fbg.png`, favicons and app icons
- `site.webmanifest`, `robots.txt`, `404.html`

## Business data used
- Phone / WhatsApp: +1 917-861-1492
- Email: fbgwflooring@gmail.com (set in `script.js`, `var EMAIL`)
- Instagram: @fbgwoodflooring · Facebook: FBG Wood Flooring Corp
- Location: Bronx, New York
- Hours: Mon-Fri 8:00 AM-5:00 PM, Sat 9:00 AM-3:00 PM, Sun closed (the "Open now" badge uses New York time)
- Areas: Bronx, Pelham Manor, Eastchester (NY); Fort Lee, Tenafly, Edgewater (NJ)
- Services: hardwood installation, sanding, buffing, refinishing, staining, vinyl installation, floor repair, door and window installation

## Verify before publishing
1. **ZIP code:** not shown on the site. Sources disagree (10469 vs 10461). Add the correct one to the schema in `index.html` once confirmed.
2. **Years of experience:** the site says "18 years of experience", from the company bio. The seal image itself says "Est. 2002", and the state registry shows a 2022 filing. Decide which claim you want to keep and keep them consistent.
3. **Facebook link:** it is a search link. Replace it with your real page URL (`index.html`, footer).
4. **Website domain:** flooringbronxny.com is parked and no longer affiliated. Do not link it.
5. **Photos and videos:** until you add real ones, the gallery shows wood-texture placeholders (see "Gallery and videos").
6. **hreflang:** the `<link rel="alternate">` tags use `/` and `/es/`. Once you have your domain, make them absolute URLs.
7. **Privacy / Terms / Sitemap:** footer links point to `#`.

## Contact form
Uses **Netlify Forms** (`data-netlify="true"`). After deploying on Netlify, submissions appear in Site > Forms, where you can enable email notifications. It does not work locally or on other hosts.

## Deploy (Netlify)
Drag this folder to app.netlify.com/drop, or connect the Git repository. Publish directory: the project root.
