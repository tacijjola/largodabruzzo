(function(){
"use strict";
var D=window.LARGO, $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var lang="en";
try{lang=localStorage.getItem("largo-lang")||"en"}catch(e){}
if(!D.i18n[lang])lang="en";
function t(k){return (D.i18n[lang]&&D.i18n[lang][k])||D.i18n.en[k]||""}
window.largoLang=function(){return lang};

/* ---- language ---- */
function applyLang(){
  document.documentElement.lang=lang;
  $$("[data-i]").forEach(function(el){var v=t(el.getAttribute("data-i"));if(v){if(v.indexOf("<")>-1)el.innerHTML=v;else el.textContent=v}});
  $$("[data-ph]").forEach(function(el){el.placeholder=t(el.getAttribute("data-ph"))});
  $$(".lang button").forEach(function(b){b.classList.toggle("on",b.getAttribute("data-l")===lang)});
  document.dispatchEvent(new CustomEvent("largo:lang"));
}
$$(".lang button").forEach(function(b){b.addEventListener("click",function(){
  lang=b.getAttribute("data-l");try{localStorage.setItem("largo-lang",lang)}catch(e){}applyLang();});});

/* ---- header / menu ---- */
var hdr=$(".hdr");
function onScroll(){hdr&&hdr.classList.toggle("solid",window.scrollY>60)}
window.addEventListener("scroll",onScroll,{passive:true});onScroll();
var bg=$(".burger");
if(bg)bg.addEventListener("click",function(){
  var o=document.body.classList.toggle("menu-open");bg.setAttribute("aria-expanded",o)});
$$(".nav a").forEach(function(a){a.addEventListener("click",function(){document.body.classList.remove("menu-open")})});
document.addEventListener("keydown",function(e){if(e.key==="Escape")document.body.classList.remove("menu-open")});

/* ---- reveal ---- */
var io=("IntersectionObserver" in window)?new IntersectionObserver(function(es){
  es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12,rootMargin:"0px 0px -6% 0px"}):null;
$$(".rv,.river").forEach(function(el){io?io.observe(el):el.classList.add("in")});

/* ---- hero slideshow ---- */
$$(".slides").forEach(function(box){
  var s=$$(".slide",box);if(!s.length)return;var i=0;s[0].classList.add("on");
  if(s.length>1)setInterval(function(){s[i].classList.remove("on");i=(i+1)%s.length;s[i].classList.add("on")},6500);
});

/* ---- parallax ---- */
var plx=$$(".plx");
function par(){var h=window.innerHeight;plx.forEach(function(el){var r=el.getBoundingClientRect();if(r.bottom<0||r.top>h)return;
  var sp=parseFloat(el.getAttribute("data-s")||.08);el.style.transform="translate3d(0,"+((r.top+r.height/2-h/2)*sp*-1).toFixed(1)+"px,0)"})}
if(plx.length&&!matchMedia("(prefers-reduced-motion:reduce)").matches){window.addEventListener("scroll",par,{passive:true});par()}

/* ---- 3D tilt ---- */
$$(".tilt").forEach(function(el){
  el.addEventListener("mousemove",function(e){var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    el.style.transform="rotateY("+((x-.5)*16).toFixed(1)+"deg) rotateX("+((.5-y)*16).toFixed(1)+"deg) translateZ(10px)";
    el.style.setProperty("--gx",(x*100)+"%");el.style.setProperty("--gy",(y*100)+"%")});
  el.addEventListener("mouseleave",function(){el.style.transform=""});
});

/* ---- lightbox ---- */
var figs=$$("[data-lb]");
if(figs.length){
  var lb=document.createElement("div");lb.className="lb";lb.innerHTML='<button class="x" aria-label="Close">×</button><button class="pv" aria-label="Previous">‹</button><img alt=""><button class="nx" aria-label="Next">›</button><div class="ct"></div>';
  document.body.appendChild(lb);var im=$("img",lb),ct=$(".ct",lb),cur=0;
  function show(n){cur=(n+figs.length)%figs.length;var f=$("img",figs[cur]);im.src=f.getAttribute("data-full")||f.src;im.alt=f.alt;ct.textContent=f.alt+"  ·  "+(cur+1)+"/"+figs.length}
  figs.forEach(function(f,i){f.addEventListener("click",function(){show(i);lb.classList.add("on")})});
  $(".x",lb).onclick=function(){lb.classList.remove("on")};$(".pv",lb).onclick=function(e){e.stopPropagation();show(cur-1)};$(".nx",lb).onclick=function(e){e.stopPropagation();show(cur+1)};
  lb.addEventListener("click",function(e){if(e.target===lb)lb.classList.remove("on")});
  document.addEventListener("keydown",function(e){if(!lb.classList.contains("on"))return;if(e.key==="Escape")lb.classList.remove("on");if(e.key==="ArrowLeft")show(cur-1);if(e.key==="ArrowRight")show(cur+1)});
}

/* ---- products (wine page) ---- */
var pl=$("#products");
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;")}
function mark(s){return esc(s).replace(/\[([^\]]*)\]/g,'<span class="todo">[$1]</span>')}
function L(o){return o&&(o[lang]||o.en)||""}
function renderProducts(){
  if(!pl)return;var h="";
  D.products.forEach(function(p){
    var rows=[];
    if(p.blend)rows.push(["k.blend",mark(L(p.blend))]);
    if(p.vintage)rows.push(["k.vintage",p.vintage]);
    if(p.made)rows.push(["k.made",mark(L(p.made))]);
    if(p.olives)rows.push(["k.olives",mark(L(p.olives))]);
    if(p.harvest)rows.push(["k.harvest",mark(L(p.harvest))]);
    if(p.type!=="oil")rows.push(["k.format",'75 cl · <span class="todo">[% vol]</span> · <span class="todo">[€]</span>']);
    else rows.push(["k.format",mark(L(p.format))]);
    if(p.avail==="soon")rows.push(["k.avail",mark(t("soon"))]);
    if(p.notes)rows.push(["k.notes",mark(L(p.notes))]);
    rows.push(["k.table",esc(L(p.table))]);
    var chip=p.avail==="soon"?'<span class="chip">'+esc(t("soon"))+'</span>':'<span class="chip hot">'+esc(t("now"))+'</span>';
    h+='<article class="prod rv" id="'+p.id+'"><div class="pimg"><img loading="lazy" src="images/'+p.img+'" alt="'+esc(L(p.name))+'"></div><div class="pbody">'+chip+
      '<h3>'+mark(L(p.name))+'</h3><p class="motto">'+esc(L(p.motto))+'</p><p>'+esc(L(p.text))+'</p><ul>'+
      rows.map(function(r){return '<li><b>'+esc(t(r[0]))+'</b><span>'+r[1]+'</span></li>'}).join("")+'</ul>'+
      '<p style="margin-top:26px"><a class="btn" href="contact.html?about='+(p.type==="oil"?"oil":"wine")+'&item='+encodeURIComponent(L(p.name))+'">'+esc(t("wine.enq"))+'</a></p></div></article>';
  });
  pl.innerHTML=h;$$(".rv",pl).forEach(function(el){io?io.observe(el):el.classList.add("in")});
}
document.addEventListener("largo:lang",renderProducts);

/* ---- contact form (opens the visitor's email app; swap for a real form service later) ---- */
var form=$("#cform");
if(form){
  var q=new URLSearchParams(location.search);
  if(q.get("about"))form.about.value=q.get("about");
  if(q.get("item"))form.message.value=q.get("item")+"\n\n";
  form.addEventListener("submit",function(e){e.preventDefault();
    var sub=encodeURIComponent("L'Argo — "+form.about.options[form.about.selectedIndex].text);
    var body=encodeURIComponent(form.message.value+"\n\n— "+form.name.value+" ("+form.email.value+")");
    location.href="mailto:hello@largodabruzzo.it?subject="+sub+"&body="+body;
    $("#ok").style.display="block"});
}

applyLang();
})();
