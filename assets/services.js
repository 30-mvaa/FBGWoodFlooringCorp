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
