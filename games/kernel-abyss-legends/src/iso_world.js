/* ================= isometric world ================= */
const K1=1,K2=.5,OYC=26;
let cam={x:0,y:0},PSX=0,PSY=0;
const pj=(x,y,z)=>[Math.round(W/2+((x-cam.x)-(y-cam.y))*K1),Math.round(H/2+OYC+((x-cam.x)+(y-cam.y))*K2-(z||0))];
/* facing flips only when the target is clearly to one side (stops left-right flicker when it is straight above or below) */
const sfOf=(dx,dy,f)=>{const s=dx-dy;return Math.abs(s)<.08+.2*Math.hypot(dx,dy)?f:s>0?1:-1};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const adiff=(a,b)=>{const d=a-b;return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))};
function isoPoly(pts,fill,alpha){g.globalAlpha=alpha==null?1:alpha;g.fillStyle=FL||fill;g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill();g.globalAlpha=1}
function circPts(x,y,r,n){const a=[];n=n||Math.max(16,Math.min(48,Math.round(r/2.5)));for(let i=0;i<n;i++){const t=i/n*6.2832;a.push(pj(x+Math.cos(t)*r,y+Math.sin(t)*r))}return a}
function isoRing(x,y,r,c,th,z){g.fillStyle=FL||c;th=th||1;const n=Math.max(16,Math.floor(r*2.4));for(let i=0;i<n;i++){const t=i/n*6.2832,q=pj(x+Math.cos(t)*r,y+Math.sin(t)*r,z);g.fillRect(q[0],q[1],th,th)}}
function outline(pts,c){for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];lnpx(a[0],a[1],b[0],b[1],c,1)}}
function shadow(x,y,r,a){isoPoly(circPts(x,y,r,14),'#000',a==null?.35:a)}
function isoBox(x,y,s,h,top,s1,s2,edge,glow){
 const p=[pj(x-s,y-s),pj(x+s,y-s),pj(x+s,y+s),pj(x-s,y+s)],u=q=>[q[0],q[1]-h],t=p.map(u);
 isoPoly([p[3],p[2],t[2],t[3]],s1);isoPoly([p[2],p[1],t[1],t[2]],s2);isoPoly(t,top);
 if(edge){outline(t,edge);lnpx(p[2][0],p[2][1],t[2][0],t[2][1],edge,1);lnpx(p[3][0],p[3][1],t[3][0],t[3][1],edge,1);lnpx(p[1][0],p[1][1],t[1][0],t[1][1],edge,1)}
 if(glow){g.globalAlpha=.6+.3*Math.sin(gt*3+x);lnpx(Math.round((t[3][0]+t[2][0])/2),Math.round((t[3][1]+t[2][1])/2)+3,Math.round((t[2][0]+t[1][0])/2),Math.round((t[2][1]+t[1][1])/2)+3,glow,1);g.globalAlpha=1}}

/* floor pre-render (one canvas per room) */
function mkFloor(z,R,seed){
 const Z=ZN[z],r=rng(seed||z*131+7),cw=Math.ceil(4*R*K1)+8,ch=Math.ceil(4*R*K2)+44,c=document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
 const ox=Math.round(cw/2),oy=Math.round(ch/2)-14,P_=(wx,wy)=>[Math.round(ox+(wx-wy)*K1),Math.round(oy+(wx+wy)*K2)];
 const poly=(pts,col,a)=>{x.globalAlpha=a==null?1:a;x.fillStyle=col;x.beginPath();pts.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.closePath();x.fill();x.globalAlpha=1};
 const L=(x0,y0,x1,y1,col,a,th)=>{x.globalAlpha=a==null?1:a;x.fillStyle=col;const p0=P_(x0,y0),p1=P_(x1,y1),n=Math.max(1,Math.ceil(Math.hypot(p1[0]-p0[0],p1[1]-p0[1])));for(let i=0;i<=n;i++)x.fillRect(Math.round(lerp(p0[0],p1[0],i/n)),Math.round(lerp(p0[1],p1[1],i/n)),th||1,th||1);x.globalAlpha=1};
 const C4=[P_(-R,-R),P_(R,-R),P_(R,R),P_(-R,R)],T=16;
 poly([C4[3],C4[2],[C4[2][0],C4[2][1]+T],[C4[3][0],C4[3][1]+T]],mix(Z.f,'#000000',.6));
 poly([C4[2],C4[1],[C4[1][0],C4[1][1]+T],[C4[2][0],C4[2][1]+T]],mix(Z.f,'#000000',.35));
 for(let k=4;k<T;k+=4){L(-R,R,R,R,Z.c,.12);x.globalAlpha=.12;x.fillStyle=Z.c;x.fillRect(C4[3][0],C4[3][1]+k,1,1)}
 poly(C4,Z.f);
 const ts=40;for(let i=-R;i<R;i+=ts)for(let j=-R;j<R;j+=ts)if((((i+j)/ts)&1)==0)poly([P_(i,j),P_(i+ts,j),P_(i+ts,j+ts),P_(i,j+ts)],Z.f2,.4);
 for(let i=-R;i<=R;i+=ts){L(i,-R,i,R,Z.c,.1);L(-R,i,R,i,Z.c,.1)}
 for(let k=0;k<Math.round(R/9);k++){let wx=-R+r()*2*R,wy=-R+r()*2*R;const n=2+Math.floor(r()*3);for(let s=0;s<n;s++){const l=20+r()*90,hx=r()<.5,sg=r()<.5?-1:1,nx=cl(wx+(hx?l*sg:0),-R+4,R-4),ny=cl(wy+(hx?0:l*sg),-R+4,R-4);L(wx,wy,nx,ny,Z.c,.36);wx=nx;wy=ny}const p=P_(wx,wy);x.fillStyle=Z.c;x.globalAlpha=.75;x.fillRect(p[0]-1,p[1]-1,3,3);x.globalAlpha=1}
 floorDecal(z,P_,L,poly,R,r);
 for(let i=0;i<4;i++){const a=C4[i],b=C4[(i+1)%4],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));x.fillStyle=Z.c;for(let k=0;k<=n;k++)x.fillRect(Math.round(lerp(a[0],b[0],k/n)),Math.round(lerp(a[1],b[1],k/n)),2,1)}
 return{c,ox,oy}}
function floorDecal(z,P_,L,poly,R,r){
 const Z=ZN[z],k=Z.kind,dk=mix(Z.f,'#000000',.45),rc=()=>[-R*.85+r()*R*1.7,-R*.85+r()*R*1.7];
 const sq=(cx,cy,s,c,a)=>poly([P_(cx-s,cy-s),P_(cx+s,cy-s),P_(cx+s,cy+s),P_(cx-s,cy+s)],c,a);
 const circ=(cx,cy,rr,c,a)=>{const pts=[];for(let i=0;i<24;i++){const t=i/24*6.2832;pts.push(P_(cx+Math.cos(t)*rr,cy+Math.sin(t)*rr))}poly(pts,c,a)};
 const n=Math.round(R/34);
 for(let i=0;i<n;i++){const[cx,cy]=rc();
  if(k==0){sq(cx,cy,10,Z.c,.2);sq(cx+5,cy-5,4,'#000',.35);L(cx-6,cy+2,cx+6,cy+2,'#000',.4)}
  else if(k==10){circ(cx,cy,24,dk,.85);circ(cx,cy,17,Z.c,.12);circ(cx,cy,3,'#c9d2e6',.7);L(cx,cy,cx+22,cy,'#c9d2e6',.35)}
  else if(k==1){sq(cx,cy,11,'#ffffff',.09);L(cx-7,cy-4,cx+7,cy-4,'#fff',.18);L(cx-7,cy+1,cx+4,cy+1,'#fff',.18)}
  else if(k==11){circ(cx,cy,14,i%2?Z.c:'#38bdf8',.16);circ(cx,cy,3,'#fff',.3)}
  else if(k==12){poly([P_(cx,cy-16),P_(cx+7,cy),P_(cx,cy+16),P_(cx-7,cy)],[Z.c,'#38bdf8','#ff4d8d'][i%3],.25)}
  else if(k==13){sq(cx,cy,7,'#0c3b26',.75);L(cx-34,cy+8,cx+34,cy+8,'#c9a227',.45)}
  else if(k==2){for(let s=0;s<40;s++)L(cx+s*2,cy+Math.sin(s/4)*6,cx+s*2+2,cy+Math.sin((s+1)/4)*6,Z.c,.32)}
  else if(k==3){sq(cx,cy,15,'#3a1d08',.55);L(cx-15,cy,cx+15,cy,'#1a0a04',.6);L(cx,cy-15,cx,cy+15,'#1a0a04',.6)}
  else if(k==14){circ(cx,cy,16,'#e6fffb',.07);circ(cx,cy,7,Z.c,.25);circ(cx,cy,2,'#000',.6)}
  else{circ(cx,cy,20,dk,.85);circ(cx,cy,14,Z.c,.1);sq(cx,cy,3,Z.c,.45)}}}
const SKY={};
function drawSky(z){
 const Z=ZN[z];let c=SKY[z];
 if(!c){c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),r=rng(z*53+1);for(let y=0;y<H;y+=6){x.fillStyle=mix(Z.s0,Z.s1,Math.pow(y/H,1.3));x.fillRect(0,y,W,6)}
  for(let i=0;i<80;i++){x.globalAlpha=.2+r()*.5;x.fillStyle=r()<.3?Z.c:'#fff';x.fillRect(Math.floor(r()*W),Math.floor(r()*H),1,1)}
  x.globalAlpha=.16;x.fillStyle=Z.c;for(let i=0;i<14;i++){const w=18+Math.floor(r()*30),h=30+Math.floor(r()*90),xx=Math.floor(r()*W);x.fillRect(xx,H*.55-h,w,h)}x.globalAlpha=1;SKY[z]=c}
 g.drawImage(c,0,0);
 g.fillStyle=Z.c;for(let i=0;i<22;i++){const sp=8+(i*7)%19,x=((i*97+gt*sp)%520+520)%520-20,y=(H-((i*53+gt*(10+i%7*4))%H));g.globalAlpha=.22+(i%4)*.1;g.fillRect(Math.floor(x),Math.floor(y),(i%3==0)?2:1,(i%3==0)?2:1)}g.globalAlpha=1}
function collide(o,rad){
 for(const b of room.ob){const nx=cl(o.x,b.x-b.s,b.x+b.s),ny=cl(o.y,b.y-b.s,b.y+b.s),dx=o.x-nx,dy=o.y-ny,d=Math.hypot(dx,dy);
  if(d<rad){if(d<.01){const ex=Math.abs(o.x-b.x)>Math.abs(o.y-b.y);if(ex)o.x=b.x+sgn(o.x-b.x)*(b.s+rad);else o.y=b.y+sgn(o.y-b.y)*(b.s+rad)}else{o.x=nx+dx/d*rad;o.y=ny+dy/d*rad}}}
 const L=room.R-rad;o.x=cl(o.x,-L,L);o.y=cl(o.y,-L,L)}
const inOb=(x,y,m)=>room.ob.some(b=>Math.abs(x-b.x)<b.s+m&&Math.abs(y-b.y)<b.s+m);
