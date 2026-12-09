/* ================= online co-op (2 players) ================= */
/* Host-authoritative: the host runs the whole world and shares it through
   presence (room + enemies, ~12/s) and the 'pz' topic (projectiles + hazards).
   The guest plays its own hero, sends hits ('hit'), and receives melee hits ('hurt').
   Uses the artifact room capability: join('kal-<code>'). */
const NET={rm:null,room0:null,role:null,code:'',on:0,allow:0,me:'',gp:'',runId:0,gRun:0,hits:[],tH:0,tP:0,tZ:0,goneT:0,gone:0,st:'idle',err:'',hp:null,lbKey:''};
let RPX=null,NID=0;
const nid=o=>o.nid||(o.nid=++NID);
const r1=v=>typeof v=='number'?(isFinite(v)?Math.round(v*10)/10:0):v===true?1:v===false?0:typeof v=='string'?v:0;
const EF=['nid','type','x','y','alt','jz','face','fl','s','st','t','h','w','r','el','burn','spawnT','life','fly','hp','mhp','dead','hide','boss'];
const BF=['z','cast','fade','form','frz','ghost','hurt','open','p2','part','rear','revT','stunB','tel','vx','vy','atk','atkT','hov'];
const QF=['x','y','alt','vx','vy','r','kind','col','face','life','t','own','dmg','pierce','home','lob','sx','sy','tx','ty','ft','qid'];
const HF=['k','x','y','r','x0','y0','x1','y1','a','len','w','r0','sp','th','d','dur','t','dmg','pool','col','tel','vis','hid'];
const PF=['ci','x','y','alt','face','ax','ay','st','stT','step','t','vx','vy','fw','dead','dT','inv','fl','hp','mhp','on'];
const ALLHIT={has:()=>true,add(){}};
const coopLive=()=>NET.on&&RPX&&RPX.ok&&!NET.gone;
const coopAlive=()=>coopLive()&&!RPX.dead;
const nPres=p=>{if(NET.rm)NET.rm.presence(p).catch(()=>{})};
const nEmit=(t,d)=>{if(NET.rm)NET.rm.emit(t,d).catch(()=>{})};

/* ---------- connection & lobby ---------- */
async function netRoom0(){
 if(NET.room0!==null)return NET.room0;
 const C=window.claude;NET.room0=(C&&C.use)?(await C.use('room').catch(()=>null))||false:(window.SBRT?{join:sbJoin}:false);return NET.room0}
async function netJoin(code,role){
 NET.st='join';NET.err='';showLobby();
 const r0=await netRoom0();
 if(!r0){NET.st='idle';NET.err=onClaude()?'โหมดออนไลน์ใช้ได้เมื่อเปิดเกมผ่านลิงก์ claude.ai และเข้าสู่ระบบแล้วเท่านั้น':'เชื่อมต่อระบบออนไลน์ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่';showLobby();return}
 try{
  const rm=await r0.join('kal-'+code.toLowerCase());
  NET.rm=rm;NET.code=code;NET.role=role;NET.st='in';NET.gp='';NET.on=0;NET.gRun=0;
  rm.onPeers(()=>{if(modal=='lobby')showLobby()},e=>{NET.err='การเชื่อมต่อหลุด ('+e.code+')';netDrop()});
  rm.on('hit',m=>{if(!m.isMe&&NET.role=='h')netHits(m.data)});
  rm.on('hurt',m=>{if(!m.isMe&&NET.role=='g')netHurt(m.data)});
  rm.on('pz',m=>{if(!m.isMe&&NET.role=='g')netPz(m.data)});
  if(role=='h')nPres({rmp:null,w:null,pl:null});lbPres(1);showLobby()}
 catch(e){NET.st='idle';NET.err=e&&e.code=='not_permitted'?'บัญชีนี้ใช้ห้องออนไลน์ไม่ได้ (ต้องได้รับสิทธิ์ผู้ร่วมแก้ไขของเกมนี้)':'เข้าห้องไม่สำเร็จ ('+escH(e&&e.code||'error')+') ลองใหม่อีกครั้ง';showLobby()}}
function netDrop(){const r=NET.rm;NET.rm=null;NET.on=0;NET.role=null;NET.st='idle';RPX=null;if(r)r.leave().catch(()=>{})}
function lbPres(force){
 if(!NET.rm)return;const lb={n:SC.name||'ผู้เล่น',c:SC.cls||'',ci:selCh,role:NET.role,gp:NET.gp||''},k=JSON.stringify(lb);
 if(!force&&k===NET.lbKey)return;NET.lbKey=k;nPres({lb})}
function myPeer(){if(!NET.rm)return '';const m=NET.rm.peers().find(p=>p.isMe&&p.sameTab);return m?m.peer:''}
function partner(){
 if(!NET.rm)return null;const ps=NET.rm.peers().filter(p=>!p.isMe&&p.presence&&p.presence.lb);
 if(NET.role=='h'){const gs=ps.filter(p=>p.presence.lb.role=='g');let g=gs.find(p=>p.peer===NET.gp);if(!g&&gs.length&&!NET.on){g=gs.sort((a,b)=>a.updatedAt-b.updatedAt)[0];NET.gp=g.peer;lbPres()}return g||null}
 return ps.find(p=>p.presence.lb.role=='h')||null}
function showLobby(){
 modal='lobby';const p=NET.st=='in'?partner():null,lb=p&&p.presence.lb,full=NET.role=='g'&&lb&&lb.gp&&lb.gp!==myPeer();
 const hero=CH.map((c,i)=>'<button class="btn'+(selCh==i?' pri':'')+'" data-go="lbHero" data-arg="'+i+'">'+c.n+'</button>').join('');
 let body;
 if(NET.st=='join')body='<p>กำลังเข้าห้อง...</p>';
 else if(NET.st!='in')body='<p>เล่นด้วยกัน 2 คนผ่านอินเทอร์เน็ต คนหนึ่งสร้างห้องแล้วบอกรหัส 4 ตัวให้อีกคนพิมพ์เข้าร่วม</p><div class="row"><button class="btn pri" data-go="lbNew">สร้างห้องใหม่</button></div><div class="row lbj"><input id="lbC" maxlength="4" placeholder="รหัสห้อง" autocomplete="off" spellcheck="false"><button class="btn" data-go="lbJoin">เข้าร่วม</button></div>';
 else{
  const me='<div class="lbp me"><small>คุณ · '+(NET.role=='h'?'โฮสต์':'ผู้เข้าร่วม')+'</small><b>'+escH(SC.name)+'</b><span>'+CH[selCh].n+'</span></div>';
  const ot=lb?'<div class="lbp"><small>'+(lb.role=='h'?'โฮสต์':'ผู้เข้าร่วม')+'</small><b>'+escH(cleanTxt(lb.n,40))+'</b><span>'+(CH[lb.ci|0]||CH[0]).n+'</span></div>':'<div class="lbp off"><small>รอเพื่อน...</small><b>—</b><span>ให้เพื่อนกด "เข้าร่วม" แล้วพิมพ์รหัส</span></div>';
  body='<div class="lbcode"><small>รหัสห้อง</small><b>'+escH(NET.code)+'</b></div><div class="lbps">'+me+ot+'</div>'+
   (full?'<p class="no">ห้องนี้มีผู้เล่นครบ 2 คนแล้ว</p>':NET.role=='h'?'<div class="row"><button class="btn pri" data-go="lbStart"'+(lb?'':' disabled')+'>เริ่มเกม ▶</button></div>':'<p>'+(lb?'พร้อมแล้ว รอโฮสต์กดเริ่มเกม...':'ยังไม่พบโฮสต์ในห้องนี้ ตรวจรหัสอีกครั้ง')+'</p>')}
 showOv('<div class="pn lbp0"><small class="k">ONLINE CO-OP · 2 PLAYERS</small><h3>เล่นออนไลน์ 2 คน</h3><h5>ตัวละครของคุณ</h5><div class="row dr">'+hero+'</div>'+body+(NET.err?'<p class="no">'+NET.err+'</p>':'')+'<p class="nmw">'+(onClaude()?'ผู้เล่นทั้งสองต้องเปิดเกมจากลิงก์เดียวกันบน claude.ai และเข้าสู่ระบบ':'ผู้เล่นทั้งสองต้องเปิดเกมจากลิงก์เดียวกันและต่ออินเทอร์เน็ต')+'</p><div class="row"><button class="btn" data-go="lbLeave">'+(NET.st=='in'?'ออกจากห้อง':'กลับ')+'</button></div></div>');
 const ci=$('lbC');if(ci){ci.addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();GO.lbJoin()}});setTimeout(()=>{try{ci.focus()}catch(e){}},30)}
 onKey=c=>{if(c=='Escape'){GO.lbLeave();return true}}}
GO.online=()=>askName(()=>showLobby());
GO.lbHero=i=>{selCh=+i;lbPres();showLobby()};
GO.lbNew=()=>{const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';let c='';for(let i=0;i<4;i++)c+=A[Math.floor(Math.random()*A.length)];netJoin(c,'h')};
GO.lbJoin=()=>{const v=(($('lbC')||{}).value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(v.length!=4){NET.err='รหัสห้องต้องมี 4 ตัว';showLobby();return}NET.err='';netJoin(v,'g')};
GO.lbLeave=()=>{if(NET.rm)netDrop();NET.err='';showTitle()};
GO.lbStart=()=>{if(NET.role!='h'||!partner())return;NET.on=1;NET.runId=1+Math.floor(Math.random()*1e8);SAVE.intro=1;startRun(selCh);tut=null};

/* ---------- smoothing: snapshot interpolation ----------
   Packets arrive ~8 times a second with uneven gaps. Each one carries the sender's clock (ts);
   remote heroes and enemies are drawn a little in the past, between two received samples,
   so they glide instead of jumping. Game logic still uses the latest position. */
const CLK={};
function clk(ch,ts){const n=performance.now(),s=CLK[ch]||(CLK[ch]={off:null,iv:125,lt:null});
 if(typeof ts!='number')return n;const o=n-ts;
 if(s.off==null||o<s.off||o-s.off>1500)s.off=o;else s.off+=(o-s.off)*.02;
 if(s.lt!=null){const d=ts-s.lt;if(d>0&&d<1000)s.iv+=(d-s.iv)*.15}s.lt=ts;return ts+s.off}
const rtime=ch=>{const s=CLK[ch];return performance.now()-(s?Math.min(350,s.iv+45):170)};
function bpush(o,t,x,y,a,j){const b=o._b||(o._b=[]),l=b[b.length-1];if(l&&t<=l[0])return;if(l&&Math.hypot(x-l[1],y-l[2])>140)b.length=0;b.push([t,x,y,a||0,j||0]);if(b.length>8)b.shift()}
function bget(o,rt){const b=o._b;if(!b||!b.length)return null;if(rt<=b[0][0])return b[0];
 for(let i=b.length-1;i>0;i--){const A=b[i-1],B=b[i];if(rt>=A[0]&&rt<=B[0]){const k=(rt-A[0])/((B[0]-A[0])||1);return[rt,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k,A[3]+(B[3]-A[3])*k,A[4]+(B[4]-A[4])*k]}}
 const L=b[b.length-1];if(b.length<2)return L;const A=b[b.length-2],d=(L[0]-A[0])||1,dt=Math.min(rt-L[0],110);
 return[rt,L[1]+(L[1]-A[1])/d*dt,L[2]+(L[2]-A[2])/d*dt,L[3],L[4]]}

/* ---------- presence packets ---------- */
function plPack(){const o={};for(const k of PF)o[k]=r1(P[k]);o.ri=run.idx;o.hb=Math.floor(performance.now()/500);o.ex=NET.ex|0;o.q=NET.pq=(NET.pq|0)+1;o.ts=Math.round(performance.now());return o}
function setRPX(pl,fresh){
 if(!RPX)RPX={lock:{},rel:{},order:[],hits:new Set(),pinv:0,en:0};
 for(const k of PF)RPX[k]=pl[k];RPX.ri=pl.ri;RPX.ex=pl.ex;
 const C=CH[RPX.ci|0]||CH[0];RPX.ci=CH.indexOf(C);RPX.cfg=C.st[RPX.step|0]||C.st[0];
 if(pl.ri!==RPX.lri){RPX._b=[];RPX.lri=pl.ri}
 const n=performance.now();if(pl.q!=null&&pl.q!==RPX.lq){RPX.lq=pl.q;bpush(RPX,clk('pl',pl.ts),pl.x,pl.y,pl.alt);RPX.at=n}
 if(RPX.at){const el=Math.min(.3,(n-RPX.at)/1000);RPX.t=(pl.t||0)+el;RPX.stT=(pl.stT||0)+el}
 RPX.ok=fresh&&state=='play'&&room&&pl.ri===run.idx}
function wPack(){
 const els=[],ref=RPX&&RPX.ok?RPX:P;let size=0;
 const list=E.filter(e=>!(e.dead&&!e.boss)).sort((a,b)=>(b.boss|0)-(a.boss|0)||Math.hypot(a.x-ref.x,a.y-ref.y)-Math.hypot(b.x-ref.x,b.y-ref.y));
 for(const e of list){nid(e);const a=EF.map(k=>r1(e[k]));if(e.boss){a.push(BF.map(k=>r1(e[k])));a.push((e.trail||[]).slice(-6).map(t=>[r1(t.x),r1(t.y),r1(t.a)]))}
  const s=JSON.stringify(a).length;if(size+s>2600)break;size+=s;els.push(a)}
 const rb=room.boss,tw=room.twins;
 return{ri:run.idx,rs:room.state,dr:room.door?1:0,dk:r1(room.dark||0),sw:room.sw?[r1(room.sw.x),r1(room.sw.y)]:0,bm:rb?nid(rb):0,tw:tw?tw.map(nid):0,dz:room.dieAt?nid(room.dieAt):0,k:run.kills,b:run.bosses,e:els,end:state=='end'?1:0,q:NET.q=(NET.q|0)+1,ts:Math.round(performance.now())}}
function rmPack(){return{run:NET.runId,ri:run.idx,ob:room.ob.map(o=>[r1(o.x),r1(o.y),r1(o.s),r1(o.h)]),ex:[room.exit.x,room.exit.y]}}
function pzPack(){
 const ref=RPX||P,p=[],h=[];let size=0;
 const pr=PR.slice().sort((a,b)=>Math.hypot(a.x-ref.x,a.y-ref.y)-Math.hypot(b.x-ref.x,b.y-ref.y));
 for(const z of HZ){if(!z.hid)z.hid=++NID;const o={};for(const k of HF)if(z[k]!=null&&z[k]!==false)o[k]=r1(z[k]);const s=JSON.stringify(o).length;if(size+s>1500)break;size+=s;h.push(o)}
 for(const q of pr){if(q.dead)continue;if(!q.qid)q.qid=++NID;const a=QF.map(k=>k=='own'?(q.own=='e'?1:0):r1(q[k]));const s=JSON.stringify(a).length;if(size+s>3500)break;size+=s;p.push(a)}
 return{ri:run.idx,p,h,ts:Math.round(performance.now())}}

/* ---------- guest: apply host world ---------- */
const GOK={fight:1,boss:1,clear:1,reward:1,open:1};
function netWorld(w){
 if(!w||w.ri!==run.idx||!room||w.q===NET.lastQ)return;NET.lastQ=w.q;
 run.kills=w.k|0;run.bosses=w.b|0;room.door=!!w.dr;room.dark=w.dk||0;room.sw=w.sw?{x:w.sw[0],y:w.sw[1]}:null;
 if(!GOK[room.state])return;
 const old=NET.emap||new Map(),nm=new Map(),ne=[],ct=clk('w',w.ts);
 for(const a of w.e||[]){const id=a[0];let o=old.get(id),fresh=!o;if(!o)o={};
  EF.forEach((k,i)=>{if(k=='x'||k=='y')return;if(k=='t'&&!fresh&&Math.abs((o.t||0)-a[i])<.35)return;o[k]=a[i]});
  const x=a[2],y=a[3];if(fresh){o.x=x;o.y=y}bpush(o,ct,x,y,o.alt,o.jz);
  if(o.boss&&a[EF.length]){BF.forEach((k,i)=>o[k]=a[EF.length][i]);o.trail=(a[EF.length+1]||[]).map(t=>({x:t[0],y:t[1],a:t[2]}))}
  o.dead=!!o.dead;o.hide=!!o.hide;o.fly=!!o.fly;o.el=o.el||0;nm.set(id,o);ne.push(o)}
 NET.emap=nm;E=ne;room.boss=nm.get(w.bm)||(room.type=='boss'?room.boss:null);room.twins=w.tw?w.tw.map(i=>nm.get(i)).filter(Boolean):null;if(room.twins&&!room.twins.length)room.twins=null;
 NET.dz=nm.get(w.dz)||null}
function netPz(d){
 if(NET.role!='g'||!NET.on||state!='play'||!room||!d||d.ri!==run.idx||!GOK[room.state]||room.state=='clear'||room.state=='reward'||room.state=='open')return;
 const oq=new Map(PR.filter(q=>q.rem).map(q=>[q.qid,q])),oh=new Map(HZ.filter(h=>h.rem).map(h=>[h.hid,h]));
 const np=(d.p||[]).map(a=>{const q={rem:1,hits:ALLHIT,dead:0};QF.forEach((k,i)=>q[k]=a[i]);q.own=a[11]?'e':'p';if(!q.lob)delete q.lob;if(!q.home)delete q.home;const o=oq.get(q.qid);if(o){if(o.hitP)q.hitP=1;if(Math.abs(o.t-q.t)<.4)q.t=o.t;if(!q.lob&&Math.hypot(o.x-q.x,o.y-q.y)<50){q.x=o.x+(q.x+q.vx*.06-o.x)*.25;q.y=o.y+(q.y+q.vy*.06-o.y)*.25}}return q});
 const nh=(d.h||[]).map(o=>{const h=Object.assign({rem:1},o);const p=oh.get(h.hid);if(p){h.hp=p.hp;h.tk=p.tk;if(Math.abs(p.t-h.t)<.3)h.t=p.t}return h});
 PR=np.concat(PR.filter(q=>!q.rem));HZ=nh.concat(HZ.filter(h=>!h.rem))}
function netHurt(d){if(!NET.on||state!='play'||!P||P.dead||!d||d.ri!==run.idx)return;const o=d.dot?{dot:1}:{};_hurtP(d.d|0,d.x!=null?{x:d.x,y:d.y}:null,o)}
function applyRoom(rm){NET.allow=1;try{startRoom(rm.ri)}finally{NET.allow=0}room.ob=(rm.ob||[]).map(a=>({x:a[0],y:a[1],s:a[2],h:a[3]}));if(rm.ex)room.exit={x:rm.ex[0],y:rm.ex[1]};NET.emap=new Map()}

/* ---------- host: apply guest hits ---------- */
function netHits(d){
 if(!NET.on||state!='play'||!room||!d||d.ri!==run.idx)return;
 const ohs=hs,osh=shake;
 for(const h of (d.h||[]).slice(0,80)){const e=E.find(x=>x.nid===h[0]);if(!e||e.dead||e.hide)continue;const dmg=Math.max(1,Math.min(9999,h[1]|0));
  _dealE(e,dmg,!!h[2],{ang:(h[3]|0)/100,kb:h[4]>=0?h[4]:undefined,big:h[5]?1:0,noKb:h[6]?1:0,burn:h[7]?1:0,noProc:1,noEn:1})}
 hs=Math.min(hs,Math.max(ohs,.02));shake=Math.max(osh,Math.min(shake,2))}

/* ---------- per-frame ---------- */
function netTick(dt){
 if(!NET.rm)return;
 const p=partner(),pr=p&&p.presence,fresh=!!(p&&Date.now()-p.updatedAt<8000);if(pr&&pr.lb)NET.pname=cleanTxt(pr.lb.n,40)||'ผู้เล่น';
 if(modal=='lobby'&&NET.st=='in'){const k=(p?p.peer+(pr.lb&&pr.lb.n)+(pr.lb&&pr.lb.ci)+(pr.lb&&pr.lb.gp):'-');if(k!==NET.lk){NET.lk=k;showLobby()}lbPres()}
 if(NET.on){NET.goneT=fresh?0:NET.goneT+dt;NET.gone=NET.goneT>4;if(pr&&pr.pl)setRPX(pr.pl,fresh);else if(RPX)RPX.ok=false;if(RPX)RPX.pinv=Math.max(0,RPX.pinv-dt)}
 NET.tP-=dt;NET.tZ-=dt;NET.tH-=dt;
 if(NET.role=='h'){
  if(NET.on&&state=='play'&&room&&P){
   if(NET.tP<=0){NET.tP=1/12;nPres({pl:plPack(),w:wPack()})}
   if(NET.tZ<=0&&RPX&&RPX.ok&&(room.state=='fight'||room.state=='boss')){NET.tZ=.1;nEmit('pz',pzPack())}}
  else if(NET.on&&state=='end'&&NET.tP<=0){NET.tP=.5;nPres({w:{ri:run.idx,end:1,e:[]}})}}
 else if(NET.role=='g'){
  const hw=pr&&pr.w,rm=pr&&pr.rmp,lb=pr&&pr.lb,mine=lb&&lb.gp===myPeer();
  if(modal=='lobby'&&rm&&rm.run&&rm.run!==NET.gRun&&mine&&fresh){
   NET.gRun=rm.run;NET.on=1;NET.allow=1;try{SAVE.intro=1;startRun(selCh)}finally{NET.allow=0}tut=null;applyRoom(rm)}
  if(NET.on&&state=='play'&&P){
   if(rm&&rm.run===NET.gRun&&rm.ri>run.idx&&!modal&&!CS&&!cine&&fadeDir==0){const t=rm;doFade(()=>applyRoom(t))}
   if(hw)netWorld(hw);
   if(NET.tP<=0){NET.tP=1/15;nPres({pl:plPack()})}
   if(NET.tH<=0&&NET.hits.length){NET.tH=.1;nEmit('hit',{ri:run.idx,h:NET.hits.splice(0,80)})}
   if(NET.gone&&!P.dead){toast('โฮสต์ออกจากเกมแล้ว','จบรอบนี้');NET.on=0;endRun(false)}}}}

/* ---------- remote hero drawing ---------- */
function drawRemote(){
 const r=RPX;if(!r||!r.ok)return;const ip=bget(r,rtime('pl')),ox=r.x,oy=r.y,oa=r.alt;if(ip){r.x=ip[1];r.y=ip[2];r.alt=ip[3]}
 try{drawRemote2(r)}finally{r.x=ox;r.y=oy;r.alt=oa}}
function drawRemote2(r){const s=P,sx=PSX,sy=PSY;P=r;try{drawPlayer()}finally{P=s;PSX=sx;PSY=sy}
 const q=pj(r.x,r.y,r.alt||0),nm=cleanTxt(NET.pname,16)||'P2',y=q[1]-46;
 g.font='bold 8px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#000';for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1]])g.fillText(nm,Math.round(q[0])+dx,y+dy);g.fillStyle=CH[r.ci].col||'#fff';g.fillText(nm,Math.round(q[0]),y);
 const f=r.dead?0:Math.max(0,Math.min(1,r.hp/(r.mhp||1)));px(q[0]-12,y+6,24,3,'#000');px(q[0]-11,y+7,Math.round(22*f),1,r.dead?'#555':'#6dff9a')}
function coopHud(){
 const d=$('coop');if(!d)return;const on=NET.on&&state=='play'&&RPX;d.hidden=!on;if(!on)return;
 const r=RPX,f=r.dead?0:Math.max(0,Math.min(1,(r.hp||0)/(r.mhp||1))),k=(NET.pname)+'|'+Math.round(f*50)+'|'+(r.ok?1:0)+(r.dead?1:0)+(NET.gone?1:0);if(d.dataset.k===k)return;d.dataset.k=k;
 d.innerHTML='<small>'+(NET.role=='h'?'เพื่อนร่วมทีม':'โฮสต์')+(NET.gone?' · หลุดการเชื่อมต่อ':!r.ok?' · อยู่อีกห้อง':r.dead?' · ล้ม (ฟื้นห้องถัดไป)':'')+'</small><b>'+escH(NET.pname)+'</b><i><u style="width:'+(f*100).toFixed(0)+'%"></u></i>'}

/* ---------- hooks into the game ---------- */
let _updE,_dealE,_hurtP,_startRoom,_updRoom,_killE,_spawnWave,_mkE,_mkBoss,_endRun;
function netInit(){
 const d=document.createElement('div');d.id='coop';d.hidden=true;$('hud').appendChild(d);
 _updE=updE;updE=function(e,dt){
  if(NET.on&&NET.role=='g'){e.t+=dt;e.fl=Math.max(0,(e.fl||0)-dt);const s=bget(e,rtime('w'));if(s){e.x=s[1];e.y=s[2];e.alt=s[3];e.jz=s[4]}return}
  if(!coopAlive()||e.dead)return _updE(e,dt);
  const r=RPX,dr=Math.hypot(r.x-e.x,r.y-e.y),dp=P.dead?1e9:Math.hypot(P.x-e.x,P.y-e.y);let use;
  if(e.boss){e._tt=(e._tt||0)-dt;if(e._tt<=0||(e._tr&&r.dead)||(!e._tr&&P.dead)){e._tt=4;e._tr=dr<dp}use=e._tr}else use=dr<dp;
  if(use){const s=P;P=r;try{_updE(e,dt)}finally{P=s}}else _updE(e,dt)};
 _hurtP=hurtP;hurtP=function(d,src,o){
  if(RPX&&P===RPX){if(RPX.dead||RPX.pinv>0||(RPX.inv||0)>0)return false;RPX.pinv=.85;nEmit('hurt',{ri:run.idx,d:Math.round(d),x:src&&src.x!=null?Math.round(src.x):null,y:src&&src.y!=null?Math.round(src.y):null,dot:o&&o.dot?1:0});return true}
  return _hurtP(d,src,o)};
 _dealE=dealE;dealE=function(e,d,crit,o){
  if(!(NET.on&&NET.role=='g'))return _dealE(e,d,crit,o);
  o=o||{};if(e.dead||e.hide||!e.nid)return;
  if(e.ghost){if(!o.burn&&!(e.imT>0)){e.imT=.5;num(e.x,e.y,(e.alt||0)+e.h+6,'IMMUNE','info')}return}
  const a=o.ang!=null?o.ang:Math.atan2(e.y-P.y,e.x-P.x);
  NET.hits.push([e.nid,Math.round(d),crit?1:0,Math.round(a*100),o.kb!=null?Math.round(o.kb):-1,o.big?1:0,o.noKb?1:0,o.burn?1:0]);e.fl=.09;
  if(!o.burn){num(e.x+rnd(-5,5),e.y,(e.alt||0)+e.h+4,d,crit?'crit':'e');sparks(e.x,e.y,(e.alt||0)+e.h/2,crit?11:6,crit?'#ffe27a':'#fff');try{vfxHit(e,crit,a)}catch(_){}hs=Math.max(hs,crit?.06:.03);shake=Math.max(shake,crit?3:1.5);sfx(crit?'crit':'hit')}
  if(!o.noEn)P.en=Math.min(100,P.en+ST.enHit)};
 _killE=killE;killE=function(e){if(NET.on&&NET.role=='g')return;return _killE(e)};
 _spawnWave=spawnWave;spawnWave=function(){if(NET.on&&NET.role=='g')return;return _spawnWave()};
 _mkE=mkE;mkE=function(ty,x,y,el){const e=_mkE(ty,x,y,el);if(NET.on&&NET.role=='h'){e.hp=e.mhp=Math.round(e.mhp*1.5)}return e};
 _mkBoss=mkBoss;mkBoss=function(z){const b=_mkBoss(z);if(NET.on&&NET.role=='h'){b.hp=b.mhp=Math.round(b.mhp*1.6)}return b};
 _startRoom=startRoom;startRoom=function(idx){
  if(NET.on&&NET.role=='g'&&!NET.allow)return;
  _startRoom(idx);
  if(!NET.on)return;
  NET.ex=0;PR=PR.filter(q=>!q.rem);tut=null;
  if(P.dead){P.dead=0;P.dT=0;P.hp=Math.round(P.mhp*.4);P.inv=2;P.st='idle';toast('ฟื้นคืนชีพแล้ว!','กลับมาสู้กับเพื่อนอีกครั้ง')}
  if(NET.role=='h')nPres({rmp:rmPack(),w:wPack(),pl:plPack()})};
 _updRoom=updRoom;updRoom=function(dt){
  if(NET.on&&NET.role=='g'){
   const st=room.state,w=NET.rm&&partner(),hw=w&&w.presence&&w.presence.w;
   if(st=='open'){if(room.door&&!P.dead&&Math.hypot(P.x-room.exit.x,P.y-room.exit.y)<24&&!NET.ex){NET.ex=run.idx+1;toast('รอเพื่อนเปิดประตูห้องถัดไป...','')}return}
   if(st=='fight'||st=='boss'){room.t+=dt;room.dark=Math.max(0,room.dark-dt);
    if(hw&&hw.ri===run.idx){
     if(st=='fight'&&(hw.rs=='clear'||hw.rs=='reward'||hw.rs=='open')){E=[];PR=PR.filter(q=>!q.rem);HZ=[];clearRoom()}
     else if(st=='boss'&&(hw.rs=='bossdie'||hw.rs=='quiz')){const b=NET.dz||room.boss||{x:0,y:0,alt:0,h:40};room.dieAt=b;room.state='bossdie';room.bt=0;room.bx=0;PR=PR.filter(q=>!q.rem);HZ=[];room.sw=null;room.bk=null;P.lock={};for(const e of E)if(!e.boss)e.dead=1;hs=.4;flashV=.6;flashC='#fff';shake=12;sfx('boom');mMode=0;try{vfx('darkExp',b.x,b.y,(b.alt||0)+(b.h||40)*.4)}catch(_){}}}
    return}
   return _updRoom(dt)}
  _updRoom(dt);
  if(coopAlive()){
   const r=RPX;
   if(room.state=='open'&&room.door&&!room.leaving&&r.ex===run.idx+1){room.leaving=1;doFade(()=>startRoom(run.idx+1))}
   if(room.sw&&Math.hypot(r.x-room.sw.x,r.y-room.sw.y)<20){const s=P;P=r;try{_updRoom(0)}finally{P=s}}}};
 _endRun=endRun;endRun=function(win){scoreSubmit(win);return _endRun(win)};
 const st=GO.start,ag=GO.again,qt=GO.quit,ti=GO.title;
 GO.start=()=>askName(()=>st());
 GO.again=()=>{if(NET.rm){NET.on=0;if(NET.role=='h')nPres({rmp:null,w:null});askName(()=>{lbPres(1);showLobby()})}else askName(()=>ag())};
 GO.quit=()=>{if(NET.rm)netDrop();qt()};
 GO.title=()=>{if(NET.rm)netDrop();ti()};
 setInterval(()=>{try{coopHud()}catch(e){}},200)}
