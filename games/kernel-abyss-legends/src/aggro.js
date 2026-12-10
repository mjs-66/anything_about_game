/* ================= virus aggro: only ~70% attack at once ================= */
/* With big crowds, every virus rushing the player at once meant instant death. Now, every half second,
   the 70% of living viruses closest to a player are "hunters" and run their normal AI; the rest "wait":
   they drift slowly around where they stand and face the player. A waiting virus still joins in when a
   player comes within 100 px, or as soon as it is hurt, and the pool refills as hunters fall. */
const AGGRO={share:.7,near:100,every:.5};
function aggroPick(){
 const L=E.filter(e=>!e.dead&&!e.boss&&e.type!='pop'&&e.type!='decoy');if(!L.length)return;
 const ps=[P];if(typeof coopAlive=='function'&&coopAlive())ps.push(RPX);
 const dOf=e=>Math.min(...ps.filter(p=>p&&!p.dead).map(p=>Math.hypot(p.x-e.x,p.y-e.y)),1e9);
 L.sort((a,b)=>(b.hp<b.mhp)-(a.hp<a.mhp)||dOf(a)-dOf(b));
 const k=Math.ceil(L.length*AGGRO.share);L.forEach((e,i)=>{e.wait=i>=k&&!(e.hp<e.mhp)&&dOf(e)>AGGRO.near})}
function aggroWait(e,dt){
 e.t+=dt;e.fl=Math.max(0,(e.fl||0)-dt);
 if(e.home==null){e.home=[e.x,e.y]}
 e.wt2=(e.wt2||0)-dt;if(e.wt2<=0){e.wt2=rnd(1,2.2);const a=R()*6.283;e.wx=e.home[0]+Math.cos(a)*30;e.wy=e.home[1]+Math.sin(a)*30}
 const dx=e.wx-e.x,dy=e.wy-e.y,d=Math.hypot(dx,dy)||1,sp=e.spd*.3;
 e.vx=d>4?dx/d*sp:0;e.vy=d>4?dy/d*sp:0;e.face=sfOf(P.x-e.x,P.y-e.y,e.face);
 if(e.fly)e.alt+=((e.type=='eye'?34:30)+Math.sin(e.t*3)*4-e.alt)*Math.min(1,dt*4);
 e.s=e.fly?'hover':'run';moveE(e,dt)}
const _updEA=updE;
updE=function(e,dt){
 if(!e.boss&&!e.dead&&e.wait&&!(e.stun>0)&&!(e.burn>0)&&!(typeof NET!='undefined'&&NET.on&&NET.role=='g')){
  const d=Math.min(Math.hypot(P.x-e.x,P.y-e.y),typeof coopAlive=='function'&&coopAlive()?Math.hypot(RPX.x-e.x,RPX.y-e.y):1e9);
  if(d<=AGGRO.near||e.hp<e.mhp)e.wait=0;else return aggroWait(e,dt)}
 return _updEA(e,dt)};
const _updRoomA=updRoom;
updRoom=function(dt){if(room&&(room.state=='fight')){room.agT=(room.agT||0)-dt;if(room.agT<=0){room.agT=AGGRO.every;aggroPick()}}return _updRoomA(dt)};
