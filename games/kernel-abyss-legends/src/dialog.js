/* ================= boss dialogue: typewriter box with a talking portrait ================= */
/* After a boss falls, its threat briefing plays as a retro RPG dialogue box instead of a text panel:
   a black box with a thick white frame, a portrait on the left that bobs while it talks, and text that
   types out one character at a time with a blip. The defeated virus gasps a last line; then the player's
   hero explains the threat: what it is, its impact in Thailand and how to defend. Then the quiz starts.
   The briefing plays by itself and cannot be skipped. The boss entrance dialogue (intro.js) can be:
   there, Enter / Space / J / click finish the line or go on, and "ข้าม" skips. */
const DLG={on:0,pages:[],i:0,n:0,shown:0,t:0,raf:0,blip:0};
const SEG=(()=>{try{const s=new Intl.Segmenter('th',{granularity:'grapheme'});return t=>[...s.segment(t)].map(x=>x.segment)}catch(e){return t=>Array.from(t)}})();
/* split long text into pages of about `max` characters, breaking at spaces (Thai uses spaces between phrases) */
function dlgSplit(text,max){
 const out=[];let rest=text.trim();
 while(rest.length>max){let cut=rest.lastIndexOf(' ',max);if(cut<max*.5)cut=max;out.push(rest.slice(0,cut).trim());rest=rest.slice(cut).trim()}
 if(rest)out.push(rest);return out}
/* the hero the player is actually playing (selCh can differ, e.g. in co-op or after a replay) */
const dlgHero=()=>P&&CH[P.ci]?P.ci:selCh;
function dlgScript(z){
 const K=KB[z],hero=CH[dlgHero()]||CH[0],B={who:'boss',name:K.bn},H={who:'hero',name:hero.t};
 const pages=[];const add=(sp,text)=>{for(const p of dlgSplit(text,135))pages.push(Object.assign({text:p},sp))};
 add(B,'อึก... ระบบของเจ้า... ยังไม่ปลอดภัยหรอก');/* K.b is now said when the boss appears */
 add(H,'นี่คือ '+K.th+' ('+K.bn+')');
 add(H,K.k);
 add(H,'ผลกระทบในไทย: '+K.imp);
 add(H,'วิธีป้องกัน: '+K.def);
 add(H,'จำไว้ให้ดี คำถามต่อไปมาจากเรื่องนี้');
 return pages}
function dlgPortrait(){
 const c=ov.querySelector('.dlgp');if(!c||!DLG.on)return;const x=c.getContext('2d'),G=g,pg=DLG.pages[DLG.i];x.imageSmoothingEnabled=false;
 x.setTransform(1,0,0,1,0,0);x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);
 const talking=DLG.shown<DLG.n,t=DLG.t,bob=talking?Math.round(Math.sin(t*22)):Math.round(Math.sin(t*2.4)*.6),sq=talking?1+.05*Math.sin(t*22):1;
 g=x;try{
  x.save();x.translate(c.width/2,c.height-6+bob);x.scale(1/sq,sq);
  if(pg.who=='boss'){const z=room.z,d=BD[z],s=Math.min(1.25,46/Math.max(d.w,d.h+(d.fly?10:0)));cdxBoss(z,0,d.fly?-6:0,s,false)}
  else{x.scale(1.6,1.6);drawHero(dlgHero(),0,0,1,{m:'idle',t:t})}
  x.restore()}finally{g=G}}
function dlgRender(){
 const pg=DLG.pages[DLG.i];if(!pg)return;
 DLG.g=SEG(pg.text);DLG.n=DLG.g.length;DLG.shown=0;DLG.acc=0;dlgVoice(pg);
 const nm=ov.querySelector('.dlgn');if(nm)nm.textContent=pg.name;
 const box=ov.querySelector('.dlgbox');if(box)box.classList.toggle('hero',pg.who=='hero');
 const p=$('dlgtx');if(p)p.textContent='';const nx=ov.querySelector('.dlgnext');if(nx)nx.hidden=true;
 const pc=ov.querySelector('.dlgpg');if(pc)pc.textContent=(DLG.i+1)+' / '+DLG.pages.length}
function dlgTick(ts){
 if(!DLG.on)return;DLG.raf=requestAnimationFrame(dlgTick);
 const dt=Math.min(.05,(ts-(DLG.lt||ts))/1000);DLG.lt=ts;DLG.t+=dt;
 if(DLG.shown<DLG.n){
  DLG.acc+=dt*(DLG.rate||(DLG.auto?56:38));/* the auto-played briefing types faster */const p=$('dlgtx');
  while(DLG.acc>=1&&DLG.shown<DLG.n){const ch=DLG.g[DLG.shown++];DLG.acc-=/[,.:!?…]/.test(ch)?6:1;
   if(ch.trim()&&(DLG.blip++%2==0)){const pg=DLG.pages[DLG.i];tone(pg.who=='boss'?150+(room.z%4)*18:440,.035,'square',.03)}}
  if(p)p.textContent=DLG.g.slice(0,DLG.shown).join('');
  if(DLG.shown>=DLG.n){const nx=ov.querySelector('.dlgnext');if(nx)nx.hidden=DLG.auto;DLG.hold=DLG.vo?.1:.8+DLG.n*.018}}
 else if(DLG.auto&&dlgVoWait(dt)){const b=ov.querySelector('.dlgbar u'),a=DLG.vo;if(b&&a&&a.duration)b.style.width=Math.min(100,a.currentTime/a.duration*100)+'%'}
 else if(DLG.auto){DLG.hold-=dt;const b=ov.querySelector('.dlgbar u');if(b)b.style.width=Math.max(0,100-DLG.hold/(.8+DLG.n*.018)*100)+'%';if(DLG.hold<=0)dlgAdvance()}
 dlgPortrait()}
/* voice: in the auto-played briefing, Patch's pages play their recorded line. The text then types out over
   about 85% of the line's length, and the page waits for the line to finish (plus 0.1 s) before moving on.
   The next line is loaded ahead so the pages run on without a gap. "◀ ย้อนกลับ" goes back a page and replays it.
   If the audio cannot play, the page falls back to the normal reading time. */
function dlgVoice(pg){
 voStop();DLG.vo=null;DLG.rate=0;DLG.pageT=0;
 if(!DLG.auto||pg.who!='hero'||!CH[dlgHero()]||CH[dlgHero()].id!='patch'||typeof voPlay!='function')return;
 const a=voPlay(pg.text);const nx=DLG.pages[DLG.i+1];if(nx&&nx.who=='hero')voPrep(nx.text);if(!a)return;DLG.vo=a;
 const fit=()=>{if(DLG.vo===a&&isFinite(a.duration)&&a.duration>0)DLG.rate=DLG.n/Math.max(.6,a.duration*.85)};
 a.addEventListener('loadedmetadata',fit);fit();a.addEventListener('error',()=>{if(DLG.vo===a)DLG.vo=null})}
function dlgVoWait(dt){
 const a=DLG.vo;DLG.pageT=(DLG.pageT||0)+dt;if(!a)return false;
 if(a.ended||a.dataset.fail||DLG.pageT>(isFinite(a.duration)?a.duration:12)+1.5){DLG.vo=null;return false}
 return true}
/* auto-play: once a page has typed out, wait long enough to read it (0.8 s + 0.018 s per character), then go on */
function dlgAdvance(){DLG.i++;if(DLG.i>=DLG.pages.length){dlgEnd();return}dlgRender();const b=ov.querySelector('.dlgbar u');if(b)b.style.width='0%'}
function dlgNext(){
 if(!DLG.on||DLG.auto)return;
 if(DLG.shown<DLG.n){DLG.shown=DLG.n;const p=$('dlgtx');if(p)p.textContent=DLG.pages[DLG.i].text;const nx=ov.querySelector('.dlgnext');if(nx)nx.hidden=false;return}
 sfx('ui');DLG.i++;if(DLG.i>=DLG.pages.length){dlgEnd();return}dlgRender()}
function dlgEnd(){DLG.on=0;voStop();DLG.vo=null;cancelAnimationFrame(DLG.raf);const f=DLG.onEnd||GO.qzStart;DLG.onEnd=null;f()}
/* open a dialogue box: pages [{who:'boss'|'hero',name,text}], a label above the box, and what to do after the last page */
/* auto=true: the dialogue plays by itself and cannot be skipped or sped up (used for the threat briefing before the quiz) */
function dlgOpen(pages,tag,onEnd,auto){
 DLG.pages=pages;DLG.i=0;DLG.t=0;DLG.lt=0;DLG.on=1;DLG.onEnd=onEnd||null;DLG.auto=!!auto;
 showOv('<div class="dlg'+(auto?' auto':'')+'" data-go="dlgNext"><div class="dlgtop"><span class="dlgtag">'+tag+'</span>'+(auto?'<span class="dlgtr"><button class="dlgskip dlgback" data-go="dlgBack">◀ ย้อนกลับ</button><span class="dlgtag dlgauto">อ่านให้จบ แล้วจะเข้าสู่คำถามเอง</span></span>':'<button class="dlgskip" data-go="dlgSkip">ข้าม ▶▶</button>')+'</div>'+
  '<div class="dlgbox"><canvas class="dlgp" width="72" height="64"></canvas><div class="dlgt"><small class="dlgn"></small><p id="dlgtx" aria-live="polite"></p></div><i class="dlgnext" hidden>▼</i><small class="dlgpg"></small>'+(auto?'<i class="dlgbar"><u></u></i>':'')+'</div></div>','dlgscr');
 dlgRender();cancelAnimationFrame(DLG.raf);DLG.raf=requestAnimationFrame(dlgTick);
 onKey=c=>{if(c=='Enter'||c=='Space'||c=='KeyJ'||c=='KeyZ'){dlgNext();return true}if(c=='Escape'){if(!DLG.auto)GO.dlgSkip();return true}if(DLG.auto&&(c=='ArrowLeft'||c=='Backspace'||c=='KeyA')){GO.dlgBack();return true}}}
bossCleared=function(){
 modal='kn';const z=room.z,K=KB[z];sfx('good');const isNew=!(SAVE.codex&(1<<z));SAVE.codex|=1<<z;putSave();
 dlgOpen(dlgScript(z),'บอสถูกกำจัดแล้ว'+(isNew?' · บันทึกลงสารานุกรมแล้ว':''),GO.qzStart,true)};
GO.dlgNext=()=>dlgNext();
/* go back one page in the briefing (or replay the first page); the page types and speaks again */
GO.dlgBack=()=>{if(!DLG.on||!DLG.auto)return;DLG.i=Math.max(0,DLG.i-1);dlgRender();const b=ov.querySelector('.dlgbar u');if(b)b.style.width='0%'};
GO.dlgSkip=()=>{if(!DLG.on||DLG.auto)return;sfx('ui');dlgEnd()};
