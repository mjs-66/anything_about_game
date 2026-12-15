/* ================= performance: cached virus sprites ================= */
/* Each virus used to be painted pixel by pixel (dozens of fillRect calls) every frame. Now each distinct
   look (type, facing, state, animation frame, hit flash) is painted once into a small canvas and reused.
   Viruses with an elite outline, burning, winding up an attack, eyes (they look at the player) and boss
   decoys are still drawn the old way. */
const SPR=new Map();
function sprKey(e){
 const t=e.t,ty=e.type;let fr;
 if(ty=='mite')fr=(Math.floor(t*14)%2)+(e.s=='leap'?'L':'');
 else if(ty=='bat')fr=Math.sin(t*20)>0?1:0;
 else if(ty=='spit')fr=Math.round(Math.sin(t*3)*1.5);
 else if(ty=='troj')fr=(Math.floor(t*6)%2)+e.s;
 else return null;
 return ty+'|'+e.face+'|'+e.s+'|'+fr+'|'+(e.fl>0?1:0)}
const _drawEnemyP=drawEnemy;
drawEnemy=function(e){
 if(e.el||e.burn>0||e.s=='wind'||e.spawnT>0)return _drawEnemyP(e);
 const k=sprKey(e);if(!k)return _drawEnemyP(e);
 let c=SPR.get(k);
 if(!c){c=document.createElement('canvas');c.width=72;c.height=72;const cx=c.getContext('2d'),G=g;cx.imageSmoothingEnabled=false;g=cx;
  try{_drawEnemyS(Object.assign({},e,{x:36,y:60}))}finally{g=G;FL=null}SPR.set(k,c);if(SPR.size>600)SPR.clear()}
 const x=Math.round(e.x),y=Math.round(e.y),[sx,sy]=smScale(e);
 smWith(x,y,sx,sy,()=>g.drawImage(c,x-36,y-60))};

/* ================= performance: pixelfx composited only where effects are ================= */
/* The effect layer used to be cleared, composited and uploaded for the whole 480 x 270 screen every
   frame. Now only the box around the live effects is (sizes rounded up to 32 px so buffers are reused). */
const VFXR={buf:null,img:{}};
vfxDraw=function(){
 if(!VFX.list.length||!window.PFX)return;
 if(!VFX.frame){VFX.frame=PFX.createFrame(W,H);VFX.cv=document.createElement('canvas');VFX.cv.width=W;VFX.cv.height=H;VFX.cx=VFX.cv.getContext('2d');VFXR.c=new Uint32Array(W*H);VFXR.l=new Uint32Array(W*H)}
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(const v of VFX.list){if(v.fo){v.wx=v.fo.x;v.wy=v.fo.y}const q=pj(v.wx,v.wy,v.alt);v.q=q;const m=v.f.meta||{},sz=m.size||[160,120],o=m.origin||[sz[0]/2,sz[1]/2],hx=Math.max(o[0],sz[0]-o[0]);
  x0=Math.min(x0,q[0]-hx);x1=Math.max(x1,q[0]+hx);y0=Math.min(y0,q[1]-o[1]);y1=Math.max(y1,q[1]+sz[1]-o[1])}/* the effect's own canvas box around its origin (either way round when mirrored) */
 x0=Math.max(0,Math.floor(x0));y0=Math.max(0,Math.floor(y0));x1=Math.min(W,Math.ceil(x1));y1=Math.min(H,Math.ceil(y1));
 if(x1<=x0||y1<=y0)return;
 const bw=Math.min(W,Math.ceil((x1-x0)/32)*32),bh=Math.min(H,Math.ceil((y1-y0)/32)*32);x0=Math.min(x0,W-bw);y0=Math.min(y0,H-bh);
 const f=VFX.frame;f.w=bw;f.h=bh;f.ox=x0;f.oy=y0;f.color=VFXR.c.subarray(0,bw*bh);f.light=VFXR.l.subarray(0,bw*bh);f.color.fill(0);f.light.fill(0);
 for(const v of VFX.list){v.f.options.x=v.q[0];v.f.options.y=v.q[1];try{v.f.draw(f)}catch(e){v.f.stop()}}
 const k=bw+'x'+bh;let img=VFXR.img[k];if(!img)img=VFXR.img[k]=VFX.cx.createImageData(bw,bh);
 PFX.composite(f,img.data,null);VFX.cx.clearRect(0,0,W,H);VFX.cx.putImageData(img,x0,y0);g.drawImage(VFX.cv,x0,y0,bw,bh,x0,y0,bw,bh)};

/* ================= performance: cached scenery boxes ================= */
/* Walls, obstacles and border pillars were outlined pixel by pixel every frame. Each box is now drawn
   once into its own canvas and stamped; this is exact because the camera is snapped to whole pixels.
   Boxes that are sinking or rising (the arena transformation) keep the live drawing. The pulsing glow
   line on obstacles is still drawn live on top. */
const BOXC=new Map();
const _isoBoxP=isoBox;
isoBox=function(x,y,s,h,top,s1,s2,edge,glow){
 if(!room||room.state=='morph'||room.riseT!=null||state!='play'&&state!='end'||FL)return _isoBoxP(x,y,s,h,top,s1,s2,edge,glow);
 const pad=3,key=x+'|'+y+'|'+s+'|'+h+'|'+top+'|'+s1+'|'+s2+'|'+edge;let c=BOXC.get(key);
 const Sx=cam.x-cam.y,Sy=(cam.x+cam.y)*K2;
 if(!c){
  const cw=Math.ceil(4*s*K1)+2*pad+2,ch=Math.ceil(2*s*K2*2+h)+2*pad+2,Sx0=Math.floor(W/2+(x-y)*K1-2*s*K1-pad),Sy0=Math.floor(H/2+OYC+(x+y-2*s)*K2-h-pad);
  c=document.createElement('canvas');c.width=cw;c.height=ch;const cx=c.getContext('2d'),G=g,ox=cam.x,oy=cam.y;cx.imageSmoothingEnabled=false;
  cam.x=(Sx0/K1+Sy0/K2)/2;cam.y=(Sy0/K2-Sx0/K1)/2;g=cx;
  try{_isoBoxP(x,y,s,h,top,s1,s2,edge)}finally{g=G;cam.x=ox;cam.y=oy}
  c.Sx0=Sx0;c.Sy0=Sy0;BOXC.set(key,c);if(BOXC.size>400)BOXC.clear()}
 g.drawImage(c,Math.round(c.Sx0-Sx),Math.round(c.Sy0-Sy));
 if(glow){const t=[pj(x-s,y-s),pj(x+s,y-s),pj(x+s,y+s),pj(x-s,y+s)].map(q=>[q[0],q[1]-h]);
  g.globalAlpha=.6+.3*Math.sin(gt*3+x);lnpx(Math.round((t[3][0]+t[2][0])/2),Math.round((t[3][1]+t[2][1])/2)+3,Math.round((t[2][0]+t[1][0])/2),Math.round((t[2][1]+t[1][1])/2)+3,glow,1);g.globalAlpha=1}};

/* ================= performance: long effects end sooner ================= */
/* The heavy pixelfx effects run for 2-4 s (dust that settles, rocks that bounce). In combat they now fade
   out after their main hit: ground slam 1 s, EMP / plasma / implosion 1.2 s, portal 1.5 s, dark explosion 2 s. */
const VFXCAP={groundSlam:1,emp:1.2,plasma:1.2,implosion:1.2,portal:1.5,darkExp:2};
const _vfxP=vfx;
vfx=function(name,wx,wy,alt,o){const v=_vfxP(name,wx,wy,alt,o);if(v&&VFXCAP[name])v.cap=VFXCAP[name];return v};
vfxUpd=function(dt){for(const v of VFX.list){v.f.update(dt);if(v.cap&&v.f.t>v.cap&&!v.capped){v.capped=1;v.f.stop()}}VFX.list=VFX.list.filter(v=>!v.f.done())};
