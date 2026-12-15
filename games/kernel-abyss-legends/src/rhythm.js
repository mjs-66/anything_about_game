/* ================= difficulty curve and boss rhythm ================= */
/* Viruses and bosses get 10% tougher with every stage, compounding: stage 1 x1.00, stage 2 x1.10,
   stage 5 x1.46, stage 10 x2.36 more HP and damage, on top of the game's own zone scaling.
   Bosses attack in chains (2 moves, 3 in phase 2) with only a short beat between moves, then take one
   longer breather (1.6 s, 1.2 s in phase 2) where they walk or hover instead of attacking.
   The Ransomware King keeps single, deliberate moves with a weighty pause between them. */
const STAGE_UP=1.1;
const stageMul=()=>Math.pow(STAGE_UP,run&&run.z||0);
const _mkER=mkE;
/* virus HP: with so many viruses per stage, each one carries only 40% of its earlier HP in stage 1,
   easing down to 30% in stage 10 so late stages do not drag (on top of the 1.3x and the per-stage scaling) */
const VIRUS_HP=()=>1.3*lerp(.40,.30,Math.min(1,(run&&run.z||0)/9));
mkE=function(ty,x,y,el){const e=_mkER(ty,x,y,el);if(ty!='pop'&&ty!='decoy'){const k=stageMul();e.hp=e.mhp=Math.max(1,Math.round(e.mhp*k*VIRUS_HP()));e.dm=Math.round(e.dm*k)}return e};
const _mkBossR=mkBoss;
/* bosses carry 40% more HP now that every hero has an ultimate */
const BOSS_HP=1.4;
mkBoss=function(z){const b=_mkBossR(z),k=stageMul();b.hp=b.mhp=Math.round(b.mhp*k*BOSS_HP);b.dm=b.dm*k;return b};
function* bossLoop(b){
 yield .5;
 for(;;){
  const king=b.z==9,chain=king?1:(b.p2?3:2);
  for(let c=0;c<chain;c++){
   const A=b.part?BA3B:BA[b.z],avail=A.length-(A.p2only&&!b.p2?1:0);let k;do{k=ri(0,avail-1)}while(k==b.lk&&avail>1);b.lk=k;b.idle=0;
   yield*A[k](b);b.vx=b.vy=0;
   if(c<chain-1){b.idle=0;yield .15}}
  b.idle=1;yield king?(b.p2?1.15:1.45):(b.p2?1.2:1.6)}}
