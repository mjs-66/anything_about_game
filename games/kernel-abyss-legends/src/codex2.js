/* ================= codex v2: boss models + player notes ================= */
let cdxOn=false;
function cdxBoss(i,cx,cy,s,lock){
 const fake={boss:1,z:i,x:0,y:0,face:-1,t:gt+i,fl:0,form:Math.floor((gt+i)*.8)%3,trail:[],h:BD[i].h,w:BD[i].w,p2:0,cast:Math.floor(gt*.5+i)%3==0?1:0,tel:0,hurt:0};
 if(i==6){fake.trail=[];for(let k=0;k<60;k++)fake.trail.push({x:-(60-k)*1.1,y:13+Math.sin(gt*4-k*.25)*4})}
 g.save();g.translate(Math.round(cx),Math.round(cy));g.scale(s,s);
 const go=()=>{drawBoss(fake);if(i==3){const t2=Object.assign({},fake,{part:1,x:-18,y:-26,face:1});drawBoss(t2)}};
 if(lock){FL='#05060c';go();FL=null}else go();
 g.restore()}
function drawCdx(){
 if(!cdxOn)return;const G=g;
 ov.querySelectorAll('canvas[data-cz]').forEach(c=>{const i=+c.dataset.cz,x=c.getContext('2d'),big=c.dataset.big=='1',op=SAVE.codex&(1<<i);x.imageSmoothingEnabled=false;
  x.clearRect(0,0,c.width,c.height);x.fillStyle=big?'#060a18':'#0a1024';x.fillRect(0,0,c.width,c.height);
  if(big){x.fillStyle=ZN[i].f;x.fillRect(0,c.height-14,c.width,14);x.fillStyle=ZN[i].c;x.fillRect(0,c.height-14,c.width,1);x.globalAlpha=.25;for(let k=0;k<c.width;k+=8)x.fillRect(k+Math.floor(gt*8)%8,c.height-13,1,13);x.globalAlpha=1}
  g=x;const fy=c.height-(big?14:4),s=(big?1:.42)*[1,.95,1,1,1,1,1,.85,1,.62][i];cdxBoss(i,c.width/2+(i==3?6*s:0),fy-(BD[i].fly?(big?10:4):0),s,!op);g=G});
 g=G}
function showCodex(){
 modal='menu';cdxOn=true;const n=codexN();SAVE.notes=SAVE.notes||{};
 const cells=KB.map((K,i)=>{const op=SAVE.codex&(1<<i),c=ZN[i].c;return '<button class="cbtn cb2'+(op?'':' lock')+(i==cdxSel?' on':'')+'" style="--zc:'+c+'" data-go="cdx" data-arg="'+i+'"'+(op?'':' disabled')+'><canvas width="56" height="36" data-cz="'+i+'"></canvas><small>#'+String(i+1).padStart(2,'0')+'</small><span>'+(op?K.th:'??????')+'</span></button>'}).join('');
 let det='<div class="cdet"><p style="margin:0;color:var(--mut)">'+(n?'เลือกไวรัสเพื่อดูโมเดลและข้อมูล':'ยังไม่มีข้อมูล โค่นบอสในรันเพื่อปลดล็อกข้อมูลไวรัส')+'</p></div>';
 if(cdxSel>=0&&SAVE.codex&(1<<cdxSel)){const i=cdxSel,K=KB[i],note=(SAVE.notes[i]||'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
  det='<div class="cdet cd2"><div class="cdm"><canvas width="110" height="84" data-cz="'+i+'" data-big="1"></canvas><div class="cdq">"'+K.b+'"</div></div><div class="cdi"><h4>'+K.th+' "'+K.te+'"<i>'+K.bn+'</i></h4>'+tagH(K)+'<p class="warn">⚠ '+K.s+'</p><p><b>ลักษณะ</b> '+K.k+'</p><p><b>ผลกระทบ</b> '+K.imp+'</p><p><b>ป้องกัน</b> '+K.def+'</p><p><b>จุดอ่อนในเกม</b> '+K.weak+'</p><p><b>โซน</b> '+K.zn+' ('+K.zs+')</p></div></div>'+
   '<div class="cnote"><label for="cnote-'+i+'"><b>บันทึกของฉัน</b> <small>พิมพ์รายละเอียดเพิ่มเติมได้ บันทึกอัตโนมัติ</small></label><textarea id="cnote-'+i+'" maxlength="600" rows="3" placeholder="เช่น สิ่งที่เรียนรู้ ข่าวที่เคยเห็น หรือวิธีป้องกันที่ใช้ในที่ทำงาน">'+note+'</textarea><small id="cnsv"></small></div>'}
 showOv('<div class="pn cdx"><span class="cores">'+n+'/10</span><h3>สารานุกรมไวรัส</h3><small class="k">VIRUS CODEX · ปลดล็อกเมื่อโค่นบอส · ตอบถูก '+SAVE.qr+' / ผิด '+SAVE.qw+'</small><div class="cgrid">'+cells+'</div>'+det+(n==10?LESSON:'')+'<div class="row"><button class="btn pri" data-go="cdxBack">กลับ</button></div></div>');
 const ta=ov.querySelector('textarea');if(ta){let tm=0;ta.addEventListener('input',()=>{SAVE.notes[cdxSel]=ta.value.slice(0,600);clearTimeout(tm);tm=setTimeout(()=>{putSave();const s=$('cnsv');if(s)s.textContent='บันทึกแล้ว'},400)})}
 const dd=ov.querySelector('.cd2');if(dd&&GO._cdxJump){GO._cdxJump=0;dd.scrollIntoView({block:'start'})}
 onKey=c=>{if(c=='Escape'){GO.cdxBack();return true}}}
GO.cdxBack=()=>{cdxOn=false;showTitle()};
GO.cdx=i=>{cdxSel=+i;GO._cdxJump=1;showCodex()};
