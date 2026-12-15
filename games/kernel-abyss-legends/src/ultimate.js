/* ================= R: ultimate skills ================= */
/* R is now each hero's ultimate: a long cooldown (30 s) for an 8 s buff. The repair kit moved to H.
   Patch, Hotfix Overdrive: +40% move speed, and every swing throws a small ring of blade waves
   (no extra damage). Daemon, Fork Frenzy: +50% attack speed and every stab is a big stab.
   Root, Root Access: grows bigger, walks 25% slower, deals 30% more damage, takes 10% less, and
   slams the ground every 3rd blow. The R button shows the hero's face and burns while the buff is on. */
const ULT={cd:30,dur:8};
(()=>{const set=(id,ul)=>{const c=CH.find(c=>c.id==id);if(c)c.ul=ul};
 set('patch',{n:'Hotfix Overdrive',ic:'wave',th:'8 วิ · วิ่งเร็ว +40% ฟันทุกครั้งปล่อยคลื่นวงเล็ก (ดาเมจไม่เพิ่ม) · คูลดาวน์ 30 วิ',cd:ULT.cd,col:'#35e0ff'});
 set('daemon',{n:'Fork Frenzy',ic:'bolt',th:'8 วิ · ความเร็วโจมตี +50% แทงทุกครั้งเป็นแทงใหญ่ · คูลดาวน์ 30 วิ',cd:ULT.cd,col:'#ff4d8d'});
 set('root',{n:'Root Access',ic:'slam',th:'8 วิ · ตัวใหญ่ขึ้น เดินช้าลง 25% ดาเมจ +30% รับดาเมจ -10% ทุบพื้นทุก 3 ครั้ง · คูลดาวน์ 30 วิ',cd:ULT.cd,col:'#ffb02e'})})();
const ultOn=()=>P&&P.ulT>0;
/* the buff is applied on top of the normal stats, so relic picks during it keep it */
const _recalcU=recalc;
recalc=function(){const r=_recalcU();if(ultOn()){const id=CH[P.ci].id;
  if(id=='patch')ST.mv*=1.4;
  else if(id=='daemon')ST.asp*=1.5;
  else if(id=='root'){ST.mv*=.75;ST.atk*=1.3;ST.dr=Math.min(.6,ST.dr+.1)}}
 return r};
function startUlt(){
 const C=CH[P.ci];P.ulT=ULT.dur;P.ulCd=C.ul.cd;recalc();
 sfx('skill');tone(330,.35,'sawtooth',.05,500);shake=Math.max(shake,4);flashV=.2;flashC=C.ul.col;
 ringFX(P.x,P.y,6,70,C.ul.col);num(P.x,P.y,56,C.ul.n.toUpperCase(),'crit');
 try{vfxFollow('heal',P,0,{palette:SLASH_PAL[C.id]||undefined})}catch(e){}}
const _updPlayerU=updPlayer;
updPlayer=function(dt){
 if(P&&!P.dead){
  if(P.ulCd>0&&!(P.ulT>0))P.ulCd=Math.max(0,P.ulCd-dt);
  if(hit.UL&&CH[P.ci].ul&&!(P.ulT>0)&&!(P.ulCd>0))startUlt()}
 const r=_updPlayerU(dt);
 if(P&&P.ulT>0){P.ulT-=dt;
  if(Math.floor(gt*14)%3==0)PT.push({x:P.x+rnd(-8,8),y:P.y+rnd(-8,8),z:rnd(2,20),vx:0,vy:0,vz:rnd(20,50),l:.4,t:0,c:CH[P.ci].ul.col,s:2,gr:0});
  if(P.ulT<=0){P.ulT=0;recalc();num(P.x,P.y,46,'END','info')}}
 return r};
/* Root looks bigger while Root Access is on */
const _drawPlayerU=drawPlayer;
drawPlayer=function(){
 if(!(ultOn()&&CH[P.ci].id=='root'))return _drawPlayerU();
 const q=pj(P.x,P.y,P.alt||0);g.save();g.translate(q[0],q[1]);g.scale(1.35,1.35);g.translate(-q[0],-q[1]);try{_drawPlayerU()}finally{g.restore()}};
/* the R button: the hero's face instead of an icon, and flames around it while the ultimate is on */
/* framed in the hero's colour like the other skill icons */
function ultFace(ci){
 const c=document.createElement('canvas');c.width=c.height=18;const x=c.getContext('2d'),G=g,col=CH[ci].col;x.imageSmoothingEnabled=false;
 x.fillStyle='#0b1124';x.fillRect(0,0,18,18);g=x;FL=null;try{drawHero(ci,9,31,1,{m:'idle',t:.2})}finally{g=G}
 x.fillStyle=col;x.fillRect(0,0,18,1);x.fillRect(0,17,18,1);x.fillRect(0,0,1,18);x.fillRect(17,0,1,18);
 return c.toDataURL()}
const _buildHudU=buildHud;
buildHud=function(){const r=_buildHudU();try{const s=SL.UL;if(s){const im=s.el.querySelector('img');if(im){im.src=ultFace(P.ci);im.style.imageRendering='pixelated'}s.el.style.setProperty('--uc',CH[P.ci].col);const f=document.getElementById('ultfire');if(f)f.remove()}}catch(e){}return r};
const _hudUpdateU=hudUpdate;
/* flame tongues behind the button in the hero's colour: a layer sized to the button, tongues along the top and up the sides */
function ultFlames(on){
 let f=document.getElementById('ultfire');const s=SL.UL;
 if(!on||!s){if(f)f.hidden=true;return}
 if(!f){f=document.createElement('div');f.id='ultfire';f.style.setProperty('--uc',CH[P.ci].col);
  const T=[[8,0,.9],[26,0,1.25],[44,0,1],[62,0,1.3],[80,0,.95],[96,0,.8],[2,40,.75],[-4,70,.6],[98,40,.75],[104,70,.6]];
  f.innerHTML=T.map((t,i)=>'<i style="left:'+t[0]+'%;top:'+t[1]+'%;--h:'+t[2]+';animation-delay:-'+(i*.07).toFixed(2)+'s"></i>').join('');$('sk').appendChild(f)}
 const el=s.el;f.hidden=false;f.style.left=el.offsetLeft+'px';f.style.top=el.offsetTop+'px';f.style.width=el.offsetWidth+'px';f.style.height=el.offsetHeight+'px'}
hudUpdate=function(){const r=_hudUpdateU();const s=SL.UL;if(s){const on=ultOn();if(s.on!==on){s.on=on;s.el.classList.toggle('ult-on',on)}ultFlames(on)}return r};
