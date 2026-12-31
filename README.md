# konthai.ja

มินิเกมบ้าๆ แบบไทยๆ เล่นในเบราว์เซอร์ ทั้งมือถือและคอม

- `index.html` หน้ารวมเกม
- `games/yellow-tag/` ป้ายเหลือง หลบป้า: `rules.js` กติกา, `lines.js` คำพูดและฉายาทั้งหมด, `models.js` โมเดล 3D (รวมแมวกับหมา), `main.js` ฉากและการควบคุม, `album.js` สมุดใบเตือนย้อนหลัง (เก็บในเครื่องผู้เล่น)
- `apps/seat-war/` ซอร์สของ ศึกชิงเบาะรถไฟฟ้า (React + TypeScript + Vite + Tailwind) ส่วน `games/seat-war/` คือไฟล์ที่ build แล้ว ห้ามแก้ตรงๆ
  - `src/data/gameData.ts` ชื่อสถานี ความเร็ว คำแซว ฉายา คะแนน มุกบนจอทีวี และช่องใส่ sprite/PNG
    - `STATIONS` ชื่อสถานี, `LINES` คำแซว, `TITLES` ฉายา, `MASTER` ความเห็นนายสถานีบนใบสรุป, `ANNOUNCE` ประกาศกวนๆ, `STORIES` ภารกิจกับตอนจบ, `CUTTERS` คนแซงคิวกับข้ออ้าง, `MAX_LEVEL` / `destFor` / `hurryFor` ด่าน, `DRINKS` / `HELPS` / `CALLS` เหตุช่วงหลัง, `QUEUE_TIME` / `QUEUE_FIRST` ความยากตอนต่อแถว, `LESSON` / `TICKET_STEPS` ข้อความรอบสอนกับ 3 ขั้นบนตั๋ว (ด่าน 1 มีป้ายช่วยจำปลายทาง), `STATION_TIME` / `EXIT_WINDOW` เวลาต่อสถานีกับเวลาประตูเปิด
  - `src/game/lesson.ts` รอบสอนตอนเล่นครั้งแรก: เวลาไม่เดิน รอจนกดถูก
  - `src/game/engine.ts` กติกา, `src/game/queue.ts` ช่วงต่อแถวกั้นคนแซง, `src/utils/card.ts` วาดใบสรุปทรงตั๋ว, `src/scene/` ฉาก 3D, `src/utils/sound.ts` เสียง (ประกาศสถานีใช้เสียงอ่านไทยของเครื่องผู้เล่น ไม่มีก็เงียบ), `src/components/` หน้าจอ (`Corner.tsx` ปุ่มเสียงกับปุ่มเกมอื่น)
  - รัน: `cd apps/seat-war && npm install && npm run dev` (http://localhost:5220) แก้เสร็จต้อง `npm run build` แล้ว commit `games/seat-war/` ด้วย
  - ลองให้บอตเล่น: เปิดเกมด้วย `?dev` กดเริ่ม แล้วโหลด `test/seat-drive.js`
- `apps/main-shot/` ซอร์สของ อยากถ่ายรูปกับเมนเท่านั้น (ชุดเครื่องมือเดียวกัน) ส่วน `games/main-shot/` คือไฟล์ที่ build แล้ว
  - `src/data/gameData.ts` คำแซว ฉายา ชื่อดาราสมมติ จังหวะ 8 รอบ (`ROUNDS`) และช่องใส่ sprite sheet (`SHEETS` บอกขนาดกริดกับลำดับช่อง ใส่ `src` แล้วรูปจะแทนตุ๊กตา 3D)
  - `src/game/engine.ts` กติกา การบัง และคะแนน, `src/game/roast.ts` เลือกคำแซว, `src/scene/` ฉาก 3D กับการถ่ายรูปจริงจากฉาก, `src/utils/certificate.ts` ใบประกาศ
  - ใช้ตุ๊กตา เสียง ปุ่ม และ CSS ร่วมกับ `apps/seat-war/src` (ชื่อย่อ `@seat`) แก้ไฟล์ร่วมแล้วต้อง build ทั้งสองเกม
  - รัน: `cd apps/main-shot && npm install && npm run dev` (http://localhost:5230) บอตเล่นผ่านหน้าจอ: เปิด `?dev` แล้วโหลด `test/shot-drive.js`
  - ปุ่ม: WASD/ลูกศร เดิน · Space เบียด · E โพสท่า · Q ไม้ตาย (ผลักป้าครบ 3 ครั้งได้เพิ่ม) · F ขอบคุณ staff เมื่ออยู่ใกล้ (+1 รอบ 7–8) · G เรียก staff ช่วยคนเป็นลม · R พลังติ่ง เรียกเพื่อน (เกมละครั้ง) · Esc พัก · วิ่งช่วงต้นเต็มเกจได้ +1 · ได้ 2 แต้มขึ้นไปถึงผ่าน มี 3 ด่าน ง่าย/กลาง/ยาก (ขั้นต่ำ 8/15/19 แต้ม หัวใจ 5/4/3) แต้มสะสมเอาไปแลกชุดได้
- `apps/moo-ping/` ซอร์สของ ป้าอย่าแซง โมโหหิวส์ (ชุดเครื่องมือเดียวกัน) ส่วน `games/moo-ping/` คือไฟล์ที่ build แล้ว
  - `src/data/gameData.ts` ด่าน ราคา คำแซว ฉายา และช่องใส่รูปแทนของวาด (`ASSETS` ขนาดรูปอยู่ใน `apps/moo-ping/public/assets/README.md`)
  - `src/game/engine.ts` กติกา เตา ออเดอร์ ป้าแซง ฟิวส์, `src/scene/stall.ts` ร้าน เตา ซอย 3D, `src/utils/sign.ts` ป้ายร้านกับน้องหมู, `src/utils/card.ts` บิลสรุปผล, `src/utils/sound.ts` เสียงสังเคราะห์ล้วน
  - ใช้ของร่วมกับ `apps/seat-war/src` (`@seat`) และ `apps/main-shot/src` (`@shot`) แก้ไฟล์ร่วมแล้วต้อง build ทุกเกมที่ใช้
  - รัน: `cd apps/moo-ping && npm install && npm run dev` (http://localhost:5240) บอตเล่นผ่านหน้าจอ: เปิด `?dev` เริ่มเล่น แล้วโหลด `test/pork-drive.js` สั่ง `bot(400)`
  - กติกา: ไม้ละเกจเดียว ไม่ต้องพลิก วางแล้วรอราว 4 วิให้เรืองทอง แตะคีบ หมูกับของเคียงเข้าออเดอร์ที่สั่งเอง แต่ละด่านมีเป้าเงิน ไม่ถึงต้องเล่นด่านนั้นใหม่ สั่นควันดำยังคีบทัน ดำเกรียมแตะทิ้ง มี 5 ด่านเล่นต่อกัน แขกขาจร (พระบิณฑบาต หมา แมว) แบ่งหมูสุกให้ได้
  - ครั้งแรกมีคลิปเปิดร้านกับรอบสอนเล่น 4 ขั้น (ขั้นสุดท้ายไล่ป้า) ป้ามาทุกด่านและเก่งขึ้นเรื่อยๆ ด่าน 5 ปลอมตัวเป็นไรเดอร์ ด่าน 2–5 มีการ์ดกับรอบลองของใหม่ (ไม่จับเวลา กดข้ามได้) คลิปจริงวางที่ `apps/moo-ping/public/assets/intro.mp4` หรือ `intro.webm` ได้ ไม่มีไฟล์ก็เล่นฉาก 3D ด้วยตัวละครในเกม (ป้ามหาภัยบุกมาประจันหน้าแม่ค้า)
  - ปุ่ม: 1–6 แตะช่องเตา · Q หมูไม่มัน · W หมูมัน · E ข้าวเหนียว · R แจ่ว · T น้ำราด · Space ส่งถุง · G แบ่งให้แขก · F ไล่ป้า · X ทิ้ง · Esc พัก
- `npm run dev` เปิดที่ http://localhost:5210 และ `npm test` ทดสอบกติกากับความยาก
- เปิดเกมด้วย `?dev` แล้วโหลด `test/drive.js` เพื่อให้บอตเล่นผ่านหน้าจอจริง

ใช้ three.js (MIT) และฟอนต์ Kanit (OFL) เก็บไว้ในโปรเจกต์ เสียงหมาตัดจาก [Barking Dog Inside](https://bigsoundbank.com/barking-dog-inside-s0112.html) โดย Joseph SARDIN (CC0)

เพลงในเกมอยากถ่ายรูปกับเมนเท่านั้น ตัดท่อนวนจากเพลงบน [Pixabay](https://pixabay.com/) (Pixabay Content License) โดยผู้ใช้ชื่อ ultrafi, kulakovka, jonasblakewood, music_for_videos, alexgrohl และ softbee สร้างใหม่ด้วย `python3 -I tools/music.py <โฟลเดอร์ mp3 ต้นฉบับ>` ซึ่งไม่ได้เก็บต้นฉบับไว้ใน repo

## เกมที่รอทำ

แอบเล่นหลบหัวหน้า, ผักบุ้งลอยฟ้า **ครกแตกแน่เจ๊**: ลูกค้าสั่งส้มตำ ต้องใส่วัตถุดิบให้ถูกแล้วตำ
