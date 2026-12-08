/* ================= 10 stages: the wave room turns into the boss arena ================= */
/* Each zone is one stage. After the last wave and the relic pick, the room transforms where the player
   stands: boxes sink into the floor, the edges of the field close in and the floor turns into the boss
   arena, then the boss drops in. Only the move to the next zone fades to black.
   Internally the run still counts two rooms per zone (run.idx 0..19), so saves, co-op packets and scores
   keep working; only what the player sees counts stages.
   Also here: two waves per stage that spawn close to the player, and a small buff for Patch and Daemon. */

/* ---------- small buff for Patch and Daemon (Root unchanged) ---------- */
(()=>{const p=CH.find(c=>c.id=='patch'),d=CH.find(c=>c.id=='daemon');
 if(p){p.hp=110;p.atk=11}
 if(d){d.hp=95;d.atk=8.8}})();

/* ---------- waves: two per stage, packed, close to the player ---------- */
makeWaves=function(){
 const z=room.z,idx=room.idx,ws=[],first=idx==0&&!SAVE.tut,nW=2,base=8+z*2.2;/* bigger waves: about 8 per wave early, about 14 in zone 10 */
 for(let w=0;w<nW;w++){let b=first?(w?5:4):base*(.9+w*.25);if(room.elite&&w==nW-1)b*=.6;const list=[];
  while(b>0){let ty=first?'mite':pk(pools(z));const c=ET[ty].cost;if(c>b+1.2)ty='mite';list.push({type:ty});b-=ET[ty].cost}
  if(room.elite&&w==nW-1)list.unshift({type:pk(z>=4?['troj','spit','bat','eye']:['troj','spit','bat']),elite:1});ws.push(list)}
 return ws};
/* a spot 55-115 px from a living player (either player in co-op), on open floor */
function nearSpot(){
 const tg=(typeof coopAlive=='function'&&coopAlive()&&(P.dead||R()<.5))?RPX:P,L=room.R-26;
 for(let k=0;k<40;k++){const a=R()*6.283,d=rnd(55,115),x=cl(tg.x+Math.cos(a)*d,-L,L),y=cl(tg.y+Math.sin(a)*d,-L,L);
  if(Math.hypot(x-P.x,y-P.y)>42&&!inOb(x,y,16))return[x,y]}
 return freeSpot(90)}
spawnWave=function(){
 const list=room.waves[room.wave++];room.waveT=.7;
 list.forEach((it,i)=>{const[x,y]=nearSpot();SQ.push({t:.6+i*.12,x,y,type:it.type,elite:it.elite})});
 if(room.waves.length>1&&room.type!='boss')toast('คลื่นที่ '+room.wave+'/'+room.waves.length,'');sfx('warn')};

/* ---------- transformation into the boss arena ---------- */
const MORPH_T=3.1;
const morphOK=()=>room&&room.type=='fight'&&!(typeof NET!='undefined'&&NET.on&&NET.role=='g');
function startMorph(){
 const z=room.z,nidx=run.idx+1,R2=190;
 room.state='morph';room.door=false;room.mt=0;room.R0=room.R;
 room.mf=mkFloor(z,R2,nidx*31+z*7+1);/* the same floor startRoom will build for the boss room */
 for(const o of room.ob)o.h0=o.h;for(const o of room.bp)o.h0=o.h;
 mMode=0;sfx('warn');shake=Math.max(shake,3);toast('สภาพแวดล้อมกำลังเปลี่ยน...','ลานต่อสู้ของบอสกำลังก่อตัว')}
function morphK(){return cl(room.mt/MORPH_T,0,1)}
function morphR(){const k=easeIO(cl((room.mt-.5)/2.1,0,1));return lerp(room.R0,190,k)}
function updMorph(dt){
 room.mt+=dt;const t=room.mt;shake=Math.max(shake,1+3.5*morphK());/* the ground rumbles harder as the arena forms */
 const sk=cl(t/1.3,0,1);for(const o of room.ob)o.h=o.h0*(1-sk*sk);room.ob=room.ob.filter(o=>o.h>.8);
 const bk=cl((t-.3)/1.6,0,1);for(const o of room.bp)o.h=o.h0*(1-bk*bk);/* the pillars around the old field sink too */
 if(Math.floor((t-dt)*2.2)!=Math.floor(t*2.2)){const r=morphR();ringFX(0,0,r,r*.2,ZN[room.z].c);sfx('zap');shake=Math.max(shake,2)}
 const r=morphR()-12;P.x=cl(P.x,-r,r);P.y=cl(P.y,-r,r);/* the closing edge herds the player inward */
 if(t>=MORPH_T)finishMorph()}
function finishMorph(){
 const px=P.x,py=P.y,cx=cam.x,cy=cam.y,lim=190-14;
 startRoom(run.idx+1);
 P.x=cl(px,-lim,lim);P.y=cl(py,-lim,lim);P.lx=P.x;P.ly=P.y;cam.x=cx;cam.y=cy;
 for(const o of room.bp){o.h1=o.h;o.h=0}room.riseT=gt;/* the arena's own pillars rise once the boss room exists */
 flashV=.45;flashC='#ffffff';shake=Math.max(shake,6);sfx('boom')}
const _updRoomS=updRoom;
updRoom=function(dt){if(room&&room.state=='morph'){updMorph(dt);return}return _updRoomS(dt)};
/* the closing edge and the arena floor fading in, drawn right after the old floor */
const _drawHazardsS=drawHazards;
drawHazards=function(){
 if(room&&room.riseT!=null){const k=easeIO(cl((gt-room.riseT)/1.1,0,1));for(const o of room.bp)if(o.h1!=null)o.h=o.h1*k;if(k>=1)room.riseT=null}
 if(room&&room.state=='morph'&&room.mf){
  const k=morphK(),r=morphR(),R0=room.R0+40,Z=ZN[room.z];
  const sq=s=>[pj(-s,-s),pj(s,-s),pj(s,s),pj(-s,s)];
  g.save();g.globalAlpha=Math.min(.9,k*1.4);g.fillStyle='#03040a';g.beginPath();
  for(const pts of [sq(R0),sq(r).reverse()]){pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()}
  g.fill('evenodd');g.restore();
  const fa=easeIO(cl((room.mt-.9)/1.9,0,1));if(fa>0){const F=room.mf,o=pj(0,0);g.globalAlpha=fa;g.drawImage(F.c,o[0]-F.ox,o[1]-F.oy);g.globalAlpha=1}
  g.globalAlpha=.6+.4*Math.sin(gt*14);outline(sq(r),Z.c);g.globalAlpha=1}
 return _drawHazardsS()};
const _drawPortalS=drawPortal;
drawPortal=function(){if(room&&room.state=='morph')return;return _drawPortalS()};

/* ---------- what the player sees: stages, not rooms ---------- */
const _updateHudRoomS=updateHudRoom;
updateHudRoom=function(){
 _updateHudRoomS();const K=KB[room.z],boss=room.type=='boss';
 $('zn').innerHTML='<small>ด่าน '+(room.z+1)+'/10'+(boss?' · บอส':'')+'</small>'+K.zn;
 let h='';for(let i=0;i<10;i++)h+='<span class="'+(i<room.z?'d':i==room.z?'c':'')+'"></span>';$('prog').innerHTML=h};
const stagesOf=n=>Math.floor((n||0)/2);
