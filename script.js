var ES=document.documentElement.lang=="es";function tr(a,b){return ES?b:a}
var EMAIL="fbgwflooring@gmail.com",WAN="19178611492";
document.querySelectorAll(".em").forEach(function(e){e.href="mailto:"+EMAIL;if(e.tagName=="A"&&!e.children.length&&!e.textContent)e.textContent=EMAIL;if(e.tagName=="SPAN")e.textContent=EMAIL});
document.querySelectorAll("[data-wa]").forEach(function(e){e.href="https://wa.me/"+WAN+"?text="+encodeURIComponent(tr("Hi FBG Wood Flooring! I’d like a free estimate.","¡Hola FBG Wood Flooring! Quisiera un presupuesto gratis."))});
var cw=document.getElementById("cw"),cm=document.getElementById("cm"),cq=document.getElementById("cq"),ci=document.getElementById("ci"),D={},stp=0,started=false;
function add(r,x,h){var d=document.createElement("div");d.className="bb "+r;if(h)d.innerHTML=x;else d.textContent=x;cm.appendChild(d);cm.scrollTop=cm.scrollHeight}
function bot(x,h,delay){setTimeout(function(){add("bt",x,h)},delay||500)}
function openChat(e){if(e)e.preventDefault();cw.classList.add("open");document.getElementById("bdg").style.display="none";if(!started){started=true;add("bt",tr("Hi! 👋 Leave us a message and we’ll get back to you by email.","¡Hola! 👋 Déjanos tu mensaje y te responderemos por correo."));bot(tr("First, what’s your name?","Primero, ¿cómo te llamas?"),0,900)}setTimeout(function(){ci.focus()},300)}
["cf","ubc","cc4","fch"].forEach(function(id){var e=document.getElementById(id);if(e)e.onclick=function(ev){ev.preventDefault();cw.classList.contains("open")&&id=="cf"?cw.classList.remove("open"):openChat()}});
document.getElementById("cx").onclick=function(){cw.classList.remove("open")};
function quick(){cq.innerHTML="";tr(["Free estimate","Hardwood installation","Sanding & refinishing","Vinyl flooring","Floor repair","Doors & windows"],["Presupuesto gratis","Instalación de madera","Lijado y restauración","Vinilo","Reparación de pisos","Puertas y ventanas"]).forEach(function(q){var b=document.createElement("button");b.type="button";b.textContent=q;b.onclick=function(){ci.value=q;document.getElementById("cform").requestSubmit()};cq.appendChild(b)})}
document.getElementById("cform").onsubmit=function(e){e.preventDefault();var v=ci.value.trim();if(!v)return;add("me",v);ci.value="";
if(stp==0){D.name=v;stp=1;bot(tr("Nice to meet you, ","Mucho gusto, ")+v+tr("! What’s your email?",". ¿Cuál es tu correo?"))}
else if(stp==1){if(!/^\S+@\S+\.\S+$/.test(v)){bot(tr("That doesn’t look like a valid email. Could you try again?","Ese correo no parece válido. ¿Puedes intentarlo de nuevo?"));return}D.email=v;stp=2;bot(tr("Thanks! How can we help with your floor?","¡Gracias! ¿En qué podemos ayudarte con tu piso?"));setTimeout(quick,700)}
else if(stp==2){D.msg=v;stp=3;cq.innerHTML="";bot(tr("Perfect. Opening your email app so you can send it…","Perfecto. Abriendo tu correo para que lo envíes…"));
setTimeout(function(){location.href="mailto:"+EMAIL+"?subject="+encodeURIComponent(tr("Free estimate request from ","Solicitud de presupuesto de ")+D.name)+"&body="+encodeURIComponent(tr("Name: ","Nombre: ")+D.name+tr("\nEmail: ","\nCorreo: ")+D.email+"\n\n"+D.msg)},1300);
bot(tr("Prefer a faster reply? <a href='https://wa.me/","¿Prefieres una respuesta más rápida? <a href='https://wa.me/")+WAN+tr("' target='_blank' rel='noopener'>Chat with us on WhatsApp</a>","' target='_blank' rel='noopener'>Escríbenos por WhatsApp</a>"),true,1800)}
else{bot(tr("We have your message. You can also call us at +1 917-861-1492.","Ya tenemos tu mensaje. También puedes llamarnos al +1 917-861-1492."))}};
function fmt(h,m){var s=h>=12?"PM":"AM";h=h%12||12;return h+":"+(m<10?"0"+m:m)+" "+s}
function openNow(){var n=new Date(new Date().toLocaleString("en-US",{timeZone:"America/New_York"})),d=n.getDay(),m=n.getHours()*60+n.getMinutes(),H={1:[480,1020],2:[480,1020],3:[480,1020],4:[480,1020],5:[480,1020],6:[540,900]},h=H[d],o,x;
if(h&&m>=h[0]&&m<h[1]){o=true;x=tr("Open now · until ","Abierto ahora · hasta las ")+fmt(Math.floor(h[1]/60),h[1]%60)}
else if(h&&m<h[0]){o=false;x=tr("Closed · opens today at ","Cerrado · abre hoy a las ")+fmt(Math.floor(h[0]/60),h[0]%60)}
else{o=false;x=(d==6||d==0)?tr("Closed · opens Monday at 8:00 AM","Cerrado · abre el lunes a las 8:00 AM"):(d==5?tr("Closed · opens Saturday at 9:00 AM","Cerrado · abre el sábado a las 9:00 AM"):tr("Closed · opens tomorrow at 8:00 AM","Cerrado · abre mañana a las 8:00 AM"))}
["opn","opn2"].forEach(function(id){var e=document.getElementById(id);if(e){e.textContent="● "+x;e.className="ob "+(o?"yes":"no")}})}
openNow();setInterval(openNow,60000);
(function(){var g=document.getElementById("gr");if(g){var h=+new Date().toLocaleString("en-US",{timeZone:"America/New_York",hour:"numeric",hour12:false})%24;g.textContent=h<12?tr("Good morning from the Bronx 👋","Buenos días desde el Bronx 👋"):h<18?tr("Good afternoon from the Bronx 👋","Buenas tardes desde el Bronx 👋"):tr("Good evening from the Bronx 👋","Buenas noches desde el Bronx 👋")}})();
var Q=[{q:tr("Where is the floor going?","¿Dónde va el piso?"),o:[[tr("Living areas / bedrooms","Sala / cuartos"),"living"],[tr("Kitchen / bathroom","Cocina / baño"),"wet"],[tr("Commercial space","Local comercial"),"comm"]]},
{q:tr("What matters most to you?","¿Qué es lo más importante para ti?"),o:[[tr("Natural warmth","Calidez natural"),"warm"],[tr("Water resistance","Resistencia al agua"),"water"],[tr("Durability & easy care","Durabilidad y fácil cuidado"),"dur"],[tr("A custom color","Un color a tu medida"),"color"]]},
{q:tr("What do you need?","¿Qué necesitas?"),o:[[tr("A new installation","Una instalación nueva"),"new"],[tr("Renew my current floor","Renovar mi piso actual"),"renew"],[tr("A repair","Una reparación"),"repair"]]}];
function rec(a){if(a[2]=="renew")return[tr("Sanding & Refinishing","Lijado y restauración"),tr("Bring your current floor back to life, no replacement needed.","Devuélvele la vida a tu piso actual, sin reemplazarlo."),2];
if(a[2]=="repair")return[tr("Wood Floor Repair","Reparación de pisos"),tr("We fix damaged or worn boards and prepare the surface.","Arreglamos tablas dañadas o desgastadas y preparamos la superficie."),5];
if(a[0]=="wet"||a[1]=="water")return[tr("Luxury Vinyl Plank (LVP)","Vinilo en tablones (LVP)"),tr("100% waterproof and made for busy, humid spaces.","100% impermeable y hecho para espacios con mucho uso y humedad."),1];
if(a[0]=="comm")return[tr("Luxury Vinyl Plank or Vinyl Tile","Vinilo en tablones o losetas"),tr("Built for traffic and easy to maintain.","Resiste el tráfico y es fácil de mantener."),1];
if(a[1]=="dur")return[tr("Engineered Hardwood","Madera de ingeniería"),tr("Stable, durable, and versatile.","Estable, duradera y versátil."),0];
if(a[1]=="color")return[tr("Hardwood + Custom Staining","Madera + teñido a medida"),tr("Pick your species and we match the color you want.","Elige la madera y igualamos el color que quieres."),4];
return[tr("Solid Oak Hardwood","Madera sólida de roble"),tr("Natural warmth that lasts for generations.","Calidez natural que dura generaciones."),0]}
var qa=[],qs=0,qz=document.getElementById("qz");
function qr(){if(!qz)return;if(qs<Q.length){var q=Q[qs];qz.innerHTML="<div class='qp'>"+Q.map(function(_,i){return"<i class='"+(i<=qs?"on":"")+"'></i>"}).join("")+"</div><h3>"+q.q+"</h3><div class='qo'>"+q.o.map(function(o,i){return"<button data-i='"+i+"'>"+o[0]+"</button>"}).join("")+"</div>";qz.querySelectorAll(".qo button").forEach(function(b){b.onclick=function(){qa.push(q.o[+b.dataset.i][1]);qs++;qr()}})}
else{var r=rec(qa);qz.innerHTML="<small>"+tr("Our recommendation","Nuestra recomendación")+"</small><h3 class='qt'>"+r[0]+"</h3><p>"+r[1]+"</p><div class='qb'><a class='btn' href='#contact' id='qgo'>"+tr("Get my free estimate","Pedir mi presupuesto gratis")+"</a><a class='btn qw' target='_blank' rel='noopener' href='https://wa.me/"+WAN+"?text="+encodeURIComponent(tr("Hi FBG! I took the floor quiz and I’m interested in: ","¡Hola FBG! Hice el quiz de pisos y me interesa: ")+r[0])+"'>WhatsApp</a><button class='ql' id='qre'>"+tr("Start over","Empezar de nuevo")+"</button></div>";
document.getElementById("qgo").onclick=function(){var s=document.querySelector("#f select"),m=document.querySelector("#f textarea");s.selectedIndex=r[2];m.value=tr("Floor quiz result: ","Resultado del quiz: ")+r[0]};
document.getElementById("qre").onclick=function(){qa=[];qs=0;qr()}}}
qr();
(function(){if(ES||!/^es/i.test(navigator.language||""))return;try{if(sessionStorage.getItem("lb2"))return}catch(e){}
var b=document.createElement("div");b.className="lb2";b.innerHTML="<span>¿Prefieres español?</span><a href='es/'>Ver en español</a><button aria-label='Cerrar'>✕</button>";document.body.appendChild(b);
b.querySelector("button").onclick=function(){b.remove();try{sessionStorage.setItem("lb2","1")}catch(e){}}})();

/* ---- forms (Netlify Forms) ---- */
document.querySelectorAll("form.nf").forEach(function(f){f.onsubmit=function(e){e.preventDefault();var m=f.querySelector(".fm");m.textContent=tr("Sending…","Enviando…");
fetch("/",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(new FormData(f)).toString()}).then(function(r){if(!r.ok)throw 0;m.textContent=tr("Thank you! We’ll contact you shortly.","¡Gracias! Te contactaremos pronto.");f.reset()}).catch(function(){m.innerHTML=tr("Something went wrong. Please call <a href='tel:+19178611492'>+1 917-861-1492</a>.","Algo salió mal. Por favor llama al <a href='tel:+19178611492'>+1 917-861-1492</a>.")})}});
/* ---- mobile menu ---- */
var nv=document.getElementById("top"),mn=document.getElementById("mn");if(mn){mn.onclick=function(){nv.classList.toggle("open")};document.querySelectorAll(".mm a").forEach(function(a){a.onclick=function(){nv.classList.remove("open")}})}
/* ---- gallery + videos (data in gallery-data.js) ---- */
var GL=window.FBG_GALLERY||[],VD=window.FBG_VIDEOS||[],gcat="all",cur=[],ci2=0;
function cap(o){return ES&&o.es?o.es:o.en}
function assetUrl(src){if(!src)return "";if(/^(https?:|data:|blob:|\/|\.\.\/)/i.test(src))return src;return (location.pathname.indexOf("/es/")===0?"../":"")+src}
function pic(parent,src,alt){var im=new Image();im.alt=alt||"";im.loading="lazy";im.decoding="async";im.onerror=function(){im.remove()};im.src=assetUrl(src);parent.appendChild(im);return im}
function buildG(){var t=document.getElementById("gtr");if(!t)return;t.innerHTML="";cur=GL.filter(function(o){return gcat=="all"||o.cat==gcat});
cur.forEach(function(o,i){var d=document.createElement("button");d.type="button";d.className="it t-"+o.cat;d.setAttribute("aria-label",cap(o));pic(d,o.src,cap(o));var c=document.createElement("span");c.textContent=cap(o);d.appendChild(c);d.onclick=function(){openLb(i)};t.appendChild(d)});t.scrollLeft=0}
var lbx=document.createElement("div");lbx.className="lbx";lbx.setAttribute("role","dialog");lbx.innerHTML="<button class='x' aria-label='"+tr("Close","Cerrar")+"'>✕</button><button class='pv' aria-label='"+tr("Previous","Anterior")+"'>‹</button><figure><div class='fi'></div><figcaption></figcaption></figure><button class='nx' aria-label='"+tr("Next","Siguiente")+"'>›</button>";document.body.appendChild(lbx);
function showLb(){var o=cur[ci2];if(!o)return;var fi=lbx.querySelector(".fi");fi.className="fi t-"+o.cat;fi.innerHTML="";pic(fi,o.src,cap(o));lbx.querySelector("figcaption").textContent=cap(o)+"  ("+(ci2+1)+"/"+cur.length+")"}
function openLb(i){ci2=i;showLb();lbx.classList.add("open")}function step(d){ci2=(ci2+d+cur.length)%cur.length;showLb()}
lbx.querySelector(".x").onclick=function(){lbx.classList.remove("open")};lbx.querySelector(".pv").onclick=function(){step(-1)};lbx.querySelector(".nx").onclick=function(){step(1)};lbx.onclick=function(e){if(e.target==lbx)lbx.classList.remove("open")};
document.addEventListener("keydown",function(e){if(!lbx.classList.contains("open"))return;if(e.key=="Escape")lbx.classList.remove("open");if(e.key=="ArrowLeft")step(-1);if(e.key=="ArrowRight")step(1)});
document.querySelectorAll("#tabs button").forEach(function(b){b.onclick=function(){gcat=b.dataset.c;document.querySelectorAll("#tabs button").forEach(function(x){x.classList.toggle("on",x==b)});buildG()}});
function arrows(p,n,t){var e=document.getElementById(t),a=document.getElementById(p),b=document.getElementById(n);if(!e||!a)return;a.onclick=function(){e.scrollBy({left:-e.clientWidth*.8,behavior:"smooth"})};b.onclick=function(){e.scrollBy({left:e.clientWidth*.8,behavior:"smooth"})}}
arrows("gp","gn","gtr");arrows("vp","vn","vtr");
function buildV(){
 var t=document.getElementById("vtr");if(!t)return;t.innerHTML="";
 VD.forEach(function(v){
  var d=document.createElement("div");d.className="vc t-hardwood";d.tabIndex=0;d.setAttribute("role","button");d.setAttribute("aria-label",cap(v));
  var preview=null;
  if(v.type==="file"&&v.src){
   preview=document.createElement("video");preview.className="video-preview";preview.muted=true;preview.defaultMuted=true;preview.playsInline=true;preview.preload="metadata";
   if(v.poster)preview.poster=assetUrl(v.poster);
   preview.src=assetUrl(v.src);
   preview.addEventListener("loadedmetadata",function(){try{preview.currentTime=Math.min(.15,preview.duration||.15)}catch(e){}},{once:true});
   preview.addEventListener("error",function(){var err=document.createElement("div");err.className="er";err.textContent=tr("This video isn’t available yet.","Este video aún no está disponible.");if(!d.querySelector(".er"))d.appendChild(err)},{once:true});
   d.appendChild(preview);
  }else if(v.poster){pic(d,v.poster,cap(v))}
  var playMark=document.createElement("div");playMark.className="pl";playMark.innerHTML="<i>▶</i>";d.appendChild(playMark);
  var label=document.createElement("div");label.className="vt";label.textContent=cap(v);d.appendChild(label);
  function play(){
   if(v.type==="link"){window.open(v.href,"_blank","noopener");return}
   if(v.type==="youtube"){d.innerHTML="<iframe src='https://www.youtube-nocookie.com/embed/"+v.id+"?autoplay=1&rel=0' title='"+cap(v)+"' allow='autoplay; encrypted-media; picture-in-picture' allowfullscreen></iframe>";d.onclick=null;return}
   if(v.type==="vimeo"){d.innerHTML="<iframe src='https://player.vimeo.com/video/"+v.id+"?autoplay=1' title='"+cap(v)+"' allow='autoplay; fullscreen' allowfullscreen></iframe>";d.onclick=null;return}
   if(preview){
    preview.controls=true;preview.muted=false;preview.loop=false;playMark.remove();label.remove();d.onclick=null;
    var attempt=preview.play();if(attempt&&typeof attempt.catch==="function")attempt.catch(function(){preview.muted=true;preview.play().catch(function(){});});
   }
  }
  d.onclick=play;d.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();play()}};
  t.appendChild(d);
 });
}
buildG();buildV();
if(!GL.length){var g=document.getElementById("gallery");if(g)g.hidden=true}if(!VD.length){var v=document.getElementById("videos");if(v)v.hidden=true}
var plE=document.getElementById("pl");if(plE){addEventListener("scroll",function(){plE.style.setProperty("--s",1+Math.min(scrollY,600)/2400)},{passive:true})}


/* ===== Services: accessible bilingual detail dialog ===== */
(function(){
  var section=document.getElementById("services");
  if(!section)return;
  var cards=Array.prototype.slice.call(section.querySelectorAll("[data-service-card]"));
  var dialog=document.getElementById("service-detail");
  if(!dialog||!cards.length)return;

  var grid=section.querySelector(".services-grid");
  var reduceMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(grid&&!reduceMotion&&"IntersectionObserver" in window){
    grid.classList.add("has-reveal");
    var revealObserver=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },{threshold:.12});
    cards.forEach(function(card){revealObserver.observe(card);});
  }
  var title=dialog.querySelector("#service-detail-title");
  var description=dialog.querySelector("#service-detail-description");
  var media=dialog.querySelector("#service-detail-media");
  var quote=dialog.querySelector("#service-detail-quote");
  var close=dialog.querySelector("[data-service-close]");
  var form=document.getElementById("f");
  var select=form&&form.querySelector("select[name='service']");
  var lastFocus=null;
  function openCard(card){
    var image=card.getAttribute("data-image")||"";
    var imageAlt=card.getAttribute("data-image-alt")||card.getAttribute("data-title")||"";
    title.textContent=card.getAttribute("data-title")||"";
    description.textContent=card.getAttribute("data-description")||"";
    media.innerHTML="";
    if(image){
      var img=document.createElement("img");
      img.src=image;img.alt=imageAlt;img.loading="eager";
      img.onerror=function(){media.innerHTML=card.getAttribute("data-placeholder")||"";};
      media.appendChild(img);
    }else{
      media.innerHTML=card.getAttribute("data-placeholder")||"";
    }
    quote.setAttribute("data-service-index",card.getAttribute("data-service-index")||"0");
    lastFocus=card;
    if(typeof dialog.showModal==="function")dialog.showModal();
    else dialog.setAttribute("open","");
    document.body.classList.add("service-dialog-open");
  }
  function closeDialog(){
    if(typeof dialog.close==="function"&&dialog.open)dialog.close();
    else dialog.removeAttribute("open");
    document.body.classList.remove("service-dialog-open");
    if(lastFocus)lastFocus.focus();
  }
  cards.forEach(function(card){
    card.addEventListener("click",function(){openCard(card);});
  });
  close.addEventListener("click",closeDialog);
  dialog.addEventListener("click",function(e){if(e.target===dialog)closeDialog();});
  dialog.addEventListener("close",function(){document.body.classList.remove("service-dialog-open");if(lastFocus)lastFocus.focus();});
  quote.addEventListener("click",function(e){
    var idx=Number(quote.getAttribute("data-service-index"));
    if(select&&select.options.length>idx){
      select.selectedIndex=idx;
      select.dispatchEvent(new Event("change",{bubbles:true}));
    }
    closeDialog();
    var contact=document.getElementById("contact");
    if(contact){
      window.setTimeout(function(){
        contact.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
        if(select)select.focus({preventScroll:true});
      },80);
    }
  });
  document.addEventListener("keydown",function(e){
    if(!dialog.open)return;
    if(e.key==="Escape"){closeDialog();}
  });
})();


/* ---- Contact form: WhatsApp ---- */
document.querySelectorAll("form.nf").forEach(function(f) {
    f.addEventListener("submit", function(e) {
      e.preventDefault();
  
      if (!f.reportValidity()) return;
  
      var data = new FormData(f);
      var name = data.get("name") || "";
      var phone = data.get("phone") || "";
      var email = data.get("email") || "";
      var service = data.get("service") || "";
      var message = data.get("message") || "";
  
      var text = [
        ES ? "SOLICITUD DE PRESUPUESTO - FBG WOOD FLOORING" :
             "FREE ESTIMATE REQUEST - FBG WOOD FLOORING",
        "",
        (ES ? "Nombre: " : "Name: ") + name,
        (ES ? "Teléfono: " : "Phone: ") + phone,
        (ES ? "Correo: " : "Email: ") + email,
        (ES ? "Servicio: " : "Service: ") + service,
        (ES ? "Descripción: " : "Description: ") + message
      ].join("\n");
  
      var url = "https://wa.me/" + WAN +
                "?text=" + encodeURIComponent(text);
  
      window.open(url, "_blank");
  
      var status = f.querySelector(".fm");
      status.textContent = ES
        ? "Abriendo WhatsApp para enviar tu solicitud..."
        : "Opening WhatsApp to send your request...";
  
    });
  });