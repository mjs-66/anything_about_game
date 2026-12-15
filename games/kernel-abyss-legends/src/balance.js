/* ================= hero balance: Daemon lifesteal, Patch skill rush ================= */
/* Daemon: every hit Daemon lands restores 1% of max HP (at most once every 0.2 s, so crowds don't
   make it absurd). Fractions add up until they make a whole point.
   Patch: using either skill grants "Patch Rush" for 2.5 s: +30% move speed and 6% of max HP restored
   over the duration. Root is unchanged. */
const BAL={lsPct:.01,lsGap:.2,rushT:2.5,rushMv:1.3,rushHeal:.06};
const heroId=()=>P&&CH[P.ci]?CH[P.ci].id:'';
(()=>{const d=CH.find(c=>c.id=='daemon'),p=CH.find(c=>c.id=='patch');
 if(d)d.role+=' · ดูดเลือด 1%';
 if(p){p.role+=' · ใช้สกิลแล้ววิ่งเร็ว+ฟื้นเลือด';for(const k of['s1','s2'])p[k].th+=' · แล้ววิ่งเร็วขึ้นและฟื้นเลือดเล็กน้อย'}})();
function gainHp(v){if(!P||P.dead||P.hp>=P.mhp)return;P.hpAcc=(P.hpAcc||0)+v;const n=Math.floor(P.hpAcc);if(n>0){P.hpAcc-=n;P.hp=Math.min(P.mhp,P.hp+n)}}
const _hitEB=hitE;
hitE=function(e,mult,o){const was=e&&!e.dead&&!e.hide;const r=_hitEB(e,mult,o);
 if(was&&heroId()=='daemon'&&!(o&&o.burn)&&gt-(P.lsAt||-9)>=BAL.lsGap){P.lsAt=gt;gainHp(P.mhp*BAL.lsPct)}
 return r};
const _trySkillB=trySkill;
trySkill=function(n){const before=P&&P.st;const r=_trySkillB(n);
 if(heroId()=='patch'&&P.st=='skill'&&before!=='skill'){P.rushT=BAL.rushT;num(P.x,P.y,46,'RUSH','info');ringFX(P.x,P.y,4,26,'#6dff9a')}
 return r};
const _updPlayerB=updPlayer;
updPlayer=function(dt){
 if(!(P&&P.rushT>0))return _updPlayerB(dt);
 const m=ST.mv;ST.mv=m*BAL.rushMv;
 try{_updPlayerB(dt)}finally{ST.mv=m}
 P.rushT=Math.max(0,P.rushT-dt);gainHp(P.mhp*BAL.rushHeal*dt/BAL.rushT);
 if(Math.floor(gt*20)%3==0&&Math.hypot(P.vx,P.vy)>30)PT.push({k:'ghost',x:P.x,y:P.y,f:P.face,a:heroAnim(),ci:P.ci,l:.18,t:0,c:'#6dff9a'})};
