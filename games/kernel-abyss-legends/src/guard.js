/* ================= password gate for developer mode (#dev) and the teacher page (/teacher) ================= */
/* The same file is used by the game (built in by build.py) and by teacher.html (pasted in by build.py).
   - Only a PBKDF2-SHA256 hash of the password is stored here, never the password itself.
   - A correct password unlocks for this browser tab (sessionStorage), so reloading does not ask again.
   - 3 wrong passwords lock this device (localStorage): the box stops taking input, the player is sent back
     to the normal game, and #dev / /teacher stay closed on this device from then on.
   Note: this runs in the browser, so it keeps students out of the developer tools and the teacher page;
   it is not server-side security (the score data itself is protected by the database rules). */
const KAG=(()=>{
 const HASH='75c1b7fd9f717a3725b4f851079fdc2e3aeff7064f561c565d3f4c0b45c1a843',SALT='kernel-abyss-guard-v1',ITER=150000,MAX=3;
 const LK='ka-guard',OK='ka-guard-ok';
 const st=()=>{try{return JSON.parse(localStorage.getItem(LK)||'{}')||{}}catch(e){return {}}};
 const put=o=>{try{localStorage.setItem(LK,JSON.stringify(o))}catch(e){}};
 const locked=()=>!!st().locked;
 const unlocked=()=>{if(locked())return false;try{return sessionStorage.getItem(OK)==='1'}catch(e){return false}};
 async function hash(pw){
  const enc=new TextEncoder(),key=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(SALT),iterations:ITER},key,256);
  return [...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('')}
 let box=null;
 function css(){if(document.getElementById('kag-css'))return;
  if(!document.querySelector('link[href*="Press+Start+2P"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Press+Start+2P&display=swap';document.head.appendChild(l)}
  const s=document.createElement('style');s.id='kag-css';s.textContent=
  '#kag{position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;background:rgba(3,5,14,.92);font-family:"Chakra Petch","Noto Sans Thai",Tahoma,sans-serif;padding:12px;box-sizing:border-box}'+
  '#kag form{width:min(380px,100%);background:#0b1124;border:2px solid #35e0ff;border-radius:8px;padding:20px 22px;color:#e6ecff;box-shadow:0 0 30px rgba(53,224,255,.25)}'+
  '#kag form{width:min(440px,100%);max-height:100%;overflow:auto;text-align:center;background:radial-gradient(ellipse at 50% 0,rgba(255,58,122,.16),transparent 60%),#0b1124}'+
  '#kag .lg{margin:4px 0 16px;font-family:"Press Start 2P",monospace;line-height:1.15;user-select:none}'+
  '#kag .lg small{display:block;font-size:9px;letter-spacing:3px;color:#35e0ff;margin-bottom:8px}'+
  '#kag .lg b{display:block;font-weight:400;font-size:clamp(26px,8vw,40px);color:#fff;text-shadow:3px 3px 0 #ff3a7a,-2px -2px 0 #35e0ff}'+
  '#kag .lg i{display:block;font-style:normal;font-size:clamp(12px,3.6vw,17px);letter-spacing:9px;color:#ffd24a;margin-top:8px;padding-left:9px}'+
  '#kag h2{margin:0 0 6px;font-size:clamp(22px,6vw,28px);line-height:1.25;color:#ffd24a;font-weight:700}#kag p{margin:0 0 16px;font-size:16px;line-height:1.45;color:#c9d6f2}'+
  '#kag input{text-align:center}'+
  '@media (max-height:520px){#kag form{padding:12px 18px}#kag .lg{margin:0 0 8px}#kag .lg small{font-size:7px;margin-bottom:4px}#kag .lg b{font-size:20px;text-shadow:2px 2px 0 #ff3a7a,-1px -1px 0 #35e0ff}#kag .lg b br{display:none}#kag .lg i{font-size:10px;margin-top:4px}#kag h2{font-size:20px;margin-bottom:2px}#kag p{font-size:14px;margin-bottom:10px}}'+
  '#kag input{width:100%;box-sizing:border-box;font-size:18px;padding:10px 12px;border-radius:6px;border:2px solid #3a4b7d;background:#05070f;color:#fff;outline:none}#kag input:focus{border-color:#35e0ff}'+
  '#kag .row{display:flex;gap:8px;margin-top:12px}#kag button{flex:1;font:700 16px inherit;font-family:inherit;padding:10px;border-radius:6px;border:0;cursor:pointer}'+
  '#kag .ok{background:#ffd24a;color:#05060c}#kag .no{background:#1c2547;color:#e6ecff}#kag button:disabled,#kag input:disabled{opacity:.45;cursor:not-allowed}'+
  '#kag .msg{min-height:20px;margin-top:10px;font-size:14px;color:#ff8a9a}#kag .msg.good{color:#6dff9a}';
  document.head.appendChild(s)}
 const LOGO='<div class="lg" aria-label="Kernel Abyss Legends"><small>DEBUGGER PROTOCOL</small><b>KERNEL<br> ABYSS</b><i>LEGENDS</i></div>';
 function close(){if(box){box.remove();box=null}}
 function lockedBox(back){css();close();box=document.createElement('div');box.id='kag';
  box.innerHTML='<form>'+LOGO+'<h2>เครื่องนี้ถูกล็อก</h2><p>ใส่รหัสผ่านผิดครบ '+MAX+' ครั้ง เครื่องนี้จึงเข้าหน้านี้ไม่ได้อีก</p><div class="msg">กำลังกลับไปหน้าเกม...</div></form>';
  document.body.appendChild(box);setTimeout(back,2200)}
 /* ask(onOk, opts): opts.title, opts.back() = where to go when cancelled or locked */
 function ask(onOk,o){
  o=o||{};const back=o.back||(()=>{close()});
  if(unlocked()){onOk&&onOk();return}
  if(locked()){lockedBox(back);return}
  if(box)return;css();box=document.createElement('div');box.id='kag';
  box.innerHTML='<form autocomplete="off">'+LOGO+'<h2>'+(o.title||'ต้องใส่รหัสผ่าน')+'</h2><p>'+(o.sub||'สำหรับผู้พัฒนาและครูเท่านั้น')+'</p>'+
   '<input type="password" name="pw" placeholder="รหัสผ่าน" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="รหัสผ่าน">'+
   '<div class="row">'+(o.noCancel?'':'<button type="button" class="no">ยกเลิก</button>')+'<button type="submit" class="ok">เข้าสู่ระบบ</button></div><div class="msg" role="status"></div></form>';
  document.body.appendChild(box);
  const f=box.querySelector('form'),inp=f.querySelector('input'),msg=f.querySelector('.msg'),ok=f.querySelector('.ok'),cn=f.querySelector('.no');
  const left=()=>MAX-(st().fails||0);
  if((st().fails||0)>0)msg.textContent='เหลือโอกาสอีก '+left()+' ครั้ง';
  setTimeout(()=>{try{inp.focus()}catch(e){}},60);
  if(cn)cn.onclick=()=>{close();back()};
  ['keydown','keyup','keypress'].forEach(t=>box.addEventListener(t,e=>e.stopPropagation()));
  f.onsubmit=async e=>{e.preventDefault();if(locked())return;const v=inp.value;if(!v)return;ok.disabled=inp.disabled=true;msg.className='msg';msg.textContent='กำลังตรวจสอบ...';
   let good=false;try{good=(await hash(v))===HASH}catch(err){good=false}
   if(good){put({fails:0});try{sessionStorage.setItem(OK,'1')}catch(err){}msg.className='msg good';msg.textContent='ถูกต้อง';setTimeout(()=>{close();onOk&&onOk()},250);return}
   const s=st();s.fails=(s.fails||0)+1;if(s.fails>=MAX)s.locked=1;put(s);inp.value='';
   if(s.locked){msg.textContent='รหัสผิดครบ '+MAX+' ครั้ง เครื่องนี้ถูกล็อกแล้ว';if(cn)cn.disabled=true;setTimeout(()=>{close();back()},2200);return}
   msg.textContent='รหัสไม่ถูกต้อง · เหลือโอกาสอีก '+left()+' ครั้ง';ok.disabled=inp.disabled=false;inp.focus()}}
 return {ask,locked,unlocked,close}})();
