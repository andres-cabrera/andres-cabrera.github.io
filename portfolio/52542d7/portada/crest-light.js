// Alpha 0.40.9 field, split around the stationary lettering to save fill.
// Both surfaces are siblings of the CSS wings. No rotation enters the paths.
const width=550,height=600;
// Both roots remain behind the solid part of the sprite for the entire stroke.
const x0=262;
const periods=[3.86,3.66,4.12];
const samples=Array.from({length:37},(_,i)=>{
  // Ease into the wave under the feather fan so independently timed
  // strands separate cleanly. The outer arc has the original amplitude.
  const u=i/36,v=Math.min(1,u/.53);
  return {u,arc:Math.sin(u*Math.PI),gain:v*v*(3-2*v)};
});
export function traceStrand(g,j,right,t){
  const phase=t*2*Math.PI/periods[j]+j*1.94+(right ? .36 : -.36);
  const drift=31*Math.sin(phase);
  g.beginPath();
  for(const {u,arc,gain} of samples){
    const wave=Math.sin(phase-u*6.5)*32+Math.sin(phase*2-u*11)*9;
    const x=x0+u*(670-x0-j*15);
    const y=82+(-236+j*121+gain*drift-82)*u+arc*(gain*wave-50+j*9);
    g.lineTo(x,y);
  }
}
function lightLayer(doc,right,compact){
  const canvas=doc.createElement('canvas');
  canvas.className='crest-light';
  canvas.dataset.side=right?'right':'left';
  canvas.width=compact?width/2:width;
  canvas.height=compact?height/2:height;
  const g=canvas.getContext('2d');
  if(!g)return null;
  g.scale(canvas.width/width,canvas.height/height);
  g.translate(-160,340);
  g.lineCap='round';
  const tint=right?'255,89,89':'122,163,255';
  const core=g.createLinearGradient(x0,0,670,0);
  core.addColorStop(0,'#fff2d9');
  core.addColorStop(.45,'#fffefa');
  core.addColorStop(.72,'rgba(255,247,228,.88)');
  core.addColorStop(1,'rgba('+tint+',0)');
  const glow=g.createLinearGradient(x0,0,670,0);
  glow.addColorStop(0,'rgb('+tint+')');
  glow.addColorStop(.65,'rgba('+tint+',.8)');
  glow.addColorStop(1,'rgba('+tint+',0)');
  const aura=g.createRadialGradient(357,-16,0,357,-16,176);
  const halo=right?'232,99,99':'130,163,236';
  const strandLight=.85;
  aura.addColorStop(0,'rgb('+halo+')');
  aura.addColorStop(1,'rgba('+halo+',0)');
  g.globalCompositeOperation='lighter';
  function paint(t,crest){
    g.clearRect(160,-340,width,height);
    g.globalAlpha=.18+.19*crest;
    g.fillStyle=aura;
    g.fillRect(168,-201,360,370);
    for(let j=0;j<3;j++){
      traceStrand(g,j,right,t);
      g.strokeStyle=glow;
      g.globalAlpha=strandLight*(.11+.08*crest);g.lineWidth=16;g.stroke();
      g.globalAlpha=strandLight*(.32+.19*crest);g.lineWidth=6;g.stroke();
      g.strokeStyle=core;
      g.globalAlpha=strandLight*(.73+.25*crest);g.lineWidth=2.1;g.stroke();
    }
    for(let i=0;i<21;i++){
      const u=(t*(.16+i%4*.027)+i*.618)%1;
      const x=279+(i*97)%295+u*54+14*Math.sin(i+t);
      const y=105-u*(210+i%6*30);
      const r=1.6+3.3*Math.sin(Math.PI*u)**6;
      g.globalAlpha=(.69+.3*crest)*Math.sin(Math.PI*u)**2;
      g.fillStyle=i%3?'#ffe7c6':'rgb('+tint+')';
      g.fillRect(x-r,y-1,2*r,2);
      g.fillRect(x-1,y-r*1.4,2,2.8*r);
    }
  }
  return {canvas,paint};
}

// The landing page owns motion preferences and may detach its body while
// showing the Wiki. Keep a single clock and never reset it at the wing turn.
function startCrest(logo){
  const landing=logo.closest('body');
  const compact=matchMedia('(pointer: coarse)').matches;
  const layers=[lightLayer(document,false,compact),lightLayer(document,true,compact)];
  if(!layers.every(Boolean))return;
  for(const {canvas} of layers)logo.prepend(canvas);

  let frame=null,last=null,elapsed=0,painted=-Infinity;
  let visible=!window.IntersectionObserver;
  function render(){
    if(elapsed-painted<32)return;
    painted=elapsed;
    const t=elapsed/1000;
    const crest=Math.exp(-(((t+.28)%4-1.65)**2)/.26);
    for(const layer of layers)layer.paint(t,crest);
  }
  function tick(now){
    if(last!=null)elapsed+=now-last;
    last=now;
    render();
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    const held=!visible||!logo.isConnected||document.hidden||landing.hasAttribute('data-landing-paused');
    logo.parentElement.toggleAttribute('data-held',held);
    if(held){
      if(frame!==null)cancelAnimationFrame(frame);
      frame=last=null;
    }else if(frame===null){
      frame=requestAnimationFrame(tick);
    }
  }
  render(); // Even the static cover should show all six strands.
  new MutationObserver(sync).observe(landing,{attributes:true,attributeFilter:['data-landing-paused']});
  if(window.IntersectionObserver){
    new IntersectionObserver(entries=>{
      visible=entries[entries.length-1].isIntersecting;
      sync();
    }).observe(logo);
  }
  document.addEventListener('th:viewchange',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
  sync();
}
const logo=document.querySelector('.soundtrack-logo .bso-crest');
if(logo)startCrest(logo);
