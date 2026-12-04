/* ===== Services: accessible showroom plank rack ===== */
(function(){
  var rack=document.getElementById("rack");if(!rack)return;
  var pk=[].slice.call(rack.querySelectorAll(".pk")),timer;
  function open(i,focus){
    pk.forEach(function(p,j){var on=j===i;p.classList.toggle("on",on);p.querySelector(".pk-h").setAttribute("aria-expanded",String(on));});
    if(focus)pk[i].querySelector(".pk-h").focus();
  }
  var hover=window.matchMedia&&window.matchMedia("(hover:hover) and (min-width:901px)").matches;
  pk.forEach(function(p,i){
    var h=p.querySelector(".pk-h");
    h.addEventListener("click",function(){open(i);});
    h.addEventListener("keydown",function(e){
      if(e.key==="ArrowRight"||e.key==="ArrowDown"){e.preventDefault();open((i+1)%pk.length,true);}
      if(e.key==="ArrowLeft"||e.key==="ArrowUp"){e.preventDefault();open((i-1+pk.length)%pk.length,true);}
    });
    if(hover){
      p.addEventListener("mouseenter",function(){clearTimeout(timer);timer=setTimeout(function(){open(i);},120);});
      p.addEventListener("mouseleave",function(){clearTimeout(timer);});
    }
  });
  rack.querySelectorAll(".pk-a").forEach(function(a){
    a.addEventListener("click",function(){
      var select=document.querySelector("#f select[name='service']");
      if(select){select.selectedIndex=Number(a.dataset.svc);select.dispatchEvent(new Event("change",{bubbles:true}));}
    });
  });
})();
