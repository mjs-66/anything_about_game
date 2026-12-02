/* ================= mouse aim ================= */
/* Moving the mouse over the stage turns aiming over to it: the hero faces the cursor, and attacks, skills and
   (when no direction key is held) dashes go toward it. Without a mouse the game keeps its auto-aim.
   Mouse aim stays on for 30 s after the last mouse move or click; the hero turns as soon as the cursor
   is a little to one side (no wide dead zone like enemy facing). */
const MOUSE={sx:0,sy:0,t:-99,on:false};
function mouseWorld(){const dx=MOUSE.sx-W/2,dy=MOUSE.sy+12-(H/2+OYC);return[cam.x+(dx/K1+dy/K2)/2,cam.y+(dy/K2-dx/K1)/2]}
const mouseLive=()=>MOUSE.on&&gt-MOUSE.t<30&&state=='play'&&!document.body.classList.contains('touch');
function mouseAim(p){if(!mouseLive())return false;const w=mouseWorld(),dx=w[0]-p.x,dy=w[1]-p.y,l=Math.hypot(dx,dy);if(l<4)return true;p.ax=dx/l;p.ay=dy/l;const s=p.ax-p.ay;if(Math.abs(s)>.06)p.face=s>0?1:-1;return true}
cv.addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;const r=cv.getBoundingClientRect();let x,y;
 if(typeof ROT!='undefined'&&ROT){x=(e.clientY-r.top)/r.height*W;y=(1-(e.clientX-r.left)/r.width)*H}else{x=(e.clientX-r.left)/r.width*W;y=(e.clientY-r.top)/r.height*H}
 MOUSE.sx=x;MOUSE.sy=y;MOUSE.t=gt;MOUSE.on=true});
cv.addEventListener('pointerleave',()=>{MOUSE.on=false});
cv.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'){MOUSE.t=gt;MOUSE.on=true}});
function drawReticle(){
 if(!mouseLive()||modal||cine||!P||P.dead)return;const x=Math.round(MOUSE.sx),y=Math.round(MOUSE.sy),c=CH[P.ci].col,k=Math.floor(gt*6)%2;
 g.globalAlpha=.9;for(const[dx,dy,w,h]of[[-6-k,0,3,1],[4+k,0,3,1],[0,-6-k,1,3],[0,4+k,1,3]]){g.fillStyle='#05060c';g.fillRect(x+dx-1,y+dy-1,w+2,h+2);g.fillStyle=c;g.fillRect(x+dx,y+dy,w,h)}
 g.fillStyle='#fff';g.fillRect(x,y,1,1);
 const q=pj(P.x+P.ax*26,P.y+P.ay*26);g.globalAlpha=.55;g.fillStyle=c;g.fillRect(q[0]-1,q[1]-1,3,3);g.globalAlpha=1}
