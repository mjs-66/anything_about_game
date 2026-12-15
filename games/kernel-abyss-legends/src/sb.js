/* ================= Supabase backend (used when the game is opened outside claude.ai) ================= */
/* Scores: table public.scores through the REST API. Co-op: Realtime broadcast + presence,
   wrapped to look like the artifact room API that net.js already uses.
   The publishable key is meant to live in the page; table policies allow only read + insert. */
const SBC={url:'https://nhbesgmgrkjvgolkiuua.supabase.co',key:'sb_publishable_hj8x3dNxASE8oeYKegAsuQ_G39-fN4I'};
const onClaude=()=>!!(window.claude&&window.claude.use);
const DEVOK=()=>KAG.unlocked();/* developer tools need the password (guard.js) */
async function sbRest(path,opt){
 opt=opt||{};const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),10000);
 try{
  const r=await fetch(SBC.url+'/rest/v1/'+path,{method:opt.method||'GET',signal:ctl.signal,headers:Object.assign({apikey:SBC.key,'Content-Type':'application/json'},opt.headers||{}),body:opt.body?JSON.stringify(opt.body):undefined});
  const t=await r.text();if(!r.ok){let m='';try{m=JSON.parse(t).message}catch(e){}throw{code:'http_'+r.status,message:m}}
  return t?JSON.parse(t):null}
 catch(e){if(e&&e.name=='AbortError')throw{code:'timeout'};throw e&&e.code?e:{code:'network'}}
 finally{clearTimeout(to)}}
const SBDB={
 ping:()=>sbRest('scores?select=id&limit=1'),
 add(rec){
  const base={name:rec.name,cls:rec.cls||'',score:rec.score,right_n:rec.right,wrong_n:rec.wrong,coop:rec.coop||''};
  const full=Object.assign({level:rec.level||'',room:rec.room||'',dept:rec.dept||'',student_no:rec.no||''},base);
  const post=b=>sbRest('scores',{method:'POST',headers:{Prefer:'return=minimal'},body:b});
  /* before the new columns exist, PostgREST answers 400 "Could not find the 'dept' column" */
  return post(full).catch(e=>{if(e&&e.code=='http_400'&&/column/i.test(e.message||''))return post(base);throw e})},
 async rows(){
  let a;try{a=await sbRest('scores?select=name,cls,level,room,dept,student_no,score,right_n,wrong_n,created_at&order=created_at.desc&limit=5000')}
  catch(e){if(e&&e.code=='http_400')a=await sbRest('scores?select=name,cls,score,right_n,wrong_n,created_at&order=created_at.desc&limit=5000');else throw e}
  a=a||[];const m={};
  for(const r of a){const k=r.name+'|'+r.cls+'|'+(r.dept||''),at=Date.parse(r.created_at)||0;const o=m[k]||(m[k]={name:r.name,cls:r.cls,dept:r.dept||'',best:0,runs:0,right:0,answered:0,last:r.score,at});
   o.best=Math.max(o.best,r.score);o.runs++;o.right+=r.right_n;o.answered+=r.right_n+r.wrong_n}
  return Object.values(m)}};

/* ---------- realtime room adapter ---------- */
let SBRT_C=null;
function sbRt(){if(!SBRT_C)SBRT_C=new SBRT.RealtimeClient(SBC.url.replace(/^http/,'ws')+'/realtime/v1',{params:{apikey:SBC.key}});return SBRT_C}
function sbJoin(name){
 const rt=sbRt(),me='p'+Math.random().toString(36).slice(2,10);
 const ch=rt.channel(name,{config:{broadcast:{self:false,ack:false},presence:{key:me}}});
 const H={},PH=[],peers=new Map();let mine={},out=[],dirty=0,last=0,ok=0,tm=null;
 const fire=()=>{const ps=api.peers();for(const f of PH)try{f({peers:ps,joined:[],left:[],updated:[]})}catch(e){}};
 const peerOf=id=>{let p=peers.get(id);if(!p){p={peer:id,by:null,isMe:false,sameTab:false,kind:'viewer',guest:false,presence:{},updatedAt:Date.now()};peers.set(id,p)}return p};
 ch.on('broadcast',{event:'st'},m=>{const d=m&&m.payload;if(!d||d.id===me||typeof d.id!='string')return;const p=peerOf(d.id),had=!!p.presence.lb;p.presence=d.s||{};p.updatedAt=Date.now();
  for(const e of d.ev||[]){const fs=H[e[0]]||[];for(const f of fs)try{f({peer:d.id,by:null,isMe:false,sameTab:false,kind:'viewer',guest:false,topic:e[0],data:e[1]})}catch(err){console.error(err)}}
  if(!had&&p.presence.lb)fire()});
 ch.on('presence',{event:'sync'},()=>{const st=ch.presenceState(),keys=new Set(Object.keys(st));
  for(const k of keys){if(k===me)continue;const p=peerOf(k),meta=(st[k]||[])[0]||{};if(meta.lb&&!p.presence.lb)p.presence=Object.assign({},p.presence,{lb:meta.lb})}
  for(const k of[...peers.keys()])if(!keys.has(k))peers.delete(k);fire()});
 const send=()=>{if(!ok)return;const n=Date.now();if(n-last<125||(!dirty&&n-last<2000))return;last=n;dirty=0;
  const ev=out.splice(0),pz=ev.filter(e=>e[0]=='pz').pop(),evs=ev.filter(e=>e[0]!='pz');if(pz)evs.push(pz);
  ch.send({type:'broadcast',event:'st',payload:{id:me,s:mine,ev:evs}}).catch(()=>{})};
 const api={name,
  emit(t,d){out.push([t,d]);if(out.length>200)out.splice(0,out.length-200);dirty=1;return Promise.resolve()},
  on(t,f){(H[t]=H[t]||[]).push(f);return()=>{H[t]=(H[t]||[]).filter(x=>x!==f)}},
  presence(p){for(const k in p){if(p[k]===null)delete mine[k];else mine[k]=p[k]}dirty=1;if('lb' in p&&ok)ch.track({lb:mine.lb||null}).catch(()=>{});return Promise.resolve()},
  peers(){return[{peer:me,by:null,isMe:true,sameTab:true,kind:'viewer',guest:false,presence:mine,updatedAt:Date.now()},...peers.values()]},
  onPeers(f){PH.push(f);return()=>{}},
  connected:()=>!!ok,onConnection(f){f(!!ok);return()=>{}},
  leave(){ok=0;clearInterval(tm);try{rt.removeChannel(ch)}catch(e){}return Promise.resolve()}};
 return new Promise((res,rej)=>{
  const to=setTimeout(()=>rej({code:'upstream_error'}),12000);
  ch.subscribe(st=>{if(st==='SUBSCRIBED'){clearTimeout(to);ok=1;ch.track({lb:mine.lb||null}).catch(()=>{});tm=setInterval(send,40);res(api)}
   else if(st==='CHANNEL_ERROR'||st==='TIMED_OUT'){clearTimeout(to);rej({code:st.toLowerCase()})}})})}
