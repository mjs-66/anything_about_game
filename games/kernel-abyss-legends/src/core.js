/* ================= world render ================= */
function hzShape(h){
 if(h.k=='circ')return circPts(h.x,h.y,h.r);
 if(h.k=='rect')return[pj(h.x0,h.y0),pj(h.x1,h.y0),pj(h.x1,h.y1),pj(h.x0,h.y1)];
 if(h.k=='line'){const ca=Math.cos(h.a),sa=Math.sin(h.a),w=h.w/2,v=[[0,-w],[h.len,-w],[h.len,w],[0,w]];return v.map(q=>pj(h.x+q[0]*ca-q[1]*sa,h.y+q[0]*sa+q[1]*ca))}
 return null}
function drawHazards(){
 for(const h of HZ){
  const tel=h.t<h.d||h.tel,act=!tel&&h.t<h.d+h.dur,col=h.col||'#ff3a3a';
  if(h.k=='ring'){if(act){const r=h.r0+h.sp*(h.t-h.d);g.globalAlpha=.9;isoRing(h.x,h.y,r,col,2);isoRing(h.x,h.y,r-4,'#fff',1);isoRing(h.x,h.y,r+4,col,1);g.globalAlpha=1}continue}
  const sh=hzShape(h);if(!sh)continue;
  if(h.pool){isoPoly(sh,col,act?.45+.1*Math.sin(gt*6):.2);outline(sh,col);continue}
  if(tel){isoPoly(sh,col,.14+.12*Math.sin(h.t*22));g.globalAlpha=.85;outline(sh,col);g.globalAlpha=1;if(h.vis&&h.k=='circ'){const q=pj(h.x,h.y);bang(q[0],q[1]-16)}continue}
  if(!act)continue;const p=(h.t-h.d)/h.dur;
  if(h.vis=='beam'){const q=pj(h.x,h.y),w=Math.round(h.r*1.3);g.globalAlpha=.9-p*.4;isoPoly(sh,col,.8);g.fillStyle=col;g.fillRect(q[0]-w,0,w*2,q[1]);g.fillStyle='#fff';g.fillRect(q[0]-Math.round(w/3),0,Math.round(w/1.5),q[1]);g.globalAlpha=1}
  else if(h.vis=='win'){const q=pj(h.x,h.y),a=Math.round(Math.max(0,170*(1-p*3.2)));isoPoly(sh,'#fff',.25);const wx=q[0]-14,wy=q[1]-30-a;px(wx,wy,28,30,'#dfe7f7');px(wx,wy,28,6,'#3b6fd6');px(wx+22,wy+1,4,4,'#ff4d4d');px(wx+3,wy+11,22,2,'#7a8499');px(wx+3,wy+16,16,2,'#7a8499');px(wx+12,wy+21,4,6,'#ff2a2a')}
  else if(h.vis=='pillar'||h.vis=='sector'||h.vis=='chain'){const hh=Math.min(h.vis=='sector'?22:46,(h.vis=='sector'?22:46)*p*5+4),c2=h.vis=='chain'?'#8b96ad':col;
   if(h.k=='rect'){const cx=(h.x0+h.x1)/2,cy=(h.y0+h.y1)/2,s=(h.x1-h.x0)/2-2;isoBox(cx,cy,s,hh,mix(c2,'#ffffff',.12),mix(c2,'#000000',.55),mix(c2,'#000000',.3),'#fff')}
   else{isoBox(h.x,h.y,h.r*.72,hh,mix(c2,'#ffffff',.35),mix(c2,'#000000',.55),mix(c2,'#000000',.3),h.vis=='chain'?'#e6ecfa':'#fff');if(h.vis=='chain'){const q=pj(h.x,h.y,hh);for(let y=0;y<q[1];y+=6)px(q[0]-2+((y/6)%2),y,4,5,'#c9d2e6')}}}
  else if(h.vis=='band'){isoPoly(sh,col,.85);g.globalAlpha=.9;outline(sh,'#fff');g.globalAlpha=1}
  else isoPoly(sh,col,.75)}}
function drawProj(){
 for(const q of PR){const k=q.kind,[x,y]=pj(q.x,q.y,q.alt||0);
  if(k!='echo'){const s=pj(q.x,q.y);g.globalAlpha=.3;g.fillStyle='#000';g.fillRect(s[0]-2,s[1]-1,5,2);g.globalAlpha=1}
  if(k=='echo'){g.globalAlpha=.75;FL=Math.floor(q.t*14)%2?'#0f766e':'#134e4a';drawHero(P.ci,x,y,q.face||1,{m:'run',t:q.t});FL=null;g.globalAlpha=1;continue}
  if(k=='shock'){const c=q.own=='e'?'#ff6b3a':q.col||'#fff';px(x-5,y-4,10,4,c);px(x-3,y-8,6,4,c);px(x-1,y-11,3,3,'#fff');continue}
  if(k=='wave'){const sp=Math.hypot(q.vx,q.vy)||1,nx=-q.vy/sp,ny=q.vx/sp;for(let d=-14;d<=14;d+=2){const bk=Math.abs(d)*.5,a=pj(q.x+nx*d-q.vx/sp*bk,q.y+ny*d-q.vy/sp*bk,q.alt);px(a[0]-1,a[1]-1,3,3,q.col)}px(x-1,y-6,3,10,'#fff');continue}
  if(k=='dagger'){const t=pj(q.x-q.vx*.03,q.y-q.vy*.03,q.alt);lnpx(x,y,t[0],t[1],'#f4d9ff',2);px(x-1,y-1,3,3,q.col);continue}
  if(k=='doc'){px(x-4,y-5,8,10,'#e9eef7');px(x+1,y-5,3,3,'#9fb4d9');px(x-2,y-1,5,1,'#7a8499');px(x-2,y+2,4,1,'#7a8499');continue}
  if(k=='pkt'){px(x-5,y-3,10,6,'#0b3d2a');px(x-4,y-2,8,4,'#7dffb3');px(x-3,y-1,2,2,'#052e1f');px(x+1,y-1,2,2,'#052e1f');continue}
  if(k=='bomb'){const bl=Math.floor((q.t/q.life)*(q.t/q.life)*14)%2;disc(x,y,7,'#1a1d28');disc(x,y,5,bl?'#ff2a2a':'#3a4158');px(x-1,y-11,2,4,'#ffb02e');px(x-1,y-12,2,1,'#fff');px(x-3,y-2,6,2,'#fff');continue}
  if(k=='spike'){const t=pj(q.x-q.vx*.04,q.y-q.vy*.04,q.alt);lnpx(x,y,t[0],t[1],q.col,3);px(x-2,y-2,5,5,'#fff');continue}
  if(k=='bit'){px(x-4,y-4,8,8,'#000');px(x-3,y-3,6,6,q.col);px(x-1,y-2,2,4,'#fff');continue}
  if(k=='exe'){px(x-4,y-5,8,10,'#3a0c36');px(x-3,y-4,6,8,'#f5e6ff');px(x-2,y-1,4,2,q.col);continue}
  if(k=='data'){const b2=Math.floor(q.t*10)%2;px(x-5,y-4,10,8,'#000');px(x-4,y-3,8,6,b2?'#e6fffb':q.col);px(x-3,y-2,1,1,'#001');px(x+2,y-2,1,1,'#001');px(x-1,y-1,2,1,'#001');continue}
  if(k=='leak'){disc(x,y,5,'#1e1b4b');disc(x,y,4,q.col);px(x-1,y-2,2,2,'#fff');continue}
  disc(x,y,q.r+1,'#000');disc(x,y,q.r,q.col);disc(x,y,Math.max(1,q.r-2),'#fff')}}
function drawFX(){
 for(const p of PT){const k=1-p.t/p.l;
  if(p.k=='ring'){const r=lerp(p.r0,p.r1,1-k);g.globalAlpha=Math.max(0,k);isoRing(p.x,p.y,r,p.c,2,p.z||0);g.globalAlpha=1;continue}
  if(p.k=='bolt'){const a=pj(p.x,p.y,p.h),b=pj(p.x2,p.y2,p.h2);g.globalAlpha=Math.max(0,k);lnpx(a[0],a[1],b[0],b[1],'#bff6ff',2);lnpx(a[0]+1,a[1],b[0]+1,b[1],p.c,1);g.globalAlpha=1;continue}
  if(p.k=='ghost'){const q=pj(p.x,p.y,p.z||0);g.globalAlpha=Math.max(0,k)*.5;FL=p.c;drawHero(p.ci,q[0],q[1],p.f,p.a);FL=null;g.globalAlpha=1;continue}
  const q=pj(p.x,p.y,p.z),s=Math.max(1,Math.round(p.s*k));g.globalAlpha=Math.min(1,k*1.6);g.fillStyle=p.c;g.fillRect(q[0],q[1],s,s);g.globalAlpha=1}
 for(const d of DN){const k=d.t/d.l,q=pj(d.x,d.y,d.h);g.globalAlpha=k>.7?1-(k-.7)/.3:1;txt(d.txt,q[0],q[1],d.c,d.sz);g.globalAlpha=1}}
function drawPortal(){
 const ex=room.exit,open=room.door,q=pj(ex.x,ex.y);
 isoPoly(circPts(ex.x,ex.y,22),open?'#35e0ff':'#ff3a3a',open?.25+.15*Math.sin(gt*5):.15);isoRing(ex.x,ex.y,22,open?'#bff6ff':'#ff3a3a',2);
 isoBox(ex.x-18,ex.y-18,4,44,'#8b96ad','#3a4158','#5d6780');isoBox(ex.x+18,ex.y+18,4,44,'#8b96ad','#3a4158','#5d6780');
 if(open){for(let i=0;i<8;i++){const yy=q[1]-((gt*40+i*13)%48);px(q[0]-10+((i*5)%20),yy,3,3,'#bff6ff')}if(Math.floor(gt*3)%2)txt('EXIT',q[0],q[1]-56,'#35e0ff',6)}
 else{px(q[0]-8,q[1]-30,16,4,'#ff3a3a');px(q[0]-8,q[1]-18,16,4,'#ff3a3a')}}
function drawE(e){
 const q=pj(e.x,e.y,(e.alt||0)+(e.jz||0)),o=Object.assign({},e,{x:q[0],y:q[1]});
 if(e.boss||e.type=='decoy'){if(e.trail&&e.trail.length)o.trail=e.trail.map(t=>{const s=pj(t.x,t.y,t.a);return{x:s[0],y:s[1]+13}});drawBoss(o)}else drawEnemy(o)}
function drawPlayer(){
 const q=pj(P.x,P.y,P.alt||0);PSX=q[0];PSY=q[1];
 if(P.dead||(P.inv>0&&P.st!='dash'&&Math.floor(gt*30)%2))return;
 FL=P.fl>0?'#fff':null;drawHero(P.ci,q[0],q[1],P.face,heroAnim());FL=null;
 if(P.fw>0){g.globalAlpha=.25+.1*Math.sin(gt*12);disc(q[0],q[1]-14,20,'#ffb02e');g.globalAlpha=1}
 if(P.st=='idle'&&!tut){const a=pj(P.x+P.ax*22,P.y+P.ay*22);g.globalAlpha=.5;px(a[0]-1,a[1]-1,3,3,CH[P.ci].col);g.globalAlpha=1}}
function renderWorld(){
 const z=room.z,Z=ZN[z],sx=shake>0?ri(-Math.ceil(shake),Math.ceil(shake)):0,sy=shake>0?ri(-1,1)*Math.ceil(shake/2):0;
 g.save();g.translate(sx,sy);drawSky(z);
 const F=room.fl,o=pj(0,0);g.drawImage(F.c,o[0]-F.ox,o[1]-F.oy);
 drawHazards();
 if(room.type!='boss')drawPortal();
 for(const s of SQ){const k=Math.max(0,s.t);g.globalAlpha=.8;isoRing(s.x,s.y,4+k*18,Z.c,2);const q=pj(s.x,s.y);px(q[0]-3,q[1]-12,6,12,Z.c);g.globalAlpha=1}
 for(const e of E){if((e.dead&&!e.boss)||e.hide)continue;const al=(e.alt||0)+(e.jz||0);shadow(e.x,e.y,e.r*(1-Math.min(.5,al/160)))}
 if(P&&!P.dead)shadow(P.x,P.y,8);
 const L=[];
 for(const b of room.ob)L.push([b.x+b.y+b.s,()=>isoBox(b.x,b.y,b.s,b.h,mix(Z.f2,Z.c,.25),mix(Z.f,'#000000',.4),mix(Z.f2,'#000000',.2),mix(Z.c,'#000000',.2),Z.c)]);
 for(const b of room.bp)L.push([b.x+b.y,()=>isoBox(b.x,b.y,b.s,b.h,'#2c2c3a','#15151e','#1e1e2a',Z.c+'88')]);
 for(const e of E){if(e.dead&&!e.boss)continue;if(e.boss&&e.dead&&!(e.revT>0)&&Math.floor(gt*20)%2)continue;L.push([e.x+e.y,()=>drawE(e)])}
 if(P)L.push([P.x+P.y,drawPlayer]);
 for(const u of PU)L.push([u.x+u.y,()=>{const q=pj(u.x,u.y,u.alt+Math.sin(gt*6+u.x)*1.5);px(q[0]-4,q[1]-8,8,7,'#000');px(q[0]-3,q[1]-8,3,3,'#ff4d6d');px(q[0]+1,q[1]-8,3,3,'#ff4d6d');px(q[0]-3,q[1]-6,7,3,'#ff4d6d');px(q[0]-2,q[1]-3,5,2,'#ff4d6d');px(q[0]-3,q[1]-8,1,1,'#fff')}]);
 if(room.sw){const sw=room.sw;L.push([sw.x+sw.y,()=>{const q=pj(sw.x,sw.y),bb=Math.round(Math.sin(gt*6)*2);isoBox(sw.x,sw.y,8,14,'#4a5168','#1c1f29','#2a3042','#c7d2fe');px(q[0]-2,q[1]-20+(Math.floor(gt*4)%2)*3,4,5,'#ff2a2a');txt('COLD REBOOT',q[0],q[1]-34+bb,'#c7d2fe',5);g.globalAlpha=.3+.2*Math.sin(gt*8);isoRing(sw.x,sw.y,20,'#c7d2fe',1);g.globalAlpha=1}])}
 if(room.bk){const k=room.bk;L.push([k.x+k.y,()=>{const q=pj(k.x,k.y),bb=Math.round(Math.sin(gt*5)*2);px(q[0]-8,q[1]-22+bb,16,16,'#000');px(q[0]-7,q[1]-21+bb,14,14,'#2563eb');px(q[0]-4,q[1]-21+bb,8,5,'#c9d2e6');px(q[0]-5,q[1]-13+bb,10,6,'#e9eef7');txt('BACKUP',q[0],q[1]-30+bb,'#7dd3fc',5);g.globalAlpha=.3+.2*Math.sin(gt*8);isoRing(k.x,k.y,16,'#7dd3fc',1);g.globalAlpha=1}])}
 L.sort((a,b)=>a[0]-b[0]);for(const d of L)d[1]();
 if(room.twins&&!room.twins[0].dead&&!room.twins[1].dead){const[a,b2]=room.twins;g.globalAlpha=.5;for(let i=0;i<=16;i++){if((i+Math.floor(gt*12))%3==0)continue;const q=pj(lerp(a.x,b2.x,i/16),lerp(a.y,b2.y,i/16),lerp(a.alt+a.h/2,b2.alt+b2.h/2,i/16)+Math.sin(gt*6+i)*2);px(q[0],q[1],2,2,'#e879f9')}g.globalAlpha=1}
 for(const e of E)if(e.boss&&e.revT>0){const q=pj(e.x,e.y,e.alt+e.h+20);txt(Math.ceil(e.revT),q[0],q[1],'#e879f9',10)}
 drawProj();drawFX();
 for(const[t,c,lb]of[[room.sw,'#c7d2fe','REBOOT'],[room.bk,'#7dd3fc','BACKUP'],[room.door?room.exit:null,'#35e0ff','EXIT']]){if(!t)continue;const q=pj(t.x,t.y,10);if(q[0]>8&&q[0]<W-8&&q[1]>30&&q[1]<H-8)continue;const ax=cl(q[0],14,W-14),ay=cl(q[1],40,H-14),a=Math.atan2(q[1]-ay,q[0]-ax),bb=Math.sin(gt*8)*2;g.fillStyle=c;for(let i=0;i<6;i++){const w=6-i;g.fillRect(Math.round(ax+Math.cos(a)*(i+bb)-w/2),Math.round(ay+Math.sin(a)*(i+bb)-w/2),w,w)}txt(lb,ax-Math.cos(a)*12,ay-Math.sin(a)*12,c,5)}
 g.restore();
 if(room.dark>0&&P){const a=Math.min(.94,room.dark*1.6);g.save();g.fillStyle='rgba(0,2,8,'+a+')';g.beginPath();g.rect(0,0,W,H);g.arc(PSX,PSY-14,50,0,6.2832,true);const b=room.boss;if(b&&!b.dead){const q=pj(b.x,b.y,b.alt+44);g.moveTo(q[0]+12,q[1]);g.arc(q[0],q[1],12,0,6.2832,true)}g.fill('evenodd');g.restore()}
 if(P&&P.hp/P.mhp<.3&&!P.dead){const a=(.18+.12*Math.sin(gt*6))*(1-P.hp/P.mhp/.3*.6);g.fillStyle='rgba(255,20,40,'+a+')';g.fillRect(0,0,W,6);g.fillRect(0,H-6,W,6);g.fillRect(0,0,6,H);g.fillRect(W-6,0,6,H)}
 if(flashV>0){g.globalAlpha=Math.min(1,flashV*2);g.fillStyle=flashC;g.fillRect(0,0,W,H);g.globalAlpha=1}}
let MF=null;
function renderMenu(){
 if(!MF)MF=mkFloor(0,300,5);cam.x=Math.sin(gt*.12)*90;cam.y=Math.cos(gt*.09)*90-40;drawSky(0);const o=pj(0,0);g.drawImage(MF.c,o[0]-MF.ox,o[1]-MF.oy);
 if(menuHero>=0){const a=menuAnim(menuHero,gt);g.globalAlpha=.4;g.fillStyle='#000';g.fillRect(240,GY-4,44,4);g.globalAlpha=1;g.save();g.translate(262,GY-4);g.scale(3,3);drawHero(menuHero,0,0,1,a);g.restore()}}
let menuZ=0,menuHero=-1;
function menuAnim(ci,t){const n=CH[ci].st.length,ph=(t*1.15+ci*.4)%3;if(ph<1.1)return{m:'idle',t,step:0};const k=ph-1.1,seg=1.9/n,step=Math.min(n-1,Math.floor(k/seg));return{m:'atk',t,step,cf:CH[ci].st[step],p:(k-step*seg)/seg}}
function heroAnim(){const p=P,mv=Math.hypot(p.vx,p.vy),m=p.st=='atk'?'atk':p.st=='skill'?'skill':p.st=='dash'?'dash':p.st=='hurt'?'hurt':mv>20?'run':'idle';
 return{m,t:p.t,p:p.st=='atk'?p.stT/p.cfg.d:0,cf:p.cfg,step:p.step,fw:p.fw>0}}

/* ================= game state ================= */
let P=null,run=null,room=null,E=[],PR=[],HZ=[],PT=[],DN=[],PU=[],SQ=[],shake=0,hs=0,gt=0,state='title',modal=null,paused=false,fade=0,fadeDir=0,fadeCb=null,flashV=0,flashC='#fff',cine=null,tut=null,ST={},joy={x:0,y:0};
const HOVER=[0,0,34,0,30,30,24,0,36,30];
const Lv=id=>(P&&P.rel[id])||0;
function recalc(){
 const C=CH[P.ci],u=SAVE.up;
 ST={atk:C.atk*(1+.06*u.atk+.12*Lv('atk')+.06*Lv('heavy')),asp:1+.1*Lv('spd'),crit:.08+.07*Lv('crit'),cdm:1.6+.1*Lv('crit'),
  mhp:C.hp+12*u.hp+20*Lv('hp'),leech:2*Lv('leech'),cdMul:Math.max(.4,1-.12*Lv('cd')),enReg:5*(1+.12*u.en+.4*Lv('en')),enHit:3+Lv('en'),
  dashMax:1+Math.min(2,Lv('dash')),dashCd:Math.max(.45,.95-.1*Lv('dash')),mv:C.spd*1.2*(1+.08*Lv('move')),kb:1+.3*Lv('heavy'),dr:Math.min(.5,.08*Lv('armor')),mag:Lv('mag')};
 const old=P.mhp||0;P.mhp=ST.mhp;if(old>0&&P.mhp>old)P.hp=Math.min(P.mhp,P.hp+(P.mhp-old));P.hp=Math.min(P.hp,P.mhp);P.dashMax=ST.dashMax;P.dashCh=Math.min(P.dashCh,P.dashMax)}
function giveRelic(id,tier){P.rel[id]=(P.rel[id]||0)+tier+1;if(id=='rev')P.revLeft++;if(!P.order.includes(id))P.order.push(id);recalc()}
function newPlayer(ci){const C=CH[ci];return{ci,x:0,y:0,alt:0,vx:0,vy:0,ax:.7,ay:-.7,face:1,st:'idle',stT:0,step:0,nextStep:0,comboT:0,buf:0,hits:new Set(),cfg:C.st[0],inv:0,hp:C.hp,mhp:0,en:50,cd1:0,cd2:0,cm1:1,cm2:1,dashCh:1,dashMax:1,dashCd:0,fw:0,rel:{},order:[],kits:2,revLeft:0,t:0,fl:0,dead:0,dT:0,slow:0,skN:0,skT:0,skD:.3,skF:0,moved:0,did:{},swung:0,lx:0,ly:0,lock:{}}}

/* ================= fx helpers ================= */
function num(x,y,h,v,kind){const c={e:'#fff',crit:'#ffe27a',p:'#ff5a5a',heal:'#6dff9a',dot:'#ff9a2a',info:'#bff6ff'}[kind]||'#fff';DN.push({x,y,h,vh:46,t:0,l:kind=='crit'?.95:.75,txt:String(v),c,sz:kind=='crit'?11:8})}
function sparks(x,y,h,n,c){for(let i=0;i<n;i++)PT.push({x,y,z:h,vx:rnd(-90,90),vy:rnd(-90,90),vz:rnd(40,170),l:rnd(.18,.4),t:0,c:R()<.4?'#fff':c,s:ri(2,3),gr:420})}
function burst(x,y,h,n,c,sp){sp=sp||110;for(let i=0;i<n;i++){const a=R()*6.283,v=rnd(20,sp);PT.push({x,y,z:h,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rnd(20,sp*1.2),l:rnd(.3,.7),t:0,c:R()<.3?'#fff':c,s:ri(2,4),gr:260})}}
function puff(x,y,n,c){for(let i=0;i<n;i++)PT.push({x:x+rnd(-8,8),y:y+rnd(-8,8),z:2,vx:rnd(-40,40),vy:rnd(-40,40),vz:rnd(10,50),l:rnd(.25,.5),t:0,c,s:ri(2,3),gr:0})}
const ringFX=(x,y,r0,r1,c)=>PT.push({k:'ring',x,y,r0,r1,l:.35,t:0,c});
const boltFX=(x,y,h,x2,y2,h2,c)=>PT.push({k:'bolt',x,y,h,x2,y2,h2,l:.22,t:0,c});
function heal(n){n=Math.round(n);if(n<=0||P.hp>=P.mhp)return;P.hp=Math.min(P.mhp,P.hp+n);num(P.x,P.y,40,'+'+n,'heal')}
function tutFlag(k){if(P)P.did[k]=1}

/* ================= enemies ================= */
function mkE(ty,x,y,el){
 const d=ET[ty],z=run.z,hm=(1+.17*z+.03*run.idx)*(1+.12*run.hard),dmm=(1+.06*z)*(1+.08*run.hard);
 const e={type:ty,x,y,alt:d.fly?30:0,vx:0,vy:0,w:d.w,h:d.h,r:Math.max(6,d.w/2),hp:0,mhp:0,dm:Math.round(d.dm*dmm),spd:d.spd,fly:d.fly,face:-1,s:d.fly?'hover':'run',st:rnd(.8,1.6),t:rnd(0,3),fl:0,stun:0,mass:d.mass||1,el:0,arm:0,dead:0,cd:rnd(1.2,2.4),hitDone:0,dr:0,orb:rnd(0,6.28),ang:0};
 let hp=d.hp*hm;
 if(el){hp*=4;e.el=pk(['armor','volatile','swift']);e.dm=Math.round(e.dm*1.3);if(e.el=='armor'){e.dr=.3;e.arm=1}if(e.el=='swift')e.spd*=1.45}
 e.hp=e.mhp=Math.round(hp);return e}
function pools(z){return[['mite','mite','mite','bat','spit'],['mite','mite','bat','spit','spit'],['mite','bat','bat','spit','troj'],['mite','mite','bat','spit','troj'],['mite','bat','spit','eye','troj'],['bat','bat','spit','eye','troj'],['mite','mite','bat','spit','troj'],['mite','bat','spit','troj','troj'],['bat','spit','eye','eye','troj'],['bat','spit','eye','troj','troj']][z]}
function makeWaves(){
 const z=room.z,idx=room.idx,ws=[],first=idx==0&&!SAVE.tut,nW=first?2:(z>=3?3:2),base=5+z*1.5;
 for(let w=0;w<nW;w++){let b=first?(w?4:3):base*(.85+w*.2);if(room.elite&&w==nW-1)b*=.6;const list=[];
  while(b>0){let ty=first?'mite':pk(pools(z));const c=ET[ty].cost;if(c>b+1.2)ty='mite';list.push({type:ty});b-=ET[ty].cost}
  if(room.elite&&w==nW-1)list.unshift({type:pk(z>=4?['troj','spit','bat','eye']:['troj','spit','bat']),elite:1});ws.push(list)}
 return ws}
function freeSpot(minD){for(let k=0;k<40;k++){const x=rnd(-room.R+30,room.R-30),y=rnd(-room.R+30,room.R-30);if(Math.hypot(x-P.x,y-P.y)>minD&&!inOb(x,y,16))return[x,y]}return[rnd(-40,40),rnd(-40,40)]}
function spawnWave(){
 const list=room.waves[room.wave++];room.waveT=.9;
 list.forEach((it,i)=>{const[x,y]=freeSpot(140);SQ.push({t:.55+i*.13,x,y,type:it.type,elite:it.elite})});
 if(room.waves.length>1&&room.type!='boss')toast('คลื่นที่ '+room.wave+'/'+room.waves.length,'');sfx('warn')}
function updSQ(dt){
 for(const s of SQ){s.t-=dt;if(s.t<=0){const e=mkE(s.type,s.x,s.y,s.elite);E.push(e);burst(s.x,s.y,8,8,ZN[room.z].c,70);s.done=1;if(s.elite){toast('ศัตรูพิเศษ!','ELITE');sfx('roar');shake=3}}}
 SQ=SQ.filter(s=>!s.done)}
function eshot(x,y,ang,sp,dm,o){const q={own:'e',x,y,alt:12,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp,r:4,dmg:Math.round(dm),life:3.2,t:0,kind:'orb',col:'#ff6b6b',pierce:0};if(o)Object.assign(q,o);PR.push(q);return q}
function touchP(e,dm,extra){if(Math.hypot(e.x-P.x,e.y-P.y)<e.r+9+(extra||0)){return hurtP(dm,e)}return false}
function moveE(e,dt){e.x+=e.vx*dt;e.y+=e.vy*dt;if(!e.fly)collide(e,e.r);else{const L=room.R-e.r;e.x=cl(e.x,-L,L);e.y=cl(e.y,-L,L)}}
function updE(e,dt){
 e.t+=dt;e.fl=Math.max(0,e.fl-dt);
 if(e.burn>0){e.burn-=dt;e.bt=(e.bt||0)+dt;if(e.bt>=.5){e.bt=0;dealE(e,Math.max(1,Math.round(e.burnD*.5)),false,{noKb:1,noProc:1,noEn:1,burn:1})}}
 if(e.dead)return;
 if(e.boss){updBoss(e,dt);return}
 if(e.type=='decoy'){const b=room.boss;e.form=b?b.form:0;e.p2=b&&b.p2;e.face=sfOf(P.x-e.x,P.y-e.y,e.face);e.x+=(e.tx-e.x)*Math.min(1,dt*4);e.y+=(e.ty-e.y)*Math.min(1,dt*4);e.alt+=(30-e.alt)*Math.min(1,dt*4);if(!b||b.dead)e.dead=1;return}
 if(e.type=='pop'){e.life-=dt;const a=Math.atan2(P.y-e.y,P.x-e.x);e.x+=Math.cos(a)*e.spd*dt;e.y+=Math.sin(a)*e.spd*dt;e.alt=26;moveE(Object.assign(e,{vx:0,vy:0}),0);if(e.life<=0){e.dead=1;num(e.x,e.y,50,'BLOCKED','heal');puff(e.x,e.y,10,'#6dff9a');P.en=Math.min(100,P.en+8);sfx('coin')}return}
 const dx=P.x-e.x,dy=P.y-e.y,ad=Math.hypot(dx,dy)||1,ux=dx/ad,uy=dy/ad;
 for(const o of E){if(o!==e&&!o.dead&&!o.boss&&o.fly==e.fly){const sx=e.x-o.x,sy=e.y-o.y,d=Math.hypot(sx,sy);if(d<(e.r+o.r)*.9&&d>.01){e.x+=sx/d*45*dt;e.y+=sy/d*45*dt}}}
 if(e.stun>0){e.stun-=dt;e.vx*=Math.pow(.015,dt);e.vy*=Math.pow(.015,dt);if(e.stun<=0){e.s=e.fly?'hover':'run';e.st=.5;e.alt=e.fly?e.alt:0}moveE(e,dt);return}
 const sw=e.el=='swift';
 if(e.type=='mite'){
  if(e.s=='run'){e.vx=ux*e.spd;e.vy=uy*e.spd;e.face=sfOf(dx,dy,e.face);if(ad<70&&R()<.06+dt){e.s='wind';e.st=.34;e.vx=e.vy=0}}
  else if(e.s=='wind'){e.face=sfOf(dx,dy,e.face);e.st-=dt;if(e.st<=0){e.s='leap';const sp=200+(sw?50:0);e.vx=ux*sp;e.vy=uy*sp;e.st=.42;e.hitDone=0;sfx('swing')}}
  else if(e.s=='leap'){e.st-=dt;e.alt=Math.sin(Math.max(0,e.st)/.42*Math.PI)*12;if(!e.hitDone&&touchP(e,e.dm))e.hitDone=1;if(e.st<=0){e.s='rest';e.st=.5;e.alt=0;e.vx=e.vy=0}}
  else{e.st-=dt;if(e.st<=0)e.s='run'}
  moveE(e,dt)}
 else if(e.type=='bat'){
  if(e.s=='hover'){e.orb+=dt*1.3;const tx=P.x+Math.cos(e.orb)*85,ty=P.y+Math.sin(e.orb)*85;e.vx=cl((tx-e.x)*2,-e.spd*2,e.spd*2);e.vy=cl((ty-e.y)*2,-e.spd*2,e.spd*2);e.alt+=(30+Math.sin(e.t*3)*4-e.alt)*Math.min(1,dt*4);e.face=sfOf(dx,dy,e.face);e.st-=dt;if(e.st<=0&&ad<260){e.s='wind';e.st=.5;e.vx=e.vy=0}}
  else if(e.s=='wind'){e.face=sfOf(dx,dy,e.face);e.st-=dt;if(e.st<=0){const sp=sw?290:235;e.vx=ux*sp;e.vy=uy*sp;e.s='dive';e.st=.55;e.hitDone=0;sfx('swing')}}
  else if(e.s=='dive'){e.st-=dt;e.alt+=(8-e.alt)*Math.min(1,dt*8);if(!e.hitDone&&touchP(e,e.dm))e.hitDone=1;if(e.st<=0){e.s='back';e.st=.6;e.vx*=.2;e.vy*=.2}}
  else{e.st-=dt;e.alt+=(30-e.alt)*Math.min(1,dt*4);if(e.st<=0){e.s='hover';e.st=rnd(1.3,2.3)}}
  moveE(e,dt)}
 else if(e.type=='spit'){
  if(e.s=='run'){e.face=sfOf(dx,dy,e.face);const want=ad<100?-1:ad>180?1:0,pr=Math.sin(e.t*.8)>0?1:-1;e.vx=(ux*want+(-uy)*pr*.5)*e.spd;e.vy=(uy*want+ux*pr*.5)*e.spd;e.cd-=dt;if(e.cd<=0&&ad<280){e.s='wind';e.st=.55;e.vx=e.vy=0}}
  else if(e.s=='wind'){e.face=sfOf(dx,dy,e.face);e.st-=dt;if(e.st<=0){eshot(e.x,e.y,Math.atan2(dy,dx),150,e.dm,{kind:'spike',col:'#d9a8ff',r:4,alt:14});sfx('zap');e.s='run';e.cd=rnd(2,3)/(sw?1.4:1)}}
  moveE(e,dt)}
 else if(e.type=='eye'){
  if(e.s=='hover'){const tx=P.x-ux*130+(-uy)*Math.sin(e.t)*40,ty=P.y-uy*130+ux*Math.sin(e.t)*40;e.face=sfOf(dx,dy,e.face);e.vx=cl((tx-e.x)*1.5,-e.spd*1.5,e.spd*1.5);e.vy=cl((ty-e.y)*1.5,-e.spd*1.5,e.spd*1.5);e.alt+=(34+Math.sin(e.t*2)*5-e.alt)*Math.min(1,dt*3);e.cd-=dt;if(e.cd<=0&&ad<300){e.s='wind';e.st=.6;e.vx=e.vy=0}}
  else if(e.s=='wind'){e.face=sfOf(dx,dy,e.face);e.st-=dt;if(e.st<=0){eshot(e.x,e.y,Math.atan2(dy,dx),110,e.dm,{kind:'data',col:'#2dd4bf',r:4,home:1.2,drain:8,life:3.2,alt:e.alt-6});sfx('zap');e.s='hover';e.cd=rnd(2.2,3.2)/(sw?1.4:1)}}
  else e.s='hover';
  moveE(e,dt)}
 else{
  if(e.s=='run'){e.face=sfOf(dx,dy,e.face);if(ad>36){e.vx=ux*e.spd;e.vy=uy*e.spd}else e.vx=e.vy=0;if(ad<50){e.s='wind';e.st=.65;e.vx=e.vy=0;e.ang=Math.atan2(dy,dx)}}
  else if(e.s=='wind'){e.st-=dt;if(e.st<=0){e.s='hit';e.st=.18;e.hitDone=0;sfx('swing')}}
  else if(e.s=='hit'){e.st-=dt;if(!e.hitDone&&ad<e.r+40&&adiff(Math.atan2(dy,dx),e.ang)<1.2){hurtP(e.dm,e);e.hitDone=1}if(e.st<=0){e.s='rest';e.st=.7}}
  else{e.st-=dt;if(e.st<=0)e.s='run'}
  moveE(e,dt)}
}

/* ================= bosses ================= */
function mkBoss(z){
 const d=BD[z],hm=1+.1*run.hard;
 const b={boss:1,z,type:'boss',x:room.R*.4,y:-room.R*.2,alt:300,vx:0,vy:0,w:d.w,h:d.h,r:d.w/2,hp:Math.round(d.hp*hm),mhp:0,dm:d.dm*(1+.035*z)*(1+.1*run.hard),fly:d.fly,face:-1,t:0,fl:0,arm:1,act:0,wt:0,p2:0,hurt:0,tel:0,trail:[],lk:-1,stunB:0,dr:0,dead:0,form:0,ghost:0,gT:0,frz:0,imT:0,hov:HOVER[z],idle:0,jz:0};
 b.mhp=b.hp;b.co=bossLoop(b);return b}
function* bossLoop(b){
 yield .5;
 for(;;){const A=b.part?BA3B:BA[b.z],avail=A.length-(A.p2only&&!b.p2?1:0);let k;do{k=ri(0,avail-1)}while(k==b.lk&&avail>1);b.lk=k;b.idle=0;yield*A[k](b);b.vx=b.vy=0;b.idle=1;yield b.p2?.55:1}}
const aimB=b=>Math.atan2(P.y-b.y,P.x-b.x);
const bossLim=b=>room.R-b.r-2;
function* flyTo(b,x,y,sp){const L=bossLim(b);x=cl(x,-L,L);y=cl(y,-L,L);const dx=x-b.x,dy=y-b.y,d=Math.hypot(dx,dy);if(d<3)return;const t=d/sp;b.vx=dx/t;b.vy=dy/t;b.face=sfOf(P.x-b.x,P.y-b.y,b.face);yield t;b.vx=b.vy=0;b.x=x;b.y=y}
const hz=(k,o)=>{const h=Object.assign({k,t:0,d:0,dur:.3,dmg:0},o);h.dmg=Math.round(h.dmg);if(k=='circ'&&!h.pool){const L=room.R-h.r*.5;h.x=cl(h.x,-L,L);h.y=cl(h.y,-L,L)}HZ.push(h);return h};
const telLine=(x,y,a,w,d,col)=>hz('line',{x,y,a,len:room.R*3,w,d:0,dur:d,tel:1,col});
function bandThrough(x,y,horiz,w,d,dur,dmg,col){const L=room.R*1.6;return horiz?hz('line',{x:-L,y,a:0,len:2*L,w,d,dur,dmg,col,vis:'band'}):hz('line',{x,y:-L,a:Math.PI/2,len:2*L,w,d,dur,dmg,col,vis:'band'})}
function quake(b,mult,sp){shake=Math.max(shake,8);sfx('boom');ringFX(b.x,b.y,4,56,'#fff');puff(b.x,b.y,12,'#aaa');hz('ring',{x:b.x,y:b.y,r0:b.r,sp:sp||170,th:9,d:0,dur:1.8,dmg:b.dm*(mult||1),col:'#ff9a4a'})}
function* charge(b,sp,maxT,stunWall){
 const a=aimB(b);b.face=sfOf(Math.cos(a),Math.sin(a),b.face);b.tel=1;sfx('warn');telLine(b.x,b.y,a,b.r*1.8,.75);yield .75;b.tel=0;b.hurt=1;b.vx=Math.cos(a)*sp;b.vy=Math.sin(a)*sp;sfx('dash');
 let t=0,wall=0;while(t<maxT){yield .03;t+=.03;const L=bossLim(b);if(Math.abs(b.x)>=L-1||Math.abs(b.y)>=L-1){wall=1;break}}
 b.hurt=0;b.vx=b.vy=0;if(wall&&stunWall){shake=10;sfx('boom');puff(b.x,b.y,12,'#aaa');b.stunB=1.1;yield 1.1}else yield .3}
function* jumpSlam(b,mult){
 const a=aimB(b),d=Math.min(dist(b,P),170),L=bossLim(b),tx=cl(b.x+Math.cos(a)*d,-L,L),ty=cl(b.y+Math.sin(a)*d,-L,L);
 hz('circ',{x:tx,y:ty,r:b.r+16,d:.66,dur:.1,dmg:b.dm*1.3});b.face=sfOf(tx-b.x,ty-b.y,b.face);sfx('jump');const sx=b.x,sy=b.y;
 for(let t=0;t<=.6;t+=.03){const k=t/.6;b.x=lerp(sx,tx,k);b.y=lerp(sy,ty,k);b.jz=Math.sin(k*Math.PI)*80;yield .03}b.jz=0;quake(b,mult)}
function* summon(b,n,ty){if(E.filter(e=>!e.dead&&!e.boss).length>4){yield .3;return}b.cast=1;sfx('roar');yield .5;for(let i=0;i<n;i++){const a=i/n*6.283+R(),L=room.R-20;SQ.push({t:.1+i*.16,x:cl(b.x+Math.cos(a)*50,-L,L),y:cl(b.y+Math.sin(a)*50,-L,L),type:ty||'mite'})}yield .9;b.cast=0}
function radial(b,n,sp,dm,o,off){for(let i=0;i<n;i++)eshot(b.x,b.y,(off||0)+i/n*6.2832,sp,dm,Object.assign({alt:Math.max(12,b.alt+10)},o||{}))}
function spread(b,n,step,sp,dm,o){const a=aimB(b);for(let k=0;k<n;k++)eshot(b.x,b.y,a+(k-(n-1)/2)*step,sp,dm,Object.assign({alt:Math.max(12,b.alt+10)},o||{}))}
const BA=[];
BA[0]=[ // File Infector
 function*(b){for(let i=0;i<(b.p2?2:1);i++)yield*charge(b,b.p2?330:270,.9)},
 function*(b){yield*summon(b,b.p2?4:3)},
 function*(b){yield*jumpSlam(b,1);if(b.p2)spread(b,5,.35,140,b.dm*.7,{col:'#ff9a9a'});yield .5}
];
BA[1]=[ // Boot Sector
 function*(b){const n=b.p2?2:1,ts=70,R_=room.R;for(let r=0;r<n;r++){const par=(r+ri(0,1))%2;b.cast=1;sfx('warn');for(let i=-R_;i<R_;i+=ts)for(let j=-R_;j<R_;j+=ts)if((((i+j)/ts)&1)==par)hz('rect',{x0:i,y0:j,x1:i+ts,y1:j+ts,d:1.1,dur:.4,dmg:b.dm*1.3,col:'#38bdf8',vis:'sector'});yield 1.6;b.cast=0;yield .25}},
 function*(b){yield*jumpSlam(b,1);yield .4},
 function*(b){for(let i=0;i<(b.p2?5:4);i++){sfx('zap');radial(b,8,150,b.dm*.8,{kind:'bit',r:4,life:3,col:'#38bdf8'},i%2?Math.PI/8:0);yield .5}yield .3},
 function*(b){room.dark=5.5;sfx('roar');toast('ไฟดับ! ระบบกำลังบูต','ตามแสงตาสีแดงของมัน');yield .8;for(let i=0;i<3;i++)yield*charge(b,300,.9);room.dark=Math.min(room.dark,.5)}
];BA[1].p2only=1;
BA[2]=[ // Macro
 function*(b){const a=R()*6.28;yield*flyTo(b,P.x+Math.cos(a)*110,P.y+Math.sin(a)*110,170);for(let v=0;v<(b.p2?4:3);v++){b.face=sfOf(P.x-b.x,P.y-b.y,b.face);sfx('zap');spread(b,5,.2,150,b.dm,{kind:'doc',r:5,col:'#fff'});yield .6}},
 function*(b){b.cast=1;sfx('warn');const pts=[[P.x,P.y]];for(let i=0;i<(b.p2?4:3);i++){const a=R()*6.28,d=rnd(50,140);pts.push([P.x+Math.cos(a)*d,P.y+Math.sin(a)*d])}pts.forEach((q,i)=>hz('circ',{x:q[0],y:q[1],r:24,d:.95+i*.14,dur:.3,dmg:b.dm*1.5,vis:'win',col:'#9fb4d9'}));yield 2;b.cast=0},
 function*(b){b.fade=1;yield .35;const a=aimB(b)+Math.PI+rnd(-.8,.8),L=bossLim(b);b.x=cl(P.x+Math.cos(a)*130,-L,L);b.y=cl(P.y+Math.sin(a)*130,-L,L);b.face=sfOf(P.x-b.x,P.y-b.y,b.face);puff(b.x,b.y,10,'#fff');b.fade=0;yield .3;for(let i=0;i<3;i++){sfx('zap');spread(b,1,0,190,b.dm,{kind:'doc',r:5,col:'#fff'});yield .16}if(b.p2)SQ.push({t:.2,x:b.x,y:b.y,type:'bat'});yield .4},
 function*(b){if(E.some(e=>e.type=='pop'&&!e.dead)){yield .3;return}b.cast=1;sfx('warn');toast('ป๊อปอัป Enable Content!','อย่าโจมตีมัน ปล่อยให้ปิดเอง');for(let i=0;i<(b.p2?3:2);i++){const a=R()*6.28,L=room.R-30,e=mkE('pop',cl(P.x+Math.cos(a)*90,-L,L),cl(P.y+Math.sin(a)*90,-L,L));e.life=5.5;E.push(e);puff(e.x,e.y,8,'#fff')}yield 1;b.cast=0;yield .6},
 function*(b){yield*flyTo(b,0,0,160);sfx('roar');b.cast=1;for(let i=0;i<14;i++){const[x,y]=i%3==0?[P.x,P.y]:[rnd(-room.R+20,room.R-20),rnd(-room.R+20,room.R-20)];hz('circ',{x,y,r:22,d:.8,dur:.25,dmg:b.dm,vis:'win',col:'#9fb4d9'});yield .2}b.cast=0;yield .6}
];BA[2].p2only=1;
BA[3]=[ // Multipartite - boot half
 function*(b){yield*charge(b,b.p2?300:250,.9);yield .3},
 function*(b){yield*jumpSlam(b,.9);yield .6},
 function*(b){b.cast=1;sfx('warn');for(let i=0;i<(b.p2?3:2);i++){hz('circ',{x:P.x,y:P.y,r:30,d:.9,dur:.35,dmg:b.dm*1.2,col:'#e879f9',vis:'sector'});yield .6}yield .6;b.cast=0}
];
const BA3B=[ // Multipartite - file half
 function*(b){const a=R()*6.28;yield*flyTo(b,P.x+Math.cos(a)*120,P.y+Math.sin(a)*120,160);for(let v=0;v<(b.p2?3:2);v++){b.face=sfOf(P.x-b.x,P.y-b.y,b.face);sfx('zap');spread(b,3,.22,150,b.dm*.85,{kind:'exe',r:5,col:'#e879f9'});yield .75}yield .5},
 function*(b){yield*summon(b,2)},
 function*(b){yield*flyTo(b,rnd(-60,60),rnd(-60,60),170);sfx('roar');radial(b,10,120,b.dm*.75,{col:'#f5b8ff',r:4},b.t);yield 1.1}
];
function mutate(b){b.form=(b.form+1+ri(0,1))%3;num(b.x,b.y,b.alt+b.h+10,'SIG#'+ri(4096,65535).toString(16).toUpperCase(),'info');sfx('zap');burst(b.x,b.y,b.alt+16,10,PCOL[b.form])}
BA[4]=[ // Polymorphic
 function*(b){mutate(b);yield .3;const a=R()*6.28;yield*flyTo(b,P.x+Math.cos(a)*120,P.y+Math.sin(a)*120,190);for(let v=0;v<3;v++){b.face=sfOf(P.x-b.x,P.y-b.y,b.face);sfx('zap');const n=b.form==0?5:b.form==1?3:1;spread(b,n,.22,b.form==2?230:150,b.dm,{col:PCOL[b.form],r:b.form==2?6:4});yield b.form==2?.35:.6}yield .3},
 function*(b){mutate(b);b.cast=1;sfx('roar');toast('ร่างโคลนปรากฏ!','ตัวจริงคือตัวที่โจมตี');const sp=()=>shuffle([0,1,2].map(i=>{const a=i/3*6.283+R();return[Math.cos(a)*room.R*.55,Math.sin(a)*room.R*.55]}));let S=sp();const ds=[];
  for(let i=0;i<2;i++){const d=mkE('decoy',b.x,b.y);Object.assign(d,{z:4,tx:S[i+1][0],ty:S[i+1][1],form:b.form,face:-1,t:b.t,alt:b.alt,w:b.w,h:b.h,r:b.r});E.push(d);ds.push(d)}
  yield .2;b.cast=0;yield*flyTo(b,S[0][0],S[0][1],220);
  for(let r=0;r<(b.p2?4:3);r++){yield .8;b.tel=1;sfx('warn');yield .45;b.tel=0;spread(b,3,.25,170,b.dm,{col:PCOL[b.form],r:5});yield .3;S=sp();let j=1;for(const d of ds)if(!d.dead){d.tx=S[j][0];d.ty=S[j][1];j++}yield*flyTo(b,S[0][0],S[0][1],260)}
  for(const d of ds)if(!d.dead){d.dead=1;puff(d.x,d.y,8,'#fff')}yield .4},
 function*(b){mutate(b);yield*flyTo(b,0,0,180);b.cast=1;sfx('roar');for(let i=0;i<(b.p2?26:16);i++){const a=b.t*3+i*.7;for(const o of[0,Math.PI*2/3,Math.PI*4/3])eshot(b.x,b.y,a+o,115,b.dm*.75,{col:PCOL[(i>>2)%3],r:4,alt:b.alt+10});yield .1}b.cast=0;yield .5}
];
BA[5]=[ // Resident
 function*(b){if(b.ghost){yield .3;return}b.ghost=1;b.gT=12;sfx('roar');let sx=0,sy=0;for(let k=0;k<20;k++){const a=R()*6.28,d=rnd(room.R*.45,room.R*.75);sx=Math.cos(a)*d;sy=Math.sin(a)*d;if(Math.hypot(sx-P.x,sy-P.y)>90)break}room.sw={x:sx,y:sy};toast('มันสิงเข้าไปในแรม! (อมตะ)','ไปกดสวิตช์ COLD REBOOT');yield .6},
 function*(b){for(let i=0;i<(b.p2?3:2);i++){const tx=P.x+rnd(-30,30),ty=P.y+rnd(-30,30);PR.push({own:'e',kind:'leak',x:b.x,y:b.y,alt:b.alt+10,sx:b.x,sy:b.y,tx,ty,ft:.8,vx:0,vy:0,r:5,dmg:Math.round(b.dm*.5),life:.8,t:0,pierce:0,col:'#818cf8',lob:1});hz('circ',{x:tx,y:ty,r:30,d:0,dur:.8,tel:1,col:'#818cf8'});sfx('zap');yield .45}yield .6},
 function*(b){yield*flyTo(b,0,0,170);b.cast=1;for(let i=0;i<(b.p2?3:2);i++){flashV=.18;flashC='#1d4ed8';bandThrough(P.x,P.y,R()<.5,40,1,.45,b.dm*1.5,'#3b82f6');sfx('warn');toast(':( BLUE SCREEN','');yield 1.5}b.cast=0},
 function*(b){b.fade=1;yield .3;const L=bossLim(b);b.x=cl(P.x-P.ax*50,-L,L);b.y=cl(P.y-P.ay*50,-L,L);b.face=sfOf(P.x-b.x,P.y-b.y,b.face);b.fade=0;puff(b.x,b.y,8,'#c7d2fe');b.tel=1;sfx('warn');const a=aimB(b);telLine(b.x,b.y,a,b.r*1.6,.5,'#818cf8');yield .5;b.tel=0;b.hurt=1;b.vx=Math.cos(a)*260;b.vy=Math.sin(a)*260;sfx('dash');yield .35;b.vx=b.vy=0;b.hurt=0;yield .4}
];
BA[6]=[ // Worm
 function*(b){const n=b.p2?3:2;for(let i=0;i<n;i++){const hor=R()<.5,dir=R()<.5?1:-1,L=room.R+60;b.free=1;b.hide=0;if(hor){b.x=-dir*L;b.y=P.y}else{b.x=P.x;b.y=-dir*L}b.vx=b.vy=0;b.face=hor?(dir>0?1:-1):(dir>0?-1:1);bandThrough(P.x,P.y,hor,38,0,.01,0).tel=1;HZ[HZ.length-1].dur=.95;HZ[HZ.length-1].col=R()<.5?'#ffd24a':'#4af0ff';sfx('warn');yield .95;b.hurt=1;const sp=b.p2?420:370;if(hor)b.vx=dir*sp;else b.vy=dir*sp;sfx('dash');while(Math.abs(b.x)<L+1&&Math.abs(b.y)<L+1)yield .04;b.hurt=0;b.vx=b.vy=0;yield .25}b.free=0;b.x=rnd(-room.R*.5,room.R*.5);b.y=-room.R*.6;b.face=sfOf(P.x-b.x,P.y-b.y,b.face)},
 function*(b){b.hide=1;b.vx=b.vy=0;yield .4;sfx('roar');const n=b.p2?4:3;for(let i=0;i<n;i++){const x=i==n-1?P.x:P.x+rnd(-70,70),y=i==n-1?P.y:P.y+rnd(-70,70);hz('circ',{x,y,r:22,d:.85,dur:.35,dmg:b.dm*1.4,vis:'pillar',col:'#35e08a'});yield .55}yield .7;b.x=cl(P.x+60,-bossLim(b),bossLim(b));b.y=cl(P.y-60,-bossLim(b),bossLim(b));b.hide=0;puff(b.x,b.y,8,'#35e08a');if(b.p2)SQ.push({t:.1,x:b.x,y:b.y,type:'bat'})},
 function*(b){const c=pk([[-1,-1],[1,-1],[-1,1],[1,1]]),L=bossLim(b);yield*flyTo(b,c[0]*L,c[1]*L,220);for(let i=0;i<8;i++){b.face=sfOf(P.x-b.x,P.y-b.y,b.face);sfx('zap');spread(b,2,.3,b.p2?190:165,b.dm*.8,{kind:'pkt',r:4,life:4});yield b.p2?.28:.36}yield .5}
];
BA[7]=[ // Trojan
 function*(b){for(let i=0;i<(b.p2?2:1);i++)yield*charge(b,350,1.5,1)},
 function*(b){b.open=1;sfx('roar');yield .5;const n=b.p2?5:4;for(let i=0;i<n;i++){const a=i/n*6.283;SQ.push({t:.05+i*.18,x:cl(b.x+Math.cos(a)*40,-room.R+20,room.R-20),y:cl(b.y+Math.sin(a)*40,-room.R+20,room.R-20),type:i==n-1&&b.p2?'spit':'mite'})}yield 1.3;b.open=0},
 function*(b){for(let i=0;i<(b.p2?5:3);i++){b.face=sfOf(P.x-b.x,P.y-b.y,b.face);sfx('zap');spread(b,1,0,170,b.dm*.8,{r:5,col:'#ffb36b',alt:40});yield .34}yield .3},
 function*(b){b.rear=1;sfx('warn');yield .6;b.rear=0;quake(b,1,200);if(b.p2){for(let i=0;i<3;i++)hz('circ',{x:P.x+rnd(-80,80),y:P.y+rnd(-80,80),r:18,d:.7+i*.15,dur:.25,dmg:b.dm,vis:'chain'})}yield .6}
];
BA[8]=[ // Spyware
 function*(b){b.cast=1;sfx('warn');toast('กำลังบันทึกการเคลื่อนไหว...','KEYLOGGER');const rec=[];for(let t=0;t<2;t+=.05){rec.push([P.x,P.y,P.face]);yield .05}b.cast=0;sfx('zap');
  const mk=path=>PR.push({own:'e',kind:'echo',path,x:path[0][0],y:path[0][1],alt:0,vx:0,vy:0,r:7,dmg:Math.round(b.dm),life:path.length*.05,t:0,pierce:1,col:'#2dd4bf',face:path[0][2],noWall:1});
  mk(rec);if(b.p2){yield .6;mk(rec.map(q=>[-q[0],-q[1],-q[2]]))}yield .8},
 function*(b){for(let i=0;i<(b.p2?4:3);i++){hz('circ',{x:P.x,y:P.y,r:20,d:.8,dur:.35,dmg:b.dm*1.4,vis:'beam',col:'#2dd4bf'});sfx('warn');yield .55}yield .7},
 function*(b){const a=R()*6.28;yield*flyTo(b,P.x+Math.cos(a)*130,P.y+Math.sin(a)*130,180);for(let i=0;i<(b.p2?4:3);i++){b.face=sfOf(P.x-b.x,P.y-b.y,b.face);sfx('zap');spread(b,1,0,95,b.dm*.8,{kind:'data',r:5,col:'#2dd4bf',home:1.6,drain:15,life:4});yield .5}yield .5},
 function*(b){if(E.filter(e=>!e.dead&&!e.boss).length>3){yield .3;return}b.cast=1;sfx('roar');for(let i=0;i<2;i++){const a=R()*6.28;SQ.push({t:.2+i*.2,x:Math.cos(a)*room.R*.6,y:Math.sin(a)*room.R*.6,type:'eye'})}yield .9;b.cast=0}
];BA[8].p2only=1;
BA[9]=[ // Ransomware
 function*(b){yield*flyTo(b,0,0,130);b.cast=1;sfx('warn');const n=b.p2?5:3,a=aimB(b)+Math.PI/2;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*(b.p2?58:72);hz('circ',{x:P.x+Math.cos(a)*o,y:P.y+Math.sin(a)*o,r:22,d:1.05+i*.12,dur:.5,dmg:b.dm*1.5,vis:'beam',col:'#ff2a2a'});yield .12}yield 2;b.cast=0},
 function*(b){b.cast=1;sfx('warn');for(let r=0;r<2;r++){const cx=P.x,cy=P.y;if(r==0)for(const s of[-1,1])hz('circ',{x:cx+s*60,y:cy-s*30,r:22,d:.95,dur:.3,dmg:b.dm*1.4,vis:'chain'});else for(const q of[[0,0],[-80,40],[80,-40]])hz('circ',{x:cx+q[0],y:cy+q[1],r:22,d:.95,dur:.3,dmg:b.dm*1.4,vis:'chain'});yield 1.35}b.cast=0},
 function*(b){for(let i=0;i<(b.p2?2:1);i++){sfx('warn');const a=aimB(b);PR.push({own:'e',kind:'bomb',x:b.x,y:b.y,alt:b.alt+20,vx:Math.cos(a)*55,vy:Math.sin(a)*55,r:7,dmg:0,life:2.3,t:0,pierce:0,onEnd:q=>{sfx('boom');shake=Math.max(shake,6);ringFX(q.x,q.y,4,50,'#ff7a2a');burst(q.x,q.y,q.alt,16,'#ff7a2a',160);for(let k=0;k<12;k++)eshot(q.x,q.y,k/12*6.283,125,b.dm*.85,{col:'#ff9a4a',r:4})}});yield .7}yield 2},
 function*(b){if(room.bk){yield .3;return}b.cast=1;sfx('roar');const ks=['S1','S2','DS'].filter(k=>!(P.lock[k]>0));const k=pk(ks);P.lock[k]=10;if(b.p2&&ks.length>1){const k2=pk(ks.filter(x=>x!=k));P.lock[k2]=10}const a=aimB(b)+Math.PI,L=room.R-30;room.bk={x:cl(P.x+Math.cos(a+rnd(-1,1))*room.R*.8,-L,L),y:cl(P.y+Math.sin(a+rnd(-1,1))*room.R*.8,-L,L)};flashV=.3;flashC='#ff2a2a';toast('สกิลถูกเข้ารหัส!','เก็บดิสก์ BACKUP เพื่อกู้คืน');yield 1.1;b.cast=0},
 function*(b){yield*flyTo(b,0,0,150);b.cast=1;sfx('roar');for(let i=0;i<4;i++){bandThrough(P.x,P.y,i%2==0,30,1.1,.45,b.dm*1.6,i%2?'#4af0ff':'#ffd24a');yield 1.6}b.cast=0}
];BA[9].p2only=1;
function updBoss(b,dt){
 b.t+=dt;b.fl=Math.max(0,b.fl-dt);b.stunB=Math.max(0,b.stunB-dt);
 if(b.act&&!b.dead){
  if(!b.p2&&b.hp<b.mhp*.5){b.p2=1;sfx('roar');shake=10;flashV=.35;flashC='#ff2a2a';hs=.2;toast('ฟิวส์ขาด! เฟส 2','PHASE 2');b.hurt=0;b.tel=0;b.hide=0;b.fade=0;b.cast=0;b.open=0;b.rear=0;b.vx=b.vy=0;b.jz=0;b.free=0;b.co=bossLoop(b);b.wt=1.1;for(const e of E)if(e.type=='decoy')e.dead=1;const L=bossLim(b);b.x=cl(b.x,-L,L);b.y=cl(b.y,-L,L)}
  b.imT=Math.max(0,b.imT-dt);
  if(b.ghost){b.gT-=dt;if(b.gT<=0){b.ghost=0;room.sw=null;b.hp=Math.min(b.mhp,b.hp+Math.round(b.mhp*.05));num(b.x,b.y,b.alt+b.h+6,'+REGEN','heal')}}
  if(b.frz>0){b.frz-=dt;b.vx=b.vy=0;b.hurt=0}
  else{b.wt-=dt;if(b.wt<=0){const r=b.co.next();b.wt=r.done?.3:(+r.value||.05)}}
  if(b.idle&&!b.fly&&!b.frz){const d=dist(b,P);if(d>110){const a=aimB(b);b.x+=Math.cos(a)*38*dt;b.y+=Math.sin(a)*38*dt;b.face=sfOf(P.x-b.x,P.y-b.y,b.face)}}
  if(b.idle&&b.fly&&!b.frz){b.face=sfOf(P.x-b.x,P.y-b.y,b.face);b.x+=Math.cos(b.t*.9)*14*dt;b.y+=Math.sin(b.t*1.1)*14*dt}}
 b.x+=b.vx*dt;b.y+=b.vy*dt;if(!b.free){const L=bossLim(b);b.x=cl(b.x,-L,L);b.y=cl(b.y,-L,L)}
 b.alt+=(b.hov+(b.fly?Math.sin(b.t*2.4)*3:0)-b.alt)*Math.min(1,dt*6);
 if(b.z==6){b.trail.push({x:b.x,y:b.y,a:b.alt});if(b.trail.length>60)b.trail.shift()}
 if(b.hurt&&!b.dead&&!b.hide&&Math.hypot(b.x-P.x,b.y-P.y)<b.r*.8+9)hurtP(b.dm*1.2,b)}

/* ================= combat ================= */
const calcDmg=(mult,crit)=>Math.max(1,Math.round(ST.atk*mult*rnd(.92,1.08)*(crit?ST.cdm:1)));
function hitE(e,mult,o){o=o||{};const crit=o.crit||R()<ST.crit;dealE(e,calcDmg(mult,crit),crit,o)}
function dealE(e,d,crit,o){
 if(e.dead||e.hide)return;if(e.ghost){if(!o.burn&&!(e.imT>0)){e.imT=.5;num(e.x,e.y,e.alt+e.h+6,'IMMUNE','info')}return}
 if(e.dr)d=Math.max(1,Math.round(d*(1-e.dr)));if(e.stunB>0)d=Math.round(d*1.35);
 e.hp-=d;e.fl=.09;const a=o.ang!=null?o.ang:Math.atan2(e.y-P.y,e.x-P.x);
 if(!e.arm&&!o.noKb){e.stun=Math.max(e.stun||0,.2+(o.big?.12:0));const k=(o.kb||80)*ST.kb/e.mass;e.vx=Math.cos(a)*k;e.vy=Math.sin(a)*k;if(e.s=='wind'||e.s=='leap'||e.s=='dive'||e.s=='hit'){e.s=e.fly?'hover':'run';if(!e.fly)e.alt=0}}
 if(!o.burn){num(e.x+rnd(-5,5),e.y,e.alt+e.h+4,d,crit?'crit':'e');sparks(e.x,e.y,e.alt+e.h/2,crit?11:6,crit?'#ffe27a':'#fff');hs=Math.max(hs,crit?.075:.04);shake=Math.max(shake,crit?4:(e.boss?1.5:2));sfx(crit?'crit':'hit')}
 else num(e.x,e.y,e.alt+e.h+4,d,'dot');
 if(!o.noEn)P.en=Math.min(100,P.en+ST.enHit);
 if(!o.noProc){
  if(Lv('chain')&&R()<.17+.04*Lv('chain')){let n=0;for(const o2 of E){if(n>=2)break;if(o2!==e&&!o2.dead&&!o2.hide&&Math.hypot(o2.x-e.x,o2.y-e.y)<110){boltFX(e.x,e.y,e.alt+e.h/2,o2.x,o2.y,o2.alt+o2.h/2,'#35e0ff');dealE(o2,Math.max(1,Math.round(d*.55)),false,{noProc:1,noKb:1,noEn:1});sfx('zap');n++}}}
  if(Lv('burn')){e.burn=3;e.burnD=ST.atk*.22*Lv('burn')}}
 if(e.hp<=0)killE(e)}
function killE(e){
 if(e.dead&&!e.boss)return;e.dead=1;
 if(e.boss){if(e.twin&&!e.twin.dead){e.revT=7;e.vx=0;e.vy=0;e.hurt=0;e.cast=0;e.tel=0;burst(e.x,e.y,e.alt+e.h/2,24,'#e879f9');sfx('boom');shake=8;hs=.15;toast('ร่างหนึ่งล้มแล้ว!','โค่นอีกร่างภายใน 7 วินาที');return}
  const m=room.boss;room.dieAt=e;m.dead=1;if(m.twin)m.twin.dead=1;for(const t of room.twins||[])t.revT=0;bossDie(m);return}
 if(e.type=='decoy'){num(e.x,e.y,e.alt+e.h+6,'DECOY','info');burst(e.x,e.y,e.alt+16,14,'#b4f03a');sfx('zap');return}
 if(e.type=='pop'){num(e.x,e.y,50,'ENABLED!','p');burst(e.x,e.y,26,14,'#f59e0b');sfx('bad');flashV=.2;flashC='#f59e0b';for(let i=0;i<2;i++)SQ.push({t:.2+i*.15,x:e.x+(i?16:-16),y:e.y,type:'bat'});if(!room.popWarn){room.popWarn=1;toast('คุณกด Enable Content!','แมโครทำงาน ปล่อยไวรัสออกมา')}return}
 run.kills++;P.en=Math.min(100,P.en+4);sfx('kill');burst(e.x,e.y,e.alt+e.h/2,e.el?22:12,ET[e.type].c);hs=Math.max(hs,.05);
 if(ST.leech)heal(ST.leech);
 if(R()<.07+.05*ST.mag||e.el)PU.push({x:e.x,y:e.y,alt:10,vz:140,t:0});
 if(e.type=='troj'){for(let i=0;i<2;i++){const m=mkE('mite',e.x+(i?10:-10),e.y);m.vx=(i?1:-1)*60;m.stun=.3;E.push(m)}}
 if(e.el=='volatile'){ringFX(e.x,e.y,4,40,'#ff5a2a');for(let i=0;i<8;i++)eshot(e.x,e.y,i/8*6.283,110,e.dm*.8,{col:'#ff7a3a'})}
}
function doHits(cf){
 const a=Math.atan2(P.ay,P.ax),cone=cf.big?1.9:1.3;
 for(const e of E){if(e.dead||e.hide||P.hits.has(e))continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<cf.r+14+e.r&&(d<e.r+8||adiff(Math.atan2(e.y-P.y,e.x-P.x),a)<cone)){P.hits.add(e);hitE(e,cf.dm,{kb:cf.kb,ang:a,big:cf.big})}}}
function aoe(x,y,r,mult,kb,crit){ringFX(x,y,4,r,CH[P.ci].col);let n=0;for(const e of E){if(e.dead||e.hide)continue;if(Math.hypot(e.x-x,e.y-y)<r+e.r){hitE(e,mult,{kb,ang:Math.atan2(e.y-y,e.x-x),big:1,crit});n++}}return n}
function hurtP(d,src,o){
 o=o||{};if(P.dead||P.inv>0)return false;
 if(P.fw>0)d*=.3;d*=(1-ST.dr);d=Math.max(1,Math.round(d));
 P.hp-=d;run.dmgTaken+=d;P.inv=o.dot?.3:.85;P.fl=.1;num(P.x,P.y,34,d,o.dot?'dot':'p');
 if(!o.dot){P.st='hurt';P.stT=0;const a=src?Math.atan2(P.y-src.y,P.x-src.x):Math.atan2(-P.ay,-P.ax);P.vx=Math.cos(a)*170;P.vy=Math.sin(a)*170;P.buf=0;
  shake=Math.max(shake,5);hs=Math.max(hs,.07);flashV=.22;flashC='#ff2a2a';sfx('hurt');sparks(P.x,P.y,14,8,'#ff5a5a')}
 if(Lv('thorn'))aoe(P.x,P.y,52,.9*Lv('thorn'),220);
 if(P.hp<=0)playerDie();
 return true}
function playerDie(){
 if(P.revLeft>0){P.revLeft--;P.hp=Math.round(P.mhp*.4);P.inv=2.4;flashV=.7;flashC='#fff';sfx('good');ringFX(P.x,P.y,4,90,'#35e0ff');toast('แบ็กอัพวิญญาณทำงาน','ฟื้นคืนชีพ');P.st='idle';for(const e of E)if(!e.boss&&!e.dead){e.stun=1.2;const a=Math.atan2(e.y-P.y,e.x-P.x);e.vx=Math.cos(a)*220;e.vy=Math.sin(a)*220}return}
 P.dead=1;P.hp=0;P.dT=0;sfx('bad');burst(P.x,P.y,14,26,CH[P.ci].col,150);hs=.25;shake=8}
function useKit(){P.kits--;heal(P.mhp*.4);sfx('heal');ringFX(P.x,P.y,4,26,'#6dff9a');tutFlag('kit')}

/* ================= player ================= */
function nearest(range,cone){let b=null,bd=range;const fa=Math.atan2(P.ay,P.ax);for(const e of E){if(e.dead||e.hide||e.type=='pop')continue;const d=Math.hypot(e.x-P.x,e.y-P.y)-(e.boss?e.r:0);if(cone&&adiff(Math.atan2(e.y-P.y,e.x-P.x),fa)>cone)continue;if(d<bd){bd=d;b=e}}return b}
function aimAt(e){if(!e)return;const a=Math.atan2(e.y-P.y,e.x-P.x);P.ax=Math.cos(a);P.ay=Math.sin(a);P.face=sfOf(P.ax,P.ay,P.face)}
function inDir(){const ix=cl((held.R?1:0)-(held.L?1:0)+joy.x,-1,1),iy=cl((held.DN?1:0)-(held.UP?1:0)+joy.y,-1,1),m=Math.min(1,Math.hypot(ix,iy));let wx=(ix/K1+iy/K2)/2,wy=(iy/K2-ix/K1)/2;const l=Math.hypot(wx,wy);if(l<1e-3)return null;return[wx/l,wy/l,m]}
function startAtk(step){
 const p=P,C=CH[p.ci];p.st='atk';p.step=step;p.stT=0;p.buf=0;p.hits=new Set();p.cfg=C.st[step];p.swung=0;
 const d=inDir();if(d){p.ax=d[0];p.ay=d[1];p.face=sfOf(d[0],d[1],p.face)}const e=nearest(130,d?1.2:3.2);if(e)aimAt(e);sfx('swing');tutFlag('atk')}
function startDash(){const p=P,d=inDir();if(d){p.ax=d[0];p.ay=d[1];p.face=sfOf(d[0],d[1],p.face)}if(p.dashCh==p.dashMax)p.dashCd=ST.dashCd;p.dashCh--;p.st='dash';p.stT=0;p.inv=Math.max(p.inv,.27);p.buf=0;sfx('dash');tutFlag('dash')}
function trySkill(n){
 const p=P,C=CH[p.ci],s=n==1?C.s1:C.s2;
 if(p.st=='skill'||p.st=='hurt'||p.st=='dash')return;
 if(p.lock['S'+n]>0){sfx('warn');return}
 if((n==1?p.cd1:p.cd2)>0||p.en<s.cost)return;
 p.en-=s.cost;const cd=s.cd*ST.cdMul;if(n==1){p.cd1=cd;p.cm1=cd}else{p.cd2=cd;p.cm2=cd}
 p.st='skill';p.skN=n;p.skT=0;p.skF=0;p.skD=SKD[C.id][n];p.buf=0;
 const d=inDir();if(d){p.ax=d[0];p.ay=d[1];p.face=sfOf(d[0],d[1],p.face)}const e=nearest(260,d?1:3.2);if(e)aimAt(e);sfx('skill');tutFlag('skill')}
const SKD={patch:{1:.34,2:.6},daemon:{1:.3,2:.5},root:{1:.55,2:.38}};
function pshot(o){PR.push(Object.assign({own:'p',x:P.x,y:P.y,alt:14,vx:0,vy:0,r:6,life:.8,t:0,kind:'orb',col:'#fff',pierce:1,hits:new Set(),mult:1,kb:100},o))}
function skillTick(dt){
 const p=P,C=CH[p.ci],t=p.skT,ax=p.ax,ay=p.ay,a=Math.atan2(ay,ax);
 p.vx*=Math.pow(.003,dt);p.vy*=Math.pow(.003,dt);
 if(C.id=='patch'){
  if(p.skN==1){if(t>=.1&&!p.skF){p.skF=1;pshot({x:p.x+ax*14,y:p.y+ay*14,vx:ax*310,vy:ay*310,r:14,mult:2.4,life:.85,kind:'wave',pierce:99,col:'#35e0ff',kb:140});shake=Math.max(shake,2)}}
  else{p.inv=Math.max(p.inv,.1);for(const[tm,i]of[[.08,1],[.2,2],[.32,3],[.44,4]])if(t>=tm&&p.skF<i){p.skF=i;aoe(p.x,p.y,62,1.45,170);sfx('swing');shake=Math.max(shake,2)}}}
 else if(C.id=='daemon'){
  if(p.skN==1){if(t>=.08&&!p.skF){p.skF=1;for(const o of[-.22,0,.22])pshot({x:p.x+ax*10,y:p.y+ay*10,vx:Math.cos(a+o)*300,vy:Math.sin(a+o)*300,r:5,mult:1,life:.6,kind:'dagger',pierce:2,col:'#ff4d8d',kb:70})}}
  else{p.inv=Math.max(p.inv,.2);
   if(t>=.05&&p.skF<1){p.skF=1;const e=nearest(300);p.tgt=e;PT.push({k:'ghost',x:p.x,y:p.y,f:p.face,a:heroAnim(),ci:p.ci,l:.3,t:0,c:'#ff4d8d'});
    if(e){const da=Math.atan2(e.y-p.y,e.x-p.x);p.x=e.x+Math.cos(da)*(e.r+12);p.y=e.y+Math.sin(da)*(e.r+12);collide(p,8);aimAt(e)}else{p.x+=ax*110;p.y+=ay*110;collide(p,8)}
    burst(p.x,p.y,12,12,'#ff4d8d');sfx('dash')}
   if(t>=.2&&p.skF<2){p.skF=2;const e=p.tgt;if(e&&!e.dead){hitE(e,4.2,{crit:1,kb:200,big:1,ang:Math.atan2(e.y-p.y,e.x-p.x)});boltFX(p.x,p.y,14,e.x,e.y,e.alt+e.h/2,'#ff4d8d')}else aoe(p.x+ax*16,p.y+ay*16,36,1.4,100)}}}
 else{
  if(p.skN==1){if(t>=.2&&!p.skF){p.skF=1;shake=Math.max(shake,7);sfx('boom');puff(p.x,p.y,10,'#aaa');for(let i=0;i<8;i++){const b=i/8*6.283;pshot({x:p.x+Math.cos(b)*14,y:p.y+Math.sin(b)*14,alt:0,vx:Math.cos(b)*230,vy:Math.sin(b)*230,r:10,mult:1.6,life:.5,kind:'shock',pierce:99,col:'#ffb02e',kb:260})}aoe(p.x,p.y,50,2.8,280)}}
  else{if(t>=.1&&!p.skF){p.skF=1;p.fw=5;aoe(p.x,p.y,64,1,230);sfx('good')}}}}
function updPlayer(dt){
 const p=P;
 if(p.dead){p.dT+=dt;p.t+=dt;return}
 p.t+=dt;p.inv=Math.max(0,p.inv-dt);p.fl=Math.max(0,p.fl-dt);p.cd1-=dt;p.cd2-=dt;p.fw=Math.max(0,p.fw-dt);p.slow=Math.max(0,p.slow-dt);p.comboT-=dt;for(const k in p.lock)p.lock[k]=Math.max(0,p.lock[k]-dt);
 if(p.dashCh<p.dashMax){p.dashCd-=dt;if(p.dashCd<=0){p.dashCh++;p.dashCd=ST.dashCd}}
 p.en=Math.min(100,p.en+ST.enReg*dt);
 const d=inDir(),mv=ST.mv*(p.slow>0?.55:1);
 if(hit.HL&&p.kits>0&&p.hp<p.mhp&&p.st!='hurt')useKit();
 if(hit.DS&&p.dashCh>0&&p.st!='dash'&&p.st!='skill'){if(p.lock.DS>0)sfx('warn');else startDash()}
 switch(p.st){
  case 'idle':{
   const tx=d?d[0]*mv*d[2]:0,ty=d?d[1]*mv*d[2]:0,k=Math.min(1,dt*16);p.vx+=(tx-p.vx)*k;p.vy+=(ty-p.vy)*k;
   if(d){p.ax=d[0];p.ay=d[1];p.face=sfOf(d[0],d[1],p.face)}
   if(hit.S1)trySkill(1);else if(hit.S2)trySkill(2);
   if(p.st=='idle'&&(hit.A||held.A))startAtk(p.comboT>0?p.nextStep:0);
   break}
  case 'atk':{
   const cf=p.cfg,C=CH[p.ci];p.stT+=dt*ST.asp;const pr=p.stT/cf.d;
   if(held.A||hit.A)p.buf=1;
   if(pr<cf.h1){const l=cf.lg*(1-pr*.6);p.vx=p.ax*l;p.vy=p.ay*l}else{p.vx*=Math.pow(.02,dt);p.vy*=Math.pow(.02,dt)}
   if(pr>=cf.h0&&!p.swung){p.swung=1;if(cf.quake){shake=Math.max(shake,4);puff(p.x+p.ax*30,p.y+p.ay*30,6,'#aaa')}}
   if(pr>=cf.h0&&pr<=cf.h1)doHits(cf);
   if(hit.S1&&pr>cf.h0)trySkill(1);else if(hit.S2&&pr>cf.h0)trySkill(2);
   else if(p.buf&&pr>=.8&&p.step+1<C.st.length)startAtk(p.step+1);
   else if(pr>=1){p.st='idle';p.nextStep=p.step+1<C.st.length?p.step+1:0;p.comboT=.3;if(p.buf&&held.A)startAtk(p.nextStep)}
   break}
  case 'skill':{p.skT+=dt;skillTick(dt);if(p.skT>=p.skD)p.st='idle';break}
  case 'dash':{p.stT+=dt;p.vx=p.ax*330;p.vy=p.ay*330;if(Math.floor(p.stT*60)%3==0)PT.push({k:'ghost',x:p.x,y:p.y,f:p.face,a:heroAnim(),ci:p.ci,l:.22,t:0,c:CH[p.ci].col});if(p.stT>=.2){p.st='idle';p.vx*=.3;p.vy*=.3}break}
  case 'hurt':{p.stT+=dt;p.vx*=Math.pow(.02,dt);p.vy*=Math.pow(.02,dt);if(p.stT>=.26)p.st='idle';break}
 }
 p.x+=p.vx*dt;p.y+=p.vy*dt;collide(p,8);
 p.moved+=Math.hypot(p.x-p.lx,p.y-p.ly);p.lx=p.x;p.ly=p.y}

/* ================= projectiles / hazards / pickups ================= */
function updPR(dt){
 for(const q of PR){
  q.t+=dt;if(q.t>q.life){q.dead=1;if(q.lob)hz('circ',{x:q.tx,y:q.ty,r:30,d:0,dur:4.5,dmg:q.dmg,pool:1,col:'#818cf8'});if(q.onEnd)q.onEnd(q);continue}
  if(q.home&&q.own=='e'){const cur=Math.atan2(q.vy,q.vx),sp=Math.hypot(q.vx,q.vy);let d=Math.atan2(P.y-q.y,P.x-q.x)-cur;d=Math.atan2(Math.sin(d),Math.cos(d));const na=cur+cl(d,-q.home*dt,q.home*dt);q.vx=Math.cos(na)*sp;q.vy=Math.sin(na)*sp}
  if(q.lob){const k=q.t/q.ft;q.x=lerp(q.sx,q.tx,k);q.y=lerp(q.sy,q.ty,k);q.alt=20+Math.sin(k*Math.PI)*70;continue}
  q.x+=q.vx*dt;q.y+=q.vy*dt;
  if(q.path){const pp=q.path[Math.min(q.path.length-1,Math.floor(q.t/.05))];q.x=pp[0];q.y=pp[1];q.face=pp[2]}
  if(q.own=='e'){
   if(q.dmg>0&&!q.hitP&&Math.hypot(q.x-P.x,q.y-P.y)<q.r+8){if(hurtP(q.dmg,q)){q.hitP=1;if(q.drain){P.en=Math.max(0,P.en-q.drain);num(P.x,P.y,46,'-'+q.drain+' EN','info')}if(!q.pierce)q.dead=1}}}
  else{
   for(const e of E){if(e.dead||e.hide||q.hits.has(e))continue;if(Math.hypot(q.x-e.x,q.y-e.y)<q.r+e.r){q.hits.add(e);hitE(e,q.mult,{kb:q.kb,ang:Math.atan2(q.vy,q.vx)});q.pierce--;if(q.pierce<=0){q.dead=1;break}}}}
  if(!q.noWall&&q.kind!='bomb'&&inOb(q.x,q.y,0)){q.dead=1;puff(q.x,q.y,3,q.col||'#fff')}
  const L=room.R+40;if(Math.abs(q.x)>L||Math.abs(q.y)>L)q.dead=1}
 PR=PR.filter(q=>!q.dead)}
function hzHit(h,x,y,rad){
 if(h.k=='circ')return Math.hypot(x-h.x,y-h.y)<h.r+rad;
 if(h.k=='rect')return x>h.x0-rad&&x<h.x1+rad&&y>h.y0-rad&&y<h.y1+rad;
 if(h.k=='line'){const dx=x-h.x,dy=y-h.y,ca=Math.cos(h.a),sa=Math.sin(h.a),al=dx*ca+dy*sa,pe=Math.abs(-dx*sa+dy*ca);return al>-rad&&al<h.len+rad&&pe<h.w/2+rad}
 if(h.k=='ring'){const r=h.r0+h.sp*(h.t-h.d);return Math.abs(Math.hypot(x-h.x,y-h.y)-r)<h.th+rad}
 return false}
function updHZ(dt){
 for(const h of HZ){h.t+=dt;
  if(!h.tel&&h.t>=h.d&&h.t<h.d+h.dur&&h.dmg>0&&hzHit(h,P.x,P.y,7)){if(h.pool){h.tk=(h.tk||0)-dt;if(h.tk<=0){h.tk=.5;hurtP(h.dmg,null,{dot:1});P.slow=.6}}else if(!h.hp){if(hurtP(h.dmg,h.k=='circ'?h:null))h.hp=1}}
  if(h.t>h.d+h.dur)h.dead=1}
 HZ=HZ.filter(h=>!h.dead)}
function updPU(dt){
 for(const u of PU){u.t+=dt;u.vz-=GRAV*.8*dt;u.alt+=u.vz*dt;if(u.alt<=4){u.alt=4;u.vz=Math.abs(u.vz)>40?-u.vz*.3:0}
  const d=Math.hypot(P.x-u.x,P.y-u.y),mr=22+ST.mag*34;if(u.t>.3&&d<mr){u.x+=(P.x-u.x)*Math.min(1,dt*6);u.y+=(P.y-u.y)*Math.min(1,dt*6)}
  if(u.t>.25&&d<13&&P.hp<P.mhp){heal(P.mhp*.1);u.dead=1;sfx('heal')}if(u.t>16)u.dead=1}
 PU=PU.filter(u=>!u.dead)}
function updFX(dt){
 for(const p of PT){p.t+=dt;if(!p.k){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vz-=(p.gr||0)*dt;p.z+=p.vz*dt;if(p.z<0){p.z=0;p.vz*=-.3;p.vx*=.6;p.vy*=.6}}}PT=PT.filter(p=>p.t<p.l);if(PT.length>400)PT.splice(0,PT.length-400);
 for(const d of DN){d.t+=dt;d.h+=d.vh*dt;d.vh*=Math.pow(.2,dt)}DN=DN.filter(d=>d.t<d.l)}

/* ================= rooms & run flow ================= */
function startRun(ci){
 P=newPlayer(ci);run={idx:0,z:0,kills:0,hard:0,right:0,wrong:0,time:0,dmgTaken:0,bosses:0};
 P.kits=2+SAVE.up.kit;P.revLeft=SAVE.up.rev;recalc();P.hp=P.mhp;P.dashCh=P.dashMax;
 if(SAVE.up.rel)giveRelic(pk(RL.filter(r=>r.id!='rev').map(r=>r.id)),1);
 SAVE.runs++;putSave();state='play';modal=null;paused=false;cine=null;tut=SAVE.tut?null:{i:0};
 menuHero=-1;hideOv();buildHud();startRoom(0);fade=1;fadeDir=-1}
function startRoom(idx){
 run.idx=idx;const z=idx>>1,k=idx&1,type=k?'boss':'fight';run.z=z;const Rr=type=='boss'?190:(z%2?320:290);
 room={z,type,idx,elite:!k&&z>=1&&(z%2==1||z>=5),R:Rr,ob:[],bp:[],waves:[],wave:0,waveT:0,state:'fight',door:false,t:0,leaving:0,bt:0,ct:0,boss:null,dark:0,sw:null,bk:null,twins:null,dieAt:null,popWarn:0,exit:{x:Rr-45,y:-Rr+45}};
 const sp={x:-Rr+45,y:Rr-45};
 if(type!='boss'){const n=ri(4,6);for(let i=0;i<n;i++){for(let t=0;t<40;t++){const s=ri(14,26),x=rnd(-Rr+50,Rr-50),y=rnd(-Rr+50,Rr-50);if(Math.hypot(x-sp.x,y-sp.y)<100||Math.hypot(x-room.exit.x,y-room.exit.y)<90||room.ob.some(o=>Math.abs(o.x-x)<o.s+s+46&&Math.abs(o.y-y)<o.s+s+46))continue;room.ob.push({x,y,s,h:ri(22,50)});break}}}
 const rg=rng(idx*97+3+z);for(let e=0;e<4;e++){const far=e==0||e==3;for(let t=-Rr+10;t<Rr;t+=46+rg()*40){const o=Rr+24+rg()*18,s=far?9+rg()*12:5+rg()*5,h=far?36+rg()*80:4+rg()*8;room.bp.push(e==0?{x:t,y:-o,s,h}:e==1?{x:o,y:t,s,h}:e==2?{x:t,y:o,s,h}:{x:-o,y:t,s,h})}}
 room.fl=mkFloor(z,Rr,idx*31+z*7+1);
 E=[];PR=[];HZ=[];PT=[];DN=[];PU=[];SQ=[];
 P.x=sp.x;P.y=sp.y;P.vx=0;P.vy=0;P.st='idle';P.inv=1;P.ax=.7;P.ay=-.7;P.face=1;P.hits=new Set();P.lx=P.x;P.ly=P.y;cam.x=cl(P.x,-Rr*.55,Rr*.55);cam.y=cl(P.y,-Rr*.55,Rr*.55);P.fw=0;P.lock={};
 mZ=z;musOn=true;mMode=1;
 room.waves=type=='boss'?[]:makeWaves();
 updateHudRoom();
 if(type=='boss'){const b=mkBoss(z);E.push(b);room.boss=b;
  if(z==3){b.x=room.R*.45;b.y=-room.R*.05;const b2=mkBoss(3);Object.assign(b2,{part:1,w:30,h:30,r:15,fly:1,x:-room.R*.05,y:-room.R*.45,face:1,hov:40});b.twin=b2;b2.twin=b;E.push(b2);room.twins=[b,b2]}
  room.state='cine';startCine(z)}
 else{room.state='card';showZoneCard(z)}}
function updCine(dt){
 cine.t+=dt;const b=room.boss;b.t+=dt;
 const e=cl((cine.t-.35)/.85,0,1);for(const bb of room.twins||[b])bb.alt=lerp(300,bb.hov,e*e);
 cam.x+=(lerp(P.x,b.x,.6)-cam.x)*Math.min(1,dt*3);cam.y+=(lerp(P.y,b.y,.6)-cam.y)*Math.min(1,dt*3);
 if(e>=1&&!cine.landed){cine.landed=1;shake=10;sfx('boom');flashV=.35;flashC='#fff';puff(b.x,b.y,14,'#aaa')}
 if(cine.t>=cine.dur||(cine.t>1.7&&(hit.A||hit.S1||hit.DS)))endCine()}
function endCine(){cine=null;hideCine();room.state='boss';for(const b of room.twins||[room.boss]){b.alt=b.hov;b.act=1;b.wt=.7+(b.part?.9:0)}mMode=2;sfx('roar')}
function clearRoom(){room.state='clear';room.ct=.9;sfx('good');toast('ห้องสะอาด!','');hs=.12;heal(P.mhp*.06);if(tut)tutFlag('clear')}
function bossDie(b){
 b.dead=1;room.state='bossdie';room.bt=0;room.bx=0;PR=[];HZ=[];SQ=[];room.dark=0;room.sw=null;room.bk=null;P.lock={};
 for(const e of E)if(!e.boss&&!e.dead){e.dead=1;burst(e.x,e.y,e.alt+8,8,'#fff')}
 hs=.5;flashV=.6;flashC='#fff';shake=12;sfx('boom');mMode=0;run.bosses++}
function updRoom(dt){
 room.t+=dt;
 if(room.state=='fight'){
  const alive=E.some(e=>!e.dead);
  if(!alive&&SQ.length==0){if(room.wave<room.waves.length){room.waveT-=dt;if(room.waveT<=0)spawnWave()}else clearRoom()}}
 else if(room.state=='boss'){
  room.dark=Math.max(0,room.dark-dt);
  if(room.twins)for(const t of room.twins){if(t.dead&&t.revT>0){t.revT-=dt;if(t.revT<=0){t.revT=0;t.dead=0;t.hp=Math.round(t.mhp*.5);t.wt=.6;t.tel=0;t.hurt=0;t.co=bossLoop(t);burst(t.x,t.y,t.alt+t.h/2,22,'#e879f9');toast('ร่างที่ล้มฟื้นคืนชีพ!','ต้องกำจัดให้ครบทุกจุด');sfx('roar');shake=6}}}
  if(room.sw&&Math.hypot(P.x-room.sw.x,P.y-room.sw.y)<20){const b=room.boss;room.sw=null;b.ghost=0;b.frz=2.6;b.stunB=3;flashV=.8;flashC='#fff';shake=8;sfx('boom');toast('COLD REBOOT!','ล้างแรมแล้ว มันโผล่ออกมา');P.en=Math.min(100,P.en+25)}
  if(room.bk){const k=room.bk;if(!Object.values(P.lock).some(v=>v>0))room.bk=null;else if(Math.hypot(P.x-k.x,P.y-k.y)<20){room.bk=null;P.lock={};heal(P.mhp*.08);sfx('heal');ringFX(P.x,P.y,4,36,'#7dd3fc');toast('กู้คืนจาก Backup สำเร็จ','3-2-1 BACKUP')}}}
 else if(room.state=='bossdie'){
  room.bt+=dt;room.bx+=dt;const b=room.dieAt||room.boss;
  if(room.bx>.12){room.bx=0;burst(b.x+rnd(-20,20),b.y+rnd(-20,20),b.alt+rnd(0,b.h),10,pk(['#fff','#ffe27a','#ff7a2a']),140);sfx('kill');shake=Math.max(shake,4)}
  if(room.bt>2.3){room.state='quiz';E=[];bossCleared()}}
 else if(room.state=='clear'){room.ct-=dt;if(room.ct<=0){room.state='reward';openReward(room.elite?[38,50,12]:[66,30,4],()=>{room.state='open';room.door=true;sfx('door');toast('ประตูเปิดแล้ว','ไปที่ทางออกมุมขวา →')})}}
 else if(room.state=='open'){if(room.door&&Math.hypot(P.x-room.exit.x,P.y-room.exit.y)<24&&!room.leaving){room.leaving=1;doFade(()=>startRoom(run.idx+1))}}}
function afterBoss(){
 P.kits=Math.min(4,P.kits+1);heal(P.mhp*.35);
 if(run.z>=9){endRun(true);return}
 doFade(()=>startRoom(run.idx+1))}
function endRun(win){
 const cores=Math.floor(run.kills/6)+run.idx*2+run.bosses*10+(win?50:0);
 SAVE.cores+=cores;SAVE.best=Math.max(SAVE.best,run.idx+(win?1:0));if(win)SAVE.wins++;if(!SAVE.tut&&run.idx>=1)SAVE.tut=1;putSave();
 state='end';musOn=false;showEnd(win,cores)}
function doFade(cb){fadeDir=1;fadeCb=cb}
function rollTier(w){let r=R()*(w[0]+w[1]+w[2]);return r<w[0]?0:r<w[0]+w[1]?1:2}
function rollRelics(w){const ids=shuffle(RL.map(r=>r.id));return ids.slice(0,3).map(id=>({id,tier:rollTier(w)}))}

/* ================= tutorial ================= */
function tutUpd(){
 if(!tut)return;const t=document.body.classList.contains('touch'),S=[
  ['เดินอิสระ 8 ทิศ',t?'ลากจอยสติ๊กที่มุมซ้ายล่าง':'กด <b>W A S D</b> หรือ <b>ลูกศร</b> เพื่อเดินไปรอบสนาม',()=>P.moved>140],
  ['โจมตี',t?'กดปุ่ม <b>โจมตี</b> ค้างหรือกดรัวเพื่อทำคอมโบ (เล็งศัตรูใกล้สุดอัตโนมัติ)':'กด <b>J</b> หรือคลิกเมาส์เพื่อโจมตี กดต่อเนื่องเป็นคอมโบ (เล็งศัตรูใกล้สุดอัตโนมัติ)',()=>P.did.atk],
  ['แดช',t?'กดปุ่ม <b>แดช</b> เพื่อพุ่งหลบ ตัวจะไม่โดนโจมตีชั่วขณะ':'กด <b>Space</b> หรือ <b>Shift</b> เพื่อแดชหลบไปทางที่เดิน ตัวจะไม่โดนโจมตีชั่วขณะ',()=>P.did.dash],
  ['สกิล',t?'กดปุ่มสกิล 2 ปุ่ม ใช้พลังงานแถบสีฟ้า (ตีโดนเพื่อชาร์จ)':'กด <b>K</b> หรือ <b>L</b> ใช้สกิล ใช้พลังงานแถบสีฟ้า (ตีโดนเพื่อชาร์จ)',()=>P.did.skill],
  ['กำจัดไวรัส','กำจัดไวรัสให้หมดห้อง เลือกเรลิก แล้วเดินไปทางออกที่มุมขวาของสนาม',()=>P.did.clear]];
 const tip=$('tip');
 if(tut.i>=S.length){tut=null;SAVE.tut=1;putSave();tip.hidden=true;return}
 const s=S[tut.i];tip.hidden=false;if(tut.shown!==tut.i){tut.shown=tut.i;tip.innerHTML='ฝึก '+(tut.i+1)+'/'+S.length+' · '+s[0]+' — '+s[1]}
 if(s[2]()){tut.i++;sfx('good')}}

/* ================= main update ================= */
function update(dt){
 gt+=dt;
 if(fadeDir==1){fade+=dt*3.2;if(fade>=1){fade=1;fadeDir=-1;const c=fadeCb;fadeCb=null;if(c)c()}}else if(fadeDir==-1){fade-=dt*3.2;if(fade<=0){fade=0;fadeDir=0}}
 if(state=='title'||state=='end'){updFX(dt);return}
 if(state!='play'||modal||paused)return;
 flashV=Math.max(0,flashV-dt*1.8);shake=Math.max(0,shake-dt*26);
 if(cine){updCine(dt);updFX(dt);return}
 if(hs>0){hs-=dt;return}
 run.time+=dt;
 if(fadeDir==1)return;
 updRoom(dt);updPlayer(dt);
 for(const e of E)updE(e,dt);
 E=E.filter(e=>!e.dead||e.boss);updSQ(dt);updPR(dt);updHZ(dt);updPU(dt);updFX(dt);
 let tx=P.x+P.ax*18,ty=P.y+P.ay*18;const bb=room.boss;if(bb&&!bb.dead&&!bb.hide&&!bb.free&&room.state=='boss'){tx=lerp(tx,bb.x,.4);ty=lerp(ty,bb.y,.4)}const cm=room.R*.55;tx=cl(tx,-cm,cm);ty=cl(ty,-cm,cm);cam.x+=(tx-cam.x)*Math.min(1,dt*7);cam.y+=(ty-cam.y)*Math.min(1,dt*7);
 if(P.dead&&P.dT>1.5&&state=='play')endRun(false);
 tutUpd()}
