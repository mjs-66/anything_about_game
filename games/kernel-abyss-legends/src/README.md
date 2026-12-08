# ไฟล์ต้นฉบับของ Kernel Abyss Legends

`index.html` ในโฟลเดอร์ด้านบนถูกประกอบจากไฟล์ในโฟลเดอร์นี้ ห้ามแก้ `index.html` ตรง ๆ ให้แก้ไฟล์ที่นี่แล้วประกอบใหม่

## ประกอบเกม
```
cd games/kernel-abyss-legends
python3 src/build.py side-scroller.html index.html
```
`side-scroller.html` คือเกมเวอร์ชัน 2 ที่ใช้เป็นฐาน แล้ว `build.py` จะแทรกโมดูลต่าง ๆ ตามลำดับ

## ไฟล์หลัก
| ไฟล์ | หน้าที่ |
|---|---|
| `iso_world.js`, `core.js` | โลกแบบไอโซเมตริก การเดิน กล้อง |
| `cutscenes.js` | ฉากเปิด ฉากเปิดตัวบอส ฉากจบ |
| `sil.js` | ตัวละครผู้เล่น 3 ตัว |
| `king.js` | บอสสุดท้าย Ransomware King |
| `bgm.js`, `emb/*.mp3` | เพลงประกอบ (ฝังเป็น base64) |
| `codex2.js` | สารานุกรมไวรัส |
| `mouse.js` | หันตามเมาส์ |
| `dev.js` | โหมดนักพัฒนา (F2 หรือ `#dev`) |
| `score.js` | ลงชื่อ คะแนนสอบ ตารางคะแนน |
| `train.js`, `train.css` | ห้องฝึกสำหรับผู้เล่นใหม่ |
| `net.js` | เล่นออนไลน์ 2 คน |
| `smooth.js` | ความลื่นไหล: กล้องล็อกพิกเซล ศัตรูเร่ง/ชะลอและเดินอ้อมสิ่งกีดขวาง บอสเคลื่อนที่แบบนุ่มนวล ยืด-หดตัวตอนโจมตี |
| `sb.js` | ต่อ Supabase เมื่อเปิดนอก claude.ai |
| `ui_css.txt`, `ui_js.txt`, `ui2.css`, `coop.css` | หน้าตา UI |
| `pfx/pfx.bundle.js`, `pfx/entry.js`, `vfx.js`, `pfx2.js` | เอฟเฟกต์ pixelfx (MIT): เส้นฟันดาบตามสีตัวละคร แสงฮีล ประกายตอนไวรัสถูกกำจัด |
| `dialog.js`, `dialog.css` | กล่องบทพูดหลังโค่นบอส: รูปบอสขยับตอนพูด ตัวอักษรขึ้นทีละตัวพร้อมเสียง |
| `sbb/rt.bundle.js` | @supabase/realtime-js (MIT) |
