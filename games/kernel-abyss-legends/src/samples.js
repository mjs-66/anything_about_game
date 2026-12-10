/* ================= recorded sound samples (ElevenLabs sound effects and voice) ================= */
/* Embedded as base64 MP3 in <script type="application/octet-stream" id="smp-NAME"> tags, decoded once into
   Web Audio buffers and played through the game's effects bus (so the mute button and master volume
   apply). Kept quiet on purpose: effects at about 45%, voice at about 55% of full level.
   Patch uses them: slash and spin whooshes, Q wave, E overwrite, R overdrive, and short E/R callouts.
   (Patch's voice on normal swings was left out.) If a sample is not decoded yet, the synth sound plays. */
const SMP={buf:{},busy:{},vol:{fx:.45,vo:.55}};
function smpLoad(name){
 if(SMP.buf[name]||SMP.busy[name]||!AC)return;const el=document.getElementById('smp-'+name);if(!el)return;SMP.busy[name]=1;
 try{const b=atob(el.textContent.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  AC.decodeAudioData(u.buffer).then(d=>{SMP.buf[name]=d}).catch(()=>{})}catch(e){}}
function smpPlay(name,kind,delay){
 if(!AC||muted)return false;const d=SMP.buf[name];if(!d){smpLoad(name);return false}
 const s=AC.createBufferSource(),gn=AC.createGain();s.buffer=d;gn.gain.value=SMP.vol[kind||'fx']*(.92+R()*.16);
 s.playbackRate.value=kind=='vo'?1:.96+R()*.08;s.connect(gn);gn.connect(SG);s.start(AC.currentTime+(delay||0));return true}
/* decode Patch's samples as soon as audio is unlocked, so the first swing already has them */
function smpWarm(){if(!AC)return;['patch-slash','patch-spin','patch-q','patch-e','patch-r','patch-vo-e','patch-vo-r'].forEach(smpLoad)}
addEventListener('pointerdown',()=>setTimeout(smpWarm,50));addEventListener('keydown',()=>setTimeout(smpWarm,50));
/* swings: Patch's recorded whooshes replace the synth ones */
const _swingSfxS=swingSfx;
swingSfx=function(id,cf,step){if(id=='patch'&&smpPlay(cf.spin?'patch-spin':'patch-slash'))return;return _swingSfxS(id,cf,step)};
/* skills: Q and E play their effect; E also a short callout */
const _trySkillS=trySkill;
trySkill=function(n){const before=P&&P.st;const r=_trySkillS(n);
 if(P&&CH[P.ci].id=='patch'&&P.st=='skill'&&before!=='skill'){smpPlay(n==1?'patch-q':'patch-e');if(n==2)smpPlay('patch-vo-e','vo',.05)}
 return r};
/* R: the overdrive surge and "โอเวอร์ไดรฟ์!" */
const _startUltS=startUlt;
startUlt=function(){const r=_startUltS();if(P&&CH[P.ci].id=='patch'){smpPlay('patch-r');smpPlay('patch-vo-r','vo',.12)}return r};
