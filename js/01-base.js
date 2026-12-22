// Brotes Rebeldes · Lienzo, escalado de pantalla y utilidades básicas (azar, límites).
"use strict";
// ============ SETUP ============
const cv=document.getElementById('cv'),cx=cv.getContext('2d');
const W=960,H=600,DEV=window.devicePixelRatio||1;let DPR=Math.min(2,DEV);
cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0);
const stage=document.getElementById('stage');
function fit(){const s=Math.min(innerWidth/W,innerHeight/H)*.98;stage.style.transform=`scale(${s}) translate(-50%,-50%)`}
addEventListener('resize',fit);fit();
const rand=(a,b)=>a+Math.random()*(b-a),randInt=n=>Math.floor(Math.random()*n),pick=a=>a[randInt(a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function mulberry(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// ---------- resolución del lienzo ----------
// Se dibuja a los píxeles que de verdad se ven (nitidez en pantallas grandes) y se puede bajar si el equipo no llega.
const RES_CLEAR=[];// cachés que dependen de la resolución
const fitScale=()=>Math.min(innerWidth/W,innerHeight/H)*.98;
function setRes(v){v=Math.round(Math.max(.75,Math.min(2,v))*4)/4;if(v===DPR&&cv.width===Math.round(W*v))return;DPR=v;cv.width=Math.round(W*v);cv.height=Math.round(H*v);cx.setTransform(v,0,0,v,0,0);for(const f of RES_CLEAR)f()}
// ---------- caché de dibujos ----------
// Lo que se repite en cada cuadro (sombras, bases, brazos, insignias, textos…) se dibuja una vez y luego se copia:
// en la GPU cuesta muchas veces menos que volver a trazar las figuras.
const SPRC=new Map();let SPRB=0;
function densOf(c){const m=c.getTransform();return Math.max(.5,Math.ceil(Math.hypot(m.a,m.b)*4)/4)}
// key, caja (x,y,w,h) en unidades de dibujo, densidad y función que dibuja.
function spr(key,x,y,w,h,d,draw){let s=SPRC.get(key);if(s)return s;
 const c2=document.createElement('canvas');c2.width=Math.max(1,Math.ceil(w*d));c2.height=Math.max(1,Math.ceil(h*d));const g=c2.getContext('2d');g.setTransform(d,0,0,d,-x*d,-y*d);g.lineJoin='round';g.lineCap='round';draw(g);
 s={cv:c2,x,y,w:c2.width/d,h:c2.height/d};SPRC.set(key,s);SPRB+=c2.width*c2.height*4;
 if(SPRB>36e6)for(const [k,o] of SPRC){SPRC.delete(k);SPRB-=o.cv.width*o.cv.height*4;if(SPRB<24e6)break}return s}
function sprClear(){SPRC.clear();SPRB=0}
RES_CLEAR.push(sprClear);
function blit(c,s,x,y){c.drawImage(s.cv,(x||0)+s.x,(y||0)+s.y,s.w,s.h)}
function dot(c,x,y,rx,ry,col){const s=spr('dot|'+col,-16,-16,32,32,1.5,g=>{g.beginPath();g.arc(0,0,15.6,0,7);g.fillStyle=col;g.fill()});c.drawImage(s.cv,x-rx,y-ry,rx*2,ry*2)}
function shadow(c,x,y,rx,ry,a){const g=c.globalAlpha;c.globalAlpha=g*a;dot(c,x,y,rx,ry,'#000');c.globalAlpha=g}
function ring(c,x,y,rx,ry,col,lw){const d=densOf(c),p=lw+1;blit(c,spr('ring|'+[rx,ry,col,lw,d].join(),-rx-p,-ry-p,2*(rx+p),2*(ry+p),d,g=>{g.beginPath();g.ellipse(0,0,rx,ry,0,0,7);g.strokeStyle=col;g.lineWidth=lw;g.stroke()}),x,y)}

