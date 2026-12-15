import sys, os
S = os.path.dirname(os.path.abspath(__file__))
src = sys.argv[1]; out = sys.argv[2]
L = open(src, encoding='utf-8').read().split('\n')
def idx(marker):
    return next(i for i, l in enumerate(L) if l.startswith(marker))
i_bg = idx('/* ================= backgrounds')
i_hero = idx('/* ================= hero sprites')
i_world = idx('/* ================= world render')
i_ov = idx('/* ================= overlay / screens')
head = '\n'.join(L[:i_bg])
sprites = '\n'.join(L[i_hero:i_world])
ui = '\n'.join(L[i_ov:])
iso = open(os.path.join(S, 'iso_world.js'), encoding='utf-8').read()
core = open(os.path.join(S, 'core.js'), encoding='utf-8').read()

def R(s, a, b, cnt=1):
    n = s.count(a)
    if n != cnt: raise SystemExit('COUNT %d for %s' % (n, a[:100]))
    return s.replace(a, b)

head = R(head, ''' <div id="pad"><button data-a="L" aria-label="ซ้าย">&#9664;</button><button data-a="R" aria-label="ขวา">&#9654;</button></div>''',
 ''' <div id="pad"><div id="stk" aria-label="จอยสติ๊ก"><i></i></div></div>''')
head = R(head, "#pad button{", "#stk{position:relative;width:max(calc(var(--u)*60),112px);height:max(calc(var(--u)*60),112px);border-radius:50%;background:rgba(11,17,36,.55);border:calc(var(--u)*1.5) solid rgba(207,230,255,.6);touch-action:none}\n#stk i{position:absolute;left:50%;top:50%;width:42%;height:42%;margin:-21% 0 0 -21%;border-radius:50%;background:rgba(207,230,255,.85);box-shadow:0 0 0 calc(var(--u)*1) #000}\n#pad button{")
head = R(head, "KM={KeyA:'L',ArrowLeft:'L',KeyD:'R',ArrowRight:'R',KeyW:'U',ArrowUp:'U',Space:'U',KeyS:'D',ArrowDown:'D',KeyJ:'A',",
 "KM={KeyA:'L',ArrowLeft:'L',KeyD:'R',ArrowRight:'R',KeyW:'UP',ArrowUp:'UP',Space:'DS',KeyS:'DN',ArrowDown:'DN',KeyJ:'A',")
head = R(head, "<title>Kernel Abyss Legends</title>", "<title>Kernel Abyss Legends</title>")

sprites = R(sprites, "const ix=x+cl(P.x-x,-1,1)*2,iy=yy+(P.y-14>yy?1:-1);", "const ix=x+cl(PSX-x,-1,1)*2,iy=yy+(PSY-14>yy?1:-1);")
sprites = R(sprites, "const dx=cl((P.x-x)/40,-1,1)*5,dy=cl((P.y-14-yy)/40,-1,1)*4;", "const dx=cl((PSX-x)/40,-1,1)*5,dy=cl((PSY-14-yy)/40,-1,1)*4;")
sprites = R(sprites, "g.fillRect(x-12,GY,24,2)", "g.fillRect(x-12,y+1,24,2)")

ui = R(ui, "['U','up','','#cfe6ff',1],", "")
ui = R(ui, "document.querySelectorAll('#pad [data-a]').forEach(bindBtn);", r"""(function(){const st=$('stk'),kn=st.querySelector('i');let pid=null;
 const set=e=>{const r=st.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,rad=r.width/2;let dx=(e.clientX-cx)/rad,dy=(e.clientY-cy)/rad;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l}joy.x=Math.abs(dx)<.15?0:dx;joy.y=Math.abs(dy)<.15?0:dy;kn.style.transform='translate('+(dx*60)+'%,'+(dy*60)+'%)'};
 const end=()=>{pid=null;joy.x=joy.y=0;kn.style.transform=''};
 st.addEventListener('pointerdown',e=>{ac();document.body.classList.add('touch');e.preventDefault();pid=e.pointerId;try{st.setPointerCapture(pid)}catch(_){}set(e)});
 st.addEventListener('pointermove',e=>{if(e.pointerId===pid)set(e)});st.addEventListener('pointerup',end);st.addEventListener('pointercancel',end);st.addEventListener('lostpointercapture',end)})();
cv.addEventListener('pointerdown',e=>{if(e.pointerType!='mouse'||e.button!==0)return;if(state=='play'&&!modal)setAct('A',true)});
addEventListener('pointerup',e=>{if(e.pointerType=='mouse')setAct('A',false)});""")
ui = R(ui, "const K=[['A / D หรือ ← →','เดินซ้าย-ขวา'],['W / Space','กระโดด (กดซ้ำกลางอากาศ = กระโดด 2 ชั้น)'],['S + กระโดด','ลงจากแพลตฟอร์ม'],['J','โจมตี กดต่อเนื่องเป็นคอมโบ'],['Shift','แดช หลบโจมตี (ตัวไม่โดนชั่วขณะ)'],",
 "const K=[['W A S D / ลูกศร','เดินอิสระ 8 ทิศรอบสนาม'],['J / คลิกเมาส์','โจมตี กดต่อเนื่องเป็นคอมโบ เล็งศัตรูใกล้สุดอัตโนมัติ'],['Space / Shift','แดชไปทางที่เดิน หลบโจมตี (ตัวไม่โดนชั่วขณะ)'],")
ui = R(ui, "กำจัดไวรัสให้หมดห้องเพื่อเปิดประตู แล้วเลือกเรลิก 1 จาก 3 ชิ้น", "สนามเป็นมุมมองไอโซเมตริก เดินอิสระได้ทุกทิศ กำจัดไวรัสให้หมดห้อง เลือกเรลิก 1 จาก 3 ชิ้น แล้วเดินไปทางออกที่มุมขวาของสนาม")
ui = R(ui, "<p>มือถือ: ปุ่มบนจอจะแสดงอัตโนมัติ ปุ่มโจมตีกดค้างได้</p>", "<p>มือถือ: ลากจอยสติ๊กมุมซ้ายล่างเพื่อเดิน ปุ่มโจมตีกดค้างได้</p>")

cs = open(os.path.join(S, 'cutscenes.js'), encoding='utf-8').read()
head = R(head, '<div id="ov"></div>', '<div id="cs" hidden><div id="cst"></div><div id="csub"></div><div class="csk">กด Enter / แตะจอ เพื่อข้าม ▶▶</div></div>\n<div id="ov"></div>')
head = R(head, "#rot{display:none;", """/* cutscenes */
#cs{position:absolute;inset:0;z-index:6;cursor:pointer}
#cs[hidden]{display:none}
#cst{position:absolute;left:0;right:0;top:30%;text-align:center;opacity:0;transition:opacity .5s;pointer-events:none}
#cst.on{opacity:1}#cst.top{top:13%}#cst.logo{top:30%}#cst.boss{top:9%}
#cst h1{margin:0;font:calc(var(--u)*24) var(--px);line-height:1.12;color:#fff;text-shadow:calc(var(--u)*2) calc(var(--u)*2) 0 var(--hot),calc(var(--u)*-1.2) 0 0 var(--ac)}
#cst h2{margin:0;font:calc(var(--u)*10) var(--px);color:#fff;text-shadow:calc(var(--u)*1.2) calc(var(--u)*1.2) 0 #000,0 0 calc(var(--u)*6) #000}
#cst.boss h2{font-size:calc(var(--u)*13);text-shadow:calc(var(--u)*1.5) calc(var(--u)*1.5) 0 var(--hot),calc(var(--u)*-1) 0 0 var(--ac)}
#cst h2.red{color:#ff4d6d}
#cst h3{margin:calc(var(--u)*4) 0 0;font:calc(var(--u)*7) var(--px);color:var(--gold);text-shadow:1px 1px 0 #000}
#cst.boss h3{font:700 calc(var(--u)*8) var(--tx)}
#cst h3.ok{color:var(--ok)}
#cst p{margin:calc(var(--u)*4) 0 0;font:700 calc(var(--u)*5.6) var(--tx);color:#bff6ff;letter-spacing:.06em;text-shadow:0 1px 0 #000}
#cst p.fn{font:calc(var(--u)*6) var(--px);color:#cdd8f5;letter-spacing:.1em}
#cst small{display:block;font:calc(var(--u)*5) var(--px);letter-spacing:.2em;color:var(--hot)}
.gl{animation:gl 1.6s steps(1) infinite}
#csub{position:absolute;left:6%;right:6%;bottom:calc(var(--u)*36);text-align:center;opacity:0;transition:opacity .3s;pointer-events:none}
#csub.on{opacity:1}
#csub b{display:inline-block;background:rgba(0,0,0,.75);padding:calc(var(--u)*2) calc(var(--u)*5);font:700 var(--fs) var(--tx);color:#fff;line-height:1.5}
#csub small{display:block;margin-top:calc(var(--u)*1.5);font:600 calc(var(--fs)*.85) var(--tx);color:#9fd8ff;text-shadow:0 1px 0 #000}
.csk{position:absolute;right:calc(var(--u)*6);bottom:calc(var(--u)*9);font:calc(var(--u)*4) var(--px);color:#8f9cc0}
@media (prefers-reduced-motion:reduce){.gl{animation:none}}
#rot{display:none;""")
head = R(head, " if(onKey&&!e.repeat&&onKey(e.code,e)){e.preventDefault();return}", " if(typeof CS!='undefined'&&CS){if(!e.repeat&&(e.code=='Enter'||e.code=='Space'||e.code=='Escape'||e.code=='KeyJ')){e.preventDefault();csSkip=1}return}\n if(onKey&&!e.repeat&&onKey(e.code,e)){e.preventDefault();return}")
core = R(core, " if(state=='title'||state=='end'){updFX(dt);return}", " if(CS){csUpd(dt);shake=Math.max(0,shake-dt*26);flashV=0;return}\n if(state=='title'||state=='end'){updFX(dt);return}")
core = R(core, " if(run.z>=9){endRun(true);return}", " if(run.z>=9){playCS(endingCS(()=>endRun(true)));return}")
import re
ui, n = re.subn(r"function startCine\(z\)\{.*?\n mMode=0;sfx\('warn'\)\}", "function startCine(z){cine={t:0,z};mMode=0;playCS(bossCS(z,endCine))}", ui, flags=re.S)
assert n == 1
ui = R(ui, "GO.start=()=>{if(!SAVE.intro){SAVE.intro=1;putSave();storyNext=()=>startRun(selCh);showStory()}else startRun(selCh)};", "GO.start=()=>{if(!SAVE.intro){SAVE.intro=1;putSave();playCS(openingCS(()=>startRun(selCh)))}else startRun(selCh)};")
ui = R(ui, "GO.story=()=>{storyNext=null;showStory()};", "GO.story=()=>{playCS(openingCS(()=>showTitle()))};")
ui = R(ui, '<button class="btn" data-go="story">เนื้อเรื่อง</button>', '<button class="btn" data-go="story">ดูฉากเปิดเกม</button>')
ui = R(ui, "function togglePause(){\n if(state!='play'||cine)return;", "function togglePause(){\n if(state!='play'||cine||CS)return;")
ui = R(ui, " if(room&&(state=='play'||state=='end'))renderWorld();else renderMenu();", " if(CS){g.save();if(shake>0)g.translate(ri(-Math.ceil(shake),Math.ceil(shake)),ri(-1,1)*Math.ceil(shake/2));CS.draw();g.restore()}\n else if(room&&(state=='play'||state=='end'))renderWorld();else renderMenu();")
ui = R(ui, "showTitle();requestAnimationFrame(frame);", "$('cs').addEventListener('click',()=>{csSkip=1});\nshowTitle();requestAnimationFrame(frame);")
html = head + '\n' + iso + '\n' + sprites + '\n' + core + '\n' + cs + '\n' + ui

# ---- v3.1: skills near WASD, slower boss attack cadence ----
html = R(html, "KeyJ:'A',KeyZ:'A',KeyK:'S1',KeyX:'S1',KeyL:'S2',KeyC:'S2',ShiftLeft:'DS',ShiftRight:'DS',KeyU:'DS',KeyH:'HL',KeyQ:'HL'}", "KeyJ:'A',KeyZ:'A',KeyF:'A',KeyQ:'S1',KeyK:'S1',KeyE:'S2',KeyL:'S2',ShiftLeft:'DS',ShiftRight:'DS',KeyU:'DS',KeyR:'HL',KeyH:'HL'}")
html = R(html, "['HL','plus','H','#6dff9a',0],['DS','dash','⇧','#cfe6ff',0],['S1',C.s1.ic,'K',C.col,0],['S2',C.s2.ic,'L',C.col,0]", "['HL','plus','R','#6dff9a',0],['DS','dash','␣','#cfe6ff',0],['S1',C.s1.ic,'Q',C.col,0],['S2',C.s2.ic,'E',C.col,0]")
html = R(html, "<b>K · ", "<b>Q · ")
html = R(html, "<b>L · ", "<b>E · ")
html = R(html, "['J / คลิกเมาส์','โจมตี", "['J / F / คลิกเมาส์','โจมตี")
html = R(html, "['K / L','สกิลประจำตัว ใช้พลังงานสีฟ้า'],['H','ชุดซ่อมแซม ฟื้นเลือด 40%']", "['Q / E','สกิลประจำตัว ใช้พลังงานสีฟ้า (หรือ K / L)'],['R','ชุดซ่อมแซม ฟื้นเลือด 40% (หรือ H)']")
html = R(html, "กด <b>K</b> หรือ <b>L</b>", "กด <b>Q</b> หรือ <b>E</b>")
html = R(html, "'กด <b>J</b> หรือคลิกเมาส์เพื่อโจมตี", "'กด <b>J</b>, <b>F</b> หรือคลิกเมาส์เพื่อโจมตี")
html = R(html, " yield .5;\n for(;;){const A=b.part?BA3B:BA[b.z]", " yield 1;\n for(;;){const A=b.part?BA3B:BA[b.z]")
html = R(html, "b.idle=1;yield b.p2?.55:1}}", "b.idle=1;yield (b.p2?1.15:1.8)*(b.part!=null||b.twin?1.35:1)}}")

# ---- v3.2: iOS / portrait support ----
html = R(html, "function fit(){const vv=window.visualViewport,w=Math.round(vv&&vv.width||innerWidth),h=Math.round(vv&&vv.height||innerHeight),s=Math.min(w/16,h/9),ww=Math.floor(s*16),hh=Math.floor(s*9);wrap.style.width=ww+'px';wrap.style.height=hh+'px';wrap.style.setProperty('--u',(hh/270)+'px');$('rot').style.display=(h>w*1.15)?'flex':'none'}",
 "let ROT=0;function fit(){const vv=window.visualViewport,w=Math.round(vv&&vv.width||innerWidth),h=Math.round(vv&&vv.height||innerHeight);ROT=h>w*1.15?1:0;const w2=ROT?h:w,h2=ROT?w:h,s=Math.min(w2/16,h2/9),ww=Math.floor(s*16),hh=Math.floor(s*9);wrap.style.width=ww+'px';wrap.style.height=hh+'px';wrap.style.transform='translate(-50%,-50%)'+(ROT?' rotate(90deg)':'');wrap.style.setProperty('--u',(hh/270)+'px');$('rot').style.display='none'}")
html = R(html, "let dx=(e.clientX-cx)/rad,dy=(e.clientY-cy)/rad;", "let dx=(e.clientX-cx)/rad,dy=(e.clientY-cy)/rad;if(ROT){const t=dx;dx=dy;dy=-t}")
html = R(html, "*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;", "*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;")
html = R(html, " if(AC){if(AC.state=='suspended')AC.resume();return}\n try{AC=new(window.AudioContext||window.webkitAudioContext)();",
 " if(AC){if(AC.state!='running')AC.resume();return}\n try{AC=new(window.AudioContext||window.webkitAudioContext)();try{const sb=AC.createBufferSource();sb.buffer=AC.createBuffer(1,1,22050);sb.connect(AC.destination);sb.start(0);AC.resume()}catch(_){}")
html = R(html, "addEventListener('pointerdown',ac);", "addEventListener('pointerdown',ac);addEventListener('touchend',ac,{passive:true});addEventListener('click',ac);")

# ---- v3.3: pixel-plaque UI (own frames, Pixelify Sans) ----
UIC = open(os.path.join(S, 'ui_css.txt'), encoding='utf-8').read()
UIJ = open(os.path.join(S, 'ui_js.txt'), encoding='utf-8').read()
html = R(html, "</style>", UIC + "</style>")
html = R(html, "'use strict';", "'use strict';\n" + UIJ)
html = R(html, "family=Chakra+Petch:wght@500;700&family=Press+Start+2P&display=swap", "family=Chakra+Petch:wght@500;700&family=Pixelify+Sans:wght@500;700&family=Press+Start+2P&display=swap")
html = R(html, "'<tr><td>'+k[0]+'</td>", "'<tr><td>'+kc(k[0])+'</td>")
html = R(html, '<div class="foot">BEST ROOM ', '<div class="ctl"><span>\'+kc(\'W A S D\')+\' เดิน</span><span>\'+kc(\'Q\')+kc(\'E\')+\' สกิล</span><span>\'+kc(\'J\')+\' โจมตี</span><span>\'+kc(\'Space\')+\' แดช</span></div><div class="foot">BEST ROOM ')

# ---- v3.4: pixelfx effects ----
PFXB = open(os.path.join(S, 'pfx', 'pfx.bundle.js'), encoding='utf-8').read()
VFXJ = open(os.path.join(S, 'vfx.js'), encoding='utf-8').read()
html = R(html, "<script>\n", "<script>/*! pixelfx (selected effects) | MIT License | Copyright (c) 2026 Patch, Copyright (c) 2026 Hugo Duprez | https://github.com/patch-gg/pixelfx */\n" + PFXB + "\n</script>\n<script>\n")
html = R(html, "/* ================= game state ================= */", VFXJ + "\n/* ================= game state ================= */")
html = R(html, "sparks(e.x,e.y,e.alt+e.h/2,crit?11:6,crit?'#ffe27a':'#fff');", "sparks(e.x,e.y,e.alt+e.h/2,crit?11:6,crit?'#ffe27a':'#fff');vfxHit(e,crit,a);")
html = R(html, "boltFX(e.x,e.y,e.alt+e.h/2,o2.x,o2.y,o2.alt+o2.h/2,'#35e0ff');", "boltFX(e.x,e.y,e.alt+e.h/2,o2.x,o2.y,o2.alt+o2.h/2,'#35e0ff');vfx('zapHit',o2.x,o2.y,o2.alt+o2.h/2,{flip:scrFlip(Math.atan2(o2.y-e.y,o2.x-e.x))});")
html = R(html, "if(e.el=='volatile'){ringFX(e.x,e.y,4,40,'#ff5a2a');", "if(e.el=='volatile'){ringFX(e.x,e.y,4,40,'#ff5a2a');vfx('plasma',e.x,e.y,e.alt+8,{palette:VP().fire});")
html = R(html, "onEnd:q=>{sfx('boom');", "onEnd:q=>{sfx('boom');vfx('plasma',q.x,q.y,q.alt,{palette:VP().blood});")
html = R(html, " hs=.5;flashV=.6;flashC='#fff';shake=12;sfx('boom');mMode=0;run.bosses++}", " hs=.5;flashV=.6;flashC='#fff';shake=12;sfx('boom');mMode=0;run.bosses++;{const d=room.dieAt||b;vfx('darkExp',d.x,d.y,d.alt+d.h*.4)}}")
html = R(html, "toast('ฟิวส์ขาด! เฟส 2','PHASE 2');", "toast('ฟิวส์ขาด! เฟส 2','PHASE 2');vfx('implosion',b.x,b.y,b.alt+b.h/2,{palette:VP().blood});")
html = R(html, "function quake(b,mult,sp){shake=Math.max(shake,8);", "function quake(b,mult,sp){shake=Math.max(shake,8);vfx('groundSlam',b.x,b.y,0,{reach:90});")
html = R(html, "aoe(p.x,p.y,50,2.8,280)", "aoe(p.x,p.y,50,2.8,280);vfx('groundSlam',p.x,p.y,0,{reach:80,palette:VP().gold})")
html = R(html, "if(u.t>.25&&d<13&&P.hp<P.mhp){heal(P.mhp*.1);", "if(u.t>.25&&d<13&&P.hp<P.mhp){heal(P.mhp*.1);vfx('collect',P.x,P.y,16,{palette:VP().heal});")
html = R(html, "function useKit(){P.kits--;", "function useKit(){P.kits--;vfx('collect',P.x,P.y,16,{palette:VP().heal});")
html = R(html, "toast('กู้คืนจาก Backup สำเร็จ','3-2-1 BACKUP')", "toast('กู้คืนจาก Backup สำเร็จ','3-2-1 BACKUP');vfx('collect',P.x,P.y,16,{palette:VP().water})")
html = R(html, "toast('COLD REBOOT!','ล้างแรมแล้ว มันโผล่ออกมา');", "toast('COLD REBOOT!','ล้างแรมแล้ว มันโผล่ออกมา');vfx('emp',P.x,P.y,0,{radius:64});")
html = R(html, "toast('แบ็กอัพวิญญาณทำงาน','ฟื้นคืนชีพ');", "toast('แบ็กอัพวิญญาณทำงาน','ฟื้นคืนชีพ');vfx('emp',P.x,P.y,0,{radius:70,palette:VP().cyber});")
html = R(html, "if(s.elite){toast('ศัตรูพิเศษ!','ELITE');", "if(s.elite){vfx('portal',s.x,s.y,0,{palette:VP().blood});toast('ศัตรูพิเศษ!','ELITE');")
html = R(html, "room.state='open';room.door=true;sfx('door');", "room.state='open';room.door=true;sfx('door');vfx('portal',room.exit.x,room.exit.y,0,{palette:VP().cyber});")
html = R(html, " mZ=z;musOn=true;mMode=1;", " mZ=z;musOn=true;mMode=1;VFX.list=[];")
html = R(html, "updSQ(dt);updPR(dt);updHZ(dt);updPU(dt);updFX(dt);", "updSQ(dt);updPR(dt);updHZ(dt);updPU(dt);updFX(dt);vfxUpd(dt);")
html = R(html, " drawProj();drawFX();", " drawProj();vfxDraw();drawFX();")
html = R(html, "GO.pick=i=>{const r=pickList&&pickList[+i];if(!r)return;giveRelic(r.id,r.tier);", "GO.pick=i=>{const r=pickList&&pickList[+i];if(!r)return;giveRelic(r.id,r.tier);if(P&&room)vfx('collect',P.x,P.y,16,{palette:VP().gold});")
html = R(html, "const cm=room.R*.55;tx=cl(tx,-cm,cm);", "if(room.state=='bossdie'){const d=room.dieAt||room.boss;tx=lerp(tx,d.x,.6);ty=lerp(ty,d.y,.6)}const cm=room.R*.55;tx=cl(tx,-cm,cm);")

# ---- v3.5: camera follows the player ----
html = R(html, "let tx=P.x+P.ax*18,ty=P.y+P.ay*18;const bb=room.boss;if(bb&&!bb.dead&&!bb.hide&&!bb.free&&room.state=='boss'){tx=lerp(tx,bb.x,.4);ty=lerp(ty,bb.y,.4)}if(room.state=='bossdie'){const d=room.dieAt||room.boss;tx=lerp(tx,d.x,.6);ty=lerp(ty,d.y,.6)}const cm=room.R*.55;tx=cl(tx,-cm,cm);ty=cl(ty,-cm,cm);cam.x+=(tx-cam.x)*Math.min(1,dt*7);cam.y+=(ty-cam.y)*Math.min(1,dt*7);",
 "let tx=P.x+P.ax*10,ty=P.y+P.ay*10;if(room.state=='bossdie'){const d=room.dieAt||room.boss;tx=lerp(tx,d.x,.5);ty=lerp(ty,d.y,.5)}const ck=Math.min(1,dt*12);cam.x+=(tx-cam.x)*ck;cam.y+=(ty-cam.y)*ck;")
html = R(html, "cam.x=cl(P.x,-Rr*.55,Rr*.55);cam.y=cl(P.y,-Rr*.55,Rr*.55);", "cam.x=P.x;cam.y=P.y;")
html = R(html, "for(const[t,c,lb]of[[room.sw,'#c7d2fe','REBOOT'],", "for(const[t,c,lb]of[[room.boss&&!room.boss.dead&&!room.boss.hide&&room.state=='boss'?{x:room.boss.x,y:room.boss.y}:null,'#ff4d6d','BOSS'],[room.sw,'#c7d2fe','REBOOT'],")


# ---- v3.6: minimal silhouette heroes ----
SILJ = open(os.path.join(S, 'sil.js'), encoding='utf-8').read()
html = R(html, "/* ================= overlay / screens ================= */", SILJ + "\n/* ================= overlay / screens ================= */")
html = R(html, "return{m,t:p.t,p:p.st=='atk'?p.stT/p.cfg.d:0,cf:p.cfg,step:p.step,fw:p.fw>0}}", "return{m,t:p.t,p:p.st=='atk'?p.stT/p.cfg.d:0,cf:p.cfg,step:p.step,fw:p.fw>0,dir:Math.atan2(p.ay,p.ax)}}", 2)
html = R(html, " if(P.dead||(P.inv>0&&P.st!='dash'&&Math.floor(gt*30)%2))return;", " if(P.dead){drawHero(P.ci,q[0],q[1],P.face,{m:'dead',t:P.dT,dir:Math.atan2(P.ay,P.ax)});return}\n if(P.inv>0&&P.st!='dash'&&Math.floor(gt*30)%2)return;")

# ---- v3.7: soundtrack ----
BGMJ = open(os.path.join(S, 'bgm.js'), encoding='utf-8').read()
html = R(html, "/* ================= overlay / screens ================= */", BGMJ + "\n/* ================= overlay / screens ================= */")
html = R(html, "try{update(dt);render();if(state=='play')hudUpdate();", "try{update(dt);render();bgmTick(dt);if(state=='play')hudUpdate();")
html = R(html, "function musTick(){\n if(!AC||muted||!musOn)return;", "function musTick(){\n if(!AC||muted||!musOn||(typeof BGM!='undefined'&&BGM.active))return;")
html = R(html, "function startCine(z){cine={t:0,z};mMode=0;playCS(bossCS(z,endCine))}", "function startCine(z){cine={t:0,z};mMode=0;const c=bossCS(z,endCine);c.kind='boss';playCS(c)}")
html = R(html, " if(run.z>=9){playCS(endingCS(()=>endRun(true)));return}", " if(run.z>=9){const c=endingCS(()=>endRun(true));c.kind='end';playCS(c);return}")


# ---- v3.8: embed the soundtrack ----
import base64
TRK = ''.join('<script type="application/octet-stream" id="trk-%s">%s</script>\n' % (k, base64.b64encode(open(os.path.join(S, 'emb', k + '.mp3'), 'rb').read()).decode()) for k in ['title','corrupted','network','boss','final','final2','victory','ending'])
html = R(html, "<script>/*! pixelfx", TRK + "<script>/*! pixelfx")

# ---- v3.9: boss card holds until the player is ready ----
html = R(html, "#cst p.fn{", "#cst p.warn{color:#ff9aa8;font-size:calc(var(--u)*5)}#cst p.go{margin-top:calc(var(--u)*6);font:calc(var(--u)*4.6) var(--px);color:var(--gold);animation:bl 1s steps(2) infinite}#cst.boss{background:linear-gradient(rgba(3,5,14,.82),rgba(3,5,14,.55));padding:calc(var(--u)*5) calc(var(--u)*10)}\n#cst p.fn{")

# ---- v3.10: codex with boss models and notes ----
CDX2 = open(os.path.join(S, 'codex2.js'), encoding='utf-8').read()
html = R(html, "/* ================= select-card preview ================= */", CDX2 + "\n/* ================= select-card preview ================= */")
html = R(html, "if(selActive)drawSelCards()", "if(selActive)drawSelCards();drawCdx()")
html = R(html, "addEventListener('keydown',e=>{\n ac();", "addEventListener('keydown',e=>{\n if(e.target&&(e.target.tagName=='TEXTAREA'||e.target.tagName=='INPUT'))return;\n ac();")
html = R(html, "function showTitle(){", "function showTitle(){cdxOn=false;")
html = R(html, "</style>", ".cb2{align-items:center;text-align:center;min-height:0;padding:calc(var(--u)*1.5)}.cb2 canvas{width:calc(var(--u)*56);height:calc(var(--u)*36);image-rendering:pixelated;display:block}.cb2 span{font-size:.9em}\n.cd2{display:flex;gap:calc(var(--u)*6);align-items:flex-start}.cdm{flex:none;text-align:center}.cdm canvas{width:calc(var(--u)*110*1.25);height:calc(var(--u)*84*1.25);image-rendering:pixelated;border:calc(var(--u)*1) solid #05060c;box-shadow:0 0 0 calc(var(--u)*.8) #1c2a5c;display:block}.cdq{margin-top:calc(var(--u)*2);color:#ff9aa8;font-style:italic;max-width:calc(var(--u)*137)}.cdi{flex:1;min-width:0}.cdi .warn{color:#ff9aa8}\n.cnote{margin-top:calc(var(--u)*3)}.cnote label small{color:var(--mut)}.cnote textarea{width:100%;margin-top:calc(var(--u)*1.5);background:#050914;color:var(--ink);border:calc(var(--u)*1) solid #33407f;font:500 var(--fs) var(--tx);padding:calc(var(--u)*2) calc(var(--u)*3);resize:vertical;-webkit-user-select:text;user-select:text}.cnote textarea:focus{outline:none;border-color:var(--ac)}#cnsv{color:var(--ok)}\n@media (max-aspect-ratio:1/1){.cd2{flex-direction:column}}\n</style>")

# ---- v3.11: mouse aim ----
MJ = open(os.path.join(S, 'mouse.js'), encoding='utf-8').read()
html = R(html, "/* ================= game state ================= */", MJ + "\n/* ================= game state ================= */")
html = R(html, "const d=inDir();if(d){p.ax=d[0];p.ay=d[1];p.face=sfOf(d[0],d[1],p.face)}const e=nearest(130,d?1.2:3.2);if(e)aimAt(e);", "if(!mouseAim(p)){const d=inDir();if(d){p.ax=d[0];p.ay=d[1];p.face=sfOf(d[0],d[1],p.face)}const e=nearest(130,d?1.2:3.2);if(e)aimAt(e)}")
html = R(html, "const d=inDir();if(d){p.ax=d[0];p.ay=d[1];p.face=sfOf(d[0],d[1],p.face)}const e=nearest(260,d?1:3.2);if(e)aimAt(e);", "if(!mouseAim(p)){const d=inDir();if(d){p.ax=d[0];p.ay=d[1];p.face=sfOf(d[0],d[1],p.face)}const e=nearest(260,d?1:3.2);if(e)aimAt(e)}")
html = R(html, "function startDash(){const p=P,d=inDir();if(d){p.ax=d[0];p.ay=d[1];p.face=sfOf(d[0],d[1],p.face)}", "function startDash(){const p=P,d=inDir();if(d){p.ax=d[0];p.ay=d[1];p.face=sfOf(d[0],d[1],p.face)}else mouseAim(p);")
html = R(html, "   if(d){p.ax=d[0];p.ay=d[1];p.face=sfOf(d[0],d[1],p.face)}\n   if(hit.S1)trySkill(1);", "   if(!mouseAim(p)&&d){p.ax=d[0];p.ay=d[1];p.face=sfOf(d[0],d[1],p.face)}\n   if(hit.S1)trySkill(1);")
html = R(html, " if(flashV>0){g.globalAlpha=Math.min(1,flashV*2);g.fillStyle=flashC;g.fillRect(0,0,W,H);g.globalAlpha=1}}", " drawReticle();\n if(flashV>0){g.globalAlpha=Math.min(1,flashV*2);g.fillStyle=flashC;g.fillRect(0,0,W,H);g.globalAlpha=1}}")
html = R(html, "</style>", "body.aim #cv{cursor:none}\n</style>")
html = R(html, "try{update(dt);render();bgmTick(dt);", "try{update(dt);render();bgmTick(dt);document.body.classList.toggle('aim',mouseLive()&&!modal);")
html = R(html, "['J / F / คลิกเมาส์','โจมตี กดต่อเนื่องเป็นคอมโบ เล็งศัตรูใกล้สุดอัตโนมัติ']", "['เมาส์','ตัวละครหันตามเมาส์ คลิกซ้ายเพื่อโจมตีไปทางเมาส์'],['J / F','โจมตี กดต่อเนื่องเป็นคอมโบ (ถ้าไม่ใช้เมาส์ จะเล็งศัตรูใกล้สุดอัตโนมัติ)']")

# ---- v3.12: Ransomware King ----
KJ = open(os.path.join(S, 'king.js'), encoding='utf-8').read()
html = R(html, "/* ================= overlay / screens ================= */", KJ + "\n/* ================= overlay / screens ================= */")

# ---- v3.13: developer menu ----
DJ = open(os.path.join(S, 'dev.js'), encoding='utf-8').read()
html = R(html, "/* ================= select-card preview ================= */", DJ + "\n/* ================= select-card preview ================= */")
html = R(html, "function hurtP(d,src,o){\n o=o||{};if(P.dead||P.inv>0)return false;", "function hurtP(d,src,o){\n o=o||{};if(P.dead||P.inv>0||DEV.god)return false;")
html = R(html, "<button class=\"btn\" data-go=\"quit\">ออกไปหน้าหลัก</button>", "<button class=\"btn\" data-go=\"dev\">โหมดนักพัฒนา</button><button class=\"btn\" data-go=\"quit\">ออกไปหน้าหลัก</button>")
html = R(html, "showTitle();requestAnimationFrame(frame);", "showTitle();if(/dev/.test(location.hash))setTimeout(showDev,300);requestAnimationFrame(frame);")
html = R(html, "</style>", ".devp{width:calc(var(--u)*400)}.devp h5{margin:calc(var(--u)*4) 0 calc(var(--u)*2);color:var(--gold)}.devp .dr{margin-top:0;justify-content:flex-start;gap:calc(var(--u)*2.5)}.devp .btn{padding:calc(var(--u)*1) calc(var(--u)*4)}.dzs{display:grid;grid-template-columns:repeat(5,1fr);gap:calc(var(--u)*2)}.dz{display:flex;align-items:center;gap:calc(var(--u)*1.5)}.dz small{font:calc(var(--u)*5) var(--px);min-width:calc(var(--u)*8);text-align:right}.dz .btn{flex:1;padding:calc(var(--u)*.8) calc(var(--u)*1.5)}.logo{cursor:default}\n</style>")

# ---- v3.14: name entry, scores db, online co-op ----
SJ = open(os.path.join(S, 'score.js'), encoding='utf-8').read()
NJ = open(os.path.join(S, 'net.js'), encoding='utf-8').read()
html = R(html, "/* ================= select-card preview ================= */", SJ + "\n" + NJ + "\n/* ================= select-card preview ================= */")
html = R(html, "showTitle();if(/dev/.test(location.hash))", "scoreInit();netInit();showTitle();if(/dev/.test(location.hash))")
html = R(html, "try{update(dt);render();", "try{update(dt);netTick(dt);render();")
html = R(html, "if(P.dead&&P.dT>1.5&&state=='play')endRun(false);", "if(P.dead&&P.dT>1.5&&state=='play'&&!coopAlive())endRun(false);")
html = R(html, "let tx=P.x+P.ax*10,ty=P.y+P.ay*10;", "let tx=P.x+P.ax*10,ty=P.y+P.ay*10;if(P.dead&&coopAlive()){tx=RPX.x;ty=RPX.y}")
html = R(html, " if(P)L.push([P.x+P.y,drawPlayer]);", " if(P)L.push([P.x+P.y,drawPlayer]);\n if(RPX&&RPX.ok)L.push([RPX.x+RPX.y,drawRemote]);")
html = R(html, " if(P&&!P.dead)shadow(P.x,P.y,8);", " if(P&&!P.dead)shadow(P.x,P.y,8);if(RPX&&RPX.ok&&!RPX.dead)shadow(RPX.x,RPX.y,8);")
html = R(html, '<button class="btn pri" data-go="select">เริ่มรันใหม่ ▶</button>', '<button class="btn pri" data-go="select">เริ่มรันใหม่ ▶</button><button class="btn" data-go="online">เล่นออนไลน์ 2 คน</button><button class="btn" data-go="board">ตารางคะแนน</button>')
html = R(html, "'<p>ได้รับคอร์ <b>◈ '", "scoreHtml()+'<p>ได้รับคอร์ <b>◈ '")
html = R(html, "</style>", open(os.path.join(S, 'coop.css'), encoding='utf-8').read() + "</style>")
# ---- v3.15: modern clean UI + larger subtitles ----
html = R(html, "</style>", open(os.path.join(S, 'ui2.css'), encoding='utf-8').read() + "</style>")
html = R(html, "<h2>LEGENDS</h2></div>", "<h2>LEGENDS</h2><p class=\"tagl\">ปราบไวรัส 10 สายพันธุ์ และเรียนรู้วิธีป้องกันภัยไซเบอร์</p></div>")
html = R(html, "g.fillRect(240,GY-4,44,4);g.globalAlpha=1;g.save();g.translate(262,GY-4);g.scale(3,3);", "g.fillRect(336,GY-4,56,4);g.globalAlpha=1;{const c=CH[menuHero].col,gr=g.createRadialGradient(364,GY-44,6,364,GY-44,110);gr.addColorStop(0,c+'40');gr.addColorStop(.5,c+'14');gr.addColorStop(1,c+'00');g.fillStyle=gr;g.fillRect(240,GY-160,250,190);g.strokeStyle=c+'88';g.lineWidth=1;g.beginPath();g.ellipse(364,GY-2,34,9,0,0,6.283);g.stroke();g.strokeStyle=c+'33';g.beginPath();g.ellipse(364,GY-2,48,13,0,0,6.283);g.stroke()}g.save();g.translate(364,GY-4);g.scale(3.6,3.6);")
# ---- v3.16: Supabase backend outside claude.ai ----
RT = open(os.path.join(S, 'sbb', 'rt.bundle.js'), encoding='utf-8').read()
html = R(html, "<script>/*! pixelfx", "<script>/*! @supabase/realtime-js (MIT) https://github.com/supabase/realtime-js */\n" + RT + "</script>\n<script>/*! pixelfx")
html = R(html, "/* ================= player name · score · scoreboard ================= */", open(os.path.join(S, 'sb.js'), encoding='utf-8').read() + "\n/* ================= player name · score · scoreboard ================= */")
html = R(html, "function showDev(){\n const inRun", "function showDev(){\n if(!DEVOK()){devGate();return}const inRun")
html = R(html, "scoreInit();netInit();showTitle();", "if(!DEVOK())document.body.classList.add('nodev');scoreInit();netInit();showTitle();")
html = R(html, "</style>", "body.nodev [data-go=dev]{display:none}\n</style>")
# ---- v3.17: per-player profiles on shared devices ----
html = R(html, '</div><div class="menu"><button class="btn pri" data-go="select">', "</div>'+meChip()+'<div class=\"menu\"><button class=\"btn pri\" data-go=\"select\">")
# ---- v3.18: training room for new players ----
html = R(html, "/* ================= select-card preview ================= */", open(os.path.join(S, 'train.js'), encoding='utf-8').read() + "\n/* ================= select-card preview ================= */")
html = R(html, "netInit();showTitle();", "netInit();trainInit();showTitle();")
html = R(html, " tutUpd()}", " tutUpd();trTick(dt)}")
html = R(html, "if(P.dead||P.inv>0||DEV.god)return false;", "if(P.dead||P.inv>0||DEV.god||(room&&room.train))return false;")
html = R(html, "function showTitle(){cdxOn=false;", "function showTitle(){cdxOn=false;trHide();")
html = R(html, "<div class=\"row\"><button class=\"btn pri\" data-go=\"title\">กลับ</button></div></div>');\n onKey=c=>{if(c=='Escape'||c=='Enter'){showTitle();return true}}}\nGO.how=showHow;", "<div class=\"row\"><button class=\"btn\" data-go=\"train\">เข้าห้องฝึก</button><button class=\"btn pri\" data-go=\"title\">กลับ</button></div></div>');\n onKey=c=>{if(c=='Escape'||c=='Enter'){showTitle();return true}}}\nGO.how=showHow;")
html = R(html, "</style>", open(os.path.join(S, 'train.css'), encoding='utf-8').read() + "</style>")
# ---- v3.20: motion smoothing (camera snap, enemy steering, boss tweens, squash & stretch) ----
html = R(html, "/* ================= select-card preview ================= */", open(os.path.join(S, 'smooth.js'), encoding='utf-8').read() + "\n/* ================= select-card preview ================= */")
# ---- v3.21: input mode follows the device actually used ----
# Mouse clicks on HUD buttons used to switch a PC into the phone layout for good.
# Now only a real touch turns the phone controls on, and moving the mouse or pressing a key turns them off again.
html = R(html, "ac();document.body.classList.add('touch');e.preventDefault();", "ac();if(e.pointerType!='mouse')setTouch(1);e.preventDefault();", 2)
html = R(html, "addEventListener('touchstart',()=>document.body.classList.add('touch'),{once:true,passive:true});\nif(matchMedia&&matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');",
 "function setTouch(on){on=!!on;if(document.body.classList.contains('touch')===on)return;document.body.classList.toggle('touch',on);if(!on){joy.x=joy.y=0}}\n"
 "addEventListener('touchstart',()=>setTouch(1),{passive:true,capture:true});\n"
 "addEventListener('pointerdown',e=>{if(e.pointerType=='touch'||e.pointerType=='pen')setTouch(1);else if(e.pointerType=='mouse')setTouch(0)},true);\n"
 "addEventListener('pointermove',e=>{if(e.pointerType=='mouse'&&(e.movementX||e.movementY))setTouch(0)},true);\n"
 "addEventListener('keydown',e=>{const t=e.target&&e.target.tagName;if(!e.repeat&&e.key!='Unidentified'&&t!='INPUT'&&t!='TEXTAREA'&&t!='SELECT')setTouch(0)},true);\n"
 "if(matchMedia&&matchMedia('(hover:none) and (pointer:coarse)').matches)document.body.classList.add('touch');")
# ---- v3.22: one clean UI font ----
# Pixelify Sans has no Thai, so Thai fell back to Chakra Petch while digits and Latin stayed pixel-style
# (e.g. "◈ 88" looked broken next to Thai). UI text now uses Chakra Petch only; Press Start 2P stays for
# Latin-only pixel labels and canvas numbers, without the fake bold it used to get.
html = R(html, "family=Chakra+Petch:wght@500;700&family=Pixelify+Sans:wght@500;700&family=Press+Start+2P", "family=Chakra+Petch:wght@400;500;600;700&family=Press+Start+2P")
html = R(html, "--tx:'Pixelify Sans','Chakra Petch','Tahoma','Noto Sans Thai',system-ui,sans-serif", "--tx:'Chakra Petch','Noto Sans Thai','Tahoma',system-ui,sans-serif")
html = R(html, "g.font='bold '+sz+'px \"Press Start 2P\",monospace'", "g.font=sz+'px \"Press Start 2P\",monospace'")
html = R(html, "g.font='bold 8px sans-serif'", "g.font='600 8px \"Chakra Petch\",sans-serif'")
# ---- v3.23: pause menu: centered labels, red quit button ----
html = R(html, "<div class=\"pn\" style=\"text-align:center;min-width:calc(var(--u)*150)\"><h3>หยุดเกม</h3><div class=\"menu\" style=\"min-width:0\">", "<div class=\"pn pzm\" style=\"text-align:center;min-width:calc(var(--u)*150)\"><h3>หยุดเกม</h3><div class=\"menu\" style=\"min-width:0\">")
# ---- v3.24: pixelfx weapon trails, heal burst, virus death pops ----
html = R(html, "/* ================= select-card preview ================= */", open(os.path.join(S, 'pfx2.js'), encoding='utf-8').read() + "\n/* ================= select-card preview ================= */")
# ---- v3.25: boss briefing as a dialogue box with a talking portrait ----
html = R(html, "/* ================= select-card preview ================= */", open(os.path.join(S, 'dialog.js'), encoding='utf-8').read() + "\n/* ================= select-card preview ================= */")
html = R(html, "</style>", open(os.path.join(S, 'dialog.css'), encoding='utf-8').read() + "</style>")
# ---- v3.26: 10 stages; the wave room turns into the boss arena ----
html = R(html, "/* ================= select-card preview ================= */", open(os.path.join(S, 'stage.js'), encoding='utf-8').read() + "\n/* ================= select-card preview ================= */")
html = R(html, "()=>{room.state='open';room.door=true;sfx('door');", "()=>{if(morphOK()){startMorph();return}room.state='open';room.door=false;toast('รอสักครู่...','ลานต่อสู้ของบอสกำลังก่อตัว');return;room.door=true;sfx('door');")
html = R(html, "BEST ROOM '+SAVE.best+'/20", "BEST STAGE '+stagesOf(SAVE.best)+'/10")
html = R(html, "ห้องที่ผ่าน<b>'+rooms+'/20</b>", "ด่านที่ผ่าน<b>'+stagesOf(rooms)+'/10</b>")
html = R(html, "ฝ่า 20 ห้อง (10 โซน × 2 ห้อง: ห้องต่อสู้ + ห้องบอส) สนามเป็นมุมมองไอโซเมตริก เดินอิสระได้ทุกทิศ กำจัดไวรัสให้หมดห้อง เลือกเรลิก 1 จาก 3 ชิ้น แล้วเดินไปทางออกที่มุมขวาของสนาม", "ฝ่า 10 ด่าน (1 ด่านต่อโซน) สนามเป็นมุมมองไอโซเมตริก เดินอิสระได้ทุกทิศ กำจัดไวรัสให้ครบทุกคลื่น เลือกเรลิก 1 จาก 3 ชิ้น แล้วสนามจะค่อยๆ กลายเป็นลานของบอสประจำด่าน")
html = R(html, "'กำจัดไวรัสให้หมดห้อง เลือกเรลิก แล้วเดินไปทางออกที่มุมขวาของสนาม'", "'กำจัดไวรัสให้ครบทุกคลื่น แล้วสนามจะกลายเป็นลานบอส'")
# ---- v3.27: Daemon warp reset on kill, normal hits shorten dash recharge ----
html = R(html, "/* ================= select-card preview ================= */", open(os.path.join(S, 'daemon.js'), encoding='utf-8').read() + "\n/* ================= select-card preview ================= */")
# ---- v3.28: bigger waves, Daemon lifesteal, Patch skill rush ----
html = R(html, "/* ================= select-card preview ================= */", open(os.path.join(S, 'balance.js'), encoding='utf-8').read() + "\n/* ================= select-card preview ================= */")
# ---- v3.29: boss entrance inside the arena (no separate boss cutscene) ----
html = R(html, "/* ================= select-card preview ================= */", open(os.path.join(S, 'intro.js'), encoding='utf-8').read() + "\n/* ================= select-card preview ================= */")
# ---- v3.30: gentler screen shake when a boss is defeated (12 -> 5 on the kill, 4 -> 1.5 during the explosions) ----
html = R(html, "shake=12;sfx('boom');mMode=0;run.bosses++", "shake=5;sfx('boom');mMode=0;run.bosses++")
html = R(html, "shake=12;sfx('boom');mMode=0;try{vfx('darkExp'", "shake=5;sfx('boom');mMode=0;try{vfx('darkExp'")
html = R(html, "sfx('kill');shake=Math.max(shake,4)}", "sfx('kill');shake=Math.max(shake,1.5)}")
# ---- v3.31: new basic-attack combos (Patch spin finisher, Daemon stabs + charged stab, Root 6-hit ground slam) ----
html = R(html, "const a=Math.atan2(P.ay,P.ax),cone=cf.big?1.9:1.3;", "const a=Math.atan2(P.ay,P.ax),cone=cf.cone!=null?cf.cone:cf.spin?9:cf.big?1.9:1.3;")
html = R(html, "/* ================= select-card preview ================= */", open(os.path.join(S, 'combat.js'), encoding='utf-8').read() + "\n/* ================= select-card preview ================= */")
# ---- v3.32: attacking keeps full move speed; skills cancel a basic attack at once ----
# During a swing the hero now walks at normal speed (the lunge is added on top), and Q/E fire at any
# moment of a swing instead of only after the hit frame.
html = R(html, "if(pr<cf.h1){const l=cf.lg*(1-pr*.6);p.vx=p.ax*l;p.vy=p.ay*l}else{p.vx*=Math.pow(.02,dt);p.vy*=Math.pow(.02,dt)}",
 "{const tx=d?d[0]*mv*d[2]:0,ty=d?d[1]*mv*d[2]:0;if(pr<cf.h1){const l=cf.lg*(1-pr*.6);p.vx=tx+p.ax*l;p.vy=ty+p.ay*l}else{const k=Math.min(1,dt*16);p.vx+=(tx-p.vx)*k;p.vy+=(ty-p.vy)*k}}")
html = R(html, "if(hit.S1&&pr>cf.h0)trySkill(1);else if(hit.S2&&pr>cf.h0)trySkill(2);", "if(hit.S1)trySkill(1);else if(hit.S2)trySkill(2);")
# ---- v3.33: +10% per stage for viruses and bosses, boss attack chains with longer breathers ----
html = R(html, "/* ================= select-card preview ================= */", open(os.path.join(S, 'rhythm.js'), encoding='utf-8').read() + "\n/* ================= select-card preview ================= */")
# ---- v3.34: voice lines (ElevenLabs) embedded as base64 MP3, played in the briefing dialogue ----
import json as _json, base64 as _b64
VOM = _json.load(open(os.path.join(S, 'vo', 'manifest.json'), encoding='utf-8'))
vtags, vmap = '', {}
for i, v in enumerate(VOM):
    vid = 'vo-%d' % (i + 1)
    vtags += '<script type="application/octet-stream" id="%s">%s</script>\n' % (vid, _b64.b64encode(open(os.path.join(S, 'vo', v['file']), 'rb').read()).decode())
    vmap[v['text']] = vid
html = R(html, '<script type="application/octet-stream" id="trk-title">', vtags + '<script type="application/octet-stream" id="trk-title">')
html = R(html, "/* ================= select-card preview ================= */", "const VOMAP=" + _json.dumps(vmap, ensure_ascii=False) + ";\n" + open(os.path.join(S, 'voice.js'), encoding='utf-8').read() + "\n/* ================= select-card preview ================= */")
# music ducks under voice lines
html = R(html, "const target=muted||document.hidden?0:BGM.vol;", "const target=muted||document.hidden?0:BGM.vol*(typeof voDuck=='function'?voDuck():1);")
# basic attacks play their own swing sounds on the hit frame (combat.js), not the generic one at the start
html = R(html, "sfx('swing');tutFlag('atk')", "tutFlag('atk')")
# ---- v3.35: R is each hero's ultimate (30 s cooldown, 8 s buff); the repair kit moves to H ----
html = R(html, "KeyR:'HL'", "KeyR:'UL'")
html = R(html, "['HL','plus','R','#6dff9a',0]", "['HL','plus','H','#6dff9a',0],['UL',(C.ul?C.ul.ic:'bolt'),'R',(C.ul?C.ul.col:C.col),0]")
html = R(html, "setSlot('HL',0,1,P.kits>0&&P.hp<P.mhp,P.kits);", "setSlot('HL',0,1,P.kits>0&&P.hp<P.mhp,P.kits);if(C.ul)setSlot('UL',P.ulT>0?0:(P.ulCd||0),C.ul.cd,P.ulT>0||!(P.ulCd>0),P.ulT>0?Math.ceil(P.ulT)+'s':'R');")
html = R(html, "['R','ชุดซ่อมแซม ฟื้นเลือด 40% (หรือ H)']", "['R','สกิลอัลติเมต บัพแรง 8 วินาที คูลดาวน์ 30 วินาที'],['H','ชุดซ่อมแซม ฟื้นเลือด 40%']")
html = R(html, "+c.s2.th+'</small></div></div></button>').join('');", "+c.s2.th+'</small></div></div>'+(c.ul?'<div class=\"sk2\">'+icoImg(c.ul.ic,c.col)+'<div><b>R · '+c.ul.n+'</b><small>'+c.ul.th+'</small></div></div>':'')+'</button>').join('');")
html = R(html, "/* ================= select-card preview ================= */", open(os.path.join(S, 'ultimate.js'), encoding='utf-8').read() + "\n/* ================= select-card preview ================= */")
html = R(html, "</style>", ".k-UL{order:5}.k-A{order:7}body.touch .k-UL{order:3}body.touch .k-HL{order:4}body.touch .k-DS{order:5}.slot.k-UL.rdy{box-shadow:0 0 calc(var(--u)*4) var(--uc,#ffd24a)}.slot.k-UL.ult-on{animation:ultFire .16s steps(2) infinite alternate}@keyframes ultFire{0%{box-shadow:0 0 0 calc(var(--u)*.8) var(--uc),0 calc(var(--u)*-1.5) calc(var(--u)*3.5) calc(var(--u)*1) var(--uc)}100%{box-shadow:0 0 0 calc(var(--u)*.8) #fff,0 calc(var(--u)*-2.5) calc(var(--u)*5) calc(var(--u)*1.5) var(--uc)}}.slot.k-UL.ult-on::after{content:'';position:absolute;inset:0;background:linear-gradient(to top,color-mix(in srgb,var(--uc) 60%,transparent),transparent 75%);animation:ultFlick .12s steps(2) infinite alternate;pointer-events:none}@keyframes ultFlick{to{opacity:.45}}#sk .slot{position:relative;z-index:1}#ultfire{position:absolute;z-index:0;pointer-events:none}#ultfire[hidden]{display:none}#ultfire i{position:absolute;width:38%;height:80%;margin-left:-19%;transform-origin:50% 100%;transform:translateY(-55%) scaleY(var(--h));border-radius:50% 50% 30% 30%/70% 70% 30% 30%;background:radial-gradient(ellipse at 50% 85%,#fff 0 16%,color-mix(in srgb,var(--uc) 45%,#fff) 30%,var(--uc) 55%,color-mix(in srgb,var(--uc) 70%,transparent) 72%,transparent 82%);animation:ultTongue .22s steps(3) infinite alternate;filter:drop-shadow(0 0 3px var(--uc))}@keyframes ultTongue{0%{transform:translateY(-55%) scaleY(calc(var(--h)*.85)) scaleX(1.1)}100%{transform:translateY(-62%) scaleY(calc(var(--h)*1.25)) scaleX(.9)}}@media (prefers-reduced-motion:reduce){.slot.k-UL.ult-on,.slot.k-UL.ult-on::after,#ultfire i{animation:none}}\n</style>")
# ---- v3.36: viruses spread around the room, only ~70% hunt at once ----
html = R(html, "/* ================= select-card preview ================= */", open(os.path.join(S, 'aggro.js'), encoding='utf-8').read() + "\n/* ================= select-card preview ================= */")
# ---- v3.37: performance (cached virus sprites, fewer small pixelfx sparks in crowds) ----
html = R(html, "/* ================= select-card preview ================= */", open(os.path.join(S, 'perf.js'), encoding='utf-8').read() + "\n/* ================= select-card preview ================= */")
# ---- v3.38: recorded sound samples (src/sfx/*.mp3) for Patch's swings, skills and ultimate ----
import glob as _glob
stags = ''
for f in sorted(_glob.glob(os.path.join(S, 'sfx', '*.mp3'))):
    stags += '<script type="application/octet-stream" id="smp-%s">%s</script>\n' % (os.path.splitext(os.path.basename(f))[0], _b64.b64encode(open(f, 'rb').read()).decode())
html = R(html, '<script type="application/octet-stream" id="trk-title">', stags + '<script type="application/octet-stream" id="trk-title">')
html = R(html, "/* ================= select-card preview ================= */", open(os.path.join(S, 'samples.js'), encoding='utf-8').read() + "\n/* ================= select-card preview ================= */")
# ---- v3.39: no double-tap / pinch zoom on phones; full-screen button (screen.js) ----
html = R(html, '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">', '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="apple-mobile-web-app-title" content="Kernel Abyss">')
html = R(html, "</style>", open(os.path.join(S, 'screen.css'), encoding='utf-8').read() + "</style>")
html = R(html, "/* ================= select-card preview ================= */", open(os.path.join(S, 'screen.js'), encoding='utf-8').read() + "\n/* ================= select-card preview ================= */")
# ---- v3.40: password gate for developer mode and the teacher page (guard.js) ----
GJ = open(os.path.join(S, 'guard.js'), encoding='utf-8').read()
html = R(html, "/* ================= player name · score · scoreboard ================= */", GJ + "\n/* ================= player name · score · scoreboard ================= */")
html = R(html, "/* ================= select-card preview ================= */", """/* developer tools: ask for the password; a locked device just plays the normal game */
function devStrip(){if(/dev/.test(location.hash))try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
function devGate(){
 const back=()=>{devStrip();if(!modal)paused=false};
 if(KAG.locked()){devStrip();return}
 KAG.ask(()=>{document.body.classList.remove('nodev');showDev()},{title:'ยินดีต้อนรับ นักพัฒนา',sub:'โปรดใส่รหัสเพื่อโกงเกมของท่านได้อย่างสบายใจ',back})}
/* ================= select-card preview ================= */""")
# the teacher page gets the same guard between its markers
TP = os.path.join(os.path.dirname(S), 'teacher.html')
t = open(TP, encoding='utf-8').read()
import re as _re
t2 = _re.sub(r'<script id="kag-js">.*?</script>', lambda m: '<script id="kag-js">\n' + GJ + '</script>', t, flags=_re.S)
if t2 != t: open(TP, 'w', encoding='utf-8').write(t2)
open(out, 'w', encoding='utf-8').write(html)
print('built', len(html))
