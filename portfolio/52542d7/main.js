"use strict";
const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const root=document.documentElement, nav=$('#nav'), menu=$('.menu'), modal=$('#reel'), movie=$('#trailer');
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
let paused=quiet.matches;
let lang='es';
try {if((localStorage.getItem('ac-lang') || localStorage.getItem('language'))==='en')lang='en'}catch{}
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open',open);
}
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
document.addEventListener('click', e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){setMenu(false);menu.focus()}});
nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget)&&!menu.contains(e.relatedTarget))setMenu(false)});
matchMedia('(max-width: 800px)').addEventListener('change',()=>setMenu(false));
const links=$$('#nav a');
const sections=links.map(a=>$(a.hash));
let selected;
function onScroll(){
  let current=0;
  sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.38)current=i});
  if(Math.ceil(window.scrollY+innerHeight)>=root.scrollHeight-1)current=sections.length-1;
  if(current!==selected){
    selected=current;
    links.forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  }
}
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',onScroll);
addEventListener('load',onScroll);onScroll();

const motion=$('.motion');
const label=(es,en)=>lang==='es'?es:en;
function reflectMotion(){
  document.body.toggleAttribute('data-landing-paused',paused);
  motion.setAttribute('aria-label',paused?label('Reanudar animación','Resume animation'):label('Pausar animación','Pause animation'));
  motion.title=motion.getAttribute('aria-label');
}
quiet.addEventListener('change',e=>{paused=e.matches;reflectMotion()});
motion.addEventListener('click',()=>{paused=!paused;reflectMotion()});
function changeLanguage(code){
  lang=code;
  root.lang=lang;
  menu.setAttribute('aria-label',label('Menú','Menu'));
  nav.setAttribute('aria-label',label('Principal','Main'));
  $('.stack ul').setAttribute('aria-label',label('Tecnologías','Technologies'));
  $('#dismiss').setAttribute('aria-label',label('Cerrar','Close'));
  $$('.top [data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));
  reflectMotion(); onScroll();
}
changeLanguage(lang);
$$('.top [data-lang]').forEach(b=>b.addEventListener('click',()=>{
  changeLanguage(b.dataset.lang);
  try{localStorage.setItem('ac-lang',lang)}catch{}
}));
function loadTrailer(code,fromStart) {
  if(!fromStart&&movie.dataset.lang===code)return;
  const playNow=fromStart||!movie.paused;
  const at=fromStart?0:movie.currentTime;
  movie.pause();
  movie.dataset.lang=code;
  movie.lang=code;
  movie.src='./portfolio/52542d7/media/trailer-'+code+'.mp4';
  if(at>0 && at<29.9)movie.currentTime=at;
  $$('#reel [data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===code)));
  if(playNow)movie.play().catch(()=>{});
}
$('#watch').addEventListener('click',()=>{modal.showModal();loadTrailer(lang,true)});
$('#dismiss').addEventListener('click',()=>modal.close());
$$('#reel [data-lang]').forEach(b=>b.addEventListener('click',()=>loadTrailer(b.dataset.lang,false)));
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
modal.addEventListener('close',()=>{movie.pause();movie.removeAttribute('src');movie.load();$('#watch').focus({preventScroll:true})});

// The field is painted once per geometry change. Its focal point follows the portrait.
const hero=$('#inicio'),field=$('#network'),stage=$('.stage');
function paintNetwork(){
  const ctx=field.getContext('2d');
  if(!ctx)return;
  const b=hero.getBoundingClientRect(),s=stage.getBoundingClientRect();
  const w=b.width,h=b.height,d=Math.min(devicePixelRatio||1,2);
  field.width=Math.round(w*d);field.height=Math.round(h*d);
  ctx.scale(d,d);
  const narrow=w<=680, cx=s.left-b.left+s.width*.5,cy=s.top-b.top+s.height*.49,unit=s.width;
  const tau=Math.PI*2;
  let seed=2007;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const dot=(x,y,r,c)=>{
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  };
  // Concentric calibration marks and subtle glints.
  ctx.save();ctx.translate(cx,cy);
  for(let i=0;i<3;i++){
    ctx.setLineDash(i===2?[2,6]:[]);
    ctx.beginPath();ctx.arc(0,0,unit*[.426,.465,.552][i],0,tau);
    ctx.strokeStyle=['#488bf547','#71b5ff35','#8dbff85c'][i];ctx.lineWidth=1;ctx.stroke();
  }
  ctx.setLineDash([]);
  for(let i=0;i<144;i++){
    const a=i/144*tau,r=unit*.465,l=i%6?3:9;
    ctx.strokeStyle=i%6?'#8dc3ff44':'#7dbcff80';ctx.beginPath();
    ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);ctx.lineTo(Math.cos(a)*(r+l),Math.sin(a)*(r+l));ctx.stroke();
  }
  [[3.37,4.04],[4.08,4.14],[5.29,5.83],[5.88,6.05],[2.03,2.62]].forEach(([a,end])=>{
    ctx.beginPath();ctx.arc(0,0,unit*.466,a,end);ctx.strokeStyle='#549fff9c';ctx.lineWidth=1.35;ctx.stroke();
    dot(Math.cos(a)*unit*.466,Math.sin(a)*unit*.466,2.7,'#80cfff');
  });
  ctx.restore();
  for(let i=0;i<104;i++){
    const x=rand()*w, y=rand()*h;
    if(narrow?y<cy-unit*.58:x<cx-unit*.69)continue;
    dot(x,y,rand()*1.15+.3,'rgba(125,186,255,'+(.12+rand()*.58)+')');
  }
  [[-.55,-.19],[.41,-.43],[.61,-.24],[-.43,-.42],[.56,.18],[-.61,.21]].forEach(([a,b],i)=>{
    const x=cx+a*unit,y=cy+b*unit,r=i%2?4:6;
    ctx.strokeStyle='#85c1ffac';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x+r,y);ctx.moveTo(x,y-r);ctx.lineTo(x,y+r);ctx.stroke();
  });
  // Dotted mesh with two ridges sweeping across the horizon.
  const left=narrow?0:Math.max(0,cx-unit*1.66),dx=narrow?5:6;
  ctx.globalCompositeOperation='lighter';
  for(let row=0;row<54;row++){
    const v=row/53;
    const wave=x=>{
      const u=(x-cx)/unit;
      const hill=(a,z)=>Math.exp(-Math.pow((u-a)/z,2));
      return cy+unit*(.37+v*.38-.27*hill(-.51+v*.18,.34)-(.47-.12*v)*hill(.54+v*.34,.32+v*.31)+.041*Math.sin(10*u+v*3)-.19*v*hill(-1,.48)-.28*hill(1.56,.64));
    };
    const strength=x=>Math.min(1,Math.max(0,((x-cx)/unit+1.56)*1.4))*(.92-.65*v);
    for(let x=left;x<w+dx;x+=dx){
      const y=wave(x),a=strength(x);
      if(y>h+3||!a)continue;
      const glint=row%9===0 && rand()>.962;
      dot(x,y,glint?1.8:(.73+.43*rand()),'rgba(45,125,255,'+(glint?.95:a*(.4+rand()*.44))+')');
      if(glint){dot(x,y,4.5,'#1161fe44');dot(x,y,1.22,'#97ddff')}
    }
    if(row%4===0){
      let shade=ctx.createLinearGradient(left,0,w,0);
      shade.addColorStop(0,'#004bfd00');shade.addColorStop(.44,'#337ffe');shade.addColorStop(1,'#3c90ff');
      ctx.beginPath();ctx.strokeStyle=shade;ctx.lineWidth=.7;ctx.globalAlpha=(row%12===0?.55:.28)*(1-v*.75);
      for(let x=left;x<w+4;x+=4)ctx.lineTo(x,wave(x));
      ctx.stroke();ctx.globalAlpha=1;
    }
  }
  ctx.globalCompositeOperation='source-over';
}
let redraw=0;
const queueDraw=()=>{cancelAnimationFrame(redraw);redraw=requestAnimationFrame(paintNetwork)};
new ResizeObserver(queueDraw).observe(hero);
new ResizeObserver(queueDraw).observe(stage);
paintNetwork();


// Support bookmarks to sections of the previous portfolio.
function oldSectionLink(){
  const section=new Map([['#about','inicio'],['#skills','experiencia'],['#services','servicios'],['#final','contacto']]).get(location.hash);
  if(section)document.getElementById(section).scrollIntoView({behavior:'instant'});
}
window.addEventListener('hashchange',oldSectionLink);
window.addEventListener('load',oldSectionLink);
