/* ============================================================
   GALLERY & VIDEOS: edit this file to manage your content.
   ------------------------------------------------------------
   PHOTOS
   1. Copy your photos to the assets/ folder (JPG or WebP, ~1600px wide, under 300 KB each).
   2. Add one line per photo below. Fields:
        src : path to the photo
        cat : hardwood | vinyl | refinishing | repair   (used by the filter tabs)
        en  : caption in English        es : caption in Spanish
   3. Save. The carousel updates by itself. If a photo file is missing, a wood-texture
      placeholder is shown instead, so nothing breaks.

   VIDEOS (3 ways)
   - YouTube:   {type:"youtube", id:"dQw4w9WgXcQ", en:"...", es:"..."}   (id = the code after v= in the link)
   - Vimeo:     {type:"vimeo",   id:"123456789",   en:"...", es:"..."}
   - MP4 file:  {type:"file", src:"assets/videos/sanding.mp4", poster:"assets/project-sanding.jpg", en:"...", es:"..."}
                (keep files short, under ~20 MB, H.264 MP4. Longer videos are better on YouTube.)
   - Instagram: {type:"link", href:"https://www.instagram.com/fbgwoodflooring/", poster:"assets/project-sanding.jpg", en:"...", es:"..."}
                (opens your Instagram in a new tab)
   Delete all entries from FBG_VIDEOS (leave []) to hide the Videos section.
   ============================================================ */
window.FBG_GALLERY=[
 {src:"assets/project-hardwood.jpg",cat:"hardwood",en:"Hardwood installation",es:"Instalación de madera"},
 {src:"assets/project-herringbone.jpg",cat:"hardwood",en:"Hardwood pattern",es:"Patrón en madera"},
 {src:"assets/project-scandinavian.jpg",cat:"hardwood",en:"Natural wood finish",es:"Acabado natural de madera"},
 {src:"assets/project-lvp.jpg",cat:"vinyl",en:"Luxury vinyl plank",es:"Vinilo en tablones (LVP)"},
 {src:"assets/project-luxury.jpg",cat:"vinyl",en:"Luxury vinyl flooring",es:"Piso de vinilo de lujo"},
 {src:"assets/project-sanding.jpg",cat:"refinishing",en:"Floor sanding",es:"Lijado de pisos"},
 {src:"assets/project-refinish.jpg",cat:"refinishing",en:"Refinished floor",es:"Piso restaurado"},
 {src:"assets/project-staining.jpg",cat:"refinishing",en:"Wood staining",es:"Teñido de madera"},
 {src:"assets/project-repairs.jpg",cat:"repair",en:"Floor repair",es:"Reparación de pisos"}
];
window.FBG_VIDEOS=[
 {type:"file",src:"assets/videos/sanding.mp4",poster:"assets/project-sanding.jpg",en:"Floor sanding",es:"Lijado de pisos"},
 {type:"file",src:"assets/videos/installation.mp4",poster:"assets/project-hardwood.jpg",en:"Hardwood installation",es:"Instalación de madera"},
 {type:"file",src:"assets/videos/refinishing.mp4",poster:"assets/project-refinish.jpg",en:"Refinishing results",es:"Resultados de restauración"}
];
