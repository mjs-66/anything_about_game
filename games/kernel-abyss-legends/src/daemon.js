/* ================= Daemon: warp reset and dash refund ================= */
/* Shadow Process (Daemon's warp, skill 2): defeating any enemy within 0.7 s of casting it (the strike lands
   0.2 s in, so this is "right away or within 0.5 s after the strike") resets the skill's cooldown at once.
   Daemon's normal attacks shorten the dash recharge: 0.15 s per enemy hit, at most 0.35 s per swing. */
const DMN={win:.7,dashPerHit:.15,dashPerSwing:.35};
const isDaemon=()=>P&&CH[P.ci]&&CH[P.ci].id=='daemon';
(()=>{const d=CH.find(c=>c.id=='daemon');if(d)d.s2.th='วาร์ปไปหลังศัตรูแล้วแทงคริติคอล · กำจัดศัตรูได้ภายใน 0.5 วินาทีหลังแทง คูลดาวน์รีเซ็ตทันที'})();
const _trySkillD=trySkill;
trySkill=function(n){const before=P&&P.st;const r=_trySkillD(n);
 if(isDaemon()&&n==2&&P.st=='skill'&&P.skN==2&&before!=='skill')P.warpAt=gt;return r};
const _killED=killE;
killE=function(e){const was=e.dead;const r=_killED(e);
 if(!was&&e.dead&&isDaemon()&&P.warpAt!=null&&gt-P.warpAt<=DMN.win&&P.cd2>0){
  P.cd2=0;P.warpAt=null;num(P.x,P.y,48,'RESET','info');sfx('coin');ringFX(P.x,P.y,4,30,'#ff4d8d')}
 return r};
const _doHitsD=doHits;
doHits=function(cf){
 if(!isDaemon())return _doHitsD(cf);
 const n0=P.hits.size;const r=_doHitsD(cf);const got=P.hits.size-n0;
 if(got>0&&P.dashCh<P.dashMax){P.dashRef=P.dashRef||0;
  const cut=Math.min(got*DMN.dashPerHit,Math.max(0,DMN.dashPerSwing-P.dashRef));
  if(cut>0){P.dashCd=Math.max(.01,P.dashCd-cut);P.dashRef+=cut}}
 return r};
const _startAtkD=startAtk;
startAtk=function(step){if(P)P.dashRef=0;return _startAtkD(step)};
