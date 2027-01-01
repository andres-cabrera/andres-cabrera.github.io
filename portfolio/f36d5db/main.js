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
const waveControl=$('.wave-control');
let wavePaused=quiet.matches;
function reflectWave(){
  const action=wavePaused?label('Reanudar fondo animado','Resume background animation'):label('Pausar fondo animado','Pause background animation');
  waveControl.setAttribute('aria-label',action);
  waveControl.title=action;
  waveControl.toggleAttribute('data-stopped',wavePaused);
}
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
  reflectMotion(); reflectWave(); onScroll();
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

// The rings and stars stay anchored to the portrait. Only the wave is redrawn.
const waveCanvas=$('#wave');
const drawing=waveCanvas.getContext('2d');
let renderWave=null, waveFrame=null, waveTime=0, lastTick=null, lastPaint=-Infinity, inView=false;
function tick(now){
  if(lastTick!==null)waveTime+=Math.min(now-lastTick,100);
  lastTick=now;
  if(waveTime-lastPaint>=32){
    renderWave(waveTime*.001);
    lastPaint=waveTime;
  }
  waveFrame=requestAnimationFrame(tick);
}
function syncWave(){
  const running=renderWave && !wavePaused && inView && !document.hidden && !modal.open;
  if(!running){
    if(waveFrame!==null)cancelAnimationFrame(waveFrame);
    waveFrame=null; lastTick=null;
  }else if(waveFrame===null)waveFrame=requestAnimationFrame(tick);
}
function stopWave(flag){
  wavePaused=flag;reflectWave();syncWave();
}
waveControl.addEventListener('click',()=>stopWave(!wavePaused));
quiet.addEventListener('change',e=>stopWave(e.matches));
document.addEventListener('visibilitychange',syncWave);
new MutationObserver(syncWave).observe(modal,{attributes:true,attributeFilter:['open']});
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
  if(!drawing)return;
  renderWave=makeWave({w,h,narrow,cx,cy,unit,d,rand});
  renderWave(waveTime*.001);
  waveControl.hidden=false;
  syncWave();
}

// Build the resting profile and highlight positions once. The phase varies by
// depth so that the foreground and the crest move at different rates.
function makeWave({w,h,narrow,cx,cy,unit,d,rand}){
  const dx=narrow?5:6,dy=narrow?6:4;
  const left=narrow?0:Math.max(0,Math.floor(cx-unit*1.6));
  const top=Math.max(0,Math.floor(cy-unit*.3));
  const width=Math.ceil(w-left),height=Math.ceil(h-top);
  const scale=Math.min(d,1.6),ctx=drawing;
  waveCanvas.width=Math.ceil(width*scale);
  waveCanvas.height=Math.ceil(height*scale);
  waveCanvas.style.width=width+'px';waveCanvas.style.height=height+'px';
  ctx.scale(scale,scale);
  ctx.globalCompositeOperation='lighter';
  const shade=ctx.createLinearGradient(0,0,width,0);
  shade.addColorStop(0,narrow?'#237aff':'#004bfd00');
  shade.addColorStop(.44,'#337ffe');shade.addColorStop(1,'#3c90ff');
  const hill=(u,a,z)=>Math.exp(-(((u-a)/z)**2));
  const rows=[],num=Math.ceil(width/dx)+1;
  const amp=Math.min(unit*.026,15),ta=Math.PI*2;
  const atlas=document.createElement('canvas');
  atlas.width=8*20;atlas.height=8;
  const pen=atlas.getContext('2d');
  for(let i=0;i<20;i++){
    pen.fillStyle='rgba(45,125,255,'+(i+1)/25+')';
    pen.beginPath();pen.arc(4+8*i,4,1.84,0,ta);pen.fill();
  }
  const pulse=document.createElement('canvas');pulse.width=pulse.height=48;
  const pc=pulse.getContext('2d'), light=pc.createRadialGradient(24,24,0,24,24,24);
  light.addColorStop(0,'#edfcff');light.addColorStop(.095,'#96e4ff');
  light.addColorStop(.21,'#3c93ffc9');light.addColorStop(.5,'#137aff50');light.addColorStop(1,'#006aff00');
  pc.fillStyle=light;pc.fillRect(0,0,48,48);
  for(let row=0;row<54;row++){
    const v=row/53, grid=[],sparkles=[];
    for(let i=0;i<num;i++){
      const x=i*dx,u=(x+left-cx)/unit;
      const y=cy-top+unit*(.37+v*.38-.27*hill(u,-.51+v*.18,.34)-(.47-.12*v)*hill(u,.54+v*.34,.32+v*.31)+.041*Math.sin(10*u+v*3)-.19*v*hill(u,-1,.48)-.28*hill(u,1.56,.64));
      const fade=Math.min(1,Math.max(0,(u+1.56)*1.4));
      const strength=fade*(.92-v*.65)*(.4+.44*rand());
      const glint=row%9===0 && rand()>.965 && fade>.34;
      const a=amp*fade*(1-v*.38), p=u*6.4+v*3.3,q=u*9.1-v*2.5;
      const point={x,y,pos:y,fade,tx:Math.max(0,Math.min(19,Math.floor(strength*25)))*8,
        a:a*Math.sin(p), b:a*Math.cos(p), c:a*.46*Math.sin(q), e:a*.46*Math.cos(q)};
      grid.push(point);if(glint)sparkles.push(point);
    }
    rows.push({index:row,grid,sparkles,line:row%dy===0,opacity:(row%12===0?.56:.29)*(1-v*.75)});
  }
  return function paint(t){
    ctx.clearRect(0,0,width,height);
    const c1=Math.cos(ta*t/10.5),s1=Math.sin(ta*t/10.5),c2=Math.cos(ta*t/14.5),s2=Math.sin(ta*t/14.5);
    ctx.strokeStyle=shade;ctx.lineWidth=.72;
    for(const row of rows){
      if(row.line)ctx.beginPath();
      for(const p of row.grid){
        const y=p.pos=p.y+p.a*c1-p.b*s1+p.c*c2+p.e*s2;
        if(row.line)ctx.lineTo(p.x,y);
        if(y<height+3 && p.fade>0)ctx.drawImage(atlas,p.tx,0,8,8,p.x-2,y-2,4,4);
      }
      if(row.line){ctx.globalAlpha=row.opacity;ctx.stroke();ctx.globalAlpha=1}
      for(const p of row.sparkles){
        ctx.globalAlpha=.58+.28*Math.cos(1.05*t+p.x+.4*row.index);
        ctx.drawImage(pulse,p.x-9,p.pos-9,18,18);
      }
      ctx.globalAlpha=1;
    }
    // A short trail follows the actual surface instead of cutting across it.
    for(const [row,duration,offset] of [[0,9,.23],[12,11,.75],[24,13,.4]]){
      const head=((t/duration+offset)%1)*(num+12)-2;
      for(let j=0;j<11;j++){
        const k=head-j,i=Math.floor(k);
        if(i<0||i>=num-1)continue;
        const p=rows[row].grid[i],n=rows[row].grid[i+1],f=k-i;
        const alpha=(1-j/11)**2,sz=7+14*alpha;
        ctx.globalAlpha=p.fade*alpha*.84;
        ctx.drawImage(pulse,k*dx-sz/2,p.pos+(n.pos-p.pos)*f-sz/2,sz,sz);
      }
    }
    ctx.globalAlpha=1;
  };
}
let redraw=0;
const queueDraw=()=>{cancelAnimationFrame(redraw);redraw=requestAnimationFrame(paintNetwork)};
const geometry=new ResizeObserver(queueDraw);
geometry.observe(hero);geometry.observe(stage);
new IntersectionObserver(([e])=>{inView=e.isIntersecting;syncWave()}).observe(hero);
paintNetwork();

// Support bookmarks to sections of the previous portfolio.
function oldSectionLink(){
  const section=new Map([['#about','inicio'],['#skills','experiencia'],['#services','servicios'],['#final','contacto']]).get(location.hash);
  if(section)document.getElementById(section).scrollIntoView({behavior:'instant'});
}
window.addEventListener('hashchange',oldSectionLink);
window.addEventListener('load',oldSectionLink);
