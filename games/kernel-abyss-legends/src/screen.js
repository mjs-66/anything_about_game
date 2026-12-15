/* ================= screen: no accidental zoom on phones + full-screen toggle ================= */
/* iOS Safari zooms the page on a quick double tap (e.g. tapping the attack button fast) and on pinch,
   and it ignores user-scalable=no. So:
   - a second tap within 350 ms has its default action cancelled (that is what zooms); if it landed on a
     button, the button is still pressed by hand so fast taps in menus keep working;
   - pinch gestures (gesturestart/change) and dblclick are cancelled;
   - every element of the game uses touch-action:manipulation, the play field and controls use none (CSS).
   Full screen: one button (top right, under the pause button) switches between full screen and the normal
   page. It uses the Fullscreen API where the browser has it (Android, iPad, desktop). iPhone Safari has no
   full screen for web pages, so there the button explains how to add the game to the home screen, which
   opens it without the browser bars. Opened from the home screen the button hides itself. */
(()=>{
 let lastEnd=0;
 document.addEventListener('touchend',e=>{
  const t=e.timeStamp,quick=t-lastEnd<350;lastEnd=t;
  if(!quick||e.touches.length)return;const el=e.target;
  if(el&&el.closest&&el.closest('input,textarea,select,[contenteditable]'))return;
  e.preventDefault();
  const b=el&&el.closest&&el.closest('button,[data-go]');if(b&&!b.disabled&&!b.closest('#sk'))b.click()},{passive:false});
 for(const ty of ['gesturestart','gesturechange','gestureend'])document.addEventListener(ty,e=>e.preventDefault(),{passive:false});
 document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
 document.addEventListener('touchmove',e=>{if(e.scale&&e.scale!==1)e.preventDefault()},{passive:false});
})();
const FS={
 el:null,tip:null,
 api:()=>{const d=document.documentElement;return d.requestFullscreen?'std':d.webkitRequestFullscreen?'webkit':null},
 on:()=>!!(document.fullscreenElement||document.webkitFullscreenElement),
 standalone:()=>!!(navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)),
 ios:()=>/iP(hone|od|ad)/.test(navigator.platform||'')||/iPhone|iPod|iPad/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1),
 icon(full){/* four corner brackets: pointing out = enlarge, pointing in = shrink */
  const p=full?'M6 1v5H1M10 1v5h5M6 15v-5H1M10 15v-5h5':'M1 6V1h5M15 6V1h-5M1 10v5h5M15 10v5h-5';
  return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="'+p+'" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="square"/></svg>'},
 sync(){if(!FS.el)return;const f=FS.on();FS.el.innerHTML=FS.icon(f);FS.el.title=f?'ย่อหน้าจอ':'เต็มจอ';FS.el.setAttribute('aria-label',f?'ย่อหน้าจอ':'ขยายเต็มจอ');
  FS.el.hidden=!f&&FS.standalone();document.body.classList.toggle('fs-on',f)},
 toggle(){
  try{sfx('ui')}catch(e){}
  if(FS.on()){const x=document.exitFullscreen||document.webkitExitFullscreen;if(x)try{const r=x.call(document);if(r&&r.catch)r.catch(()=>{})}catch(e){}return}
  const d=document.documentElement,k=FS.api();
  if(!k){FS.help();return}
  try{const r=k=='std'?d.requestFullscreen({navigationUI:'hide'}):d.webkitRequestFullscreen();
   const lock=()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}};
   if(r&&r.then)r.then(lock).catch(()=>FS.help());else lock()}catch(e){FS.help()}},
 help(){
  if(FS.tip){FS.tip.remove();FS.tip=null;return}
  const t=document.createElement('div');t.id='fstip';
  t.innerHTML=FS.ios()
   ?'<b>เล่นแบบเต็มจอบน iPhone</b><ol><li>กดปุ่ม <span class="ic">แชร์</span> (สี่เหลี่ยมมีลูกศรชี้ขึ้น) ของ Safari</li><li>เลือก <span class="ic">เพิ่มไปยังหน้าจอโฮม</span></li><li>เปิดเกมจากไอคอนบนหน้าจอโฮม จะเต็มจอทันที</li></ol><small>Safari บน iPhone ไม่อนุญาตให้เว็บขยายเต็มจอเอง</small><button class="btn" type="button">เข้าใจแล้ว</button>'
   :'<b>เบราว์เซอร์นี้ขยายเต็มจอไม่ได้</b><small>ลองเปิดด้วย Chrome / Safari เวอร์ชันใหม่ หรือกด F11 บนคอมพิวเตอร์</small><button class="btn" type="button">เข้าใจแล้ว</button>';
  t.querySelector('button').onclick=()=>{t.remove();FS.tip=null};
  (document.getElementById('wrap')||document.body).appendChild(t);FS.tip=t},
 init(){
  const w=document.getElementById('wrap');if(!w)return;
  const b=document.createElement('button');b.id='fsb';b.type='button';
  b.addEventListener('click',e=>{e.stopPropagation();FS.toggle()});
  b.addEventListener('pointerdown',e=>e.stopPropagation());
  w.appendChild(b);FS.el=b;FS.sync();
  document.addEventListener('fullscreenchange',FS.sync);document.addEventListener('webkitfullscreenchange',FS.sync)}
};
FS.init();
/* ---------- phone layout ----------
   A phone (touch screen, short side at most 520 px) gets body.phone: smaller text and panels that scroll
   instead of being cut off, touch buttons lifted away from the screen edge (home bar / browser bar), and
   the touch buttons hidden while a menu, quiz, relic choice or dialogue is open so they never cover it.
   Computers and tablets keep the normal layout. */
const PHONE={
 /* a touch device whose short side is phone-sized; the window is checked too because phones with a large
    screen or a small display-zoom setting report a short side above 520 */
 is:()=>{const t=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)||'ontouchstart' in window;if(!t)return false;
  const s=Math.min(screen.width||innerWidth,screen.height||innerHeight),w=Math.min(innerWidth,innerHeight);return s<=640||w<=640},
 bar:null,inp:null,
 sync(){document.body.classList.toggle('phone',PHONE.is());
  const ov=document.getElementById('ov'),cs=document.getElementById('cs'),ci=document.getElementById('cine');
  const open=!!((ov&&ov.firstElementChild)||(typeof DLG!='undefined'&&DLG.on)||(cs&&!cs.hidden)||(ci&&!ci.hidden));
  document.body.classList.toggle('uiopen',open)},
 /* while typing on a phone the keyboard covers half the screen, so what is typed is shown in a bar
    pinned to the top of the visible area */
 place(){const b=PHONE.bar;if(!b)return;const vv=window.visualViewport;b.style.top=((vv?vv.offsetTop:0)+6)+'px';b.style.left=((vv?vv.offsetLeft:0)+6)+'px';b.style.width=((vv?vv.width:innerWidth)-12)+'px'},
 show(el){
  if(!document.body.classList.contains('phone'))return;PHONE.inp=el;
  if(!PHONE.bar){const b=document.createElement('div');b.id='kbbar';b.innerHTML='<small></small><div><span></span><button type="button">เสร็จ</button></div>';
   b.querySelector('button').addEventListener('pointerdown',e=>{e.preventDefault();if(PHONE.inp)PHONE.inp.blur()});document.body.appendChild(b);PHONE.bar=b}
  const lab=(el.closest('label')||{}).textContent||el.getAttribute('placeholder')||el.getAttribute('aria-label')||'กำลังพิมพ์';
  const box=el.parentElement;let t=lab;if(!el.closest('label')&&box){const pl=box.previousElementSibling;if(pl&&pl.textContent.length<40)t=pl.textContent}
  PHONE.bar.querySelector('small').textContent=t.trim().slice(0,40);PHONE.upd();PHONE.bar.hidden=false;PHONE.place()},
 upd(){if(!PHONE.bar||!PHONE.inp)return;const s=PHONE.bar.querySelector('span');const v=PHONE.inp.value;s.textContent=v||'…';s.classList.toggle('ph',!v)},
 hide(){if(PHONE.bar)PHONE.bar.hidden=true;PHONE.inp=null}
};
/* only when the player tapped the field (an automatic focus does not open the iPhone keyboard) */
let tapT=0;document.addEventListener('pointerdown',e=>{if(e.pointerType!='mouse')tapT=performance.now()},true);
document.addEventListener('focusin',e=>{const t=e.target;if(performance.now()-tapT>900)return;if(t&&t.matches&&t.matches('#wrap input[type=text],#wrap input:not([type]),#wrap input[type=search],#wrap input[type=number],#wrap textarea'))PHONE.show(t)});
document.addEventListener('focusout',e=>{if(e.target===PHONE.inp)setTimeout(()=>{if(document.activeElement!==PHONE.inp)PHONE.hide()},50)});
document.addEventListener('input',e=>{if(e.target===PHONE.inp)PHONE.upd()});
if(window.visualViewport){visualViewport.addEventListener('resize',PHONE.place);visualViewport.addEventListener('scroll',PHONE.place)}
PHONE.sync();setInterval(PHONE.sync,120);addEventListener('resize',PHONE.sync);
