/* ====== ANIMACIONES (fx.js): barra de progreso, marquesina, reveals, galería coverflow 3D, videos ======
   FBG v3 — motion layer. Pure enhancement: if anything is missing it silently skips. */
(function(){
  "use strict";
  var ES=document.documentElement.lang=="es";
  var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine=matchMedia("(hover:hover) and (pointer:fine)").matches;
  function $(s,r){return (r||document).querySelector(s)}
  function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}

  /* scroll progress bar + cursor glow */
  var bar=document.createElement("div");bar.className="fx-bar";document.body.appendChild(bar);
  var glow=null;if(fine&&!reduce){glow=document.createElement("div");glow.className="fx-glow";document.body.appendChild(glow);
    addEventListener("pointermove",function(e){glow.style.transform="translate3d("+e.clientX+"px,"+e.clientY+"px,0)"},{passive:true})}

  /* marquee of services (text comes from the page, so it is bilingual for free) */
  var svc=$$("#services .cd h3").map(function(h){return h.textContent});
  var trust=$(".trust");
  if(svc.length&&trust){
    var mq=document.createElement("div");mq.className="mq";mq.setAttribute("aria-hidden","true");
    var row=svc.map(function(t){return "<span>"+t+"</span>"}).join("");
    mq.innerHTML="<div class='mq-in'>"+row+row+"</div>";
    trust.parentNode.insertBefore(mq,trust.nextSibling);
  }

  /* reveal on scroll */
  var targets=$$(".hd,.cd,.mt,.steps li,.ck2 li,.ct,.gb,.qz,.faq-list details,.sp,.note,.ph,.two>div:first-child");
  targets.forEach(function(el,i){
    el.classList.add("rv");
    var sib=el.parentNode?Array.prototype.indexOf.call(el.parentNode.children,el):0;
    el.style.setProperty("--d",Math.min(sib%6,5)*.08+"s");
  });
  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12,rootMargin:"0px 0px -6% 0px"});
    targets.forEach(function(el){io.observe(el)});
  }else targets.forEach(function(el){el.classList.add("in")});

  /* cursor spotlight on cards */
  $$(".cd").forEach(function(c){c.addEventListener("pointermove",function(e){var r=c.getBoundingClientRect();c.style.setProperty("--mx",(e.clientX-r.left)+"px");c.style.setProperty("--my",(e.clientY-r.top)+"px")})});

  /* ---------------- gallery: 3D coverflow ---------------- */
  var gt=document.getElementById("gtr");
  var cap=null,items=[],active=-1;
  if(gt){
    var stage=document.createElement("div");stage.className="gal-stage";
    gt.parentNode.insertBefore(stage,gt);stage.appendChild(gt);
    cap=document.createElement("div");cap.className="gcap";cap.setAttribute("aria-live","polite");
    stage.parentNode.insertBefore(cap,stage.nextSibling);
    var ctl=$("#gallery .ctl");if(ctl){ctl.classList.add("gctl");cap.parentNode.insertBefore(ctl,cap.nextSibling)}
    items=$$(".it",gt);
  }
  function layout(){
    if(!gt||!items.length)return;
    var vc=gt.scrollLeft+gt.clientWidth/2,best=1e9,bi=0;
    items.forEach(function(it,i){
      var c=it.offsetLeft+it.offsetWidth/2,d=(c-vc)/it.offsetWidth,a=Math.abs(d);
      if(a<best){best=a;bi=i}
      var ry=Math.max(-58,Math.min(58,-d*34)),sc=Math.max(.7,1.04-a*.13),op=Math.max(.25,1-a*.28);
      it.style.setProperty("--ry",ry.toFixed(1)+"deg");
      it.style.setProperty("--sc",sc.toFixed(3));
      it.style.setProperty("--op",op.toFixed(2));
      it.style.setProperty("--br",Math.max(.35,1-a*.3).toFixed(2));
      it.style.setProperty("--sa",Math.max(.5,1-a*.2).toFixed(2));
      it.style.setProperty("--z",String(100-Math.round(a*10)));
    });
    if(bi!==active){
      if(items[active])items[active].classList.remove("on");
      active=bi;items[bi].classList.add("on");
      var label=items[bi].getAttribute("aria-label")||"";
      cap.innerHTML="<b>"+String(bi+1).padStart(2,"0")+"</b><span>"+label+"</span><em>/ "+items.length+"</em>";
    }
  }
  var ticking=false;
  function req(){if(!ticking){ticking=true;requestAnimationFrame(function(){ticking=false;layout()})}}
  if(gt){
    gt.addEventListener("scroll",req,{passive:true});addEventListener("resize",req);
    setTimeout(layout,50);setTimeout(layout,600);
    // one card per arrow press
    function stepBy(dir){var w=items[0]?items[0].offsetWidth-20:300;gt.scrollBy({left:dir*w,behavior:"smooth"})}
    var gp=document.getElementById("gp"),gn=document.getElementById("gn");
    if(gp)gp.onclick=function(){stepBy(-1)};if(gn)gn.onclick=function(){stepBy(1)};
    // clicking a side card centres it; clicking the centred card opens the lightbox (script.js handler)
    gt.addEventListener("click",function(e){
      var it=e.target.closest&&e.target.closest(".it");if(!it||it.classList.contains("on"))return;
      e.stopPropagation();e.preventDefault();
      gt.scrollTo({left:it.offsetLeft+it.offsetWidth/2-gt.clientWidth/2,behavior:"smooth"});
    },true);
    // keyboard
    gt.addEventListener("keydown",function(e){if(e.key=="ArrowRight")stepBy(1);if(e.key=="ArrowLeft")stepBy(-1)});
  }

  /* mouse drag for both tracks (touch scrolls natively) */
  function drag(t){
    if(!t)return;var down=false,sx=0,sl=0,moved=false;
    t.addEventListener("mousedown",function(e){if(e.button!==0)return;down=true;moved=false;sx=e.pageX;sl=t.scrollLeft});
    addEventListener("mousemove",function(e){if(!down)return;var dx=e.pageX-sx;if(Math.abs(dx)>6){moved=true;t.classList.add("drag")}if(moved)t.scrollLeft=sl-dx});
    addEventListener("mouseup",function(){if(!down)return;down=false;t.classList.remove("drag")});
    t.addEventListener("click",function(e){if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
  }
  drag(gt);

  /* ---------------- videos: phone wall ---------------- */
  var vt=document.getElementById("vtr"),VD=window.FBG_VIDEOS||[];
  if(vt){
    drag(vt);
    $$(".vc",vt).forEach(function(el,i){
      el.style.setProperty("--k",i%5);
      if(VD[i]&&VD[i].dur)el.dataset.dur=VD[i].dur;
      if(fine&&VD[i]&&VD[i].type==="file"){
        el.addEventListener("mouseenter",function(){
          if(el.querySelector("video,iframe"))return;
          var v=document.createElement("video");v.className="pv";v.muted=true;v.loop=true;v.playsInline=true;v.autoplay=true;v.preload="metadata";v.src=VD[i].src;
          el.insertBefore(v,el.firstChild);var p=v.play();if(p&&p.catch)p.catch(function(){});
        });
        el.addEventListener("mouseleave",function(){var v=el.querySelector("video.pv");if(v){v.pause();v.remove()}});
      }
    });
    var n=vt.children.length;
    vt.insertAdjacentHTML("afterend","<div class='w'><div class='tprog' aria-hidden='true'><b><i></i></b><span>"+n+" videos</span></div></div>");
    var bar2=vt.nextElementSibling.querySelector("i");
    var up=function(){bar2.style.width=Math.min(100,Math.max(8,(vt.scrollLeft+vt.clientWidth)/(vt.scrollWidth||1)*100))+"%"};
    vt.addEventListener("scroll",up,{passive:true});addEventListener("resize",up);setTimeout(up,60);
  }


  /* ---------------- Google Business: mapa con carga bajo demanda ----------------
     El iframe de Google Maps solo se crea cuando el visitante pulsa el botón. */
  $$(".gbp-map").forEach(function(box){
    var btn=$(".gbp-load",box);if(!btn)return;
    btn.addEventListener("click",function(){
      var f=document.createElement("iframe");
      f.src=box.getAttribute("data-src");f.title=box.getAttribute("data-title")||"Google Maps";
      f.loading="lazy";f.referrerPolicy="no-referrer-when-downgrade";f.allowFullscreen=true;
      box.innerHTML="";box.appendChild(f);box.classList.add("on");
    });
  });

  /* scroll-linked: progress bar + parallax on the process photo */
  var ph=$(".ph img");
  function onScroll(){
    var h=document.documentElement,max=h.scrollHeight-innerHeight;
    bar.style.transform="scaleX("+(max>0?scrollY/max:0)+")";
    if(ph&&!reduce){var r=ph.parentNode.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){var p=(r.top+r.height/2-innerHeight/2)/innerHeight;ph.style.transform="scale(1.15) translateY("+(p*-34).toFixed(1)+"px)"}}
  }
  addEventListener("scroll",onScroll,{passive:true});onScroll();
})();
