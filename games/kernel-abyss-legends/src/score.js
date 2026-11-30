/* ================= player name · score · scoreboard ================= */
/* Each run asks for a name, computes a score at the end and saves it.
   Online: artifact db  scores/<uid>  {players:{<key>:{name,cls,best,runs,last,win,at}}}
           plus every run in scores/<uid>/runs/<auto>.  Offline: localStorage only. */
const SC={pk:'',name:'',cls:'',level:'',room:'',dept:'',no:'',db:null,uid:null,dl:null,st:'wait',q:Promise.resolve(),local:[],last:null};
const SCK='kalScores1';
const escH=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cleanTxt=(s,n)=>String(s||'').replace(/[\u0000-\u001f\u007f​-‏‪-‮⁠-⁯﻿]/g,'').replace(/\s+/g,' ').trim().slice(0,n);
function scLoad(){try{const o=JSON.parse(localStorage.getItem(SCK)||'{}');SC.name=o.name||'';SC.cls=o.cls||'';SC.level=o.level||'';SC.room=o.room||'';SC.dept=o.dept||'';SC.no=o.no||'';SC.local=Array.isArray(o.local)?o.local:[]}catch(e){}}
function scPut(){try{localStorage.setItem(SCK,JSON.stringify({name:SC.name,cls:SC.cls,level:SC.level,room:SC.room,dept:SC.dept,no:SC.no,local:SC.local.slice(-300)}))}catch(e){}}
function pkey(n,c){let h=2166136261;const s=(n.toLowerCase()+'|'+c.toLowerCase());for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return 'p'+(h>>>0).toString(36)}
async function scoreInit(){
 scLoad();profLoad();
 putSave=function(){try{localStorage.setItem(SC.pk||SK,JSON.stringify(SAVE))}catch(e){}};
 if(SC.name)useProfile(SC.name,sidOf(SC.cls,SC.dept));
 const C=window.claude;if(!C||!C.use){SC.mode='sb';SC.st='wait';SBDB.ping().then(()=>{SC.st='on'},()=>{SC.st='err'});return}
 try{
  const [db,user,dl]=await Promise.all([C.use('db'),C.use('user'),C.use('downloads').catch(()=>null)]);
  SC.dl=dl||null;
  if(!db||!user){SC.st='off';return}
  const id=await user.id().catch(()=>null);
  if(!id){SC.st='off';return}
  SC.db=db;SC.uid=id;SC.st='on'}
 catch(e){SC.st='off'}}
function scStatusTxt(){
 if(SC.st=='on')return '<span class="ok">● เชื่อมฐานข้อมูลออนไลน์แล้ว คะแนนจะขึ้นตารางของทั้งห้อง</span>';
 if(SC.st=='wait')return '<span>● กำลังเชื่อมฐานข้อมูล...</span>';
 if(SC.st=='err')return '<span class="no">● ตอนนี้เชื่อมฐานข้อมูลไม่ได้ คะแนนจะเก็บไว้ในเครื่องนี้ก่อน</span>';
 if(SC.st=='ro')return '<span class="no">● บัญชีนี้ไม่มีสิทธิ์บันทึก (ต้องเป็นผู้ร่วมแก้ไข) คะแนนเก็บไว้ในเครื่องนี้</span>';
 return '<span class="no">● ออฟไลน์: คะแนนเก็บไว้ในเครื่องนี้เท่านั้น (เข้าสู่ระบบ claude.ai เพื่อขึ้นตารางรวม)</span>'}

/* ---------- score ---------- */
function calcScore(){const right=run.right|0,wrong=run.wrong|0;return{score:right,right,wrong,total:right+wrong}}
function scoreHtml(){
 const r=SC.last;if(!r)return '';
 return '<div class="scb"><div class="scl"><small>ผู้เล่น</small><b>'+escH(r.name)+'</b>'+((r.cls||r.dept)?'<small>'+escH([r.cls,r.dept].filter(Boolean).join(' · '))+'</small>':'')+(r.coop?'<small>เล่นคู่กับ '+escH(r.coop)+'</small>':'')+'</div><div class="scn"><small>คะแนนสอบ</small><b>'+r.score+'<i>/10</i></b>'+(r.best?'<em>สถิติใหม่!</em>':'')+'</div><div class="scp"><span>ตอบถูก '+r.right+' ข้อ</span><span>ตอบผิด '+r.wrong+' ข้อ</span><span>ตอบไปแล้ว '+r.total+' จาก 10 ข้อ (1 ข้อหลังโค่นบอสแต่ละตัว)</span></div><div class="scs" id="scs">'+(SC.st=='on'?'กำลังบันทึกคะแนน...':scStatusTxt())+'</div></div>'}
function scoreSubmit(win){
 const c=calcScore(),rec={name:SC.name||'ไม่ระบุชื่อ',cls:SC.cls||'',level:SC.level||'',room:SC.room||'',dept:SC.dept||'',no:SC.no||'',score:c.score,right:c.right,wrong:c.wrong,total:c.total,coop:(typeof NET!='undefined'&&NET.on&&NET.pname)?NET.pname:'',at:Date.now()};
 const prevBest=SC.local.filter(r=>r.name==rec.name&&r.cls==rec.cls&&(r.dept||'')==rec.dept).reduce((a,r)=>Math.max(a,r.score),0);
 SC.local.push(rec);scPut();
 SC.last=Object.assign({},rec,{best:c.score>prevBest&&c.score>0});
 if(SC.st=='on')SC.q=SC.q.then(()=>SC.mode=='sb'?SBDB.add(rec):scSave(rec)).then(()=>scMsg('<span class="ok">✔ บันทึกคะแนนลงฐานข้อมูลแล้ว</span>'),e=>{if(e&&(e.code=='not_granted'||e.code=='permission_denied'||e.code=='not_permitted')){SC.st='ro';scMsg(scStatusTxt())}else scMsg('<span class="no">บันทึกออนไลน์ไม่สำเร็จ ('+escH(e&&e.code||'error')+') คะแนนยังอยู่ในเครื่องนี้</span>')})}
function scMsg(h){const e=document.getElementById('scs');if(e)e.innerHTML=h}
async function scSave(rec){
 const db=SC.db,ref=db.doc('scores/'+SC.uid);
 await db.collection('scores/'+SC.uid+'/runs').add(rec);
 const snap=await ref.get(),d=snap.exists?(snap.data()||{}):{},pl=Object.assign({},d.players||{}),k=pkey(rec.name,sidOf(rec.cls,rec.dept)),o=pl[k]||{name:rec.name,cls:rec.cls,best:0,runs:0,right:0,answered:0};
 pl[k]={name:rec.name,cls:rec.cls,level:rec.level,room:rec.room,dept:rec.dept,no:rec.no,best:Math.max(o.best||0,rec.score),runs:(o.runs||0)+1,right:(o.right||0)+rec.right,answered:(o.answered||0)+rec.total,last:rec.score,at:rec.at};
 await ref.set({players:pl,at:rec.at})}

/* ---------- name prompt (every new run) ---------- */
const LEVELS=['ปวช.1','ปวช.2','ปวช.3','ปวส.1','ปวส.2'];
const DEPTS=[['ศิลปกรรม','แผนกศิลปกรรม (คอมพิวเตอร์กราฟิก / ดิจิทัลกราฟิก)'],['การบัญชี','แผนกการบัญชี'],['คหกรรม','แผนกคหกรรมธุรกิจ / คหกรรมศาสตร์'],['ธุรกิจความงาม','แผนกธุรกิจความงาม'],['เทคโนโลยีธุรกิจดิจิทัล','แผนกเทคโนโลยีธุรกิจดิจิทัล'],['อาหารและโภชนาการ','แผนกอาหารและโภชนาการ'],['การตลาด','แผนกการตลาด / ธุรกิจค้าปลีก'],['การจัดการสำนักงาน','แผนกการจัดการสำนักงาน (การจัดการสำนักงานดิจิทัล)'],['การโรงแรมและการท่องเที่ยว','แผนกการโรงแรมและการท่องเที่ยว'],['ภาษาและการจัดการธุรกิจระหว่างประเทศ','แผนกภาษาและการจัดการธุรกิจระหว่างประเทศ']];
const clsOf=(l,r,n)=>l?l+(r?'/'+r:'')+(n?' เลขที่ '+n:''):'';
const sidOf=(cls,dept)=>dept?cls+'|'+dept:cls;
const lvOf=c=>{const m=/(ปวช|ปวส)\.?\s*([123])/.exec(c||'');const l=m?m[1]+'.'+m[2]:'';return LEVELS.includes(l)?l:''};
let nmCb=null,nmLv='';
function askName(cb,sub){
 nmCb=cb;modal='menu';nmLv=SC.level||lvOf(SC.cls);
 showOv('<div class="pn nmp"><small class="k">ลงชื่อก่อนเริ่มเล่น · คะแนนจะบันทึกด้วยชื่อนี้</small><h3>ใครกำลังเล่นอยู่?</h3>'+(sub?'<p>'+sub+'</p>':'')+
  '<label>ชื่อ-นามสกุล<input id="nmN" maxlength="40" autocomplete="off" spellcheck="false" value="'+escH(SC.name)+'"></label>'+
  '<div class="nmf"><span class="nml">ระดับชั้น</span><div class="lvls">'+LEVELS.map((l,i)=>'<button class="btn'+(l==nmLv?' on':'')+'" data-go="nmLvl" data-arg="'+i+'">'+l+'</button>').join('')+'</div></div>'+
  '<div class="nmrow"><label>ห้อง <small>(ถ้ามี)</small><span class="rmw"><em id="nmLvT">'+escH(nmLv||'ชั้น')+'/</em><input id="nmRm" maxlength="3" inputmode="numeric" autocomplete="off" placeholder="1" value="'+escH(SC.room)+'"></span></label>'+
  '<label>เลขที่ <small>(ไม่บังคับ)</small><input id="nmNo" maxlength="3" inputmode="numeric" autocomplete="off" value="'+escH(SC.no)+'"></label></div>'+
  '<label>แผนก<select id="nmDp"><option value="">— เลือกแผนก —</option>'+DEPTS.map(d=>'<option value="'+escH(d[0])+'"'+(d[0]==SC.dept?' selected':'')+'>'+escH(d[1])+'</option>').join('')+'</select></label>'+
  recentHtml()+'<p class="nmw" id="nmW">'+scStatusTxt()+'</p><div class="row"><button class="btn" data-go="nmBack">กลับ</button><button class="btn pri" data-go="nmOk">'+(sub?'ตกลง':'เริ่มเล่น ▶')+'</button></div></div>');
 const n=$('nmN');
 for(const el of[n,$('nmRm'),$('nmNo'),$('nmDp')])el.addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();GO.nmOk()}else if(e.key=='Escape')GO.nmBack()});
 setTimeout(()=>{try{n.focus();n.select()}catch(e){}},30);
 onKey=c=>{if(c=='Escape'){GO.nmBack();return true}}}
function nmSetLv(l){nmLv=l;document.querySelectorAll('.lvls .btn').forEach(b=>b.classList.toggle('on',b.textContent==l));const t=$('nmLvT');if(t)t.textContent=(l||'ชั้น')+'/'}
GO.nmLvl=i=>nmSetLv(LEVELS[+i]||'');
GO.nmOk=()=>{
 const n=cleanTxt($('nmN').value,40),rm=cleanTxt($('nmRm').value,3).replace(/[^0-9A-Za-zก-ฮ]/g,''),no=cleanTxt($('nmNo').value,3).replace(/[^0-9]/g,''),dp=$('nmDp').value,w=$('nmW');
 const bad=m=>{w.innerHTML='<span class="no">'+m+'</span>';sfx('warn')};
 if(!n){bad('กรุณาพิมพ์ชื่อก่อนเริ่มเล่น');$('nmN').focus();return}
 if(!nmLv){bad('กรุณาเลือกระดับชั้น');return}
 if(!DEPTS.some(d=>d[0]==dp)){bad('กรุณาเลือกแผนก');$('nmDp').focus();return}
 SC.name=n;SC.level=nmLv;SC.room=rm;SC.no=no;SC.dept=dp;SC.cls=clsOf(nmLv,rm,no);scPut();
 useProfile(n,sidOf(SC.cls,dp));PROFS[SC.pk].at=Date.now();profPut();const f=nmCb;nmCb=null;if(f)f()};
GO.nmBack=()=>{nmCb=null;showTitle()};

/* ---------- scoreboard ---------- */
let sbRows=[],sbTab='all';
function showBoard(){
 modal='menu';sbTab=sbTab||'all';
 showOv('<div class="pn sbp"><h3>ตารางคะแนน</h3><div class="row sbt"><button class="btn'+(sbTab=='all'?' pri':'')+'" data-go="sbTab" data-arg="all">ทั้งห้อง (ออนไลน์)</button><button class="btn'+(sbTab=='me'?' pri':'')+'" data-go="sbTab" data-arg="me">ในเครื่องนี้</button></div><div class="sbw" id="sbw"><p>กำลังโหลด...</p></div><p class="nmw">'+scStatusTxt()+'</p><div class="row"><button class="btn" id="sbcsv" data-go="sbCsv" hidden>ดาวน์โหลด CSV</button><button class="btn pri" data-go="title">กลับ</button></div></div>');
 onKey=c=>{if(c=='Escape'){showTitle();return true}};
 sbLoad()}
GO.board=showBoard;
GO.sbTab=t=>{sbTab=t;showBoard()};
const fmtT=t=>{try{const d=new Date(t);return d.toLocaleDateString('th-TH',{day:'numeric',month:'short'})+' '+d.toLocaleTimeString('th-TH',{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}};
function sbTable(rows,cols){
 if(!rows.length)return '<p>ยังไม่มีคะแนนสอบ เล่นจนโค่นบอสแล้วตอบควิซเพื่อเก็บคะแนน</p>';
 return '<table><thead><tr>'+cols.map(c=>'<th>'+c[0]+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr'+(r.name==SC.name&&(r.cls||'')==SC.cls&&(r.dept||'')==SC.dept?' class="me"':'')+'>'+cols.map(c=>'<td>'+c[1](r,i)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
async function sbLoad(){
 const w=$('sbw');if(!w)return;
 if(sbTab=='me'){
  const best={};for(const r of SC.local){if(r.total==null)continue;const k=r.name+'|'+(r.cls||'')+'|'+(r.dept||'');const o=best[k]||(best[k]={name:r.name,cls:r.cls||'',dept:r.dept||'',best:0,runs:0,right:0,answered:0,last:0,at:0});o.best=Math.max(o.best,r.score);o.runs++;o.right+=r.right;o.answered+=r.total;if(r.at>=o.at){o.at=r.at;o.last=r.score}}
  sbRows=Object.values(best).sort((a,b)=>b.best-a.best||(b.right/(b.answered||1))-(a.right/(a.answered||1)));w.innerHTML=sbTable(sbRows,SB_COLS);sbCsvBtn();return}
 if(SC.st!='on'&&SC.st!='ro'){w.innerHTML='<p>ตารางรวมทั้งห้องต้องเปิดเกมผ่านลิงก์ claude.ai และเข้าสู่ระบบ ตอนนี้ดูคะแนนได้ที่แท็บ "ในเครื่องนี้"</p>';return}
 let timer=setTimeout(()=>{const x=$('sbw');if(x&&/กำลังโหลด/.test(x.textContent))x.innerHTML='<p>ยังติดต่อฐานข้อมูลไม่ได้ ลองใหม่อีกครั้งภายหลัง</p>'},10000);
 try{
  let rows=[];if(SC.mode=='sb'){rows=(await SBDB.rows()).map(r=>Object.assign(r,{name:cleanTxt(r.name,40)||'?',cls:cleanTxt(r.cls,24),dept:cleanTxt(r.dept,60)}));clearTimeout(timer)}else{
  const snap=await SC.db.collection('scores').get();clearTimeout(timer);
  for(const d of snap.docs){const dd=d.data()||{},pl=dd.players||{};for(const k in pl){const p=pl[k];if(!p||typeof p.best!='number')continue;rows.push({name:cleanTxt(p.name,40)||'?',cls:cleanTxt(p.cls,24),dept:cleanTxt(p.dept,60),best:p.best|0,runs:p.runs|0,right:p.right|0,answered:p.answered|0,last:p.last|0,at:+p.at||0})}}}
  sbRows=rows.sort((a,b)=>b.best-a.best||(b.right/(b.answered||1))-(a.right/(a.answered||1))||a.at-b.at);
  const x=$('sbw');if(x&&sbTab=='all'){x.innerHTML=sbTable(sbRows,SB_COLS);sbCsvBtn()}}
 catch(e){clearTimeout(timer);const x=$('sbw');if(x)x.innerHTML='<p>โหลดตารางคะแนนไม่สำเร็จ ('+escH(e&&e.code||'error')+')</p>'}}
const pct=r=>r.answered?Math.round(r.right/r.answered*100)+'%':'-';
const SB_COLS=[['#',(r,i)=>'<span class="rk r'+(i+1)+'">'+(i+1)+'</span>'],['ชื่อ',r=>escH(r.name)],['ชั้น/ห้อง',r=>escH(r.cls||'-')],['แผนก',r=>escH(r.dept||'-')],['คะแนนสูงสุด',r=>'<b>'+r.best+'</b> /10'],['ครั้งล่าสุด',r=>r.last+' /10'],['ถูกรวม',r=>r.right+'/'+r.answered+' ('+pct(r)+')'],['เล่น',r=>r.runs+' รอบ'],['ล่าสุด',r=>fmtT(r.at)]];
function sbCsvBtn(){const b=$('sbcsv');if(b)b.hidden=!((SC.dl||SC.mode=='sb')&&sbRows.length)}
GO.sbCsv=async()=>{
 const q=v=>'"'+String(v).replace(/"/g,'""')+'"';
  const csv='\ufeff'+['อันดับ,ชื่อ,ชั้น/ห้อง,แผนก,คะแนนสูงสุด (เต็ม 10),คะแนนครั้งล่าสุด,ตอบถูกรวม,ตอบรวม,ร้อยละถูก,จำนวนรอบ,เล่นล่าสุด'].concat(sbRows.map((r,i)=>[i+1,q(r.name),q(r.cls),q(r.dept||''),r.best,r.last,r.right,r.answered,pct(r),r.runs,q(fmtT(r.at))].join(','))).join('\r\n');
 const blob=new Blob([csv],{type:'text/csv'});
 if(!SC.dl){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='kernel-abyss-scores.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);return}
 try{await SC.dl.save({filename:'kernel-abyss-scores.csv',data:blob})}catch(e){toast('ดาวน์โหลดไม่สำเร็จ','')}};

/* ---------- per-player profiles on this device ---------- */
/* Shared lab computers: each name+class gets its own game save (cores, upgrades, codex, notes, tutorial).
   Everything stays in this browser's localStorage; nothing about the device is sent anywhere. */
const PROFK='kalProfiles1',MIGK='kalProfMig1';
let PROFS={};
function profLoad(){try{const o=JSON.parse(localStorage.getItem(PROFK)||'{}');PROFS=o&&typeof o=='object'?o:{}}catch(e){PROFS={}}}
function profPut(){try{localStorage.setItem(PROFK,JSON.stringify(PROFS))}catch(e){}}
const freshSave=()=>({cores:0,up:{hp:0,atk:0,en:0,kit:0,rel:0,rev:0},best:0,wins:0,runs:0,tut:0,intro:0,kills:0,muted:SAVE.muted||0,codex:0,qr:0,qw:0,notes:{}});
function useProfile(n,c){
 const k=SK+'|'+pkey(n,c);if(SC.pk===k)return;
 if(SC.pk)putSave();
 let s=null;try{s=JSON.parse(localStorage.getItem(k)||'null')}catch(e){}
 if(!s&&!localStorage.getItem(MIGK)){try{s=JSON.parse(localStorage.getItem(SK)||'null');localStorage.setItem(MIGK,'1')}catch(e){}}
 const f=freshSave(),m=SAVE.muted;SAVE=Object.assign(f,s||{});SAVE.up=Object.assign(freshSave().up,(s&&s.up)||{});SAVE.notes=Object.assign({},(s&&s.notes)||{});SAVE.muted=m;
 SC.pk=k;PROFS[k]={name:n,cls:SC.cls,level:SC.level,room:SC.room,no:SC.no,dept:SC.dept,at:Date.now()};profPut();putSave()}
function myStats(){const L=SC.local.filter(r=>r.total!=null&&r.name==SC.name&&(r.cls||'')==SC.cls&&(r.dept||'')==SC.dept);return{runs:L.length,best:L.reduce((a,r)=>Math.max(a,r.score),0),last:L.length?L[L.length-1].score:null}}
function meChip(){
 if(!SC.name)return '';const st=myStats();
 return '<div class="mechip"><div><small>ยินดีต้อนรับกลับ</small><b>'+escH(SC.name)+'</b>'+((SC.cls||SC.dept)?'<span>'+escH([SC.cls,SC.dept].filter(Boolean).join(' · '))+'</span>':'')+'</div><div class="mest">'+(st.runs?'<span>คะแนนสูงสุด <b>'+st.best+'/10</b></span><span>เล่นแล้ว <b>'+st.runs+'</b> รอบ</span>':'<span>ยังไม่มีคะแนนสอบ</span>')+'</div><button class="btn" data-go="swp">เปลี่ยนผู้เล่น</button></div>'}
GO.swp=()=>askName(()=>showTitle(),'เลือกชื่อของคุณ หรือพิมพ์ชื่อใหม่ ความคืบหน้าในเกมของแต่ละคนจะแยกกัน');
function recentHtml(){
 const L=Object.values(PROFS).filter(p=>p&&p.name).sort((a,b)=>b.at-a.at).slice(0,8);if(!L.length)return '';
 return '<div class="nmr"><small>ผู้เล่นที่เคยใช้เครื่องนี้</small><div>'+L.map((p,i)=>'<button class="btn'+(p.name==SC.name&&(p.cls||'')==SC.cls&&(p.dept||'')==SC.dept?' on':'')+'" data-go="nmPick" data-arg="'+i+'">'+escH(p.name)+((p.cls||p.dept)?' <i>'+escH([p.cls,p.dept].filter(Boolean).join(' · '))+'</i>':'')+'</button>').join('')+'</div></div>'}
GO.nmPick=i=>{const L=Object.values(PROFS).filter(p=>p&&p.name).sort((a,b)=>b.at-a.at),p=L[+i];if(!p)return;$('nmN').value=p.name;nmSetLv(p.level||lvOf(p.cls));$('nmRm').value=p.room||'';$('nmNo').value=p.no||'';$('nmDp').value=p.dept||'';document.querySelectorAll('.nmr .btn').forEach((b,j)=>b.classList.toggle('on',j==+i))};
