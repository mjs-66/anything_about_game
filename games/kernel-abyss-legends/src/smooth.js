/* ================= motion smoothing: camera, enemy steering, boss tweens, squash & stretch ================= */
/* Everything here wraps existing functions; game rules and timings stay the same.
   1. Camera: snapped to whole screen pixels each frame, so the floor, walls and every sprite
      move together instead of shimmering against each other by one pixel.
   2. Enemies: walking speed eases toward the AI's wanted speed (no instant starts, stops or
      turns) and ground enemies steer around boxes instead of grinding along them.
      Lunges, dives and strikes keep their instant burst.
   3. Bosses: flyTo / jumpSlam are frame-by-frame eased tweens; they used to step at ~33 Hz.
   4. Drawing: enemies pop in when they spawn and squash before an attack, stretch while
      leaping or diving, and squash again on landing or when hit. */
const SM={burst:{leap:1,dive:1,hit:1}};
const smE=k=>1-Math.exp(-k);
const easeIO=p=>.5-.5*Math.cos(Math.PI*p);

/* ---------- 1. pixel-snapped camera ---------- */
const _renderS=render;
/* all screen shake is drawn at 55% strength; while a dialogue box or any menu is open there is none at all
   (the game is paused then, so the shake would otherwise never wear off) */
const SHAKE_K=.55;
render=function(){
 if((typeof DLG!='undefined'&&DLG.on)||(state=='play'&&modal))shake=0;/* also relic pick, quiz and pause, which freeze the game */
 const s0=shake;shake=s0*SHAKE_K;
 try{return renderS2()}finally{shake=s0}};
function renderS2(){
 if(!(room&&(state=='play'||state=='end')))return _renderS();
 const cx=cam.x,cy=cam.y,sx=Math.round((cx-cy)*K1),sy=Math.round((cx+cy)*K2);
 cam.x=(sx/K1+sy/K2)/2;cam.y=(sy/K2-sx/K1)/2;
 try{_renderS()}finally{cam.x=cx;cam.y=cy}}

/* ---------- 2. enemy steering ---------- */
function smAvoid(e,vx,vy){
 const sp=Math.hypot(vx,vy);if(sp<5||e.fly||!room.ob.length)return[vx,vy];
 const ux=vx/sp,uy=vy/sp,look=e.r+16,free=a=>{const c=Math.cos(a),s=Math.sin(a),dx=ux*c-uy*s,dy=ux*s+uy*c;return!inOb(e.x+dx*look,e.y+dy*look,e.r*.8)?[dx,dy]:null};
 if(free(0)){e._sd=Math.max(0,(e._sd||0)-.016);if(!(e._sd>0))e._side=0;return[vx,vy]}
 let side=e._side;
 if(!side){const ax=e.x+ux*look,ay=e.y+uy*look,o=room.ob.find(o=>Math.abs(ax-o.x)<o.s+e.r&&Math.abs(ay-o.y)<o.s+e.r)||room.ob[0];
  side=ux*(o.y-e.y)-uy*(o.x-e.x)>0?-1:1}
 for(const sg of[side,-side])for(const a of[.7,1.2,1.7,2.2]){const d=free(a*sg);if(d){e._side=sg;e._sd=.6;return[d[0]*sp,d[1]*sp]}}
 return[vx,vy]}
const _moveES=moveE;
moveE=function(e,dt){
 const pv=e._pv;e._pv=null;
 if(pv&&dt>0&&!(e.stun>0)&&!SM.burst[e.s]&&e.type!='pop'&&e.type!='decoy'){
  let[tx,ty]=smAvoid(e,e.vx,e.vy);
  const k=smE(dt*(e.fly?7:10));e.vx=pv[0]+(tx-pv[0])*k;e.vy=pv[1]+(ty-pv[1])*k}
 return _moveES(e,dt)};
const _mkES=mkE;
mkE=function(ty,x,y,el){const e=_mkES(ty,x,y,el);e._age=0;return e};
const _updES=updE;
updE=function(e,dt){
 if(!e.boss){e._age=(e._age||0)+dt;
  const ps=e.s;e._pv=[e.vx||0,e.vy||0];
  const r=_updES(e,dt);e._pv=null;
  if(ps!==e.s){if(e.s=='wind')e._ant=0;if((ps=='leap'||ps=='dive')&&!e.fly)e._land=.16;if(ps=='dive')e._land=.12}
  if(e.s=='wind')e._ant=(e._ant||0)+dt;
  if(e._land>0)e._land-=dt;
  return r}
 return _updES(e,dt)};

/* ---------- 3. boss tweens ---------- */
function* flyTo(b,x,y,sp){
 const L=bossLim(b);x=cl(x,-L,L);y=cl(y,-L,L);const d=Math.hypot(x-b.x,y-b.y);if(d<3)return;
 const t=d/sp;b.vx=b.vy=0;b.face=sfOf(P.x-b.x,P.y-b.y,b.face);
 b.tw={sx:b.x,sy:b.y,tx:x,ty:y,d:t,k:0,ease:1};yield t;
 if(b.tw){b.tw=null;b.x=x;b.y=y}b.vx=b.vy=0}
function* jumpSlam(b,mult){
 const a=aimB(b),d=Math.min(dist(b,P),170),L=bossLim(b),tx=cl(b.x+Math.cos(a)*d,-L,L),ty=cl(b.y+Math.sin(a)*d,-L,L);
 hz('circ',{x:tx,y:ty,r:b.r+16,d:.66,dur:.1,dmg:b.dm*1.3});b.face=sfOf(tx-b.x,ty-b.y,b.face);sfx('jump');
 b.squash=.18;yield .06;
 b.tw={sx:b.x,sy:b.y,tx,ty,d:.6,k:0,arc:80};yield .6;
 if(b.tw){b.tw=null;b.x=tx;b.y=ty}b.jz=0;b.squash=.22;quake(b,mult)}
const _updBossS=updBoss;
updBoss=function(b,dt){
 const p2=b.p2;_updBossS(b,dt);
 if(b.p2!==p2&&b.tw){b.tw=null;b.jz=0}
 const w=b.tw;
 if(w&&!b.dead&&!(b.frz>0)){
  w.k=Math.min(w.d,w.k+dt);const p=w.k/w.d,q=w.ease?easeIO(p):p;
  b.x=lerp(w.sx,w.tx,q);b.y=lerp(w.sy,w.ty,q);if(w.arc)b.jz=Math.sin(p*Math.PI)*w.arc;
  if(w.ease)b.lean=Math.sin(p*Math.PI)*sgn(w.tx-w.sx||1)}
 else b.lean=0;
 if(b.squash>0)b.squash=Math.max(0,b.squash-dt)};

/* ---------- 4. squash, stretch and spawn pop ---------- */
function smScale(e){
 let sx=1,sy=1;const a=e._age;
 if(a!=null&&a<.28){const p=a/.28,s=p<.6?p/.6*1.15:1.15-(p-.6)/.4*.15;sx=sy=Math.max(.2,s)}
 if(e.s=='wind'){const k=Math.min(1,(e._ant||0)/.35);sy*=1-.16*k;sx*=1+.12*k}
 else if(e.s=='leap'||e.s=='dive'){sy*=1.14;sx*=.9}
 if(e._land>0){const k=e._land/.16;sy*=1-.2*k;sx*=1+.16*k}
 if(e.fl>0){const k=Math.min(1,e.fl/.09);sx*=1+.1*k;sy*=1-.1*k}
 return[sx,sy]}
function smWith(x,y,sx,sy,draw){
 if(Math.abs(sx-1)<.01&&Math.abs(sy-1)<.01)return draw();
 g.save();g.translate(x,y);g.scale(sx,sy);g.translate(-x,-y);try{draw()}finally{g.restore()}}
const _drawEnemyS=drawEnemy;
drawEnemy=function(e){if(e.type=='decoy'||e.type=='pop')return _drawEnemyS(e);const[sx,sy]=smScale(e);smWith(Math.round(e.x),Math.round(e.y),sx,sy,()=>_drawEnemyS(e))};
const _drawBossS=drawBoss;
drawBoss=function(b){
 let sx=1,sy=1;
 if(b.squash>0){const k=b.squash/.22;sy=1-.18*k;sx=1+.14*k}
 else if(b.jz>4){sy=1.1;sx=.93}
 else if(b.fl>0){sx=1.05;sy=.95}
 if(b.lean){const x=Math.round(b.x),y=Math.round(b.y);g.save();g.translate(x,y);g.transform(1,0,-.12*b.lean,1,0,0);g.translate(-x,-y);try{smWith(x,y,sx,sy,()=>_drawBossS(b))}finally{g.restore()}return}
 smWith(Math.round(b.x),Math.round(b.y),sx,sy,()=>_drawBossS(b))};
