/* ================= boss entrance inside the arena ================= */
/* Replaces the separate boss cutscene. Right after the field turns into the arena, the boss appears in the
   same room with its own entrance, the camera leans toward it, its name card shows on letterbox bars as
   before, and a short dialogue box carries its line. Then the fight starts.
   Entrances: rise (climbs out of the floor), boot (powers on like a screen), glitch (flickers into place),
   phase (fades in like a ghost), burrow (bursts out of the ground), drop (crashes down from above),
   descend (floats down), king (dark implosion, then a slow descent). */
const ENTRY=['rise','boot','glitch','rise','glitch','phase','burrow','drop','descend','king'];
const INTRO={emerge:2.2,card:1.5};
function introBosses(){return room.twins||[room.boss]}
startCine=function(z){
 cine={t:0,z,intro:1,style:ENTRY[z]||'rise',dur:99};mMode=0;
 for(const b of introBosses()){b.intro={k:0,t:0,style:cine.style};b.alt=(cine.style=='drop'||cine.style=='descend'||cine.style=='king')?220:b.hov}
 shake=Math.max(shake,4);sfx('warn');
 const b=room.boss,Z=ZN[z];
 if(cine.style=='rise'||cine.style=='burrow')vfx('groundSlam',b.x,b.y,0,{reach:70,palette:VP().blood});
 else if(cine.style=='boot')vfx('emp',b.x,b.y,0,{radius:46,palette:VP().cyber});
 else if(cine.style=='glitch'||cine.style=='phase')vfx('portal',b.x,b.y,0,{palette:VP().arcane||VP().cyber});
 else if(cine.style=='king')vfx('implosion',b.x,b.y,40,{palette:VP().blood});
 else vfx('portal',b.x,b.y,0,{palette:VP().cyber})};
const easeOutBack=k=>{const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2)};
updCine=function(dt){
 if(!cine||!cine.intro)return;
 cine.t+=dt;const t=cine.t,st=cine.style,k=cl(t/INTRO.emerge,0,1),b=room.boss;
 vfxUpd(dt);/* the game's update skips effects while a cine runs */
 for(const bb of introBosses()){bb.t+=dt;const I=bb.intro;if(!I)continue;I.t=t;I.k=k;
  if(st=='drop'){const e=cl(t/1.1,0,1);bb.alt=lerp(220,bb.hov,e*e)}
  else if(st=='descend'||st=='king'){const e=easeIO(cl((t-(st=='king'?.5:0))/1.8,0,1));bb.alt=lerp(220,bb.hov,e)}
  else bb.alt=bb.hov}
 cam.x+=(lerp(P.x,b.x,.6)-cam.x)*Math.min(1,dt*3);cam.y+=(lerp(P.y,b.y,.6)-cam.y)*Math.min(1,dt*3);
 if(t<INTRO.emerge)shake=Math.max(shake,1.5+2.5*k);
 if(Math.floor((t-dt)*6)!=Math.floor(t*6)&&t<INTRO.emerge){
  if(st=='rise'||st=='burrow')puff(b.x+rnd(-b.r,b.r),b.y+rnd(-b.r,b.r),4,'#888');
  if(st=='glitch'||st=='boot')sfx('zap')}
 if(st=='drop'&&!cine.landed&&t>=1.1){cine.landed=1;shake=12;sfx('boom');flashV=.3;flashC='#fff';vfx('groundSlam',b.x,b.y,0,{reach:90});puff(b.x,b.y,14,'#aaa')}
 if(st=='burrow'&&!cine.landed&&t>=1.3){cine.landed=1;shake=10;sfx('boom');quakeRing(b)}
 if(st=='king'&&!cine.landed&&t>=.4){cine.landed=1;vfx('darkExp',b.x,b.y,60);sfx('boom');shake=10}
 if(!cine.card&&t>=INTRO.emerge){cine.card=1;for(const bb of introBosses())bb.intro=null;sfx('roar');shake=10;flashV=.25;flashC='#ff2a4a';introCard()}
 if(cine.card&&!cine.talk&&t>=INTRO.emerge+INTRO.card){cine.talk=1;introTalk()}};
function quakeRing(b){ringFX(b.x,b.y,4,70,'#fff');vfx('groundSlam',b.x,b.y,0,{reach:80})}
/* the name card sits high so the dialogue box below never covers it */
function introCard(){
 const K=KB[cine.z],el=$('cine');el.hidden=false;
 el.innerHTML='<div class="bar1"></div><div class="bar2"></div><div class="ct" style="top:17%;bottom:auto"><small>'+K.ee+'</small><h2>'+K.bn.toUpperCase()+'</h2><h3>'+K.th+' · '+K.te+'</h3><p><b>⚠</b> '+K.s+'</p></div>'}
function introTalk(){
 const K=KB[cine.z];modal='dlg';
 dlgOpen([{who:'boss',name:K.bn,text:K.b},{who:'boss',name:K.bn,text:'จุดอ่อน: '+K.weak}],'บอสปรากฏตัว',()=>{hideOv();modal=null;for(const k in held)held[k]=false;endCine()})}
/* entrance look: drawn around the boss's feet */
const _drawBossI=drawBoss;
drawBoss=function(b){
 const I=b.intro;if(!I)return _drawBossI(b);
 const k=I.k,t=I.t,x=Math.round(b.x),y=Math.round(b.y);let sx=1,sy=1,a=1,dx=0;
 if(I.style=='rise'){const e=easeOutBack(k);sy=Math.max(.05,e);sx=1+(1-k)*.25;a=Math.min(1,k*2.5)}
 else if(I.style=='burrow'){const e=cl((t-1.3)/.6,0,1);sy=t<1.3?.0:easeOutBack(e);sx=1+(1-e)*.3;a=t<1.3?0:1}
 else if(I.style=='boot'){sy=k<.45?.06:Math.min(1,.06+(k-.45)/.25);sx=k<.45?Math.min(1,k/.3):1;a=(Math.floor(t*20)%3||k>.8)?1:.4}
 else if(I.style=='glitch'){a=(R()<k*1.1)?1:.15;dx=Math.round((R()-.5)*14*(1-k))}
 else if(I.style=='phase'){a=k*(.55+.45*Math.sin(t*26))}
 else a=Math.min(1,k*1.6);
 if(a<=0||sy<=0)return;
 const ga=g.globalAlpha;g.save();g.globalAlpha=ga*cl(a,0,1);g.translate(x+dx,y);g.scale(sx,sy);g.translate(-x,-y);
 try{_drawBossI(b)}finally{g.restore();g.globalAlpha=ga}};
