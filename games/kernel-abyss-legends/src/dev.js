/* ================= developer menu ================= */
/* Open with F2, by tapping the game logo 5 times, from the pause menu, or with #dev at the end of the link. */
const DEV={god:0,ci:0,taps:0,tapT:0};
function devRun(){if(!run||state!='play'){SAVE.intro=1;SAVE.tut=1;startRun(DEV.ci)}hideOv();modal=null;paused=false;cine=null;if(CS){CS.onEnd=null;endCS()}}
function showDev(){
 const inRun=state=='play'&&run;modal='menu';
 const hero=CH.map((c,i)=>'<button class="btn'+(DEV.ci==i?' pri':'')+'" data-go="devCi" data-arg="'+i+'">'+c.n+'</button>').join('');
 let zones='';for(let z=0;z<10;z++)zones+='<div class="dz"><small style="color:'+ZN[z].c+'">'+(z+1)+'</small><button class="btn" data-go="devRoom" data-arg="'+(z*2)+'">สู้</button><button class="btn" data-go="devRoom" data-arg="'+(z*2+1)+'">บอส</button></div>';
 const tg=(k,l,on)=>'<button class="btn'+(on?' pri':'')+'" data-go="'+k+'">'+l+(on?' : เปิด':'')+'</button>';
 showOv('<div class="pn devp"><h3>โหมดนักพัฒนา</h3><small class="k">DEV MENU · F2 / แตะโลโก้ 5 ครั้ง / เมนูหยุดเกม</small>'+
  '<h5>ตัวละครที่ใช้ตอนวาร์ป</h5><div class="row dr">'+hero+'</div>'+
  '<h5>วาร์ปไปห้อง (โซน 1-10)</h5><div class="dzs">'+zones+'</div>'+
  '<h5>คัตซีน</h5><div class="row dr"><button class="btn" data-go="devCs" data-arg="open">ฉากเปิดเกม</button><button class="btn" data-go="devRoom" data-arg="19">เปิดตัวบอสสุดท้าย</button><button class="btn" data-go="devCs" data-arg="end">ฉากจบ</button></div>'+
  '<h5>ช่วยทดสอบ</h5><div class="row dr">'+tg('devGod','อมตะ',DEV.god)+(inRun?'<button class="btn" data-go="devKill">ฆ่าศัตรูทั้งห้อง</button><button class="btn" data-go="devP2">บอสเข้าเฟส 2</button><button class="btn" data-go="devNext">ข้ามห้อง</button><button class="btn" data-go="devHeal">เลือดเต็ม + พลังงานเต็ม</button>':'')+'<button class="btn" data-go="devCodex">ปลดล็อกสารานุกรม</button><button class="btn" data-go="devCores">+999 คอร์</button></div>'+
  '<div class="row"><button class="btn pri" data-go="devClose">'+(inRun?'กลับไปเล่น':'กลับ')+'</button></div></div>');
 onKey=c=>{if(c=='Escape'||c=='F2'){GO.devClose();return true}}}
GO.dev=showDev;
GO.devCi=i=>{DEV.ci=+i;showDev()};
GO.devRoom=i=>{devRun();if(+i===0&&room&&room.idx===0&&room.state=='card')return;startRoom(+i)};
GO.devCs=k=>{if(k=='open'){if(state=='play'){hideOv();modal=null}state='title';room=null;$('hud').hidden=true;playCS(openingCS(()=>showTitle()))}else{devRun();startRoom(19);if(CS){CS.onEnd=null;endCS()}cine=null;room.state='done';E=[];run.z=9;afterBoss()}};
GO.devGod=()=>{DEV.god=DEV.god?0:1;showDev()};
GO.devKill=()=>{for(const e of E)if(!e.dead&&!e.boss)killE(e);if(room&&room.boss&&!room.boss.dead){for(const t of room.twins||[room.boss])t.hp=1}GO.devClose()};
GO.devP2=()=>{const b=room&&room.boss;if(b&&!b.dead)b.hp=Math.min(b.hp,Math.floor(b.mhp*.49));GO.devClose()};
GO.devNext=()=>{const i=Math.min(19,run.idx+1);hideOv();modal=null;paused=false;startRoom(i)};
GO.devHeal=()=>{P.hp=P.mhp;P.en=100;P.lock={};GO.devClose()};
GO.devCodex=()=>{SAVE.codex=1023;putSave();toast('ปลดล็อกสารานุกรมครบแล้ว','');showDev()};
GO.devCores=()=>{SAVE.cores+=999;putSave();toast('+999 คอร์','');showDev()};
GO.devClose=()=>{if(state=='play'&&run){hideOv();modal=null;paused=false;for(const k in held)held[k]=false}else showTitle()};
addEventListener('keydown',e=>{if(e.code=='F2'&&!e.repeat&&!CS){e.preventDefault();if(modal=='menu'&&ov.querySelector('.devp'))GO.devClose();else{if(state=='play'&&!modal)paused=true;showDev()}}});
ov.addEventListener('click',e=>{if(!e.target.closest('.logo'))return;const n=performance.now();DEV.taps=n-DEV.tapT<700?DEV.taps+1:1;DEV.tapT=n;if(DEV.taps>=5){DEV.taps=0;showDev()}});
