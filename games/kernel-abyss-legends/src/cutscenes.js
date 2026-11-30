/* ================= cutscenes ================= */
let CS=null,csSkip=0;
const ease=k=>k<0?0:k>1?1:k*k*(3-2*k);
const seg=(t,a,b)=>cl((t-a)/(b-a),0,1);
function say(en,o){try{if(muted||!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(en);u.lang='en-US';u.rate=(o&&o.rate)||.92;u.pitch=(o&&o.pitch!=null)?o.pitch:.8;u.volume=1;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function csTitle(html,cls){const el=$('cst');el.className=cls||'';el.innerHTML=html;void el.offsetWidth;el.classList.add('on')}
function csSub(th,en){const el=$('csub');if(!th){el.classList.remove('on');return}el.innerHTML='<b>'+th+'</b>'+(en?'<small>'+en+'</small>':'');el.classList.add('on')}
function playCS(def){
 hideOv();modal=null;csSkip=0;CS=Object.assign({t:0,ev:[],skipAt:.6,P:[]},def);CS.ev.sort((a,b)=>a[0]-b[0]);
 $('cs').hidden=false;$('cst').className='';$('cst').innerHTML='';csSub(null);CS.hudWas=$('hud').hidden;$('hud').hidden=true;$('tip').hidden=true;ac();musOn=false}
function endCS(){
 const c=CS;if(!c)return;CS=null;try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}
 $('cs').hidden=true;$('cst').innerHTML='';csSub(null);$('hud').hidden=c.hudWas;musOn=true;if(c.onEnd)c.onEnd()}
function csUpd(dt){
 const c=CS,want=csSkip||hit.A||hit.S1||hit.DS,holding=c.hold!=null&&!c.rel;
 // a scene with a hold point stops there until the player presses a button; skipping jumps to the hold
 if(holding){if(c.t>=c.hold){c.holdT=(c.holdT||0)+dt;if(want&&c.holdT>.5){c.rel=1;sfx('ui');const g2=$('cst').querySelector('.go');if(g2)g2.remove()}}else if(want&&c.t>c.skipAt)c.t=c.hold-.001}
 if(!(c.hold!=null&&!c.rel&&c.t>=c.hold))c.t+=dt;for(const e of c.ev)if(!e[2]&&c.t>=e[0]){e[2]=1;e[1]()}
 for(const p of c.P){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.g||0)*dt}c.P=c.P.filter(p=>p.t<p.l);if(c.P.length>700)c.P.splice(0,c.P.length-700);
 if(c.upd)c.upd(dt,c.t);
 if(c.t>=c.dur||(c.hold==null&&want&&c.t>c.skipAt))endCS();csSkip=0}
function csP(x,y,vx,vy,l,c,s,g){CS.P.push({x,y,vx,vy,l,t:0,c,s:s||2,g:g||0})}
function csDrawP(){for(const p of CS.P){g.globalAlpha=Math.max(0,1-p.t/p.l);g.fillStyle=p.c;g.fillRect(Math.round(p.x),Math.round(p.y),p.s,p.s)}g.globalAlpha=1}
function bars(k){const h=Math.round(30*k);g.fillStyle='#000';g.fillRect(0,0,W,h);g.fillRect(0,H-h,W,h)}
function bigHero(ci,x,y,s,a,f){g.save();g.translate(Math.round(x),Math.round(y));g.scale(s,s);drawHero(ci,0,0,f||1,a);g.restore()}
function bigBoss(z,x,y,s,o){const b=Object.assign({boss:1,z,x:0,y:0,face:-1,t:gt,fl:0,form:Math.floor(gt*1.5)%3,trail:[],h:BD[z].h,w:BD[z].w},o||{});g.save();g.translate(Math.round(x),Math.round(y));g.scale(s,s);drawBoss(b);g.restore()}
function glow(x,y,r,c,a){const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=a==null?1:a;g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1}
const GLY='01ABCDEF<>/#$%&*{}[]=+';
function codeRain(t,red,dens,sp){g.font='bold 8px monospace';g.textAlign='center';g.textBaseline='middle';const cols=Math.floor(W/10);
 for(let i=0;i<cols;i++){if(((i*73)%100)/100>dens)continue;const r=((i*37)%100)/100<red,head=((t*(sp||90)*(.6+((i*13)%10)/10)+i*53)%(H+90))-30;
  for(let k=0;k<12;k++){const y=head-k*9;if(y<-8||y>H+8)continue;g.globalAlpha=(1-k/12)*(k?.75:1);g.fillStyle=k==0?'#fff':r?'#ff2a4a':'#35e0ff';g.fillText(GLY[(i*7+k*3+Math.floor(t*12))%GLY.length],i*10+5,Math.round(y))}}g.globalAlpha=1}
function glitch(n,amt){for(let i=0;i<n;i++){const y=ri(0,H-8),h=ri(2,10),dx=ri(-amt,amt);g.drawImage(cv,0,y,W,h,dx,y,W,h)}if(amt>4){g.globalAlpha=.25;g.fillStyle=R()<.5?'#ff2a4a':'#35e0ff';g.fillRect(0,ri(0,H),W,ri(1,4));g.globalAlpha=1}}
function tower(x,base,w,h,col,ang,lit){g.save();g.translate(x,base);g.rotate(ang||0);g.fillStyle='#070912';g.fillRect(-w/2,-h,w,h);g.fillStyle=col;g.globalAlpha=.8;g.fillRect(-w/2,-h,w,2);for(let j=8;j<h-6;j+=7){g.globalAlpha=lit?.5+.4*Math.sin(gt*4+j):.25+.5*((j*7)%3==0&&Math.floor(gt*6)%2);g.fillRect(-w/2+3,-h+j,w-6,2)}g.globalAlpha=1;g.restore()}
function core(x,y,r,col,inv){glow(x,y,r*2.4,col,.55);disc(x,y,r,'#060814');for(let i=0;i<3;i++){g.globalAlpha=.8;ringpx(x,y,r-3-i*6,col,i==0?2:1);g.globalAlpha=1}
 for(let i=0;i<10;i++){const a=gt*.8+i/10*6.283;px(x+Math.cos(a)*(r-6)-1,y+Math.sin(a)*(r-6)-1,3,3,col)}disc(x,y,Math.max(3,r*.32+Math.sin(gt*6)*2),'#fff');if(inv){g.globalAlpha=.35+.25*Math.sin(gt*20);disc(x,y,r*.55,'#ff2a4a');g.globalAlpha=1}}
function warnLights(t){if(Math.floor(t*3)%2)return;g.globalAlpha=.22;g.fillStyle='#ff1a2e';g.fillRect(0,0,W,H);g.globalAlpha=.9;for(const x of[30,W-30]){disc(x,20,6,'#ff1a2e');glow(x,20,40,'#ff1a2e',.6)}g.globalAlpha=1}

/* ---- scene 1: opening ---- */
function openingCS(onEnd){
 const ci=selCh,T=[];for(let i=0;i<9;i++)T.push({x:20+i*55+rnd(-8,8),w:24+ri(0,16),h:90+ri(0,90),fall:rnd(-1,1)>0?1:-1,at:9+i*.35+rnd(0,.6)});
 const files=[];for(let i=0;i<14;i++)files.push({x:rnd(10,W-10),y:rnd(H*.3,H+60),v:rnd(10,30),r:rnd(-.5,.5)});
 const ev=[
  [.3,()=>sfx('ui')],[1.4,()=>sfx('zap')],[4.6,()=>{sfx('bad');shake=4}],[6,()=>sfx('warn')],[7,()=>sfx('warn')],[8.6,()=>{sfx('boom');shake=8}],
  [12.4,()=>csTitle('<h2 class="red gl">KERNEL SYSTEM: CRITICAL FAILURE</h2>','top')],[13.6,()=>sfx('roar')],
  [15.4,()=>csTitle('<h2 class="red gl">KERNEL SYSTEM: CRITICAL FAILURE</h2><h3>⚠ 10 THREATS DETECTED</h3>','top')],
  [19.2,()=>{csTitle('','');csSub('ระบบเคอร์เนลกำลังถูกโจมตี ภัยคุกคามอันตราย 10 ชนิดบุกรุกเข้ามาในระบบ คุณคือความหวังสุดท้ายของเรา','"The Kernel System is under attack. Ten dangerous threats have invaded the system. You are our last hope."');say('The Kernel System is under attack. Ten dangerous threats have invaded the system. You are our last hope.',{pitch:.7,rate:.9})}],
  [26.2,()=>{sfx('skill');csSub(null)}],[28.6,()=>{sfx('boom');shake=10}],
  [30.4,()=>{csTitle('<h1 class="gl">KERNEL<br>ABYSS</h1><p>DEBUGGER PROTOCOL</p>','logo');sfx('good')}]];
 for(let i=0;i<10;i++)ev.push([13.6+i*.18,()=>{sfx('hit')}]);
 return{dur:35,ev,onEnd,skipAt:.4,
  upd(dt,t){
   if(t>8.5&&t<13){for(let i=0;i<3;i++)csP(rnd(0,W),H+2,rnd(-8,8),rnd(-30,-10),rnd(1,2.5),'#000',ri(3,6))}
   if(t>28.6&&t<29.2){for(let i=0;i<20;i++){const a=R()*6.283,v=rnd(60,260);csP(360,150,Math.cos(a)*v,Math.sin(a)*v,rnd(.4,1),R()<.5?'#35e0ff':'#ff2a4a',ri(2,4))}}},
  draw(){const t=CS.t;g.fillStyle='#000';g.fillRect(0,0,W,H);
   if(t<1.4){if(Math.floor(t*4)%2){g.fillStyle='#35e0ff';g.fillRect(24,H/2,6,10)}g.font='8px "Press Start 2P",monospace';g.textAlign='left';g.fillStyle='#35e0ff';if(t>.6)g.fillText('BOOT KERNEL v4.0.96 ...',36,H/2+6);return}
   if(t<12.2){
    const red=seg(t,4.6,8.6);codeRain(t,red,seg(t,1.4,3.5)*.95+.05,90+red*120);
    if(t>8.6){const k=seg(t,8.6,11.5);for(const T_ of T){const fk=ease(seg(t,T_.at,T_.at+1.6));tower(T_.x,H+4+fk*60,T_.w,T_.h,'#ff2a4a',fk*T_.fall*1.2,0)}
     g.font='bold 10px monospace';for(const f of files){const y=f.y-(t-8.6)*f.v;px(f.x-5,y-6,10,13,'#3a0c1c');px(f.x-4,y-5,8,11,'#ffd0da');px(f.x-2,y-1,4,2,'#ff2a4a')}
     g.globalAlpha=.85;g.fillStyle='#000';for(let x=0;x<W;x+=8){const hh=k*90*(.6+.4*Math.sin(x*.13+t*3));g.fillRect(x,H-hh,8,hh)}g.globalAlpha=1}
    if(t>4.6)warnLights(t);if(t>4.6)glitch(Math.floor(4+red*10),Math.round(2+red*12));csDrawP();bars(seg(t,8,9));return}
   if(t<18.6){const k=ease(seg(t,12.2,18.4)),cx=W/2,cy=H/2+10;g.fillStyle='#04050c';g.fillRect(0,0,W,H);codeRain(t,1,.35,60);
    core(cx,cy,34+Math.sin(t*5)*2,'#35e0ff',1);
    for(let i=0;i<10;i++){const st=13.6+i*.18;if(t<st)continue;const a=-Math.PI/2+i/10*6.283+t*.15,rad=lerp(150,72,k),x=cx+Math.cos(a)*rad*1.35,y=cy+Math.sin(a)*rad*.8+16;
     g.globalAlpha=seg(t,st,st+.4);bigBoss(i,x,y,.62,{face:x<cx?1:-1,p2:1});g.globalAlpha=1;if(R()<.3)lnpx(x,y-12,cx,cy,'#ff2a4a',1)}
    glitch(3,3);csDrawP();bars(1);return}
   if(t<26.2){const k=ease(seg(t,18.6,23)),s=lerp(1.2,4,k);g.fillStyle='#03040b';g.fillRect(0,0,W,H);codeRain(t*.5,0,.4,40);
    glow(W/2,H*.62,160,'#123a6a',.8);g.fillStyle='#070b18';g.fillRect(0,H*.78,W,H);for(let x=-((t*30)%24);x<W;x+=24){g.fillStyle='#35e0ff';g.globalAlpha=.25;g.fillRect(x,H*.78,1,H)}g.globalAlpha=1;
    const raise=t>24.2,a=raise?{m:'atk',t,step:CH[ci].st.length-1,cf:CH[ci].st[CH[ci].st.length-1],p:Math.min(.48,seg(t,24.2,25))}:{m:'idle',t};
    glow(W/2,H*.78-14*s,26*s,'#35e0ff',.35);bigHero(ci,W/2,H*.78+ (s-1)*8,s,a,1);
    if(raise){glow(W/2+20*s/2,H*.5,60,'#35e0ff',.5*seg(t,24.4,25.2))}bars(1);return}
   if(t<30.4){const k=seg(t,26.2,29),px_=lerp(140,300,ease(k)),pr=ease(seg(t,26.6,28.6))*70;g.fillStyle='#03040b';g.fillRect(0,0,W,H);
    g.fillStyle='#070b18';g.fillRect(0,H*.72,W,H);glow(380,140,pr*2.2,'#35e0ff',.7);glow(380,140,pr*1.4,'#ff2a4a',.4);
    for(let i=0;i<4;i++){g.globalAlpha=.8;ringpx(380,140,Math.max(2,pr-i*9+Math.sin(t*9+i)*3),i%2?'#ff2a4a':'#35e0ff',2)}g.globalAlpha=1;disc(380,140,Math.max(2,pr*.55),'#e6fbff');
    bigHero(ci,px_,H*.72,2.4,{m:'run',t},1);csDrawP();if(t>28.6&&t<29.4){g.globalAlpha=1-seg(t,28.6,29.4);g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalAlpha=1}bars(1);return}
   g.fillStyle='#000';g.fillRect(0,0,W,H);codeRain(t*.4,0,.25,30);glow(W/2,H/2,180,'#0d2a4a',.7);if(R()<.15)glitch(3,6)}}}

/* ---- scene 2: boss introduction ---- */
const BOSS_LINE='You cannot defeat me. This system belongs to me!';
function bossCS(z,onEnd){
 const K=KB[z],ci=P.ci,Z=ZN[z],sym=[];for(let i=0;i<26;i++)sym.push({x:rnd(0,W),y:rnd(H*.72,H),c:GLY[ri(0,GLY.length-1)]});
 const ev=[[.1,()=>sfx('door')],[.9,()=>{sfx('boom');shake=6}],[1.2,()=>sfx('warn')],[1.5,()=>sfx('warn')],[1.8,()=>sfx('warn')],[2.1,()=>sfx('warn')],
  [2.4,()=>sfx('roar')],[4.4,()=>{sfx('roar');sfx('boom');shake=12;CS.sw=0}],
  [4.6,()=>{csSub('"'+K.b+'"','"'+BOSS_LINE+'"');say(BOSS_LINE,{pitch:.05,rate:.78})}],
  [5.6,()=>csSub(null)],[5.6,()=>csTitle('<small>'+K.ee+'</small><h2>'+K.bn.toUpperCase()+'</h2><h3>'+K.th+' · '+K.te+'</h3><p class="warn">⚠ '+K.s+'</p><p>จุดอ่อน: '+K.weak+'</p><p class="go">กด Enter / J หรือแตะจอ เพื่อเริ่มต่อสู้ ▶</p>','boss')],
  [7.6,()=>{csTitle('','');csSub(null);sfx('dash')}]];
 return{dur:8.6,hold:6.4,ev,onEnd,skipAt:1.2,sw:-1,
  upd(dt,t){if(t>2.4&&t<4.6){for(let i=0;i<2;i++)csP(W/2+rnd(-60,60),H*.75,rnd(-20,20),rnd(-40,-15),rnd(1,2),R()<.6?'#111':'#2a0a10',ri(4,8));if(R()<.5)csP(W/2+rnd(-50,50),rnd(60,200),rnd(-10,10),rnd(-30,-5),rnd(.4,.9),'#ff2a4a',2)}if(CS.sw>=0)CS.sw+=dt},
  draw(){const t=CS.t,fy=Math.round(H*.74);g.fillStyle=mix(Z.s0,'#000000',.4);g.fillRect(0,0,W,H);
   const lights=4-Math.min(4,Math.floor(seg(t,1.1,2.3)*4.01));for(let i=0;i<4;i++){const x=70+i*113;if(i<lights){glow(x,0,90,Z.c,.35);g.globalAlpha=.12;g.fillStyle=Z.c;g.beginPath();g.moveTo(x-6,0);g.lineTo(x+6,0);g.lineTo(x+40,fy);g.lineTo(x-40,fy);g.fill();g.globalAlpha=1}px(x-6,0,12,4,i<lights?'#fff':'#222')}
   g.fillStyle=mix(Z.f,'#000000',.3);g.fillRect(0,fy,W,H-fy);g.font='bold 9px monospace';g.textAlign='center';for(const s of sym){g.globalAlpha=.35+.3*Math.sin(gt*4+s.x);g.fillStyle=R()<.02?'#fff':'#ff2a4a';g.fillText(s.c,s.x,s.y)}g.globalAlpha=1;
   if(t<4.4){const hx=lerp(-20,110,ease(seg(t,0,.9)));
    if(t>2.4){const k=ease(seg(t,2.4,4.4)),s=4.2,by=lerp(fy+120,fy+30+BD[z].h*s*.55,k);g.globalAlpha=seg(t,2.4,3.4);bigBoss(z,W/2,by,s,{face:-1,p2:1,tel:0,cast:1});g.globalAlpha=1;
     g.globalAlpha=.55*(1-seg(t,3,4.4));g.fillStyle='#000';g.fillRect(0,0,W,H);g.globalAlpha=1}
    bigHero(ci,hx,fy,1.6,{m:t<.9?'run':'idle',t},1);
    if(t>.9&&t<2.4&&Math.floor(t*10)%2)glitch(3,4)}
   else if(t<5.6){const s=3.2;bigBoss(z,W/2+40,fy-8,s,{face:-1,p2:1,cast:1,tel:1});const r=(t-4.4)*420;g.globalAlpha=Math.max(0,1-(t-4.4));ringpx(W/2+40,fy-40,r,'#ff2a4a',3);ringpx(W/2+40,fy-40,r*.8,'#fff',2);g.globalAlpha=.25*Math.max(0,1-(t-4.4)*1.5);g.fillStyle='#ff2a4a';g.fillRect(0,0,W,H);g.globalAlpha=1;bigHero(ci,70,fy,1.6,{m:'hurt',t},1)}
   else if(t<7.6){glow(150,fy-40,120,'#35e0ff',.35);bigHero(ci,150,fy+4,3.4,{m:'idle',t},1);g.globalAlpha=.5;bigBoss(z,W-70,fy,1.6,{face:-1,p2:1});g.globalAlpha=1}
   else{const k=seg(t,7.6,8.5),s=lerp(2,11,k*k);bigBoss(z,W/2,fy+lerp(0,BD[z].h*s*.45,k),s,{face:-1,p2:1,cast:1,hurt:1});if(k>.75){g.globalAlpha=(k-.75)*4;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalAlpha=1}}
   csDrawP();bars(1)}}}

/* ---- scene 3: ending ---- */
function endingCS(onEnd){
 const ci=P.ci,T=[];for(let i=0;i<8;i++)T.push({x:28+i*62,w:26+ri(0,12),h:80+ri(0,80)});
 const ev=[[.2,()=>{sfx('boom');shake=10}],[1.2,()=>sfx('kill')],[2,()=>sfx('kill')],[3,()=>{sfx('door');sfx('good')}],
  [5,()=>{csSub('ภัยคุกคามทั้ง 10 ชนิดถูกกำจัดแล้ว ระบบเคอร์เนลกลับมาเป็นปกติ','"All ten threats have been eliminated. The Kernel System has been restored."');say('All ten threats have been eliminated. The Kernel System has been restored.',{pitch:.8})}],
  [10.6,()=>{csSub(null);sfx('bad');shake=8;csTitle('<h2 class="red gl">⚠ PLAYER CONNECTION UNSTABLE</h2>','top')}],
  [12,()=>{csSub('คำเตือน... ไม่พบเส้นทางออก ผู้เล่นยังเชื่อมต่ออยู่ในระบบ','"Warning... Exit route not found. Player is still connected."');say('Warning... Exit route not found. Player is still connected.',{pitch:.6,rate:.85})}],
  [15.6,()=>{csTitle('','');sfx('door')}],[19.6,()=>{sfx('jump')}],[20.4,()=>{csSub(null);sfx('boom')}],
  [24.6,()=>{sfx('good');csTitle('<h3 class="ok">SYSTEM RESTORED</h3><h3>CONNECTION TERMINATED</h3>','top')}],
  [29.4,()=>csTitle('','')],[30.4,()=>csTitle('<h1>KERNEL<br>ABYSS</h1><p class="fn">THE SYSTEM IS SAFE... FOR NOW.</p>','logo')]];
 return{dur:37,ev,onEnd,skipAt:.6,
  upd(dt,t){
   if(t<3.6&&R()<.9){for(let i=0;i<4;i++)csP(W/2+rnd(-34,34),rnd(60,170),rnd(-30,30),rnd(-70,-20),rnd(.8,1.8),R()<.5?'#ff2a4a':'#111',ri(2,4))}
   if(t>3&&t<3.6){for(let i=0;i<6;i++)csP(rnd(40,W-40),rnd(20,200),rnd(-60,60),rnd(-20,40),1.4,'#8b96ad',3,260)}
   if(t>12&&t<20.4){for(let i=0;i<3;i++)csP(rnd(0,W*seg(t,14,20.4)),H*.78+rnd(-4,4),rnd(-10,10),rnd(30,120),rnd(.6,1.2),pk(['#35e0ff','#0b2540','#fff']),ri(3,5),200)}},
  draw(){const t=CS.t,fy=Math.round(H*.78);
   if(t<10.6){const rest=ease(seg(t,3.6,9)),bg=mix('#120505','#04101f',rest);g.fillStyle=bg;g.fillRect(0,0,W,H);
    for(const T_ of T){const h=lerp(T_.h*.35,T_.h,rest);tower(T_.x,fy,T_.w,h,rest>.5?'#35e0ff':'#ff2a4a',0,rest>.5)}
    core(W/2,92,lerp(20,40,rest),rest>.3?'#bff6ff':'#ff2a4a',rest<.3);if(rest>.2)glow(W/2,92,160*rest,'#e6fbff',.35*rest);
    g.fillStyle=mix('#241012','#0b2540',rest);g.fillRect(0,fy,W,H-fy);
    if(t<3.6){const k=seg(t,0,3.4);g.globalAlpha=1-k;bigBoss(9,W/2,fy-10-k*20,2.4,{face:-1,p2:1,cast:1});g.globalAlpha=1;
     for(let i=0;i<6;i++){const x=40+i*80,br=t>3;for(let y=0;y<fy-20;y+=8){if(br&&(y/8+i)%3==0)continue;px(x-2+((y/8)%2),y+(br?(t-3)*(y%40)*3:0),4,6,'#c9d2e6')}}}
    else{for(let i=0;i<10;i++){if(rest>i/10){g.globalAlpha=.6;px(rnd(0,W),rnd(0,fy),2,2,'#ff2a4a');g.globalAlpha=1}}bigHero(ci,W/2,fy,2.6,{m:'idle',t},1);glow(W/2,fy-30,50,'#35e0ff',.3)}
    csDrawP();bars(1);return}
   if(t<20.6){const k=seg(t,10.6,20.4),coll=seg(t,13,20.4);g.fillStyle='#04101f';g.fillRect(0,0,W,H);core(W/2-60*coll,92,40,'#bff6ff');
    const pr=ease(seg(t,15.6,17.4))*46*(t>20?1-seg(t,20,20.6):1),PX=410,PY=120;glow(PX,PY,pr*2.6,'#ffffff',.8);disc(PX,PY,Math.max(1,Math.round(pr*.7)),'#ffffff');ringpx(PX,PY,Math.max(2,pr),'#bff6ff',2);
    g.fillStyle='#0b2540';for(let x=0;x<W;x+=12){const gone=x<W*coll-((x*37)%40);if(!gone)g.fillRect(x,fy,12,H-fy);else{g.fillStyle='#000';g.fillRect(x,fy,12,H-fy);g.fillStyle='#0b2540'}}
    g.fillStyle='#000';g.fillRect(0,0,Math.max(0,W*coll-60),H);
    let hx=W/2,hy=fy,an={m:'idle',t};if(t>15.6){const rk=seg(t,15.6,19.6);hx=lerp(W/2,PX-30,rk);an={m:'run',t}}if(t>19.6){const jk=seg(t,19.6,20.3);hx=lerp(PX-30,PX,jk);hy=fy-Math.sin(jk*Math.PI)*40-jk*10;an={m:'dash',t}}
    if(t<20.3)bigHero(ci,hx,hy,2.2,an,1);csDrawP();glitch(Math.floor(2+k*10),Math.round(2+k*14));if(t>20.1){g.globalAlpha=seg(t,20.1,20.6);g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalAlpha=1}bars(1);return}
   if(t<29.4){const zk=ease(seg(t,22,29)),s=lerp(1.7,1,zk),cx=W/2,cy=H/2-6;g.fillStyle='#0d0f14';g.fillRect(0,0,W,H);g.fillStyle='#16130f';g.fillRect(0,H*.72,W,H);
    g.save();g.translate(cx,cy);g.scale(s,s);
    px(-12,52,24,26,'#22252e');px(-40,76,80,6,'#2c303b');px(-112,-70,224,128,'#2c303b');px(-106,-64,212,116,'#000');
    const mon=(x,y,w,h)=>{if(t<23.2){g.fillStyle='#03040b';g.fillRect(x,y,w,h);for(let i=0;i<6;i++){px(x+10+i*34,y+h-10,22,4,'#35e0ff')}g.save();g.beginPath();g.rect(x,y,w,h);g.clip();bigHero(ci,x+w/2,y+h-14,1,{m:'idle',t},1);g.restore();if(Math.floor(t*14)%2)for(let i=0;i<4;i++){g.fillStyle=R()<.5?'#ff2a4a':'#fff';g.fillRect(x,y+ri(0,h),w,ri(1,4))}}
     else{const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'#1d6fd6');gr.addColorStop(1,'#5aa6ff');g.fillStyle=gr;g.fillRect(x,y,w,h);for(let i=0;i<4;i++){px(x+8,y+8+i*24,12,12,'#e9eef7');px(x+8,y+21+i*24,12,2,'#c9d2e6')}px(x,y+h-9,w,9,'#0b1124');px(x+3,y+h-7,8,5,'#35e0ff');txt('12:00',x+w-18,y+h-5,'#fff',4)}};
    mon(-106,-64,212,116);g.restore();
    if(t<23.2&&t>22.6){g.globalAlpha=.5;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalAlpha=1}
    glow(cx,cy,220*s,'#1d6fd6',.15);if(t>28.4){g.globalAlpha=seg(t,28.4,29.4);g.fillStyle='#000';g.fillRect(0,0,W,H);g.globalAlpha=1}return}
   g.fillStyle='#000';g.fillRect(0,0,W,H);glow(W/2,H/2,160,'#0d2a4a',.6*seg(t,29.4,31))}}}
