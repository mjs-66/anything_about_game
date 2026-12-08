/* ================= new basic-attack combos ================= */
/* Patch: slash left, right, left, then one full spin that hits all around.
   Daemon: stabs instead of slashes, with more reach and a narrow cone. Every 12 stabs charge a big stab:
   the next attack lunges forward a little, reaches further and hits much harder.
   Root: hammer swings alternating left and right; the 6th blow slams the ground and sends a short
   shockwave forward. */
const STABS_TO_CHARGE=12;
(()=>{const P_=CH.find(c=>c.id=='patch'),D=CH.find(c=>c.id=='daemon'),R_=CH.find(c=>c.id=='root');
 if(P_)P_.st=[
  {d:.26,h0:.22,h1:.5,w:34,h:26,ox:2,dm:1,kb:70,lg:55,a0:-105,a1:45,r:21},
  {d:.26,h0:.22,h1:.5,w:34,h:26,ox:2,dm:1.05,kb:70,lg:55,a0:55,a1:-85,r:21},
  {d:.26,h0:.22,h1:.5,w:34,h:26,ox:2,dm:1.1,kb:80,lg:55,a0:-105,a1:45,r:22},
  {d:.42,h0:.24,h1:.64,w:46,h:36,ox:2,dm:1.75,kb:190,lg:18,a0:-180,a1:180,r:30,big:1,spin:1}];
 if(D)D.st=[
  {d:.2,h0:.24,h1:.58,w:30,h:16,ox:2,dm:.62,kb:35,lg:75,a0:6,a1:-4,r:27,cone:.42,thrust:1},
  {d:.2,h0:.24,h1:.58,w:30,h:16,ox:2,dm:.62,kb:35,lg:75,a0:-4,a1:6,r:27,cone:.42,thrust:1},
  {d:.38,h0:.3,h1:.64,w:46,h:22,ox:4,dm:2.6,kb:210,lg:170,a0:2,a1:-2,r:44,cone:.5,big:1,thrust:1}];
 if(R_)R_.st=[
  {d:.46,h0:.35,h1:.58,w:42,h:34,ox:2,dm:1.6,kb:180,lg:35,a0:-145,a1:70,r:32},
  {d:.46,h0:.35,h1:.58,w:42,h:34,ox:2,dm:1.6,kb:180,lg:35,a0:70,a1:-130,r:32},
  {d:.46,h0:.35,h1:.58,w:42,h:34,ox:2,dm:1.7,kb:190,lg:35,a0:-145,a1:70,r:32},
  {d:.46,h0:.35,h1:.58,w:42,h:34,ox:2,dm:1.7,kb:190,lg:35,a0:70,a1:-130,r:32},
  {d:.46,h0:.35,h1:.58,w:42,h:34,ox:2,dm:1.8,kb:200,lg:35,a0:-145,a1:70,r:33},
  {d:.7,h0:.42,h1:.62,w:54,h:40,ox:4,dm:3,kb:300,lg:20,a0:-160,a1:85,r:36,big:1,quake:1,slam:1}];
 if(D)D.role+=' · แทงครบ 12 ครั้งได้แทงใหญ่'})();
const _startAtkC=startAtk;
startAtk=function(step){
 const id=P&&CH[P.ci]?CH[P.ci].id:'';
 if(id=='daemon'){
  if((P.stab|0)>=STABS_TO_CHARGE){step=2;P.stab=0}else{step=step%2;P.stab=(P.stab|0)+1;if(P.stab==STABS_TO_CHARGE){num(P.x,P.y,52,'CHARGED','crit');sfx('coin')}}}
 P.slamDone=0;return _startAtkC(step)};
/* Root's 6th blow: when the hammer lands, a short shockwave runs forward */
function rootSlam(){
 const a=Math.atan2(P.ay,P.ax),x=P.x+P.ax*22,y=P.y+P.ay*22;
 for(const o of[-.22,0,.22])pshot({x:P.x+Math.cos(a+o)*16,y:P.y+Math.sin(a+o)*16,alt:0,vx:Math.cos(a+o)*215,vy:Math.sin(a+o)*215,r:11,mult:1.35,life:.42,kind:'shock',pierce:99,col:'#ffb02e',kb:240});
 aoe(x,y,30,1.2,220);vfx('groundSlam',x,y,0,{reach:62,palette:VP().gold});shake=Math.max(shake,6);sfx('boom')}
const _updPlayerC=updPlayer;
updPlayer=function(dt){const r=_updPlayerC(dt);
 if(P&&P.st=='atk'&&P.cfg&&P.cfg.slam&&P.swung&&!P.slamDone){P.slamDone=1;rootSlam()}
 return r};
/* the swing trail: a full ring for the spin, a straight stab for thrusts */
const _silArcC=silArc;
silArc=function(id,a,x,y,F){
 const S=_silArcC(id,a,x,y,F),cf=a.cf;if(!S||!cf)return S;
 const dir=a.dir!=null?a.dir:(F>0?-.35:Math.PI/2+.35);
 if(cf.spin){const rev=(a.step%2==1);S.s0=dir;S.s1=dir+(rev?-1:1)*Math.PI*2}
 if(cf.thrust){S.thrust=1;S.s0=S.s1=dir;S.R=lerp(S.R*.35,S.R,S.lead);const q=S.pt(dir,S.R);S.lx=q[0];S.ly=q[1]}
 return S};
const _silArcDrawC=silArcDraw;
silArcDraw=function(id,C,S){
 if(!S.thrust)return _silArcDrawC(id,C,S);
 if(S.alpha<=0||S.lead<=0)return;g.globalAlpha=S.alpha;
 const th=S.s0,w=S.big?2:1;
 for(let r=4;r<=S.R;r+=.8){const q=S.pt(th,r),tail=(S.R-r)/S.R;g.fillStyle=r>S.R-3?'#fff':tail<.5?WHT:C.acc;
  g.fillRect(Math.round(q[0]),Math.round(q[1])-(w>1?1:0),tail<.6?2:1,w)}
 const t=S.pt(th,S.R);g.fillStyle='#fff';g.fillRect(Math.round(t[0])-1,Math.round(t[1])-1,3,3);g.fillStyle=C.acc;
 for(let i=0;i<(S.big?6:3);i++){const q=S.pt(th+(i-1.5)*.25,S.R+3+i);g.fillRect(Math.round(q[0]),Math.round(q[1]),1,1)}
 g.globalAlpha=1};
