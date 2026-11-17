(function(){
"use strict";
var D=window.LARGO,$=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var ring=$("#ring"),scene=$("#scene");if(!ring)return;
var sel=new Date().getMonth(),rot=-sel*30,filter="all",view="ring";
var STEP=30,R=470;
function lang(){return window.largoLang()}
function L(o){return o&&(o[lang()]||o.en)||""}
function inMonth(j,m){m=m+1;return j.from<=j.to?(m>=j.from&&m<=j.to):(m>=j.from||m<=j.to)}
function jobsOf(m){return D.jobs.filter(function(j){return inMonth(j,m)})}
function catOk(j){return filter==="all"||j.cat===filter}
var UI={en:{all:"All",ring:"3D ring",cal:"Year calendar",now:"This month",jobs:"On the farm"},it:{all:"Tutto",ring:"Anello 3D",cal:"Calendario annuale",now:"Questo mese",jobs:"In fattoria"},pl:{all:"Wszystko",ring:"Pierścień 3D",cal:"Kalendarz roczny",now:"Ten miesiąc",jobs:"W gospodarstwie"}};
function u(k){return (UI[lang()]||UI.en)[k]}

function build(){
  /* filters + toggle */
  var f='<button data-f="all" class="'+(filter==="all"?"on":"")+'" style="--c:#2E2118"><i></i>'+u("all")+'</button>';
  Object.keys(D.cats).forEach(function(k){f+='<button data-f="'+k+'" class="'+(filter===k?"on":"")+'" style="--c:'+D.cats[k].c+'"><i></i>'+L(D.cats[k].label)+'</button>'});
  $("#flt").innerHTML=f;
  $("#tog").innerHTML='<button data-v="ring" class="'+(view==="ring"?"on":"")+'">'+u("ring")+'</button><button data-v="cal" class="'+(view==="cal"?"on":"")+'">'+u("cal")+'</button>';
  /* ring */
  var h="";
  for(var m=0;m<12;m++){
    var js=jobsOf(m),has=js.some(catOk),dots=js.filter(catOk).map(function(j){return '<i style="--c:'+D.cats[j.cat].c+'"></i>'}).join("");
    h+='<div class="mcard'+(has?"":" dim")+(m===sel?" sel":"")+'" data-m="'+m+'" style="transform:rotateY('+(m*STEP)+'deg) translateZ('+R+'px)"><img src="images/'+D.monthImg[m]+'" alt="" loading="lazy"><div class="dots">'+dots+'</div><div class="t"><small>'+String(m+1).padStart(2,"0")+'</small><b>'+D.months[lang()][m]+'</b></div></div>';
  }
  ring.innerHTML=h;ring.style.transform="translateZ(-"+R+"px) rotateY("+rot+"deg)";
  /* calendar grid */
  var g='<div class="cgrid"><div></div>';
  var now=new Date().getMonth();
  for(m=0;m<12;m++)g+='<div class="h'+(m===now?" now":"")+'" data-m="'+m+'">'+D.months[lang()][m].slice(0,3)+'</div>';
  Object.keys(D.cats).forEach(function(k){
    var hide=(filter!=="all"&&filter!==k)?" hide":"";
    var segs=[];D.jobs.filter(function(j){return j.cat===k}).forEach(function(j,idx){
      if(j.from<=j.to)segs.push({a:j.from,b:j.to,j:j});else{segs.push({a:j.from,b:12,j:j});segs.push({a:1,b:j.to,j:j})}});
    var lanes=[];segs.sort(function(x,y){return x.a-y.a});
    segs.forEach(function(s){var li=0;while(lanes[li]&&lanes[li]>=s.a)li++;lanes[li]=s.b;s.l=li});
    g+='<div class="rl'+hide+'" style="--c:'+D.cats[k].c+'"><i></i>'+L(D.cats[k].label)+'</div><div class="rowbg'+hide+'" style="--c:'+D.cats[k].c+'">'+
      segs.map(function(s){return '<div class="bar" data-m="'+(s.a-1)+'" style="--c:'+D.cats[k].c+';grid-column:'+s.a+'/'+(s.b+1)+';grid-row:'+(s.l+1)+'" title="'+L(s.j.t).replace(/"/g,"&quot;")+'">'+L(s.j.t)+'</div>'}).join("")+'</div>';
  });
  $("#cal").innerHTML=g+'</div>';
  $("#cal").classList.toggle("on",view==="cal");scene.style.display=view==="ring"?"":"none";$("#nav3d").style.display=view==="ring"?"":"none";
  detail();
}
function detail(){
  var js=jobsOf(sel).slice().sort(function(a,b){return Object.keys(D.cats).indexOf(a.cat)-Object.keys(D.cats).indexOf(b.cat)});
  var vis=js.filter(catOk);
  $("#detail").innerHTML='<div class="dimg"><img src="images/'+D.monthImg[sel]+'" alt=""></div><div class="dbody"><span class="label">'+u("jobs")+(sel===new Date().getMonth()?" · "+u("now"):"")+'</span><h3>'+D.months[lang()][sel]+'</h3><div style="height:14px"></div>'+
    (vis.length?vis.map(function(j){return '<div class="job" style="--c:'+D.cats[j.cat].c+'"><i></i><div><b>'+L(j.t)+'</b><span>'+L(j.d)+'</span></div></div>'}).join(""):'<p>—</p>')+'</div>';
  $("#lbl").textContent=D.months[lang()][sel];
}
function go(m,anim){
  var cur=((Math.round(-rot/STEP)%12)+12)%12,d=((m-cur+6)%12+12)%12-6; /* shortest path */
  rot=rot-d*STEP;sel=((m%12)+12)%12;
  $$(".mcard",ring).forEach(function(c){c.classList.toggle("sel",+c.getAttribute("data-m")===sel)});
  ring.style.transform="translateZ(-"+R+"px) rotateY("+rot+"deg)";detail();
}
/* events */
document.addEventListener("click",function(e){
  var b=e.target.closest("button[data-f]");if(b){filter=b.getAttribute("data-f");build();return}
  b=e.target.closest("button[data-v]");if(b){view=b.getAttribute("data-v");build();return}
  var c=e.target.closest(".mcard");if(c&&!moved){go(+c.getAttribute("data-m"));return}
  c=e.target.closest(".bar,.cgrid .h");if(c){sel=+c.getAttribute("data-m");go(sel);detail();$("#detail").scrollIntoView({behavior:"smooth",block:"center"})}
});
$("#prev").onclick=function(){go(sel-1)};$("#next").onclick=function(){go(sel+1)};
document.addEventListener("keydown",function(e){if(view!=="ring")return;if(e.key==="ArrowLeft")go(sel-1);if(e.key==="ArrowRight")go(sel+1)});
/* drag to spin */
var drag=false,sx=0,sr=0,moved=false;
function dn(x){drag=true;moved=false;sx=x;sr=rot;ring.style.transition="none"}
function mv(x){if(!drag)return;var dx=x-sx;if(Math.abs(dx)>6)moved=true;rot=sr+dx*.28;ring.style.transform="translateZ(-"+R+"px) rotateY("+rot+"deg)"}
function up(){if(!drag)return;drag=false;ring.style.transition="";rot=Math.round(rot/STEP)*STEP;sel=((Math.round(-rot/STEP)%12)+12)%12;
  $$(".mcard",ring).forEach(function(c){c.classList.toggle("sel",+c.getAttribute("data-m")===sel)});
  ring.style.transform="translateZ(-"+R+"px) rotateY("+rot+"deg)";detail();setTimeout(function(){moved=false},50)}
scene.addEventListener("mousedown",function(e){dn(e.clientX)});window.addEventListener("mousemove",function(e){mv(e.clientX)});window.addEventListener("mouseup",up);
scene.addEventListener("touchstart",function(e){dn(e.touches[0].clientX)},{passive:true});scene.addEventListener("touchmove",function(e){mv(e.touches[0].clientX)},{passive:true});scene.addEventListener("touchend",up);
/* hero depth */
var hero=$(".season-hero");
if(hero&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
  hero.addEventListener("mousemove",function(e){var r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    $$(".layer",hero).forEach(function(l,i){var k=(i+1)*14;l.style.transform="translate3d("+(-x*k)+"px,"+(-y*k)+"px,0) scale(1.05)"});
    var inn=$(".inner",hero);inn.style.transform="rotateY("+(x*10)+"deg) rotateX("+(-y*8)+"deg)"});
  window.addEventListener("scroll",function(){var s=Math.min(window.scrollY,800);$$(".layer",hero).forEach(function(l,i){l.style.marginTop=(s*(.08*(i+1)))+"px"})},{passive:true});
}
document.addEventListener("largo:lang",build);
build();
})();
