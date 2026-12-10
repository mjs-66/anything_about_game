/* ================= pixelfx bridge (MIT effects, see pixelfx notice) ================= */
const VFX={list:[],frame:null,cv:null,cx:null,img:null};
const VP=()=>window.PFX&&PFX.PAL||{};
function vfx(name,wx,wy,alt,o){
 try{if(!window.PFX||!PFX.E[name])return null;if((name=='hitSpark'||(o&&o.low))&&VFX.list.length>=9)return null;/* small sparks are skipped in a crowd: each effect costs a full-frame composite */if(VFX.list.length>=14){const i=VFX.list.findIndex(v=>v.low);VFX.list.splice(i<0?0:i,1)}
  const f=PFX.createFx(PFX.E[name],Object.assign({x:0,y:0,seed:ri(1,999999)},o||{}));const v={f,wx,wy,alt:alt||0,low:name=='hitSpark'};VFX.list.push(v);return v}catch(e){return null}}
function vfxUpd(dt){for(const v of VFX.list)v.f.update(dt);VFX.list=VFX.list.filter(v=>!v.f.done())}
function vfxDraw(){
 if(!VFX.list.length||!window.PFX)return;
 if(!VFX.frame){VFX.frame=PFX.createFrame(W,H);VFX.cv=document.createElement('canvas');VFX.cv.width=W;VFX.cv.height=H;VFX.cx=VFX.cv.getContext('2d');VFX.img=VFX.cx.createImageData(W,H)}
 PFX.clearFrame(VFX.frame);for(const v of VFX.list){const q=pj(v.wx,v.wy,v.alt);v.f.options.x=q[0];v.f.options.y=q[1];try{v.f.draw(VFX.frame)}catch(e){v.f.stop()}}
 PFX.composite(VFX.frame,VFX.img.data,null);VFX.cx.putImageData(VFX.img,0,0);g.drawImage(VFX.cv,0,0)}
const scrFlip=a=>Math.cos(a)-Math.sin(a)<0;
function vfxHit(e,crit,a){const h=e.alt+e.h/2;if(crit)vfx('critHit',e.x,e.y,h,{height:0,flip:scrFlip(a)});else{const o={height:0,flip:scrFlip(a)};if(!e.boss)o.palette=['#0b2540','#1d6fd6','#35e0ff','#8fefff','#ffffff','#ffffff','#ffffff'];vfx('hitSpark',e.x,e.y,h,o)}}
