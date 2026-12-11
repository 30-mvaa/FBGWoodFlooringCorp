/* SEO runtime fallback (solo si el HTML aún no tiene el dominio fijado).
   Cuando ejecutes `node tools/set-domain.mjs https://TU-DOMINIO`, estas etiquetas quedan fijas
   en el HTML y este script no hace nada. */
(function(){
  try{
    var o=location.origin;if(!/^https?:/.test(o))return;
    var h=document.head,path=location.pathname.replace(/index\.html$/,"");
    function has(sel){return !!h.querySelector(sel)}
    function meta(attr,name,val){var m=document.createElement("meta");m.setAttribute(attr,name);m.content=val;h.appendChild(m)}
    if(!has('link[rel="canonical"]')){var l=document.createElement("link");l.rel="canonical";l.href=o+path;h.appendChild(l)}
    if(!has('meta[property="og:url"]'))meta("property","og:url",o+path);
    var img=o+"/assets/og-fbg.webp?v=9";
    if(!has('meta[property="og:image"]')){meta("property","og:image",img);meta("property","og:image:alt","FBG Wood Flooring Corp. hardwood and vinyl flooring")}
    if(!has('meta[name="twitter:image"]'))meta("name","twitter:image",img);
    // hreflang debe ser absoluto
    [].forEach.call(h.querySelectorAll('link[rel="alternate"][hreflang]'),function(a){a.href=new URL(a.getAttribute("href"),location.href).href});
    // JSON-LD: url, imagen y logo absolutos
    var ld=document.getElementById("ld-main");
    if(ld){var j=JSON.parse(ld.textContent),b=j["@graph"]&&j["@graph"][0];
      if(b&&!b.url){b.url=o+path;b.image=img;b.logo=o+"/assets/logo-fbg.png";b["@id"]=o+"/#business";
        j["@graph"].forEach(function(n){if(n.publisher)n.publisher["@id"]=b["@id"];if(n["@type"]==="WebSite")n.url=o+path});
        ld.textContent=JSON.stringify(j)}}
  }catch(e){}
})();
