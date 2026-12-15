/* ================= pixelfx: weapon trails, heal burst, virus death pops ================= */
/* Effects from pixelfx (MIT). They are drawn at the stock 24 x 38 character scale, which matches the heroes.
   - Every combo swing leaves a sword-slash arc in the hero's colour that follows the hero during the lunge;
     Daemon's stabs use the thrust effect and Patch's finishing spin uses the spin-slash ring.
   - The repair kit plays the holy heal burst around the hero.
   - Defeated viruses pop with a small hit-spark in their own colour (the crit flash was too big for crowds). */
const SLASH_PAL={
 patch:null,
 daemon:['#1a0516','#3d0a33','#701560','#b0228f','#f53cd1','#ff86e6','#ffd2f6','#ffffff'],
 root:['#1e1206','#4a2c08','#86520c','#c48412','#f0b424','#ffe066','#fff6c4','#ffffff']};
function vfxFollow(name,obj,alt,o){const v=vfx(name,obj.x,obj.y,alt,o);if(v)v.fo=obj;return v}
/* follow: the effect is drawn at the followed object's current position */
const _vfxDrawP=vfxDraw;
vfxDraw=function(){for(const v of VFX.list)if(v.fo){v.wx=v.fo.x;v.wy=v.fo.y}return _vfxDrawP()};
function slashFx(p){
 const C=CH[p.ci],cf=p.cfg;if(!cf)return;
 const sx=p.ax-p.ay,sy=(p.ax+p.ay)*.5,side=Math.abs(sx)<.15?p.face<0:sx<0;
 const tilt=cl(Math.atan2(sy,Math.max(.15,Math.abs(sx))),-.5,.5),o={flip:side,angle:side?-tilt:tilt,radius:Math.round(12+cf.r*(cf.big?1.2:1))};
 const pal=SLASH_PAL[C.id];if(pal)o.palette=pal;
 if(cf.slam)return;/* Root's ground slam has its own shockwave */
 if(cf.thrust){o.reach=Math.round(cf.r*(cf.big?1.5:1.35));delete o.radius;const v=vfxFollow('thrust',p,-6,o);if(v){v.low=1;v.f.update(.03)}return}
 if(cf.spin){const v=vfxFollow('spinSlash',p,-6,{radius:Math.round(cf.r+8),palette:pal||undefined});if(v){v.low=1;v.f.update(.03)}return}
 const v=vfxFollow('slash',p,-7,o);/* the arc is sized for a 38 px body; our heroes are shorter, so lower it */if(v){v.low=1;v.f.update(.035)}}
const _startAtkP=startAtk;
startAtk=function(step){const r=_startAtkP(step);try{if(P&&P.st=='atk')slashFx(P)}catch(e){}return r};
const _useKitP=useKit;
useKit=function(){const r=_useKitP();try{vfxFollow('heal',P,0,{})}catch(e){}return r};
/* pixelfx palettes take hex colours; the game's mix() returns rgb(), so blend in hex here */
const mixHex=(a,b,k)=>{const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};
function deathRamp(c){return[mixHex(c,'#000000',.8),mixHex(c,'#000000',.55),mixHex(c,'#000000',.25),c,mixHex(c,'#ffffff',.45),mixHex(c,'#ffffff',.8),'#ffffff']}
const _killEP=killE;
killE=function(e){const was=e.dead;const r=_killEP(e);
 try{if(!was&&e.dead&&!e.boss&&e.type!='decoy'&&e.type!='pop'){const c=(ET[e.type]&&ET[e.type].c)||'#ffffff';const v=vfx('hitSpark',e.x,e.y,(e.alt||0)+e.h/2,{height:0,palette:deathRamp(c),flip:R()<.5,light:.55});if(v)v.low=1}}catch(_){}
 return r};
