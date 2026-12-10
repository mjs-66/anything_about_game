/* ================= voice lines (ElevenLabs, eleven_v3, Thai) ================= */
/* Recorded lines are embedded as base64 MP3 in <script type="application/octet-stream" id="vo-N"> tags;
   VOMAP (filled by the build from src/vo/manifest.json) maps a dialogue page's exact text to its tag.
   Only Patch is voiced for now, so lines play when the player is Patch. */
const VO={cur:null,urls:{},pre:{}};
function voUrl(id){
 if(VO.urls[id])return VO.urls[id];const el=document.getElementById(id);if(!el)return null;
 const bin=atob(el.textContent.trim()),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);
 return VO.urls[id]=URL.createObjectURL(new Blob([a],{type:'audio/mpeg'}))}
function voStop(){const a=VO.cur;VO.cur=null;if(a){try{a.pause()}catch(e){}}}
/* load the next line ahead of time so pages run on without a gap */
function voPrep(text){const id=VOMAP[text];if(!id||VO.pre[id])return;const u=voUrl(id);if(!u)return;const a=new Audio(u);a.preload='auto';try{a.load()}catch(e){}VO.pre[id]=a}
function voPlay(text){
 voStop();const id=VOMAP[text];if(!id||muted)return null;const u=voUrl(id);if(!u)return null;
 let a=VO.pre[id];delete VO.pre[id];if(!a)a=new Audio(u);try{a.currentTime=0}catch(e){}
 a.volume=1;delete a.dataset.fail;VO.cur=a;a.play().catch(()=>{if(VO.cur===a)VO.cur=null;a.dataset.fail=1});return a}
/* music drops to about 14% while a line is playing, so the voice sits clearly on top */
const voDuck=()=>VO.cur&&!VO.cur.paused&&!VO.cur.ended?.14:1;
