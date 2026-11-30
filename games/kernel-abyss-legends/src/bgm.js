/* ================= soundtrack (audio/*.mp3) ================= */
/* One looping track at a time, chosen from the game state, with a short crossfade. If a file cannot load
   (e.g. the page was opened without its audio folder) the built-in synth music keeps playing instead. */
const BGM={src:{title:'audio/title.mp3',corrupted:'audio/stage-corrupted.mp3',network:'audio/stage-network.mp3',boss:'audio/boss.mp3',final:'audio/final-boss.mp3',final2:'audio/final-boss-2.mp3',victory:'audio/victory.mp3',ending:'audio/ending.mp3'},
 el:{},url:{},bad:{},cur:null,key:null,want:null,vol:.55,unlocked:false,fading:[]};
/* the tracks are embedded in the page as base64 blocks (id="trk-<key>"); turned into blob URLs on first use */
function bgmURL(k){const el=document.getElementById('trk-'+k);if(!el)return BGM.src[k];if(!BGM.url[k]){try{const b=atob(el.textContent.trim()),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);BGM.url[k]=URL.createObjectURL(new Blob([u],{type:'audio/mpeg'}))}catch(e){return BGM.src[k]}}return BGM.url[k]}
function bgmGet(k){let a=BGM.el[k];if(!a){a=new Audio();a.preload='auto';a.loop=k!='victory'&&k!='ending';a.src=bgmURL(k);a.volume=0;
  a.addEventListener('error',()=>{if(a.dataset.blob){BGM.bad[k]=1;return}a.dataset.blob=1;fetch(BGM.src[k]).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(bl=>{a.src=URL.createObjectURL(bl);if(BGM.cur===a&&BGM.unlocked)a.play().catch(()=>{})}).catch(()=>{BGM.bad[k]=1})});BGM.el[k]=a}return a}
function bgmKey(){
 if(CS){if(CS.kind=='boss')return room&&room.z==9?'final':'boss';if(CS.kind=='end')return 'ending';return 'title'}
 if(state=='title')return 'title';
 if(state=='end')return run&&SAVE&&modal=='end'&&$('ov').querySelector('.end.win')?'ending':null;
 if(!room)return 'title';
 if(room.type=='boss'){if(room.state=='bossdie'||room.state=='quiz'||modal=='kn'||modal=='pick')return 'victory';const b=room.boss;return room.z==9?(b&&b.p2?'final2':'final'):'boss'}
 if(room.state=='clear'||room.state=='reward'||room.state=='open')return 'title';
 return [0,1,2,7].includes(room.z)?'corrupted':'network'}
function bgmTick(dt){
 const k=bgmKey();
 if(k!==BGM.key){
  if(BGM.cur){BGM.fading.push(BGM.cur)}BGM.cur=null;BGM.key=k;
  if(k&&!BGM.bad[k]){const a=bgmGet(k);try{a.currentTime=0}catch(e){}BGM.cur=a;if(BGM.unlocked)a.play().catch(()=>{})}}
 const target=muted||document.hidden?0:BGM.vol;
 if(BGM.cur){const a=BGM.cur;a.muted=muted;a.volume=Math.min(1,Math.max(0,a.volume+(target-a.volume)*Math.min(1,dt*2.5)));if(BGM.unlocked&&a.paused&&!a.ended&&target>0)a.play().catch(()=>{})}
 for(const a of BGM.fading){a.volume=Math.max(0,a.volume-dt*1.2);if(a.volume<=0){a.pause()}}
 BGM.fading=BGM.fading.filter(a=>a.volume>0);
 // the synth score only plays when no file track is available
 BGM.active=!!(BGM.cur&&!BGM.bad[BGM.key])||(BGM.key&&!BGM.bad[BGM.key])}
function bgmUnlock(){if(BGM.unlocked)return;BGM.unlocked=true;if(BGM.cur)BGM.cur.play().catch(()=>{})}
addEventListener('pointerdown',bgmUnlock);addEventListener('keydown',bgmUnlock);addEventListener('touchend',bgmUnlock,{passive:true});

