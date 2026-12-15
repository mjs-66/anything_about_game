/* ================= training room for new players ================= */
/* A safe room before the first run: one step at a time, enemies cannot hurt the player.
   Runs automatically when this player's save has tut=0; replay from the How-to-play screen. */
let TR=null,_startRunT=null;
const isTouch=()=>document.body.classList.contains('touch');
const kcT=s=>s.split(' ').map(k=>'<kbd>'+k+'</kbd>').join('');
function trSteps(){const t=isTouch();return[
 {h:'เดิน',d:t?'ลาก<b>จอยสติ๊ก</b>ที่มุมซ้ายล่างเพื่อเดินไปรอบ ๆ':'กด '+kcT('W A S D')+' เพื่อเดินไปรอบ ๆ สนาม',go:()=>{P.moved=0},ok:()=>P.moved>=180,bar:()=>Math.min(1,P.moved/180)},
 {h:'แดชหลบ',d:t?'กดปุ่ม<b>แดช</b> เพื่อพุ่งตัวหลบ ระหว่างแดชจะไม่โดนโจมตี':'กด '+kcT('Space')+' เพื่อพุ่งตัวหลบ ระหว่างแดชจะไม่โดนโจมตี',go:()=>{P.did.dash=0},ok:()=>P.did.dash},
 {h:'โจมตี',d:t?'กดปุ่ม<b>โจมตี</b> ตีไวรัสตัวนี้ให้แตก':'กด '+kcT('J')+' หรือ<b>คลิกซ้าย</b> ตีไวรัสตัวนี้ให้แตก (ตัวละครหันตามเมาส์)',go:()=>trSpawn(['mite']),ok:()=>trClear()},
 {h:'คอมโบ',d:t?'กดปุ่มโจมตี<b>ค้างไว้</b> จะฟันต่อเนื่องเป็นคอมโบ 3 จังหวะ':'กดโจมตี<b>รัว ๆ หรือค้างไว้</b> จะฟันต่อเนื่องเป็นคอมโบ 3 จังหวะ',go:()=>{},ok:()=>P.st=='atk'&&P.step>=2},
 {h:'ใช้สกิล',d:t?'กดปุ่ม<b>สกิล</b> (2 ปุ่มข้างปุ่มโจมตี) สกิลใช้พลังงานแถบสีฟ้า ตีศัตรูโดนเพื่อชาร์จ':'กด '+kcT('Q')+' หรือ '+kcT('E')+' ใช้สกิล สกิลใช้พลังงานแถบสีฟ้า ตีศัตรูโดนเพื่อชาร์จ',go:()=>{P.en=100;P.cd1=P.cd2=0;P.did.skill=0},ok:()=>P.did.skill},
 {h:'ฟื้นเลือด',d:t?'เลือดลดแล้ว! กดปุ่ม<b>ชุดซ่อมแซม</b> (รูปกากบาท) เพื่อฟื้นเลือด 40%':'เลือดลดแล้ว! กด '+kcT('H')+' ใช้ชุดซ่อมแซม ฟื้นเลือด 40% (มีจำนวนจำกัด)',go:()=>{P.hp=Math.round(P.mhp*.45);P.kits=Math.max(P.kits,1);P.did.kit=0},ok:()=>P.did.kit},
 {h:'ท่าไม้ตาย',d:()=>{const u=CH[P.ci].ul;return (t?'กดปุ่ม <b>R</b> (ปุ่มรูปหน้าฮีโร่)':'กด '+kcT('R'))+' ใช้ท่าไม้ตาย'+(u?' <b>'+u.n+'</b>':'')+' แล้วกำจัดไวรัส 3 ตัวนี้'+(u?'<span class="trl">'+u.th+'</span>':'')+'<span class="trl">ระหว่างบัพ ปุ่ม R จะลุกเป็นไฟ</span>'},
  go:()=>{P.ulCd=0;P.ulT=0;TR.ulSeen=0;trSpawn(['mite','mite','mite'])},ok:()=>{if(P.ulT>0)TR.ulSeen=1;return TR.ulSeen&&trClear()},bar:()=>(TR.ulSeen?.5:0)+(TR.n?.5*(1-E.filter(e=>!e.dead).length/TR.n):0)},
 {h:'สู้จริง',d:'ไวรัสมาแล้ว 4 ตัว! ใช้ทุกอย่างที่ฝึกมากำจัดให้หมด',go:()=>trSpawn(['mite','mite','bat','mite']),ok:()=>trClear(),bar:()=>TR.n?1-E.filter(e=>!e.dead).length/TR.n:0},
 {h:'พร้อมผจญภัยแล้ว!',d:'<span class="trl">ในเกมจริง: กำจัดไวรัสให้ครบทุกคลื่น → เลือกเรลิกเสริมพลัง → สนามจะกลายเป็นลานบอส</span><span class="trl">ทุกโซนมีบอส โค่นแล้วจะมี<b>ควิซ 1 ข้อ</b> · <b>คะแนนสอบ</b>มาจากควิซเหล่านี้ (เต็ม 10)</span>',go:()=>{},ok:()=>false,last:1}]}
function trSpawn(list){
 TR.n=list.length;list.forEach((ty,i)=>{const a=(i/list.length)*6.283+.6,r=list.length>1?95:70,x=cl(P.x+Math.cos(a)*r+40,-room.R+30,room.R-30),y=cl(P.y+Math.sin(a)*r-40,-room.R+30,room.R-30);
  const e=mkE(ty,x,y);e.hp=e.mhp=Math.max(8,Math.round(e.mhp*.6));e.dm=0;E.push(e);burst(x,y,10,10,'#35e0ff');puff(x,y,8,'#9fe8ff')});sfx('zap')}
const trClear=()=>TR.n>0&&!E.some(e=>!e.dead);
function trShow(){
 const el=$('trn'),S=TR.S,s=S[TR.i],n=S.length-1;el.hidden=false;
 el.className=s.last?'done':'';
 el.innerHTML=(s.last?'<small>ฝึกครบแล้ว</small>':'<small>ห้องฝึก · ขั้นที่ '+(TR.i+1)+' / '+n+'</small>')+'<h4>'+s.h+'</h4><p>'+(typeof s.d=='function'?s.d():s.d)+'</p>'+
  (s.last?'':'<div class="trp">'+S.slice(0,n).map((_,i)=>'<i class="'+(i<TR.i?'ok':i==TR.i?'now':'')+'"></i>').join('')+'</div><div class="trb"><u id="trbar"></u></div>')+
  '<div class="trr">'+(s.last?'<button class="btn pri" id="trgo">'+(TR.replay?'กลับหน้าหลัก':'เริ่มผจญภัย ▶')+'</button>':'<button class="btn" id="trskip">ข้ามการฝึก</button>')+'</div>';
 const sk=$('trskip');if(sk)sk.onclick=()=>{sfx('ui');trFinish()};
 const g=$('trgo');if(g){g.onclick=()=>{sfx('ui');trFinish()};setTimeout(()=>{try{g.focus()}catch(e){}},50)}}
function trTick(dt){
 if(!TR||state!='play')return;const s=TR.S[TR.i];
 if(TR.wait>0){TR.wait-=dt;if(TR.wait<=0){TR.i++;const ns=TR.S[TR.i];ns.go();trShow()}return}
 const b=$('trbar');if(b)b.style.width=((s.bar?s.bar():0)*100).toFixed(0)+'%';
 if(s.ok()){if(b)b.style.width='100%';sfx('good');burst(P.x,P.y,20,14,'#6dff9a');toast('เยี่ยม!',s.h+' ผ่านแล้ว');TR.wait=.9}}
function startTraining(ci,replay){
 TR=null;_startRunT(ci);hideOv();modal=null;tut=null;$('tip').hidden=true;
 room.state='train';room.train=1;room.waves=[];E=[];SQ=[];room.door=false;
 P.did={};P.moved=0;
 TR={i:0,S:trSteps(),n:0,wait:0,replay:!!replay,ci};TR.S[0].go();trShow()}
function trFinish(){
 if(!TR)return;const r=TR.replay,ci=TR.ci;TR=null;$('trn').hidden=true;SAVE.tut=1;putSave();
 if(r){showTitle();return}
 doFade(()=>_startRunT(ci))}
function trHide(){TR=null;const e=$('trn');if(e)e.hidden=true}
function trainInit(){
 const d=document.createElement('div');d.id='trn';d.hidden=true;$('hud').parentNode.appendChild(d);
 _startRunT=startRun;startRun=function(ci){if(!SAVE.tut&&!(typeof NET!='undefined'&&NET.on))return startTraining(ci,false);return _startRunT(ci)};
 addEventListener('keydown',e=>{if(TR&&TR.S[TR.i].last&&state=='play'&&!modal&&(e.code=='Enter'||e.code=='Space')){e.preventDefault();trFinish()}});
 const qt=GO.quit;GO.quit=()=>{trHide();qt()}}
GO.train=()=>{hideOv();SAVE.intro=1;startTraining(selCh,true)};
