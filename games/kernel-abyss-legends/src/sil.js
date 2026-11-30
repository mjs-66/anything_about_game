/* ================= silhouette heroes ================= */
/* Minimal ink silhouettes with a white weapon and one accent colour each. Two 3/4 views (front-facing and
   back-facing) mirrored left/right give four facings; the swing is a long white streak along the attack. */
const SIL={
 patch:{ink:'#0f4c7a',rim:'#0f4c7a',acc:'#35e0ff',acc2:'#bff6ff',coat:'#1c7bb8',coat2:'#0f4c7a',coatL:'#3a9ad6',pants:'#12304a',boot:'#35e0ff',hair:'#eafcff',hair2:'#a9c7da',skin:'#f6d2b0'},
 daemon:{ink:'#2a1140',rim:'#2a1140',acc:'#ff4d8d',acc2:'#ffc2da',coat:'#43205f',coat2:'#2a1140',coatL:'#5e3284',pants:'#1a0b26',boot:'#ff4d8d',hood:'#2b0f3a',hood2:'#5e3284',skin:'#cf9f84'},
 root:{ink:'#9a4c0e',rim:'#9a4c0e',acc:'#ffb02e',acc2:'#ffe9a8',coat:'#d9731f',coat2:'#9a4c0e',coatL:'#f0923e',pants:'#5c2f0a',boot:'#7a4a14',helm:'#d9731f',helm2:'#ffb02e',visor:'#190d05'}};
const WHT='#f4f7ff',WG='#9aa3b8';
function silView(a,f){
 if(a&&a.dir!=null){const c=Math.cos(a.dir),s=Math.sin(a.dir),sx=c-s,sy=c+s;return{back:sy<-.25,f:Math.abs(sx)<.2?f:(sx>0?1:-1),sx,sy}}
 return{back:false,f:f||1,sx:f||1,sy:.5}}
function drawHero(ci,x,y,f,a){
 a=a||{m:'idle',t:0};x=Math.round(x);y=Math.round(y);
 const id=CH[ci].id,C=SIL[id],v=silView(a,f),F=v.f,B=v.back,m=a.m||'idle',t=a.t||0;
 // pose numbers
 let bob=0,lean=0,lx=0,rx=0,ly=0,ry=0,hem=Math.floor(t*6)%2,scarf=0,crouch=0,lunge=0,wpn='rest',wk=0,dead=0;
 if(m=='idle'){bob=Math.sin(t*3)>.5?1:0}
 else if(m=='run'||m=='air'){const ph=Math.floor(t*12)%4;lx=[-1,0,1,0][ph];rx=-lx;ly=[0,-1,0,0][ph];ry=[0,0,0,-1][ph];lean=1;bob=ph%2;scarf=2;hem=ph%2}
 else if(m=='dash'){lean=3;scarf=4;lx=-2;rx=1;crouch=1}
 else if(m=='hurt'){lean=-2;scarf=1}
 else if(m=='skill'){wpn='up';bob=0}
 else if(m=='dead'){dead=Math.min(1,t/.7)}
 else if(m=='atk'&&a.cf){const cf=a.cf,pr=a.p||0;if(pr<cf.h0){wpn='back';crouch=1;lean=-1;wk=pr/cf.h0}else if(pr<=cf.h1+.15){wpn='out';lunge=2;lean=2;scarf=3;wk=Math.min(1,(pr-cf.h0)/(cf.h1-cf.h0))}else{wpn='out2';wk=1}}
 const P=(dx,dy,w,h,c)=>px(F>0?x+dx:x-dx-w+1,y+dy,w,h,c);
 const SW=(m=='atk'&&a.cf&&wpn!='back')?silArc(id,a,x,y,F):null;
 const L=(x0,y0,x1,y1,c,th)=>lnpx(x+F*x0,y+y0,x+F*x1,y+y1,c,th||1);
 if(dead){drawSilDead(C,id,P,L,dead,t);return}
 const by=-bob+crouch,ox=lean+lunge;
 // body drawn as a function so we can stamp a soft rim around it first
 const body=(col)=>{
  const one=!!col,K=k=>one?col:C[k]||C.coat;
  // legs + boots
  P(-3+lx+ox,-4,2,4+ly,K('pants'));P(1+rx+ox,-4,2,4+ry,K('pants'));P(-3+lx+ox,-1,2,1,K('boot'));P(1+rx+ox,-1,2,1,K('boot'));
  if(id=='root'){P(-4+lx+ox,-1,3,1,K('boot'));P(1+rx+ox,-1,3,1,K('boot'))}
  // coat
  const top=id=='root'?-18:-16,bot=-3,wide=id=='root'?5:id=='daemon'?3:4;
  for(let r=top;r<=bot;r++){const k=(r-top)/(bot-top),w=Math.round(wide+k*(id=='daemon'?2:3)),sh=Math.round(k*-ox*.5),x0=-w+ox+sh-(k>.6&&lean>0?1:0);
   P(x0,r+by,w*2+1,1,K('coat'));if(!one){P(x0,r+by,2,1,K(B?'coat2':'coatL'));P(x0+w*2-1,r+by,2,1,K(B?'coatL':'coat2'))}}
  for(let i=-wide-2;i<=wide+2;i+=2)if(((i+hem)&1)==0)P(i+ox-(lean>0?2:0),bot+1+by,1,1,K('coat2'));
  if(!one){if(!B){P(ox,top+4+by,1,bot-top-5,K('coat2'));P(-wide+ox,top+by,wide*2+1,1,K('acc'))}else{P(-1+ox,top+3+by,1,bot-top-4,K('coat2'));P(1+ox,top+3+by,1,bot-top-4,K('coat2'))}
   P(-wide+ox,bot-1+by,wide*2+1+2,1,K('coat2'))}
  if(id=='root'){P(-wide-1+ox,top+by,3,3,K('helm2'));P(wide-1+ox,top+by,3,3,K('helm2'))}
  // head
  const hy=top-1+by,hx=ox+(lean>0?1:0);
  if(id=='patch'){ // white spiky hair
   P(-2+hx,hy-4,5,5,K(B?'hair':'skin'));P(-3+hx,hy-6,7,3,K('hair'));P(-3+hx,hy-4,2,4,K('hair'));
   P(-3+hx,hy-8,2,2,K('hair'));P(0+hx,hy-9,2,3,K('hair'));P(3+hx,hy-8,2,2,K('hair'));
   if(!one){P(-3+hx,hy-4,7,1,K('hair2'));if(!B)P(1+hx,hy-3,4,1,K('hair'))}}
  else if(id=='daemon'){ // cat-ear hood
   P(-3+hx,hy-6,7,7,K('hood'));P(-3+hx,hy-8,2,2,K('hood'));P(2+hx,hy-8,2,2,K('hood'));P(-3+hx,hy-9,1,1,K('hood'));P(3+hx,hy-9,1,1,K('hood'));
   if(!one&&!B)P(0+hx,hy-4,4,4,K('skin'));if(!one)P(-3+hx,hy-6,7,1,K('hood2'))}
  else{ // orange helmet with visor
   P(-3+hx,hy-6,7,7,K('helm'));P(-1+hx,hy-8,3,2,K('helm2'));if(!one){P(-3+hx,hy-6,7,1,K('helm2'));if(!B)P(-1+hx,hy-3,5,2,K('visor'));else P(-3+hx,hy-1,7,1,K('coat2'))}}
  return{hy,hx,top}};
 // soft rim so ink reads on dark floors
 if(!FL){for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1]]){const ox_=x,oy_=y;x+=dx;y+=dy;body('#05060c');x=ox_;y=oy_}}
 // weapon behind body (back view / wind-up)
 const wB=B||wpn=='back'||(id=='root'&&wpn=='rest');
 const drawW=()=>{
  const hx2=3+ox,hy2=-11+by;
  if(id=='patch'){ // katana
   if(wpn=='rest')L(hx2,hy2,hx2+9,-3+by,WHT);
   else if(wpn=='back')L(hx2-2,hy2-2,hx2-12,hy2+3,WHT);
   else if(wpn=='up')L(hx2,hy2,hx2+2,hy2-14,WHT,2);
   else if(SW){const sx=x+F*hx2,sy=y+hy2,dx=SW.lx-sx,dy=SW.ly-sy,l=Math.hypot(dx,dy)||1;lnpx(sx,sy,sx+dx/l*13,sy+dy/l*13,WHT,1);lnpx(sx+F*.5,sy+1,sx+dx/l*12+F*.5,sy+dy/l*12+1,'#c9d6f0',1)}
   else if(wpn=='out'||wpn=='out2')L(hx2,hy2,hx2+11,hy2+1,WHT);
   if(!FL)P(hx2,hy2,1,1,C.acc)}
  else if(id=='daemon'){ // twin kunai
   const k=(px0,py0,dx,dy)=>{L(px0,py0,px0+dx,py0+dy,WHT);P(px0,py0,1,1,C.acc)};
   if(wpn=='rest'){k(hx2,hy2+1,4,3);k(-hx2-1,hy2+1,-3,3)}else if(wpn=='back'){k(hx2-3,hy2,-5,-2);k(-hx2,hy2+1,-4,2)}
   else if(wpn=='up'){k(hx2,hy2,2,-6);k(-hx2,hy2,-2,-6)}else if(SW){for(const o of[0,2]){const sx=x+F*(hx2-o),sy=y+hy2+o,dx=SW.lx-sx,dy=SW.ly-sy,l=Math.hypot(dx,dy)||1;lnpx(sx,sy,sx+dx/l*7,sy+dy/l*7,WHT,1);px(sx,sy,1,1,C.acc)}}else{k(hx2,hy2,6,0);k(hx2-1,hy2+2,5,2)}}
  else{ // maul
   let ex,ey;if(wpn=='rest'){ex=hx2-9;ey=hy2-8}else if(wpn=='back'){ex=hx2-9;ey=hy2-7}else if(wpn=='up'){ex=hx2;ey=hy2-13}else if(SW){const sx=x+F*hx2,sy=y+hy2,dx=SW.lx-sx,dy=SW.ly-sy,l=Math.hypot(dx,dy)||1;ex=(sx+dx/l*12-x)*F;ey=sy+dy/l*12-y}else{ex=hx2+10;ey=hy2+6}
   L(hx2,hy2,ex,ey,WG,1);P(ex-3,ey-2,6,5,WHT);P(ex-3,ey+2,6,1,WG);if(!FL)P(ex-3,ey-2,6,1,C.acc2)}};
 if(wB)drawW();
 const H=body();
 // face / eyes (front only)
 if(!B&&!FL){const ey=H.hy-2,ex=H.hx;if(id=='root'){P(ex,ey-1,1,1,'#ffe27a');P(ex+2,ey-1,1,1,'#ffe27a')}else{P(ex+1,ey,1,1,C.acc);P(ex+3,ey,1,1,C.acc)}if(id=='daemon')P(ex-2,ey+2,7,1,C.acc)}
 
 // scarf / tail
 if(!FL){const sx0=H.hx+(B?2:-3),sy=H.top+1-bob+crouch,len=3+scarf*2;for(let i=0;i<len;i++){const wv=Math.round(Math.sin(t*10+i*.9));P(sx0-i,sy+Math.min(i,2)+(scarf>1?0:i>>1)+(i>1?wv:0),1,1,i%2?C.acc:C.acc2)}}
 if(!wB)drawW();
 // swing streak: a long white blade of light along the attack direction
 if(SW&&!FL)silArcDraw(id,C,SW);
 if(m=='skill'&&a.fw&&!FL)ringpx(x,y-12,16+Math.sin(t*10)*1.5,C.acc,2);
 if(m=='skill'&&!FL){g.globalAlpha=.5+.3*Math.sin(t*20);P(3+ox,-26+by,2,2,C.acc2);g.globalAlpha=1}}
/* the swing: a crescent around the hero on the floor plane, sized to the real hit reach and cone */
function silArc(id,a,x,y,F){
 const cf=a.cf,pr=a.p||0,n=CH[[ 'patch','daemon','root'].indexOf(id)].st.length,fin=a.step==n-1;
 const dir=a.dir!=null?a.dir:(F>0?-.35:Math.PI/2+.35),cone=cf.big?1.9:1.3,R=cf.r+(id=='daemon'?10:15);
 const rev=(a.step%2==1),s0=dir+(rev?-cone:cone),s1=dir+(rev?cone:-cone);
 let lead,alpha=1;const sw=(pr-cf.h0)/(cf.h1-cf.h0);
 if(pr<=cf.h1)lead=ease(Math.max(0,Math.min(1,sw)));else{lead=1;alpha=Math.max(0,1-(pr-cf.h1)/.2)}
 const H=id=='root'?6:11,pt=(th,r)=>{const wx=Math.cos(th)*r,wy=Math.sin(th)*r;return[x+(wx-wy),y-H+(wx+wy)*.5]};
 const th=lerp(s0,s1,lead),lp=pt(th,R);
 return{s0,s1,lead,alpha,R,pt,lx:lp[0],ly:lp[1],fin,big:cf.big,x,y,H}}
function silArcDraw(id,C,S){
 if(S.alpha<=0||S.lead<=0)return;
 const span=S.lead,steps=Math.max(10,Math.round(Math.abs(S.s1-S.s0)*S.R*span*.9)),thick=(id=='root'?8:id=='daemon'?4:7)*(S.big?1.3:1);
 g.globalAlpha=S.alpha;
 // tail fades out behind the leading edge
 for(let i=0;i<=steps;i++){const k=i/steps,u=k*span,th=lerp(S.s0,S.s1,u),tail=span-u,keep=tail<.75,w=keep?Math.max(1,thick*(1-tail/.75)):0;if(!w)continue;
  for(let j=0;j<w;j++){const r=S.R-j*.75,q=S.pt(th,r),edge=j==0,inner=j>=w-1&&w>1;g.fillStyle=edge?C.acc2:inner?C.acc:WHT;g.fillRect(Math.round(q[0]),Math.round(q[1]),2,1)}}
 // bright head of the cut, plus a few sparks thrown off it
 const hd=S.pt(lerp(S.s0,S.s1,span),S.R-1);g.fillStyle='#fff';g.fillRect(Math.round(hd[0])-1,Math.round(hd[1])-1,3,3);
 if(S.lead<1){g.fillStyle=C.acc;for(let i=0;i<4;i++){const q=S.pt(lerp(S.s0,S.s1,span)+(i-1.5)*.08,S.R+2+i*2);g.fillRect(Math.round(q[0]),Math.round(q[1]),1,1)}}
 if(id=='daemon'&&S.lead>.3){const th2=lerp(S.s1,S.s0,span*.85);for(let r=S.R*.35;r<S.R;r+=1){const q=S.pt(th2,r);g.fillStyle=r>S.R-3?C.acc2:WHT;g.fillRect(Math.round(q[0]),Math.round(q[1]),1,1)}}
 if(id=='root'&&S.lead>.8){g.fillStyle=C.acc;const q=S.pt(lerp(S.s0,S.s1,span),S.R);for(let i=0;i<6;i++)g.fillRect(Math.round(q[0]+(i-3)*2),Math.round(S.y)+(i%2),2,1)}
 g.globalAlpha=1}
function silStreak(id,C,x,y,v,cf,grow,alpha,step){
 let dx=v.sx,dy=v.sy*.5;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const nx=-dy,ny=dx;
 const len=(id=='root'?46:id=='daemon'?30:58)*(cf.big?1.25:1)*grow,back=8,th=id=='root'?6:id=='daemon'?3:4;
 g.globalAlpha=alpha;
 for(let i=-back;i<=len;i++){const k=(i+back)/(len+back),w=Math.max(1,Math.round(th*(1-Math.abs(k-.35)*1.3))),cx=x+dx*i,cy=y+dy*i+(id=='root'?Math.sin(k*Math.PI)*-6:0);
  for(let j=-w;j<=w;j++){const c=Math.abs(j)==w?C.acc:WHT;g.fillStyle=c;g.fillRect(Math.round(cx+nx*j*.5),Math.round(cy+ny*j*.5),1,1)}}
 if(id=='daemon'){for(let i=0;i<len*.8;i++){const cx=x+dx*i-nx*(i*.25-4),cy=y+dy*i-ny*(i*.25-4);g.fillStyle=i%3?WHT:C.acc;g.fillRect(Math.round(cx),Math.round(cy),1,1)}}
 // squiggly afterglow at the tip, like a cut in the air
 const tx=x+dx*len,ty=y+dy*len;g.fillStyle=C.acc2;for(let i=0;i<6;i++)g.fillRect(Math.round(tx+nx*(i-3)+Math.sin(i*2)*1.5),Math.round(ty+ny*(i-3)),1,1);
 g.globalAlpha=1}
function drawSilDead(C,id,P,L,k,t){
 // the body slumps, the hat drops and rolls, the weapon falls flat
 const s=Math.round(k*10);
 for(let r=0;r<6;r++)P(-6-s*.4+r%2,-2-r+Math.round(k*3)*(r>2?1:0),12+Math.round(k*4),1,C.ink);
 P(-5,-1,14,1,C.rim);
 const hx=Math.round(6+k*10),hy=Math.round(-14+k*12);
 if(id=='patch'){P(hx-6,hy,13,1,C.ink);P(hx-4,hy-1,9,1,C.ink);P(hx-2,hy-2,5,1,C.ink)}else if(id=='daemon'){P(hx-3,hy-2,7,3,C.ink)}else{P(hx-5,hy,11,2,C.ink);P(hx-2,hy-3,5,3,C.ink)}
 L(-10,0,6,-1,WHT);if(k>=1&&Math.floor(t*3)%2)P(-2,-8,1,1,C.acc)}
