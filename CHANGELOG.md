# 📜 Project Harvest Frontier — Changelog & Version History

เอกสารบันทึกประวัติเวอร์ชันและการแก้ไขปรับปรุงของโปรเจกต์ Harvest Frontier

## [Beta v0.99.23] - 2026-12-14
### นำร้านค้าทดลองออก

- ลบร้านค้า ตะกร้า หน้าลองชุด และทางเข้าจากเมนูเว็บไซต์และเกม
- ตัวละครในเกมใช้ชุดที่ผู้เล่นสร้างไว้ตามปกติ ข้อมูลทดลองเก่าในเบราว์เซอร์ไม่มีผลกับเกมหรือเซฟ
- แยกระบบฟาร์มชุมชนและชุดทดสอบออกจากร้านค้า คงฉากฟาร์มทั้ง 5 ระยะ ส่วนสนับสนุน และทางเข้าจากฉากจบ
- สำรองก่อนและหลังการแก้ไขไว้ที่ `_backup/versions/v0.99.23-remove-shop/`

## [Beta v0.99.22] - 2026-12-13
### Harvest Shop, ฟาร์มชุมชน และ Harvest for Good

- ลองหมวกฟางพร้อมเปียคู่ ชุดผู้พิทักษ์ป่า ลูกเจี๊ยบเจ้าไข่ดาว และปีกหิ่งห้อยในหน้าแรก มีตะกร้าและชุดรวมราคาตัวอย่าง ไม่มีระบบเรียกเก็บเงิน
- สวมและถอดของทดลองในเบราว์เซอร์เดียวกัน พร้อมอัปเดตข้ามแท็บ แยกจากเซฟ คะแนน และภาพผู้เล่นบนตารางคะแนน
- เพิ่มฟาร์มพิกเซลยามเย็น ชาวเกาะและหมู่บ้านเปลี่ยนตามจำนวนรายการคะแนนมากกว่า 0 จาก `GET /api/community` ที่ 1, 10, 25, 50 และ 100 เมล็ด ตอบเฉพาะยอดรวม
- แยกฉากจำลองยอดสนับสนุน 1,000–20,000 บาทออกจากข้อมูลจริง ไม่ติดตามยอดบริจาค เพิ่มทางไปเว็บไซต์มูลนิธิชัยพัฒนาโดยตรงท้ายหน้าแรก
- ปรับหน้าสรุปหลังฟื้นฟูทั้งสี่เกาะ เพิ่มทางไปส่วนสนับสนุนและปุ่มกลับหน้าหลัก รองรับมือถือและการลดการเคลื่อนไหว
- เพิ่มชุดทดสอบ `scripts/hf-store.test.mjs` และสำรองไฟล์ที่ `_backup/versions/v0.99.22-harvest-for-good/`

## [Beta v0.99.21] - 2026-12-13
### เสียงพากย์ไทยสำหรับตัวละครทั้ง 4 บท

- เพิ่มเสียงผู้กล้าชายและหญิง ชาวเกาะ 40 คน คู่มือ และบอสทั้ง 4 รวมถึงฉากท้าทาย แก้ตัว ถอยกลับ และฉากฟื้นฟูเกาะ
- ใช้เสียงสังเคราะห์ไทย 4 เสียงจาก [VachanaTTS](https://huggingface.co/VIZINTZOR/VachanaTTS) ประมวลผลในเครื่อง ตัดคำด้วย [PyThaiNLP](https://github.com/PyThaiNLP/pythainlp) แยกเสียงคะแนนและเกรดเพื่อให้ตรงกับผลที่เล่นได้
- โหลดเฉพาะไฟล์ที่ใช้จาก `public/audio/dialogue/` ลดเสียงดนตรีระหว่างพูดและหยุดเสียงเมื่อเปลี่ยนประโยค ข้ามฉาก ซ่อนแท็บ หรือออกจากเกม
- เพิ่มปุ่มหยุดเสียงและฟังซ้ำ พร้อมตัวเลื่อนเสียงพากย์และปุ่มลองฟังในหน้าตั้งค่า ตั้งค่าเริ่มต้น 90% และปิดได้ที่ 0%
- เพิ่มการทดสอบใน `scripts/hf-voices.test.mjs` และสำรองก่อนและหลังที่ `_backup/versions/v0.99.21-character-voices/`

## [Beta v0.99.20] - 2026-12-13
### เทรลเลอร์พากย์ไทย

- เพิ่มเสียงบรรยายสังเคราะห์ชายภาษาไทย Niwat ของ Microsoft Edge จำนวน 13 ช่วง พร้อมคำบรรยายตรงกับบทพากย์
- ผสมเสียงพูดกับเพลงแบบสเตอริโอ ลดเสียงดนตรีก่อนเริ่มพูดและค่อย ๆ คืนระดับเมื่อจบประโยค
- ฝังเสียงลงใน MP4 เดิมโดยคงภาพทั้ง 1,152 เฟรมและเวลา 38.4 วินาทีไว้ เพิ่มป้ายพากย์ไทยบนหน้าแรก
- เก็บเสียงบรรยายแยกใน `scripts/trailer/narration-th.flac` ใช้ `node scripts/trailer/render.cjs dub` เพื่อมิกซ์ใหม่ในเครื่อง
- สำรองไฟล์ก่อนและหลังแก้ไขที่ `_backup/versions/v0.99.20-thai-voice/`

## [Beta v0.99.19] - 2026-12-13
### ตัวอย่างเกม Harvest Frontier บนหน้าแรก

- เพิ่มวิดีโอ 38.4 วินาที แบบ HD 720p ที่ 30 เฟรมต่อวินาที ใช้ภาพตัวละคร ฉาก มินิเกม และบอสจากระบบวาดของเกม จัดมุมกล้องและจังหวะใหม่สำหรับเทรลเลอร์
- เพิ่มดนตรีเปิด First Light ต่อกับ Homecoming พร้อมเสียงประกอบและคำบรรยายไทยแบบเปิดปิดได้
- วางภาพปกข้างหัวเรื่องบนคอมพิวเตอร์ และก่อนปุ่มเริ่มเล่นบนมือถือ โหลด MP4 เมื่อกดชมเท่านั้น ปิดด้วยปุ่มปิด คลิกนอกภาพ หรือกด Esc แล้วหยุดเสียงและคืนโฟกัส
- เก็บต้นฉบับสำหรับเรนเดอร์ซ้ำใน `scripts/trailer/` และไฟล์พร้อมใช้งานใน `public/media/`
- สำรองไฟล์ก่อนและหลังแก้ไขที่ `_backup/versions/v0.99.19-trailer/`

## [Beta v0.99.18] - 2026-12-13
### เซฟข้ามอุปกรณ์ คะแนนจากการเรียน และการเล่นบนมือถือ
- หน้าเลือกเซฟตรวจทั้ง 3 ช่องกับคลาวด์โดยตรง ใช้เกณฑ์เดียวกับโปรไฟล์เพื่อเก็บข้อมูลใหม่กว่าในแต่ละช่อง แยกบัญชีและช่องที่เพิ่งลบ เรียงคำขอเขียนและปฏิเสธการบันทึกทับข้อมูลที่ใหม่กว่า หากโหลดไม่สำเร็จจะแจ้งเตือนและให้ลองอีกครั้ง
- มินิเกมทั้ง 38 ด่านให้ 120 แต้มตอนผ่านครั้งแรก บท 1 บันทึกทันทีที่ผ่าน บอสให้ 100 แต้มต่อข้อถูกเมื่อชนะ แบบทดสอบก่อนเรียน การข้ามบท การทบทวน และโหมดทดสอบไม่เพิ่มแต้ม เมื่อรีเซ็ตบทจะหักเฉพาะแต้มที่บันทึกแยกไว้สำหรับบทนั้น คงคะแนนเดิมที่ไม่มีประวัติแยกบทและผลการวัดความรู้ไว้
- เพิ่มแท่นทบทวนบท 2 ด่าน 2, 4, 6, 8 รวม 8 คำถาม เปิดปุ่มเริ่มแบบทบทวนบนแท่นที่มีคำถามประจำด่าน โดยยังเลือกพักผ่อนและเซฟได้
- ปรับหน้าช่องเซฟ ตั้งชื่อ แต่งตัว บทสนทนา และข้อสอบสำหรับจอเล็ก เพิ่มปุ่มสัมผัสเดิน กระโดด สำรวจ จัดเมนูและปุ่มอยู่นอกพื้นที่ฉากบนจอแนวตั้ง
- ตารางคะแนนคงชุดที่บันทึกตอนเล่นไว้ก่อน หากไม่มีจะใช้ชุดที่ระบุได้ชัดจากเซฟหรือคะแนนรอบอื่นเฉพาะบัญชีและชื่อตัวละครเดียวกัน ที่เหลือใช้ชุดสมมติ 12 แบบตามรหัสรายการ พร้อมป้ายแสดงที่มา ไม่เขียนทับคะแนนเก่า
- ผ่านชุดทดสอบ 79 รายการและบิลด์สำหรับใช้งานจริง ตรวจปุ่มทั้ง 3 ช่องในเบราว์เซอร์ 5 ขนาด ลองเล่นด่าน 1-1 และโหลดเซฟซ้ำ ทดสอบคลาวด์ด้วยบัญชีจำลอง และเล่นแบบทบทวนใหม่ทั้ง 4 จุด
- สำรองไฟล์ก่อนและหลังที่ `_backup/versions/v0.99.18-player-experience/` มีไฟล์ใหม่ `lib/slot-sync.mjs` เฉพาะในชุดหลังแก้

## [Beta v0.99.17] - 2026-12-12
### บ้านที่เราปลูก
- จัดมุมกล้อง ฉากเปิดและป้ายชื่อบทใหม่ทั้งสี่บท ปรับเอฟเฟกต์บอส บทสนทนา ภาพผู้พูด และฉากย้อนชมในบันทึกเรื่องราว กด Esc หรือปุ่มข้ามเพื่อเดินเรื่องต่อโดยยังต้องทำแบบทดสอบ
- หลังผ่านบอสบท 1–3 จะเห็นชุมชนในเกาะนั้นฟื้นตัว ส่วนบทสุดท้ายกล้องจะเคลื่อนไปทางขวาจากทุ่งข้าว ผ่านเรือนกระจก เมืองหอนาฬิกา ถึงงานโคม เกาะละ 4.8 วินาที รวม 19.2 วินาที มีชาวบ้านเดิน คุยกัน และต้อนรับตัวละครของผู้เล่นกลับบ้าน
- แต่งเพลง “บ้านที่เราปลูก” สำหรับฉากจบโดยเฉพาะ ทำนองเปียโนค่อย ๆ เพิ่มเครื่องสาย ฮาร์ป ระฆัง ฮอร์น และกลอง สร้างไฟล์เพลงซ้ำได้ด้วย `node scripts/compose-homecoming.cjs`
- พักภาพและเสียงเมื่อซ่อนแท็บ ใช้ระดับเสียงเพลงตามที่ตั้งไว้ และใช้มุมกล้องนิ่งสำหรับผู้ที่เปิดการลดการเคลื่อนไหว
- ดูฉากจบได้จากบันทึกเรื่องราวหลังปลดล็อก หรือเปิดดูได้ทันทีในโหมดทดสอบ การชมซ้ำไม่เพิ่มคะแนนและไม่ปลดล็อกด่าน
- ผ่านการทดสอบอัตโนมัติ 69 รายการและบิลด์สำหรับใช้งานจริง ตรวจฉากจบพร้อมเพลง การข้ามฉาก รายงานและเครดิตในเบราว์เซอร์ด้วยข้อมูลทดสอบ
- สำรองไฟล์ก่อนและหลังแก้ พร้อมคลิปตัวอย่าง `homecoming.webm` ใน `_backup/versions/v0.99.17-homecoming/`

## [Beta v0.99.16] - 2026-12-12
### พิกเซลอาร์ตชุดใหม่สำหรับสี่เกาะ
- ออกแบบตัวละครผู้เล่นและ NPC ใหม่ วาดใบหน้า ผม เสื้อผ้า เครื่องประดับและของถือเป็นชั้นพิกเซลตามสีที่เลือก กำหนดลุค NPC 40 คนตามรหัสประจำตัวเพื่อให้หน้าตาและอุปกรณ์คงที่เมื่อเดินหรือเปลี่ยนห้อง
- ห้องแต่งตัวมีภาพตัวอย่าง 101 ตัวเลือก รวมตัวเลือกไม่ใส่ของ แต่งได้ด้วยทรงผม 28 แบบ หมวกและของประดับหัว 24 แบบ เสื้อ 10 แบบ กางเกงและกระโปรง 8 แบบ ของติดหลัง 9 ตัวเลือก ของถือ 9 ตัวเลือก และชุดพิเศษ 12 ชุด
- ชุดพิเศษใช้ดีไซน์ใหม่ของเกม เก็บรหัสเซฟเดิมไว้ รวมถึงชุดที่เปลี่ยนชื่อเป็นผู้ส่งสารราตรี จิ้งจอกสวนชา กัปตันท่าเมล็ด และผู้พิทักษ์อรุณ
- เพิ่มฉากเมนูฟาร์มยามค่ำและห้องแต่งตัวริมทะเลสาบ ปรับขนาดแผงสำหรับจอแนวนอน ออกแบบภูมิทัศน์แบบเลื่อนหลายชั้นตามธีมและรหัสห้องทั้ง 41 ห้อง คงการฟื้นฟูเกาะตามความคืบหน้า
- วาดบอสทั้ง 4 ตัวใหม่ แยกชั้นส่วนที่เคลื่อนไหว รองรับท่าประจำตัว การโจมตี โดนโจมตี แพ้ และสีตอนคลั่ง ใช้ระบบต่อสู้และคะแนนเดิม
- ตารางคะแนนรับของแต่งใหม่และวาดจากสไปรต์เดียวกับเกม มือเกาะขอบอยู่ด้านหน้าหมวกและผมเพื่อให้เห็นทั้งสองข้าง
- ทดสอบอัตโนมัติ 66 รายการผ่าน บิลด์สำเร็จ ตรวจภาพในเบราว์เซอร์ด้วยข้อมูลทดสอบทั้ง 41 ห้อง NPC 40 คน บอส 4 ตัว และท่าปีน 808 เฟรมจากการลองทีละตัวเลือก
- สำรองไฟล์ก่อนและหลังแก้ พร้อมภาพตัวอย่างใน `_backup/versions/v0.99.16-harvest-art/`

## [Beta v0.99.15] - 2026-12-12
### แก้แขนซ้อนขณะตัวละครจิ๋วปีนขอบจอ
- แยกการวาดแขนท่าปีนออกจากท่าเดิน วาดแขนจากไหล่ผ่านข้อศอกไปยังมือเพียงสองข้างและเว้นระยะระหว่างมือครบทั้ง 8 เฟรม รวมถึงตอนเกาะค้างและปีนลง
- ปรับจังหวะเอื้อมมือให้พ้นทรงผมฟู และใช้ท่าปีนเดียวกันกับตัวละครในชุดพิเศษ
- เพิ่มการทดสอบจำนวนมือ ระยะห่าง และการเกาะขอบจอ ตรวจในเบราว์เซอร์ทั้งสองฝั่งและตรวจพิกเซล 456 เฟรมจาก 57 รูปแบบการแต่งตัว ผ่านการทดสอบอัตโนมัติ 62 รายการและการบิลด์
- สำรองไฟล์ก่อนและหลังแก้ใน `_backup/versions/v0.99.15-companion-climb/`

## [Beta v0.99.14] - 2026-12-12
### ตารางคะแนนสาธารณะและเพื่อนตัวจิ๋ว
- เพิ่ม /leaderboard และลิงก์จากหน้าแรก โปรไฟล์ และเมนูเกม ดูได้โดยไม่ต้องเข้าสู่ระบบ แสดงสามอันดับแรกบนแท่นรางวัล มีฉากฟาร์มพิกเซลยามค่ำ ค้นหาชื่อและกรองตามบทได้
- หน้าแอดมินและหน้าสาธารณะแสดงชื่อตัวละครคู่กับชื่อบัญชี คะแนนเรียงจากมากไปน้อย 200 รายการแรก ทุก 12 รายการแบ่งหน้า แถวที่ไม่มีบัญชีจะแสดงว่าไม่ผูกบัญชี จำกัดปุ่มลบและส่งออก CSV ไว้ที่หน้าแอดมิน
- แทนเปอร์เซ็นต์เดิมด้วยจำนวนรายการที่มีชื่อรางวัลซึ่งไม่ใช่ Novice เทียบกับจำนวนรายการในบทที่เลือก มีคำอธิบายที่ปุ่มเครื่องหมายคำถาม
- กดรูปหัวท้ายแถวหรือตัวละครบนแท่นแล้วเรียกมาเดิน ปีนขอบจอและนั่งพัก กดซ้ำที่รูปหรือที่ตัวเดินเพื่อเก็บ รองรับหลายตัว เก็บตัวเลือกไว้ในเบราว์เซอร์ข้ามหน้าและการรีเฟรช หยุดเมื่อซ่อนแท็บ และปรับเป็นท่านั่งเมื่อเปิดโหมดลดการเคลื่อนไหว
- ใช้ตัววาดพิกเซลเดียวกับเกมทั้ง 4 บท เก็บโครงร่างและเครื่องแต่งกายแยกต่อคะแนนในคอลัมน์ appearance ชนิด JSONB เพิ่มคอลัมน์เมื่อบันทึกคะแนนพร้อมชุดครั้งแรก ข้อมูลเก่าแสดงชุดจากเซฟเฉพาะเมื่อจับคู่ได้ชัดเจน ถ้าไม่ได้ใช้ชุดเริ่มต้นพร้อมป้ายกำกับ
- ปรับเมนูเกมจอเล็กให้เห็นปุ่มครบ สำรองไฟล์ก่อนและหลังแก้ พร้อม [ผลทดสอบ](_backup/versions/v0.99.14-leaderboard/PLAYTEST.md)

## [Beta v0.99.13] - 2026-12-12
### แก้การสมัครและเข้าสู่ระบบเมื่อเชื่อมต่อบริการไม่ได้
- พบ EACCES ที่เซิร์ฟเวอร์พัฒนาเมื่อติดต่อ PostgreSQL และ Google จึงเปิดเซิร์ฟเวอร์ใหม่บนเครื่องที่พอร์ต 3000 โดยอนุญาตการเชื่อมต่อขาออก ไม่ต้องแก้รหัสหรือการตั้งค่าฐานข้อมูล
- ย้ายการกำหนดที่อยู่เว็บไซต์ออกจากบล็อก try ใน Google callback ให้ใช้ได้ทุกเส้นทางเมื่อเกิดข้อผิดพลาด เปลี่ยนจาก HTTP 500 เป็นการกลับไปหน้าเข้าสู่ระบบพร้อมข้อความภาษาไทยตามสาเหตุ
- กำหนดเวลารอ Google และตรวจสถานะคำตอบกับการยืนยันอีเมลก่อนเชื่อมบัญชี งดพิมพ์ข้อมูลตอบกลับจาก Google และรายละเอียดการเชื่อมต่อฐานข้อมูลลงบันทึกข้อผิดพลาด
- การสมัครและล็อกอินปกติตอบ 503 พร้อมคำแนะนำเมื่อติดต่อฐานข้อมูลไม่ได้ รองรับกรณีสมัครชื่อซ้ำพร้อมกัน
- ทดสอบอัตโนมัติผ่าน 56 ข้อ บิลด์ครบ 25 หน้า และทดสอบผ่านเบราว์เซอร์ ดู [ผลตรวจ](_backup/versions/v0.99.13-auth-recovery/PLAYTEST.md)

## [Beta v0.99.12] - 2026-12-12
### ศูนย์ดูแลผู้เล่นและการเปลี่ยนรหัสผ่าน
- เพิ่มเมนูจัดการผู้ใช้สำหรับแอดมินที่หน้าโปรไฟล์และเมนูบัญชีหน้าแรก เปิด /admin แล้วเลือกแท็บบัญชีผู้ใช้หรือตารางคะแนนเดิมได้
- แสดงรายชื่อครั้งละ 12 บัญชี ค้นหาชื่อผู้ใช้ ชื่อที่แสดง หรืออีเมล กรองตามสิทธิ์ และดูวิธีเข้าสู่ระบบ วันที่สมัคร คะแนนสูงสุดและจำนวนรายการคะแนนของแต่ละบัญชี บนจอแคบแสดงเป็นรายการแนวตั้ง
- เพิ่ม GET และ PATCH ที่ /api/admin/users ตรวจสิทธิ์จากฐานข้อมูลทุกครั้ง ส่งเฉพาะข้อมูลที่ใช้แสดงผล ตั้งรหัสผ่านใหม่ได้เฉพาะผู้เล่นที่มีรหัสผ่านในเกม ป้องกันการแก้บัญชีตัวเอง ผู้ดูแลอื่น และบัญชีที่ใช้ Google อย่างเดียว
- ยืนยันตัวตนผู้ดูแลด้วยรหัสผ่านของตน หรือด้วยการเข้าสู่ระบบภายใน 15 นาทีสำหรับผู้ดูแลที่ใช้ Google อย่างเดียว ตั้งรหัสใหม่อย่างน้อย 8 ตัวอักษรและไม่เกิน 72 ไบต์ เก็บด้วย bcrypt ตรวจสิทธิ์และข้อมูลซ้ำในคำสั่งบันทึก บันทึกเฉพาะรหัสบัญชีผู้ดำเนินการและผู้รับการช่วยเหลือในบันทึกเหตุการณ์
- ผูกเซสชันกับข้อมูลรับรองปัจจุบันด้วย HMAC หลังเปลี่ยนรหัส เซสชันเดิมของผู้เล่นใช้ต่อไม่ได้ เมื่อเจ้าของบัญชีเปลี่ยนเองจะคงการเข้าใช้เครื่องปัจจุบันไว้ รุ่นนี้ไม่ต้องแก้โครงสร้างฐานข้อมูล ผู้ที่เข้าสู่ระบบค้างไว้จากรุ่นก่อนต้องลงชื่อเข้าใช้อีกครั้ง
- ทดสอบอัตโนมัติ 52 ข้อและจำลองสองบัญชีในเบราว์เซอร์ ดู [ผลตรวจและขอบเขตการทดสอบ](_backup/versions/v0.99.12-admin-users/PLAYTEST.md)

## [Beta v0.99.11] - 2026-12-12
### ตรวจความพร้อมของเกม 4 เกาะก่อนเผยแพร่
- หน้าแรกและคำอธิบายเว็บระบุ 4 เกาะ 38 มินิเกม และคำถามบอส 40 ข้อ แสดงรุ่นจาก package.json และอัปเดตรหัสแคชเกม
- บัญชีใหม่ได้สิทธิ์ผู้เล่นทั่วไปเสมอ โปรไฟล์จะแสดงสิทธิ์ผู้ดูแลเมื่อยืนยันได้ และ API จะตรวจสิทธิ์ปัจจุบันก่อนอ่านหรือลบคะแนนในหน้าแอดมิน
- ย้ายสคริปต์ตั้งค่าฐานข้อมูลและสร้างผู้ดูแลไปไว้ใน scripts โดยอ่าน ADMIN_USERNAME, ADMIN_EMAIL และ ADMIN_PASSWORD จากสภาพแวดล้อม สคริปต์เพิ่มคอลัมน์สิทธิ์คงค่าของบัญชีเดิมไว้
- ยกเลิกคีย์เซสชันที่ฝังในโค้ด แนะนำให้ตั้ง JWT_SECRET บนเซิร์ฟเวอร์ ระบบที่มีเฉพาะ POSTGRES_PASSWORD หรือ POSTGRES_URL จะสร้างคีย์แยกด้วย HKDF ผู้ที่ยังใช้เซสชันจากคีย์เดิมต้องเข้าสู่ระบบใหม่
- ตรวจที่อยู่ callback ของ Google ให้ใช้โฮสต์ท้องถิ่นเฉพาะ localhost และ 127.0.0.1 พร้อมรองรับพอร์ต
- ผ่านการทดสอบอัตโนมัติ 47 ข้อและบิลด์ 24 หน้า [ผลตรวจการเล่นและข้อจำกัด](_backup/versions/v0.99.11-release-check/PLAYTEST.md)

## [Beta v0.99.10] - 2026-12-12
### ปรับหน้ามินิเกมบท 1 และ 2 ครบ 20 ด่าน
- ปรับหน้าต่างร่วม แยกภาพแปลง เป้าหมาย สถานะ และปุ่มลงมือทำ บนจอกว้างวางคู่กัน จอแคบเรียงลงมา มีปุ่มเปิดโจทย์ฉบับเต็มและปุ่มยืนยันที่อยู่ในจอเสมอ
- วาดภาพพิกเซลในเกมใหม่ทั้ง 20 ฉากตามค่าที่ผู้เล่นปรับ เพิ่มสีใบตามอาการ ภาพแปลงดิน ท่อส่งอาหาร เมฆฝน และผลไม้ที่ติดผล พร้อมคงจุดแตะในบท 2 ให้ทำงานร่วมกับปุ่ม
- เพิ่มปุ่มเริ่มใหม่ในบท 1 ใช้กับด่านปัจจุบันเท่านั้น ปรับข้อความในบทฝึกให้ตรงกับหน้าจอใหม่ และคงปุ่ม H กับ F
- เก็บฉากหลังไว้ใช้ซ้ำ วาดกระดานที่ไม่มีการเคลื่อนไหวเฉพาะตอนเปลี่ยนค่าและปรับขนาด รักษาการจำลองเวลาของด่านปากใบและการผสมเกสร
- [ผลทดสอบและภาพตัวอย่าง](_backup/versions/v0.99.10-field-workshop/PLAYTEST.md) พร้อมสำเนาไฟล์ก่อนและหลังแก้

## [Beta v0.99.9] - 2026-12-12
### ตัวอย่างก่อนเริ่มมินิเกมและทางช่วยสำหรับผู้เล่นใหม่
- เพิ่มบทฝึกแบบกดได้ 2 ขั้นสำหรับมินิเกม 38 ด่าน เมื่อยังไม่ผ่านด่านนั้น ผู้เล่นข้ามได้ ลองผิดแล้วมีคำใบ้ เมื่อลองจบจะเห็นกรอบทองรอบกลุ่มปุ่มเริ่มต้นในด่านจริง
- ระหว่างเล่น กด H หรือวิธีเล่นเพื่อดูเป้าหมาย เปิดตัวอย่างซ้ำ และกลับมาทำต่อ ระบบพักจังหวะมินิเกมระหว่างอ่านโดยไม่แก้คะแนน ดาว หรือคำตอบจริง
- สมุดศัพท์เกษตรค้นได้ 31 รายการ เปิดระหว่างเดินทาง จากการ์ดความรู้ บทฝึก และหน้าทบทวนบอส
- ด่าน 2-1 กับ 2-2 มีปุ่มวางเสริมสำหรับผู้เล่นที่กดบนภาพไม่ถนัด ด่าน 2-10 ปรับตัวลวงให้สมจริงและเพิ่มคำใบ้เฉพาะของทั้ง 5 เหตุการณ์
- ย่อโจทย์และตัวเลือกบอส 40 ข้อ คงคำอธิบายสำหรับทบทวน ตรวจสมดุลตัวเลือกด้วย Engine.auditBossQuestionSet ผ่านทั้ง 4 ชุด
- ก่อนสู้บอสจริงรอบแรก มี 10 หัวข้อให้ทบทวนและสุ่มซ้อมครั้งละ 3 ข้อแบบไม่จับเวลา ไม่บันทึกผล แพ้รอบแรกเปิดอ่านเหตุผลครบทุกข้อที่พลาดและซ้อมเน้นจุดพลาดได้ก่อนเลือกแก้ตัว
- คงแบบทดสอบก่อนเรียน เกณฑ์ผ่าน 6/10 เวลา 20 วินาทีต่อข้อ รอบแก้ตัว 5 วินาทีต่อข้อ และการรีเซ็ตบทตามเดิม
- [ผลตรวจและภาพหน้าจอ](_backup/versions/v0.99.9-beginner-guide/PLAYTEST.md) พร้อมไฟล์สำรองก่อนและหลังแก้

## [Beta v0.99.8] - 2026-12-12
### แยกคำสั่งทดสอบและเล่นเนื้อเรื่องปกติจนจบ
- ซ่อนและกันการเรียกแผงทดสอบ เครื่องมือปลดล็อก บังคับผลบอส รีเซ็ต ข้ามด่าน ทดสอบบอส และ Judge Demo Tour ในเกมปกติ แยก F2 ให้ใช้เฉพาะการทดสอบ ยังคง J แผนที่ การไปห้องที่เข้าถึงได้ และการย้อนดูฉากที่ปลดล็อกแล้ว
- เปิดให้คลิกปุ่มอักษรที่หน้าตั้งชื่อได้อีกครั้ง แก้ป้ายสนามบอสบทแรกที่เคยขึ้น 11/10 และจัดกรอบรายงานผลให้อยู่ภายในจอเกม
- เพิ่มคำชี้แจงว่าข้อสอบก่อนเรียนตอบผิดได้ บอกวิธีเดินและคุยกับครูฝึก เพิ่มคำอธิบายช่องโปร่งในด่าน 3-8 และชื่อไทยของ N, Fe, PHI และ IPM
- ทดสอบจากเกมใหม่ในโหมดปกติถึงเครดิตครบ 41 ห้อง 38 มินิเกม 4 บอส ได้ 24,100 แต้ม โหลดกลับจากเซฟท้องถิ่นสำเร็จ ใช้การคลิกอัตโนมัติและจำลองการเขียนข้อมูลออนไลน์ จึงไม่ใช้ผลคะแนนนี้แทนการประเมินผู้เล่นมือใหม่
- ตรวจ `node --test scripts/hf-*.test.cjs` ผ่าน 36 รายการ และ `npm.cmd run build -- --webpack` ผ่าน
- [รายงานและหลักฐานการเล่น](_backup/versions/v0.99.8-normal-campaign/PLAYTEST.md) พร้อมสำเนาก่อนและหลังแก้

## [Beta v0.99.7] - 2026-12-12
### ซ้อมบอสแบบไม่จับเวลาและทดสอบเกมทั้ง 4 บท
- โหมดทดสอบปิดนาฬิกาบอสทั้งก่อนเรียน รอบแรก และรอบแก้ตัว รวมถึงหลังใช้คำใบ้ ปิดการส่งคะแนนฝึกซ้อม และล้างสถานะเมื่อกลับเมนู โหมดปกติยังใช้ 20 และ 5 วินาทีตามเดิม
- ปุ่มข้ามด่านและทดสอบบอสในบท 3–4 ใช้ได้โดยไม่ต้องผ่านห้องก่อนหน้า การเดินตามปกติยังต้องทำมินิเกมให้ผ่าน
- ด่าน 1-1 แสดงผลสัดส่วนของแข็งกับช่องว่างและคำแนะนำตามส่วนผสม ด่าน 2-1 ให้จับคู่หน้าที่กับอวัยวะพืช ด่าน 3-2 เพิ่มแปลงที่เชื่อมกันด้วยร่องระบายน้ำ ตรวจความชื้นหลังฝน และแสดงน้ำย้อนขังเมื่อทางออกปิด
- แก้ภาพน้ำไหลขาดช่วงที่ข้อต่อด่าน 3-6 และปรับป้ายผลใน 11 ด่านบท 3–4 ให้ยืนยันเฉพาะค่าที่ตรวจแล้ว เมื่อเปลี่ยนค่าจะเก็บผลตรวจของช่องอื่นไว้
- ป้องกันการรับ 120 คะแนนซ้ำจากมินิเกมบท 2 แก้อาการค้างรอบทพูดหลังฟื้นฟูเกาะบท 2 แก้หน้ารายงานที่ถูกฉากจบบัง และแสดงคะแนนบอสบทสุดท้ายตามที่ตอบได้จริง ส่งผลจบบท 4 ครั้งเดียวเข้าบทที่ถูกต้อง
- ทดสอบด้วย `node --test scripts/hf-*.test.cjs` ผ่าน 35 รายการ รวม API เซฟ คะแนน และโปรไฟล์ด้วยฐานข้อมูลจำลอง ตรวจชุดข้อสอบทั้ง 4 บท และบิลด์ด้วย `npm.cmd run build -- --webpack` ผ่าน
- เบราว์เซอร์เปิดครบ 41 ห้องและส่งผลสำเร็จครบ 38 มินิเกม ใช้ชุดคำตอบอัตโนมัติร่วมกับการเล่นผ่านปุ่มและคีย์บอร์ด ไม่ได้เดินเนื้อเรื่องปกติต่อเนื่องทั้งเกมและไม่ได้เขียนข้อมูลผู้เล่นจริง
- สำรองก่อนและหลังแก้พร้อมบันทึกผลที่ `_backup/versions/v0.99.7-practice-playtest/` ไฟล์ `scripts/hf-api.test.cjs` เพิ่มใหม่ในเวอร์ชันนี้

## [Beta v0.99.6] - 2026-12-12
### ของในมือ NPC และประสิทธิภาพการวาดภาพ
- แก้ของในมือที่สลับตามพิกัด X ใช้รหัส NPC กำหนดอุปกรณ์เริ่มต้นและจังหวะการเคลื่อนไหว ส่งตัว NPC เข้า renderer โดยตรง เคารพค่า tool ที่กำหนดไว้รวมถึง none ไม่แก้เซฟเดิม
- ใช้ป้ายชื่อและป้ายกด E ซ้ำ เปลี่ยนเฉพาะข้อความ สถานะ และตำแหน่งที่เปลี่ยนไป คำนวณตำแหน่งตามการซูมโดยไม่สร้าง HTML ใหม่ทุกเฟรม
- ใช้ ResizeObserver วัดขนาดเมื่อเปลี่ยน ลดการอ่านพิกเซลจาก GPU ระหว่างสร้างสไปรต์ จำกัดขนาดบัฟเฟอร์โลกที่ 1920×1080 โดยคงพื้นที่เกม 960×540 และขนาดแสดงผลเดิม
- หยุดวาดโลกเมื่อซ่อนแท็บ ลดเฉพาะฉากหลังมินิเกมเหลือไม่เกิน 10 ครั้งต่อวินาที มินิเกมบท 3–4 วาดเมื่อรับอินพุตหรือขนาดเปลี่ยน และวาดส่วนเคลื่อนไหวราว 30 ครั้งต่อวินาที คงการจำลอง 60 Hz
- ผ่านชุดทดสอบ 25 รายการ ตรวจของในมือ NPC 40 ตัวในเบราว์เซอร์ และเปิดเล่นด่าน 3-5 แล้วกลับเมนูได้ ในการวัด 120 เฟรมที่ holy_chapel ช่วง NPC เดิน เวลา JavaScript ใน draw เฉลี่ยจาก 2.33 เป็น 0.77 มิลลิวินาทีต่อเฟรม ป้ายใหม่จาก 363 เป็น 0 ชิ้น ช่วงห่างเฟรมเฉลี่ย 13.34 มิลลิวินาทีทั้งสองครั้ง ผลนี้ขึ้นกับเครื่องและฉาก
- สำเนาก่อนและหลังแก้ใน `_backup/versions/v0.99.6-npc-rendering/before` และ `after`

## [Beta v0.99.5] - 2026-12-12
### การแก้ตัวและคะแนนการเรียนรู้
- หลังแพ้บอสทุกบท เส้นทางในแผนที่และสมุดบันทึกใช้ผลผ่านด่านของรอบปัจจุบัน ประวัติการสำรวจยังอยู่แต่ข้ามด่านไม่ได้ เก็บสถานะแพ้ค้างในเซฟจนกว่าชนะรอบแก้ตัวหรือเริ่มต้นบทใหม่ ถ้าออกระหว่างตัดสินใจ เมื่อโหลดกลับจะเริ่มต้นบท
- บอสจริงยังผ่านที่ 6/10 รอบปกติ 20 วินาที รอบแก้ตัว 5 วินาที ข้อสอบเดิมทั้ง 40 ข้อไม่มีการเปลี่ยนเนื้อหา
- Pre-Test ได้ 8–10 เลือกเล่นหรือข้ามได้ ได้ 0–7 เข้าบทเรียน เก็บ Post-Test สูงสุดจากการสอบจริงรวมถึงคะแนน 0 และรายงานผลต่างเป็นจุดเปอร์เซ็นต์ เซฟเก่าที่ข้ามบทและไม่มีหลักฐานการสอบหลังเรียนจะแสดงว่าไม่มีผลหลังเรียน
- โหลดข้อมูลครบก่อนเขียนเซฟกลับ โหมดทดสอบจากเมนูหลักแยกจากช่องเซฟ ปุ่มข้ามด่านและจำลองบอสอยู่ในโหมดทดสอบ ประตูข้ามบทในเกมปกติตรวจสิทธิ์ที่ปลดล็อกจากบทก่อน
### มินิเกมและการฟื้นฟู
- เพิ่ม public/js/field-labs.js รองรับการจับคู่ฤดู (3-1) ระบายผังที่ดิน (3-5) ต่อท่อน้ำฝน (3-6) อ่านรอยบนใบ (4-2) สำรวจตัวห้ำ (4-3) และแขวนกับดัก (4-4) เล่นด้วยการแตะภาพหรือใช้ปุ่มได้
- ทั้ง 18 ด่านในบท 3–4 ตรวจผลทันทีพร้อมคำใบ้ ได้ 3/2/1 ดาวเมื่อพลาด 0/1/2 ครั้งขึ้นไป ดาวเป็นผลการเล่นรอบนั้น แยกจากคะแนนสอบบอส
- รวงข้าว ดอกไม้ น้ำ และแมลงที่เป็นประโยชน์ค่อย ๆ กลับมาเมื่อผ่านด่าน ความอุดมสมบูรณ์อิงจำนวนแปลงในช่องเซฟ รองรับการลดการเคลื่อนไหว ฉากจบและการดูซ้ำยังใช้ระบบเดิม
- ตรวจด้วย node --test scripts/hf-presentation.test.cjs รวม 22 รายการ ทดสอบ Judge Demo Tour ใน Chrome ผ่านด่าน 3-5 และ 4-2 การโหลดเซฟใช้ที่เก็บข้อมูลจำลอง ไม่ทดสอบฐานข้อมูลจริง
- สำเนาก่อนและหลังแก้อยู่ใน `_backup/versions/v0.99.5-living-islands/before` และ `after` ตามลำดับ หากย้อนเวอร์ชันให้คืนไฟล์จาก before และนำ public/js/field-labs.js ซึ่งเพิ่มใหม่ออกจากชุดเผยแพร่

## [Beta v0.99.4] - 2026-12-12
### 💾 ระบบความคืบหน้าผูกกับช่องเซฟ 100% (ต้องกดเลือกเซฟก่อน + ลบเซฟแล้วข้อมูลหายตามจริง) & แก้บั๊กเซฟ `ch4_boss`
- **สาเหตุที่ก่อนหน้านี้ลบเซฟแล้วคะแนน/เกาะยังค้าง:** หน้า `/profile` เดิมดึงข้อมูลจากตาราง `player_scores` (Leaderboard รวมที่ไม่แยก Slot และไม่ถูกลบเมื่อลบเซฟ) รวมถึงในเอนจินยังพบช่องโหว่ที่ `ch4_boss` ไม่ได้ถูกคืนค่าใน `continueGameInSlot` และไม่ได้เก็บ `chapterRecords` (คะแนนบอส/ถ้วยรางวัลรายบท) ลงในช่องเซฟ
- **API ซิงก์เซฟรายช่อง (`app/api/save-slots/route.js`):** สร้างตาราง `user_save_slots (user_id, slot_id, slot_data, updated_at)` รองรับ `GET`, `PUT`, `DELETE` แยกข้อมูลของ Slot `1 / 2 / 3` ตามบัญชีผู้ใช้จริง
- **อัปเกรดการเซฟ/โหลด/ลบช่องเซฟ (`public/js/presentation-upgrade.js`, `app/game/page.js` `?v=0.99.4-beta`):**
  - บันทึก `chapterRecords[1..4]` (สถานะผ่านบอส, คะแนนควิซ, เกรด, คะแนนรวม, ถ้วยรางวัล) และ `ch1_boss..ch4_boss`, `cutscenesSeen` ลงในช่องเซฟทุกครั้งที่พิชิตบอสหรือข้ามบทจาก Pre-Test (โดยไม่แตะ `public/js/main.js`)
  - แก้ `resetGameProgressState()` และ `continueGameInSlot()` ให้ล้างและคืนค่า `ch1_boss..ch4_boss` และ `chapterRecords` ครบทั้ง 4 บท
  - เมื่อกดลบเซฟ (`deleteSaveSlot(slotId)`) จะล้าง RAM, ลบ `localStorage`, บันทึก Tombstone (`__deleted_at`), และส่ง `DELETE /api/save-slots?slot=<id>` เพื่อลบเซฟช่องนั้นบน Cloud ด้วย
- **หน้าโปรไฟล์ใหม่แบบต้องเลือกเซฟก่อน (`app/profile/page.js`, `styles/profile.module.css`):**
  - เริ่มต้นยังไม่แสดงความคืบหน้า จนกว่าจะกดเลือก **`📁 ช่องเซฟที่ 1` / `2` / `3`** ด้านบน
  - แสดงความคืบหน้า 4 เกาะ 41 ด่าน, บอสที่ผ่าน, และคะแนน **เฉพาะของช่องเซฟที่เลือกเท่านั้น**
  - เมื่อลบเซฟนั้นทิ้ง แล้วมากดเลือกช่องเซฟที่โดนลบ จะแสดงหน้าว่างเปล่า (`0 / 4` เกาะ, `0` แต้ม) พร้อมข้อความแจ้งว่าถูกลบแล้วทันที (รองรับ Event `storage` / `focus` / ปุ่ม `🔄 รีเฟรชเซฟ`)
- **Validation:** `node --check public/js/presentation-upgrade.js` และ `node --test scripts/hf-presentation.test.cjs` ผ่าน **14/14 ข้อ** (รวมเทสใหม่ `ch4_boss` & `chapterRecords` save/load/delete wipe); `GET /profile` และ `GET /api/save-slots` ได้ HTTP `200`
- **Backup snapshot:** `_backup/versions/v0.99.4-beta-slot-scoped-progress-and-wipe/`.

## [Beta v0.99.3] - 2026-12-12
### 🗺️ อัปเดตหน้าโปรไฟล์ & ความคืบหน้ารายเกาะ (`/profile` & `/api/me`) ให้ตรงกับเกมจริงทั้ง 4 บท 4 เกาะ (41 ด่าน)
- **`app/api/me/route.js`:** เพิ่ม `resolveIslandNumber()` รวบรวมคะแนนและถ้วยรางวัลจากฐานข้อมูลครบทั้ง 4 เกาะ (`island_1` – `island_4` พร้อมรองรับข้อมูลเก่าที่นับจากชื่อถ้วยรางวัล), ส่ง `stats.totalIslands = 4`, `stats.islands[1..4]`, `islandsCompleted`, `bossesDefeated` (คงฟิลด์เดิม `island1Score`/`island1Trophy` เพื่อความเข้ากันได้)
- **`app/profile/page.js` & `styles/profile.module.css`:**
  - เปลี่ยนจาก `"3 เกาะทั้งหมด"` และ `"เร็วๆ นี้ / รอการเปิดตัว"` มาแสดงครบทั้ง **4 บท 4 เกาะ (41 ด่าน)** ตามชื่อจริงในเกม:
    1. **บทที่ 1 • ปฐมบทแห่งปฐพี : เกาะการเกษตร** (บอส: 🔥 ปีศาจแห่งความไม่รู้)
    2. **บทที่ 2 • ธรรมชาติหยั่งแท้ : เกาะพืชพรรณ** (บอส: 🥀 ราชันย์เถาวัลย์ทมิฬ)
    3. **บทที่ 3 • วัฏจักรวิปริต : เกาะฤดูกาล** (บอส: 🌪️ ราชันย์พายุสามฤดู)
    4. **บทที่ 4 • รังอสูรล้างผลาญ : เกาะแห่งศัตรูพืช** (บอส: 👹 ราชันย์ศัตรูพืชล้างผลาญ)
  - ผสานความคืบหน้าจากฐานข้อมูล (`/api/me`) ร่วมกับเซฟเกมในเครื่อง (`harvest_frontier_u_<id>_save_slot_1..3`) แสดงแถบความคืบหน้าด่าน/มินิเกมรายเกาะ, คะแนนบอส / Pre-Post Test, ถ้วยรางวัล, สถานะปลดล็อก และแบนเนอร์เซฟล่าสุดพร้อมปุ่มลัดเข้าเล่นต่อ
- **Backup snapshot:** `_backup/versions/v0.99.3-beta-profile-4-islands-progress/`.

## [Beta v0.99.2] - 2026-12-12
### 🔑 แก้ไข Google OAuth `400: redirect_uri_mismatch` (ย้ายกลับพอร์ต 3000 & กัน `127.0.0.1`)
- **สาเหตุ:** พอร์ต `3000` ถูกโปรเซสเก่าจากโฟลเดอร์อื่นยึดไว้ ทำให้ Dev Server รันที่พอร์ต `3001` และส่ง `redirect_uri=http://localhost:3001/api/auth/callback/google` ซึ่งไม่ตรงกับพอร์ต `3000` ที่ลงทะเบียนไว้ใน Google Cloud Console
- **แก้ไข ([app/api/auth/google/route.js](app/api/auth/google/route.js), [app/api/auth/callback/google/route.js](app/api/auth/callback/google/route.js)):**
  - ปรับการสร้าง `appBaseUrl` และ `redirectUri` ให้แปลง `127.0.0.1` เป็น `localhost` อัตโนมัติ, รองรับ `GOOGLE_REDIRECT_URI` และ `NEXT_PUBLIC_APP_URL` (ค่าเริ่มต้น `https://897-three.vercel.app`) ให้ตรงกันทั้งขาขอสิทธิ์และขาแลก Token
  - คืนพอร์ต `3000` ให้โปรเจกต์นี้เพื่อใช้งาน `http://localhost:3000/api/auth/callback/google` ได้ตรงตาม Google Cloud Console
- **Backup snapshot:** `_backup/versions/v0.99.2-beta-fix-google-oauth-port-and-host/`.

## [Beta v0.99.1] - 2026-12-12
### 🚀 Integration Audit & Vercel Deployment Preparation
- **Integration Audit Verified:** Verified Wave 3 Part B (`public/js/art-backgrounds-upgrade.js` & `public/js/boss-art-upgrade.js` — living reactive foliage, ecosystem restoration, and 4 articulated layered bosses), all 10 game scripts (`node --check` 10/10 passing), Wave 3A (20/20) & Wave 3B (7/7) validation suites, all 4 Boss Quiz audits (`Engine.auditBossQuestionSet` passing 4/4 chapters), and Next.js `16.2.11` production build (`npm.cmd run build` 23/23 routes passing). `public/js/main.js` (`590,508` bytes) remains untouched.
- **Vercel Deployment Prep:** Linked workspace to Vercel project `897` (`prj_rWfsiAB97T8TKrJqpuxQETU7Jp6x`) via `.vercel/project.json` and added `.vercelignore` to exclude the `50.38 MB` `_backup/` directory, `.agents/`, `IG/`, `scripts/*.test.cjs`, and `REAME2.md` from Vercel uploads.
- **Backup snapshot:** `_backup/versions/v0.99.1-beta-vercel-prep/`.

## [Beta v0.99] - 2026-12-11
### Wave 3 Part A: native-refresh rendering and living character kinematics
- `graphics-upgrade.js`: records previous player/camera coordinates before every 60Hz fixed update and exposes accumulator alpha. Rendering temporarily interpolates coordinates, then restores exact physics in `finally`; room/state changes, teleports, hidden tabs and long suspensions discard stale history.
- Walk/run cycles now interpolate eight key poses into 16 cached frames; idle uses 16 breathing/wind poses with brief blinks. Fractional screen placement and gentle idle drift preserve native-refresh motion without changing movement speed. Added 80ms direction-change compression, a damped landing spring, and smooth ease-out exploration camera tracking.
- Nearby sages face the player within 140px with an eased visual turn, stop wandering, breathe/blink, swing existing tools and greet once per approach with a floating pixel sparkle. Frost stages emit cold breath; decorative motion honors reduced-motion and particle settings.
- `presentation-upgrade.js`: accepted combat impacts request a 40ms wall-clock hit-stop; the fixed clock consumes paused steps without catch-up. Room/lifecycle exits clear impact freeze and interpolation history.
- `app/game/page.js`: Beta v0.99 label and asset cache keys. Part B ecosystem and boss files retain their separate owner's scope and were not edited by this work.
- Validation: 20 targeted checks pass (13 existing plus 7 Wave 3 checks), including uniform render displacement at simulated 120/144/240Hz, exact logical coordinate restoration even after a draw exception, teleport/suspension guards, 16-frame cache bounds, spring settling, reduced-motion breath and lifecycle cleanup. Browser exercised Frost movement/rendering for 90 updates without errors and restored demo progress. `main.js` SHA-256 unchanged; no git push. Physical high-refresh hardware and full campaign remain unchecked.
- Backup snapshot: `_backup/versions/v0.99-beta-wave3-render-kinematics/` (Part A only, with validation harness).

## [Beta v0.98] - 2026-12-11
### Judge presentation: character motion, 41 living stages, combat effects and four-island atlas
- `graphics-upgrade.js`: quantized cached jump/fall stretch and four-stage landing compression, delayed hair/cape/wing motion, shorter natural blinks, NPC tending poses and swaying farming tools/lanterns. Animation time follows the fixed simulation clock.
- `art-backgrounds-upgrade.js`: unique seeded landmarks for all 41 rooms, layered vegetation/mountains/mushrooms, flowing waterfalls, drifting clouds, grass/crop movement, fireflies and orbiting altar/portal runes. Room-art cache is bounded to 12 entries.
- `presentation-upgrade.js`: actual damage values rendered as bitmap pixel numbers, critical cross-slashes and sparks, wrong-answer projectiles/shockwaves and bounded screen shake. Effects expire on simulation ticks and clear on room changes and lifecycle exits.
- Replaced World Map [M] with four distinct cached island silhouettes and all 41 route nodes, completion-driven green terrain, pulsing current-position marker, keyboard selection, accessible DOM labels and discovered/unlocked travel gates.
- Added an eight-stop Judge Demo Tour from the admin bar, story journal [J/F2] and atlas: real prologue/Pre-Test, one interactive minigame per island, Phase-2 boss/lifelines, finale replay and measured assessment report. Demo saves and boss-completion submissions are suppressed; score, discovery, assessment, cosmetics, entities and position are restored on exit.
- `app/game/page.js`: added demo launcher and bumped menu/assets to Beta v0.98. Presentation patch now waits for the Chapter 3–4 patch so its demo save guard remains outermost. Current four-boss renderer is included in the integration snapshot without editing that file in this work.
- Validation: 13 targeted Node tests pass; browser rendered all 41 rooms, traversed all eight tour stops, verified restored progress and zero score POSTs, and checked the atlas UI. `main.js` SHA-256 is unchanged. Full campaign completion and physical 144/240 Hz hardware remain unchecked; no production build or deployment performed.
- Backup snapshot: `_backup/versions/v0.98-beta-judge-world-polish/`.

## [Beta v0.95.1] - 2026-12-11
### 🎨 เพิ่มสเปกเฟสถัดไป (`Beta v0.98`): ยกเครื่อง Character/NPC Animation, วาดบอส 4 ตัวใหม่ให้ละเอียดดุดัน & อัปเกรดแผนที่ 41 ด่าน + World Map `[M]`
- **อัปเดตแผนงานหลักใน [AI_MASTER_HANDOFF.md](AI_MASTER_HANDOFF.md) และ [TEAM_AND_SKILL_GUIDE.md](TEAM_AND_SKILL_GUIDE.md) ต่อยอดจาก `Beta v0.95`:**
  - กำหนดสเปกปรับปรุงแอนิเมชันตัวละคร/NPC ให้ลื่นไหลมีชีวิต (Squash & Stretch, ผ้าคลุม/ผมพลิ้วตามแรงเฉื่อย, ท่าทางปราชญ์ NPC ประจำด่าน), วาดสไปรต์บอสทั้ง 4 ตัวใหม่ใน `boss-art-upgrade.js` แทนทรงสี่เหลี่ยมเดิมพร้อมเอฟเฟกต์ปล่อยพลัง/ตัวเลขดาเมจ/ร่างคลั่ง Phase 2, และอัปเกรดฉากแผนที่ 41 ด่าน (`art-backgrounds-upgrade.js`) + หน้าต่างแผนที่โลก 4 เกาะ `[M]` (`drawMapUI`)
- **Backup Snapshot:** `_backup/versions/v0.95.1-beta-visual-boss-map-overhaul-spec/`

## [Beta v0.95] - 2026-12-11
### Engine, pixel art and presentation integration (Tasks 1, 3 and 4)
- Added a 60 Hz accumulator with bounded catch-up to the main engine and Chapter 1–2 minigame loops; Chapter 3–4 uses elapsed-time rendering in its separate expansion.
- Quantized character/NPC and boss buffers once before caching: binary alpha, 5-bit RGB channels and a one-pixel outline.
- Added Boss Phase 2 at HP <= 40%, the final three questions or the five-second rematch: pixel aura, light shake and faster synthesized chiptune, with audio cleanup.
- Added skippable island purification and a four-island finale montage, non-mutating journal replays, restored petal weather and save-slot persistence through existing cutscene flags.
- Extended the assessment report with four domain charts and paired Pre/Post-Test averages; missing scores remain missing and changes use percentage points.
- Wired `chapter3-4-expansion.js` and `presentation-upgrade.js` into the page readiness guards; bumped page assets and menu label to Beta v0.95. `main.js` was not edited by this work.
- Validation: `node --test scripts/hf-presentation.test.cjs` (8 passing tests); script syntax checks; local `/game` browser smoke test for loading, restoration replay/skip and assessment UI. Physical 144/240 Hz hardware and a full campaign playthrough remain unchecked.
- Backup snapshot: `_backup/versions/v0.95-beta-engine-presentation/`.

## [Beta v0.55.1] - 2026-12-11
### 📘 สร้างคู่มือสอนเพื่อนร่วมทีม & วิธีใช้ AI Skills ทั้งหมด (`TEAM_AND_SKILL_GUIDE.md`)
- **สร้างไฟล์คู่มือการเรียนรู้และทำงานต่อ [TEAM_AND_SKILL_GUIDE.md](TEAM_AND_SKILL_GUIDE.md) (และเชื่อมลิงก์ใน [AI_MASTER_HANDOFF.md](AI_MASTER_HANDOFF.md), [AGENTS.md](AGENTS.md)):**
  - อธิบายการทำงานของสถาปัตยกรรม Next.js 16 + `TerraQuestSuperEngine` HTML5 Canvas 2D, ระบบกราฟิก Pure-Code Pixel-Art แบบไม่เจนภาพ, และตัวอย่างโค้ดระบบ Non-Destructive Prototype Patching (ต่อยอดฟีเจอร์โดยไม่แตะ `main.js`)
  - สรุปหน้าที่และวิธีใช้งาน Skills ทั้ง 5 ตัวใน `.agents/skills/hf-*`, แผนงาน 5 ขั้นจาก `Beta v0.55` สู่ `v1.0.0` วันจันทร์, คีย์ลัดนักพัฒนา และวิธีสลับให้ `GPT 6.1 Sol` รับช่วงต่อทันทีหากโควต้า AI ตัวหลักหมด
- **Backup Snapshot:** `_backup/versions/v0.55.1-beta-team-and-skill-guide/`

## [Beta v0.55] (`0.55.0-beta`) - 2026-12-11
### 🧪 ปรับระบบเลขเวอร์ชันสู่โหมด Beta (`BETA v0.55`) เพื่อสะท้อนความคืบหน้าจริงก่อนตัวเต็ม `v1.0.0` วันนำเสนอ
- **เปลี่ยนป้ายแสดงเวอร์ชันหน้าเกม หน้าเว็บหลัก และแพ็กเกจ ([app/game/page.js](app/game/page.js), [app/page.js](app/page.js), [package.json](package.json), [AI_MASTER_HANDOFF.md](AI_MASTER_HANDOFF.md)):**
  - เปลี่ยนป้ายเมนูหลักในเกม (`.menu-version-tag`) จาก `v2.0 — BY KORON` เป็น **`BETA v0.55 — BY KORON`** และอัปเดต query cache-buster ของสคริปต์/CSS เป็น `?v=0.55-beta`
  - เพิ่มป้าย `BETA v0.55` บน Hero Badge และ Footer ของหน้าแรก ([app/page.js](app/page.js)) และตั้งค่า `"version": "0.55.0-beta"` ใน [package.json](package.json) (ไล่ระดับสู่ `v0.75-beta` → `v0.90-beta` → `v1.0.0` วันจันทร์)
- **Backup Snapshot:** `_backup/versions/v0.55-beta-versioning/`

## [v2.9.0] - 2026-12-11
### 🔎 ขยายขนาดตัวอักษรทั้งเกมแบบ Fluid Typography & ปรับปุ่มตัวเลือก A/B/C/D สู้บอสเป็นโทนมืดคอนทราสต์สูงอ่านชัดเต็มตา
- **ยกระดับความคมชัดและขนาดฟอนต์หน้าสู้บอส & แท่นบูชา ([style.css](public/css/style.css), [app/game/page.js](app/game/page.js)):**
  - ขยายความกว้าง `.boss-arena-hud` เป็น `min(95%, 1160px)` พร้อม Fluid Container/Viewport Typography (`cqi` + `vw` fallback + `--game-font-scale`): ขยายโจทย์คำถาม `#quiz-question-text` (`~22–26px` บนจอ 1080p), แถบข้อที่/เวลา `.question-meta-bar` (`~18–20px`), ป้ายชื่อบอส `.boss-nameplate` (`~20–22px`) และแถบตัวช่วยสู้บอส (`.boss-lifelines-dock`)
  - เปลี่ยนปุ่มช้อยส์ `.choice-btn` จากพื้นขาวฟอนต์เล็กเริ่มต้นของเบราว์เซอร์ เป็นการ์ดสีกรมท่าเข้มคอนทราสต์สูงขอบฟ้า-ทอง (`min-height: 64px`), จัดเรียงชิดซ้ายอ่านง่ายคู่กับป้าย `A / B / C / D` ขนาดใหญ่ (`36×36px`) และขยายข้อความตัวเลือก `.choice-label` เป็น `~20–22px`
- **ขยายตัวอักษรส่วนอื่นๆ ทั้งเกม:** ขยายฟอนต์กล่องบทสนทนา `.dialogue-text` (`~21–24px`), แถบ HUD บน-ล่าง (`#hud-top`, `.hud-quest-tracker`, `.admin-quick-btn`), ป้ายชื่อลอย `.floating-nametag`, การ์ดความรู้ `.knowledge-card`, หน้าต่างมินิเกมบท 1–2, สมุดบันทึก Codex, หน้าท้าดวลแก้ตัว 5 วิ และตารางวัดผล Pre/Post-Test โดยยังปรับขยายเพิ่มได้อีกในตั้งค่า `[O]` และอัปเดตตัวโหลดเป็น `/css/style.css?v=2.9.0`
- **Backup Snapshot:** `_backup/versions/v2.9.0-high-legibility-fluid-typography/`

## [v2.8.9] - 2026-12-11
### 🧠 สร้างชุด AI Skills ประจำเกม 5 ด้านใน `D:\Agent skill` + คัดลอกเข้าโปรเจกต์ & สร้างไฟล์ส่งต่องานใบเดียว `AI_MASTER_HANDOFF.md`
- **สร้าง 5 Skills เฉพาะทางของ Harvest Frontier ใน `D:\Agent skill\skills\` และคัดลอกเข้า `.agents/skills/` ของโปรเจกต์:**
  - `hf-engine-architecture`: สถาปัตยกรรม `TerraQuestSuperEngine`, ลำดับสคริปต์ทั้ง 8 ตัวแบบไม่แตะ `main.js`, ระบบ Save Slot และกฎ Backup เวอร์ชัน
  - `hf-pixel-art-renderer`: ระบบกราฟิก Pure-Code HTML5 Canvas 2D Pixel-Art (`ImageData` Alpha Quantizer, Auto 1px Outline, Offscreen `2x` Integer Upscale & LRU Cache โดยไม่เจนรูปภาพ)
  - `hf-chapter-minigame-builder`: พิมพ์เขียวสร้างมินิเกม + Knowledge Card + แท่นบูชาของบทที่ 3 (เกาะฤดูกาล) และบทที่ 4 (เกาะศัตรูพืช) ให้เชื่อมตรงกับข้อสอบบอส 1:1
  - `hf-boss-quiz-and-rematch`: มาตรฐานออกแบบข้อสอบบอส (`maxLen/minLen <= 1.5`, `auditBossQuestionSet`), ตัวช่วยแนวนอน และระบบแก้ตัว 5 วิ / เทศน์สุภาพ 7 ย่อหน้ารีเซ็ตกลับต้นบท
  - `hf-cutscene-and-judge-wow`: ระบบคัตซีนภาษาไทย `Intl.Segmenter`, ซูมกล้อง `[L]`, โหมดภาพยนตร์ `[P]`, คัตซีนฟื้นฟูเกาะ และชุดฟีเจอร์มัดใจกรรมการวันนำเสนอ
- **สร้างไฟล์ศูนย์กลางใบเดียว [AI_MASTER_HANDOFF.md](AI_MASTER_HANDOFF.md) และเชื่อมลิงก์ใน [AGENTS.md](AGENTS.md):** ให้ AI ทุกตัวและเพื่อนร่วมทีมอ่านไฟล์ `.md` เพียงไฟล์เดียวเพื่อเข้าใจโปรเจกต์ทั้งหมดและรับช่วงต่อได้ทันที
- **Backup Snapshot:** `_backup/versions/v2.8.9-ai-skills-and-master-handoff/`

## [v2.8.8] - 2026-11-30
### ↔️ เว้นระยะหายใจระหว่างกล่องคำถาม ตัวเลือก A/B/C/D และแถบตัวช่วยสู้บอส
- **เพิ่มระยะห่าง UI สู้บอส ([style.css](public/css/style.css), [app/game/page.js](app/game/page.js)):**
  - เพิ่ม `gap: 14px` ให้ `#modal-boss-quiz .boss-arena-hud` เพื่อให้แถบเลือดบอส กล่องคำถาม ชุดคำตอบ และแถบตัวช่วยเว้นระยะชัดเจน ไม่ติดกันเป็นก้อนเดียว
  - ปรับ `#modal-boss-quiz .quiz-question-window` (`padding: 18px 22px`), `#modal-boss-quiz .quiz-choices-grid` (`margin-top: 8px; gap: 14px 16px;`) ให้ตัวเลือก A/B/C/D แยกช่องไฟโปร่งอ่านง่าย และอัปเดตตัวโหลด CSS เป็น `/css/style.css?v=2.8.8` โดยคง [public/js/main.js](public/js/main.js) (`590,508` ไบต์) ไว้เดิม
- **Backup Snapshot:** `_backup/versions/v2.8.8-boss-quiz-question-choices-spacing/`

## [v2.8.7] - 2026-11-30
### ↔️ ย้ายแถบตัวช่วยสู้บอสไปไว้ด้านล่างคำตอบเป็นแนวนอน (ไม่บังตัวบอสฝั่งขวา)
- **ย้าย `#boss-lifelines-bar` เข้าไว้ใต้ `.quiz-choices-grid` ([app/game/page.js](app/game/page.js), [style.css](public/css/style.css), [boss-lifelines-and-prologue.js](public/js/boss-lifelines-and-prologue.js)):**
  - ปรับ `.boss-lifelines-dock` จากแผงลอยขวามือที่บังตัวบอส มาเป็น **แถบแนวนอนเต็มความกว้าง (`flex-direction: row; width: 100%;`) อยู่ใต้ตัวเลือก A/B/C/D** โดยเรียง `✨ ตัวช่วยสู้บอส` | `✂️ ตัดช้อยส์ 50/50` (`min-height: 54px`) | `💡 คำใบ้ปราชญ์` | `✨ สถานะรีสกิล 0/2` ครบในแถวเดียว (และรองรับห่อแถวอัตโนมัติบนจอแคบ `@media (max-width: 880px)`)
  - ปรับ `.boss-arena-hud` เป็น `9vh` (`.boss-header-card` `margin-top: 20px`) ให้สมดุลและเหลือพื้นที่ด้านล่างสำหรับกล่องคำใบ้ปราชญ์ที่เลื่อนลงมา พร้อมคงฟีเจอร์หยุดเวลา/รีสกิล 2 ข้อติดครบถ้วน และอัปเดตตัวโหลดเป็น `?v=2.8.7` โดยคง [public/js/main.js](public/js/main.js) (`590,508` ไบต์) ไว้เดิม
- **Backup Snapshot:** `_backup/versions/v2.8.7-horizontal-lifelines-below-choices/`

## [v2.8.6] - 2026-11-30
### 🎞️ ยกกรอบบทสนทนาขึ้นเหนือขอบดำล่างในโหมดภาพยนตร์ (`[P]` Mode 2)
- **ไม่บังแถบขอบดำด้านล่าง ([style.css](public/css/style.css), [app/game/page.js](app/game/page.js)):**
  - เพิ่ม `bottom: calc(clamp(48px, 10.5vh, 88px) + 16px) !important` ให้ `#dialogue-box, .dialogue-container` เมื่อเปิดใช้งาน `body.hud-view-cinematic` พร้อมแอนิเมชัน `transition: bottom 0.38s` ให้กล่องบทสนทนายกตัวลอยขึ้นเหนือขอบดำด้านล่างพอดี ไม่ทับกรอบภาพยนตร์
  - ขยับกล่องคำใบ้ด้านล่าง `.boss-lifeline-hint-box.hint-stage-docked-bottom` ในโหมดภาพยนตร์ให้พ้นแถบดำด้านล่างเช่นเดียวกัน และอัปเดตตัวโหลดเป็น `/css/style.css?v=2.8.6` โดยคง [public/js/main.js](public/js/main.js) (`590,508` ไบต์) ไว้เดิม
- **Backup Snapshot:** `_backup/versions/v2.8.6-cinematic-dialogue-above-letterbox/`

## [v2.8.5] - 2026-11-30
### 🔍 ระบบกดปุ่ม `[L]` สลับซูมมุมกล้องจับตัวละคร 3 ระดับ (ปกติ → ซูมเล็กน้อย → ซูมใกล้)
- **คีย์ลัด `[L]` & ปุ่ม `🔍 กล้อง [L]` บน HUD ([app/game/page.js](app/game/page.js), [boss-lifelines-and-prologue.js](public/js/boss-lifelines-and-prologue.js)):**
  - **กด `L` ครั้งที่ 1 — ซูมเข้าไปเล็กน้อย (`1.28x`) จับตัวละคร**
  - **กด `L` ครั้งที่ 2 — ซูมใกล้ตัวละคร (`1.62x`)**
  - **กด `L` ครั้งที่ 3 — มุมกล้องปกติ (`1.0x`)**
  - เพิ่ม `_getEffectiveCameraTransform()` เพื่อซูมแบบลื่นไหลตามตัวละครผู้เล่น พร้อมคำนวณขอบจำกัด `[480 / zoom, 960 - 480 / zoom]` และ `[270 / zoom, 540 - 270 / zoom]` ไม่ให้เห็นขอบดำนอกแผนที่ คงความคมพิกเซลด้วย `imageSmoothingEnabled = false`
  - ซิงก์พิกัดป้ายชื่อลอยบนหัวใน `updateFloatingTags()` ให้เลื่อนตามตำแหน่งตัวละครที่ซูมอยู่จริง และคลายกล้องกลับ `1.0x` ชั่วคราวในโหมดสู้บอส/แผนที่ ก่อนคืนค่าซูมให้อัตโนมัติเมื่อกลับมาเดินเล่น อัปเดตตัวโหลดเป็น `?v=2.8.5` โดยคง [public/js/main.js](public/js/main.js) (`590,508` ไบต์) ไว้เดิม
- **Backup Snapshot:** `_backup/versions/v2.8.5-keyl-3level-player-camera-zoom/`

## [v2.8.4] - 2026-11-30
### 🎬 ระบบกดปุ่ม `[P]` สลับมุมมองหน้าจอ 3 โหมด (ปกติ → ซ่อนเมนูรอบจอ → โหมดภาพยนตร์)
- **คีย์ลัด `[P]` & ปุ่ม `🎬 มุมมอง [P]` บน HUD ([app/game/page.js](app/game/page.js), [style.css](public/css/style.css), [boss-lifelines-and-prologue.js](public/js/boss-lifelines-and-prologue.js)):**
  - **กด `P` ครั้งที่ 1 (ซ่อน GUI รอบจอ — `body.hud-view-hidden`):** ซ่อน `#hud-top`, `#hud-bottom-right` และ `#admin-quick-bar` แบบนุ่มนวลเพื่อให้เห็นฉากเกมเต็มตา
  - **กด `P` ครั้งที่ 2 (โหมดภาพยนตร์ — `body.hud-view-cinematic`):** ซ่อนเมนูรอบจอพร้อมเลื่อนแถบขอบดำบน-ล่าง `#cinematic-letterbox-overlay` (`#cinema-bar-top` / `#cinema-bar-bottom`) เข้ามาเป็นสัดส่วนภาพยนตร์ (อยู่เหนือฉากหลังแต่ไม่บังกล่องบทสนทนาหรือหน้าต่างควิซ)
  - **กด `P` ครั้งที่ 3 (ปกติ):** กลับมาแสดงเมนูและ GUI รอบจอตามปกติ พร้อมแถบแจ้งโหมดชั่วคราว `#hud-view-mode-toast` ที่จางหายอัตโนมัติใน `1.45` วินาที
  - ป้องกันไม่ให้ชนขณะพิมพ์ชื่อตัวละครหรืออยู่หน้าเมนูหลัก พร้อมคืนค่าโหมดปกติอัตโนมัติเมื่อกลับหน้าเมนูหลักและอัปเดตตัวโหลดเป็น `?v=2.8.4` โดยคง [public/js/main.js](public/js/main.js) (`590,508` ไบต์) ไว้เดิม
- **Backup Snapshot:** `_backup/versions/v2.8.4-keyp-3mode-hud-and-cinema-letterbox/`

## [v2.8.3] - 2026-11-30
### 🔍 ขยายขนาด UI แถบตัวช่วยขวามือ & กล่องคำอธิบายคำใบ้ปราชญ์ (กลางจอและล่างจอ)
- **ขยายแผงตัวช่วยขวามือ `.boss-lifelines-dock` ([style.css](public/css/style.css)):**
  - ขยายความกว้างเป็น `clamp(270px, 21.5vw, 356px)`, เพิ่มระยะห่างและกรอบ `padding: 20px 18px`, ปรับปุ่ม `.boss-lifeline-btn` ให้สูงเด่นชัด `min-height: 54px` (`font-size` `15.5–18.5px` คูณ `--game-font-scale`), ขยายหัวข้อและป้ายสถานะรีชาร์จสกิลพร้อมกฎกันชนหน้าจอแล็ปท็อป (`1121px–1580px`)
- **ขยายกล่องคำใบ้ปราชญ์ `#boss-lifeline-hint-box` ทั้งตอนขึ้นกลางจอและตอนย้ายลงล่างจอ ([style.css](public/css/style.css), [boss-lifelines-and-prologue.js](public/js/boss-lifelines-and-prologue.js)):**
  - ตอนขึ้นกลางจอ (`.hint-stage-center`): ขยายความกว้างสูงสุด `860px`, `padding: 26px 34px`, ตัวอักษร `19–23px` อ่านสบายตา พร้อมเส้นแบ่งหัวข้อด้านบน
  - ตอนย้ายลงล่างจอ (`.hint-stage-docked-bottom`): ขยายเต็มความกว้างเท่ากล่องคำถาม (`920px`), `scale(1)` ไม่ย่อตัว, `padding: 16px 26px`, ตัวอักษร `16.5–20px` คูณ `--game-font-scale` และยก `.boss-arena-hud` จาก `19vh` เป็น `15vh` เพื่อเพิ่มช่องว่างด้านล่าง อัปเดตตัวโหลดเป็น `?v=2.8.3` โดยคง [public/js/main.js](public/js/main.js) (`590,508` ไบต์) ไว้เดิม
- **Backup Snapshot:** `_backup/versions/v2.8.3-larger-lifeline-dock-and-hint-ui/`

## [v2.8.2] - 2026-11-30
### 🛠️ แก้ปุ่มตัวช่วยกดไม่ได้ (Pointer Events) & แก้อิโมจิตัวละครซ้อนทะลุกรอบบทสนทนา
- **แก้ปุ่มตัวช่วยสู้บอสกดคลิกไม่ได้ ([style.css](public/css/style.css), [boss-lifelines-and-prologue.js](public/js/boss-lifelines-and-prologue.js)):**
  - เพิ่ม `pointer-events: auto !important` ให้ `.boss-lifelines-dock`, `.boss-lifeline-btn`, `.boss-hint-spotlight` และ `.boss-lifeline-hint-box` เพื่อไม่ให้รับค่า `pointer-events: none` จาก `#modal-boss-quiz.modal-backdrop` และ `#ui-layer`
  - เพิ่ม `initReliabilityHandlers()` ป้องกันล่วงหน้าใน `_syncLifelinesUi()` และ `loadQuestion()` เพื่อรับประกันว่าสกิลกดใช้ได้ทันทีในทุกโหมด (รวมถึงช่วง Pre-Test เปิดบท 1–4) และตั้ง `.boss-nameplate .boss-combo-badge { position: static; }`
- **แก้อิโมจิของตัวละครในกรอบบทสนทนาให้เหลือเพียง 1 อันพอดีกรอบ ([boss-lifelines-and-prologue.js](public/js/boss-lifelines-and-prologue.js), [style.css](public/css/style.css), [app/game/page.js](app/game/page.js)):**
  - เพิ่ม `normalizeSinglePortraitIcon()` ครอบ `proto.openDialogue()` เพื่อตัดอิโมจิผสมแบบ ZWJ และบังคับแสดงเฉพาะกราฟีมแรก 1 ตัวเท่านั้นใน `#dialogue-portrait-icon` และเปลี่ยนอิโมจิตัวละครในฉากเปิดบทเป็น `🧑` เดี่ยว พร้อมเอาอิโมจิซ้ำหน้าป้ายชื่อผู้เล่นออก
  - เพิ่ม `overflow: hidden; line-height: 1; white-space: nowrap; text-align: center;` บน `.dialogue-portrait-wrapper` และอัปเดตตัวโหลดเป็น `?v=2.8.2` โดยคง [public/js/main.js](public/js/main.js) (`590,508` ไบต์) และ [public/js/reliability-upgrade.js](public/js/reliability-upgrade.js) (`?v=2.7.5`) ไว้เดิม
- **Backup Snapshot:** `_backup/versions/v2.8.2-fix-lifeline-pointer-events-and-single-emoji/`

## [v2.8.1] - 2026-11-30
### 🌧️ เวลาและสภาพอากาศโลกทำงานต่อเนื่อง + ย้ายปุ่มตัวช่วยไปมุมขวา + คำใบ้หยุดเวลากลางจอแล้วย้ายลงล่าง + รีสกิลเมื่อตอบถูก 2 ข้อติด
- **ไม่หยุดเวลาสภาพอากาศและแอนิเมชันรอบข้าง ([boss-lifelines-and-prologue.js](public/js/boss-lifelines-and-prologue.js)):**
  - เพิ่ม `_tickAmbientWorld()` ใน `proto.update` ให้ฝนกรด ละอองสปอร์ ประกายพายุ น้ำกระเซ็นบนพื้น แอนิเมชันยืนนิ่ง และอนุภาคในฉากทำงานต่อเนื่องแม้ขณะอยู่ระหว่างสู้บอส (`BOSS_QUIZ`), บทพูด (`DIALOGUE`), คัดซีน (`CUTSCENE`, `PROLOGUE_CUTSCENE`), มินิเกม หรือหน้าท้าดวลรอบสอง โดยไม่ทบซ้ำในโหมด `PLAYING`
- **ย้ายแถบตัวช่วยสู้บอสไปพื้นที่โล่งขวามือ ([app/game/page.js](app/game/page.js), [style.css](public/css/style.css)):**
  - แยก `#boss-lifelines-bar` (`.boss-lifelines-dock`) ออกมานอกกล่องคำถามตรงกลางไปวางทางขวาจอพร้อมป้ายสถานะรีชาร์จสกิล `#boss-lifeline-recharge-status` และปรับเลย์เอาต์รองรับจอขนาดเล็ก (`@media (max-width: 1120px)`)
- **ระบบคำใบ้ปราชญ์แบบหยุดเวลาชั่วคราว → ขึ้นกลางจอ → ย้ายลงล่างจอ → เดินเวลาต่อ:**
  - เมื่อกด `💡 คำใบ้ปราชญ์` ระบบจะเรียก `pauseQuizTimer()` หยุดนาฬิกาจับเวลาตอบคำถามทันที เปิดแสงเน้น `#boss-hint-spotlight` และโชว์คำใบ้เด่นกลางจอ (`.hint-stage-center`) จากนั้นค่อยๆ เลื่อนลงไปประจำในพื้นที่โล่งด้านล่าง (`.hint-stage-docked-bottom`) และเรียก `resumeQuizTimer()` ให้เวลาตอบคำถามเดินต่อจากมิลลิวินาทีเดิม (คลิกที่กล่องคำใบ้เพื่อย้ายลงล่างทันทีได้)
- **รีชาร์จสกิลตัวช่วยเมื่อตอบถูก 2 ข้อต่อเนื่อง (`50/50` & `คำใบ้ปราชญ์`):**
  - สกิลตัวช่วยที่ถูกใช้แล้วจะนับสตรีคตอบถูกต่อเนื่อง (`0/2` → `1/2` → `2/2` และรีเป็น `0/2` หากตอบผิดหรือหมดเวลา) เมื่อตอบถูกครบ 2 ข้อติดกันทั้ง `50/50` และ `คำใบ้ปราชญ์` จะรีกลับมาพร้อมใช้งานใหม่ทันที พร้อมเอฟเฟกต์แจ้งเตือนและคง [public/js/main.js](public/js/main.js) (`590,508` ไบต์) และ [public/js/reliability-upgrade.js](public/js/reliability-upgrade.js) (`?v=2.7.5`) ไว้เดิม
- **Backup Snapshot:** `_backup/versions/v2.8.1-live-weather-right-lifelines-pause-hint-recharge/`

## [v2.8.0] - 2026-11-30
### ⚔️ แพ็ก 1 (ตัวช่วยบอส 50/50 + คำใบ้ปราชญ์ + Combat Juice) & แพ็ก 4 (คัดซีนเปิดบท Pre-Test บอส 1–4 + สกิลบอส + ซูมกล้องฟื้นตัว + ข้ามบทอัตโนมัติ)
- **แพ็ก 1 — ระบบต่อสู้บอส ([boss-lifelines-and-prologue.js](public/js/boss-lifelines-and-prologue.js), [app/game/page.js](app/game/page.js), [style.css](public/css/style.css)):**
  - เพิ่มตัวช่วย 2 อย่างต่อศึก (`✂️ ตัดช้อยส์ 50/50` ตัดตัวลวง 2 ข้อ และ `💡 คำใบ้ปราชญ์` ใบ้หลักคิดครบทั้ง 40 ข้อของบทที่ 1–4 โดย **ไม่ใส่เกราะแห่งความขยัน** ตามคำสั่งผู้ใช้)
  - เพิ่มคอมโบตอบถูกต่อเนื่อง (`🔥 COMBO x2/x3+`), `Hit-Stop`, เส้นฟัน, เลขดาเมจเด้ง และสรุปหัวข้อที่พลาด (`#boss-rematch-mistakes`) ในหน้าต่างท้าดวลแก้ตัว
  - เพิ่มชุดข้อสอบบอสสมบูรณ์ **บทที่ 3 (`CH3_BOSS_QUESTIONS`, 10 ข้อ ฤดูกาลและน้ำ) และบทที่ 4 (`CH4_BOSS_QUESTIONS`, 10 ข้อ วินิจฉัยธาตุและ IPM)** ที่ผ่านเกณฑ์ `Engine.auditBossQuestionSet()` ครบทุกข้อ
- **แพ็ก 4 — เนื้อเรื่องเปิดบท Pre-Test & วัดผลสัมฤทธิ์ (`startChapterProloguePreTest`, `playMultiSpeakerDialogue`, `toggleAssessmentModal`):**
  - หลังสร้างตัวละครเสร็จ (บท 1) และก่อนเข้าบทถัดไป (บท 2–4): เฟดดำ → ตัวเราเดินเข้าห้องบอสมืด → สนทนาท้าประลอง 2 ฝั่ง (ตัวเรา ↔ บอส) → สู้ควิซ Pre-Test 10 ข้อ
  - **กรณีแพ้ Pre-Test:** บอสใช้ท่าสกิลไม้ตายเต็มจอ (`boss_skill`) พร้อมแรงสั่น/อนุภาค → เฟดดำ → วาร์ปส่งกลับด่านแรกของบทนั้น → เฟดสว่างพร้อมกล้องซูมจับตัวละครแล้วค่อยๆ เฟดออกสู่ปกติ (`wakeup_zoom`) → บทพูดปลุกใจของตัวเรา → ขึ้นแถบชื่อบท (`บทที่ 1`–`4`) เปิดให้เล่น
  - **กรณีชนะ Pre-Test:** บอสชื่นชมฝีมือแล้วหลบหนี → ปลดล็อกบทนั้นและพุ่งข้ามไปเปิดฉากห้องบอสบทถัดไปอย่างรวดเร็ว (หรือจบเกมสำหรับบท 4)
  - เพิ่มปุ่ม `📊 ผลวัดความรู้` (`#modal-assessment-report`) แสดงตาราง Pre-Test vs Post-Test & พัฒนาการ `+X%` และปุ่มเทสฉากเปิดบท `🎬 เปิดบทที่ 1–4` ใน `#modal-boss-test` โดยคง [public/js/main.js](public/js/main.js) (`590,508` ไบต์) ไว้ครบถ้วน
- **Backup Snapshot:** `_backup/versions/v2.8.0-pack1-lifelines-and-pack4-story-prologue/`

## [v2.7.5] - 2026-11-23
### 🌑 บังคับรีเซ็ตด่านแรกทุกกรณีเมื่อแพ้บอส & ฉากเฟดดำเต็มจอ ("อ่อนหัด..." -> "เริ่มเล่นใหม่")
- **อัปเดตกฎถาวรใน [AGENTS.md](AGENTS.md):** ไม่ว่าจะแพ้บอสตอนไหนอย่างไร ต้องรีเซ็ตกลับด่านแรกของบทนั้นเสมอ (ไม่มีปุ่มแก้ตัวฟรีหน้าห้องบอส) — ทางรอดเดียวในรอบแรกคือรับคำท้า 5 วิ/ข้อ (ชนะก็ผ่าน แพ้หรือถอยก็กลับไปเริ่มด่านแรกของบทนั้น)
- **ฉากเฟดดำทั้งจอเมื่อไม่รับคำท้ารอบสอง (`#boss-retreat-fade-overlay`) ใน [app/game/page.js](app/game/page.js), [public/css/style.css](public/css/style.css) และ [public/js/reliability-upgrade.js](public/js/reliability-upgrade.js) (`?v=2.7.5`):**
  - เมื่อกด `🏳️ ไม่รับคำท้า (ยอมแพ้)` หน้าจอเฟดดำเต็มจอ (`.is-black`) → แสดงคำพูดเฉพาะตัวของบอสแต่ละบทกลางจอ (บท 1 `"“อ่อนหัด...”"`, บท 2 `"“อ่อนหัด... เปราะบางยิ่งกว่าใบไม้แห้ง”"`, บท 3 `"“อ่อนหัด... แค่ลมเปลี่ยนทิศก็ถอดใจแล้วหรือ?”"`, บท 4 `"“อ่อนหัด... ช่างน่าผิดหวังเกินคำบรรยาย”"` ปลอดคำหยาบ 100%) → จางหาย → ขึ้นปุ่ม **`🔄 เริ่มเล่นใหม่`** (`#btn-retreat-restart-chapter`) เพื่อรีเซ็ตความคืบหน้าของบทและพากลับไปเริ่มต้นที่ด่านแรก (`holy_chapel` / `ch2_stage_1` / `ch3_stage_1` / `ch4_stage_1`)
  - ดัก `#btn-gameover-retry`, `showGameOverScreen` และ `loadRoom` ให้รีเซ็ตกลับด่านแรกของบทเช่นเดียวกัน โดยคง [public/js/main.js](public/js/main.js) (`590,508` ไบต์) ไว้ครบถ้วน พร้อมเปิดเซิร์ฟเวอร์ `npm run dev` บน `http://localhost:3000`
- **Backup Snapshot:** `_backup/versions/v2.7.5-boss-no-escape-blackfade-retreat/`

## [v2.7.4] - 2026-11-23
### 🔥 ระบบแก้ตัวบอส 5 วินาที & บทเทศน์ไร้คำหยาบส่งกลับต้นบท (มาตรฐานบอสทุกบท)
- **บันทึกมาตรฐานถาวรใน [AGENTS.md](AGENTS.md) (`Boss Defeat Rematch & Reset Standard`)** เป็นระบบพื้นฐานของบอสทุกบท (บทที่ 1, 2, 3, 4 และบทในอนาคต)
- **เพิ่มหน้าต่างท้าดวลรอบแก้ตัว `#modal-boss-rematch` ใน [app/game/page.js](app/game/page.js) และอัปเดตตัวโหลดสคริปต์เป็น `?v=2.7.4`:**
  - แพ้บอสรอบแรก (`0–5/10` ในเวลา 20 วิ/ข้อ) → บอสเยาะเย้ยแล้วสวนถามท้าทายทันที ให้เลือก **`🔥 รับคำท้า! สู้รอบสองเดี๋ยวนี้ (5 วิ/ข้อ)`** หรือ **`🏳️ ถอยไปทบทวนก่อน`**
- **เพิ่ม `BOSS_REMATCH_PROFILES`, `handleBossDefeatFlow`, `showBossRematchOffer`, `acceptBossRematch`, `declineBossRematch`, และ `resetChapterToStart` ใน [public/js/reliability-upgrade.js](public/js/reliability-upgrade.js):**
  - รองรับตัวจับเวลาควิซแบบยืดหยุ่น (`20 วินาที` รอบปกติ/แท่นศิลา vs **`5 วินาที/ข้อ`** ในรอบแก้ตัว พร้อมป้าย `⚡ [รอบแก้ตัว! 5 วิ/ข้อ]`)
  - หากแพ้ในรอบ 5 วินาทีซ้ำอีก บอสจะเปิด **บทเทศน์สั่งสอนยาว (`7–8` ย่อหน้า, ไร้คำหยาบ 100% แต่แทงใจดำและตรงประเด็น)** จากนั้นรีเซ็ตด่านของบทนั้น (`ch1_1..10` หรือ `ch2_1..10`) ส่งผู้เล่นกลับไปเริ่มต้นใหม่ที่ด่านแรกของบท (`holy_chapel` / `ch2_stage_1`) โดยยังคงชื่อตัวละครและชุดแต่งกายไว้ครบ (คง [public/js/main.js](public/js/main.js) เดิมที่ `590,508` ไบต์)
- **Backup Snapshot:** `_backup/versions/v2.7.4-boss-5s-rematch-and-clean-lecture-reset/`

## [v2.7.3] - 2026-11-23
### 🎯 ยกระดับข้อสอบบอสบทที่ 1 & 2 (ตัวเลือกสมดุล-ตัวลวงชวนคิด + กำหนดเป็นหลักมาตรฐานบอสทุกบท)
- **กำหนดมาตรฐานถาวรใน [AGENTS.md](AGENTS.md) (`Boss Quiz Design Standard`):**
  - ข้อสอบบอสทุกบท (บทที่ 1, 2, 3, 4 และบทในอนาคต) ต้องคุมสมดุลความยาว (`maxLen / minLen <= 1.5`, ข้อถูกยาวที่สุด `<= 3/10`, สั้นที่สุด `<= 3/10`) ห้ามใส่ `A)/B)/C)/D)` ซ้ำในข้อความ และใช้ตัวลวงแบบ Near-Miss / ถูกครึ่งเดียว / สลับเงื่อนไข / ลำดับใกล้เคียง
- **สร้างชุดข้อสอบบอสใหม่ใน [public/js/chapter2-expansion.js](public/js/chapter2-expansion.js) (`?v=2.7.3`) พร้อมเชื่อม `MASTER_DATABASE.bossQuestions` และ `startBossBattle()`:**
  - เพิ่ม `BOSS_QUIZ_DESIGN_POLICY` และ `Engine.auditBossQuestionSet(questions)` สำหรับตรวจสอบมาตรฐานอัตโนมัติ
  - **บอสบทที่ 1 (`CH1_BOSS_QUESTIONS`, 10 ข้อ):** ข้อถูกยาวที่สุดเหลือ `1/10`, สั้นที่สุด `2/10`, อัตราส่วนความยาวสูงสุด `1.33` (เดาข้อที่ยาวที่สุดได้เพียง `1/10`, สั้นที่สุด `2/10`)
  - **บอสบทที่ 2 (`CH2_BOSS_QUESTIONS`, 10 ข้อ):** ข้อถูกยาวที่สุดเหลือ `1/10`, สั้นที่สุด `2/10`, อัตราส่วนความยาวสูงสุด `1.28` (เดาข้อที่ยาวที่สุดได้เพียง `1/10`, สั้นที่สุด `2/10`) พร้อมตัวลวงแบบสลับหน้าที่ Xylem/Phloem, สลับชนิดผัก, สลับปูนขาว/กำมะถัน, ขั้นตอนที่ถูกเกือบหมดแต่ผิดเงื่อนไขสำคัญ (เช่น เก็บไว้เฉพาะกิ่งกระโดง/ไม่ขูดเมือกตอนกิ่ง/เปิดปากใบตอนแล้งจัด)
- **อัปเดตตัวโหลดสคริปต์ใน [app/game/page.js](app/game/page.js) เป็น `?v=2.7.3`** โดยคง [public/js/main.js](public/js/main.js) (`590,508` ไบต์) ไว้ตามเดิม
- **Backup Snapshot:** `_backup/versions/v2.7.3-balanced-deceptive-boss-quizzes/`

## [v2.7.2] - 2026-11-23
### ⚔️ เพิ่มปุ่มกดเทสต่อสู้บอสทันที (Quick Boss Fight Tester — กดแล้วเข้าสู้บอสที่เลือกทันที)
- **เพิ่ม UI ปุ่มเทสบอส 3 จุดใน [app/game/page.js](app/game/page.js) และ [public/js/reliability-upgrade.js](public/js/reliability-upgrade.js) (`?v=2.7.2`):**
  - **1) ปุ่ม `⚔️ เทสบอส` บน Top HUD (`#btn-open-boss-test` -> `#modal-boss-test`):** กดได้ทันทีทุกไอดี/Guest โดยไม่ต้องรอ Admin เพื่อเปิดหน้าต่างเลือกบอสทั้ง 4 ตัว (`🔥 บอส 1 ปีศาจแห่งความไม่รู้`, `🥀 บอส 2 ราชันย์เถาวัลย์ทมิฬ`, `🌪️ บอส 3 ราชันย์พายุสามฤดู (พรีวิว)`, `👹 บอส 4 ราชันย์ศัตรูพืช (พรีวิว)`) พร้อมปุ่มปิด `Esc`
  - **2) แถบ Admin Quick Test Bar (`#admin-quick-bar`):** เพิ่มปุ่มลัด 1 คลิก `🔥 สู้บอส 1`, `🥀 สู้บอส 2`, `🌪️ บอส 3`, `👹 บอส 4` (`#btn-admin-fight-boss1..4`) สำหรับวาร์ปและเปิดศึกบอสทันที
  - **3) สารบัญเนื้อเรื่อง (`#modal-story-journal`, ปุ่ม `J`):** เพิ่มการ์ด `#sj-quick-boss-test-card` ("⚔️ ทดสอบต่อสู้บอสทันที") ด้านบนสุดของสารบัญเรื่องพร้อมปุ่มครบทั้ง 4 บอส
- **ฟังก์ชัน `proto.testFightBoss(chapterNum)` & `proto.toggleBossTestModal(forceShow)` ใน [public/js/reliability-upgrade.js](public/js/reliability-upgrade.js):**
  - เคลียร์คัตซีน/มินิเกม/โมดอล/คีย์ค้างอัตโนมัติ วาร์ปเข้าห้องบอส (`boss_ruins` / `ch2_stage_10` / `ch3_stage_10` / `ch4_stage_10`) และ **เสกร่างบอสให้อัตโนมัติแม้ผู้เล่นจะเคยปราบหรือปลดล็อกบทถัดไปแล้ว** จากนั้นเปิดศึกควิซบอส 10 ข้อ (บท 1–2) หรือฉากพรีวิวบอส (บท 3–4) ทันที พร้อมเก็บล้าง Listener ครบใน `destroy()`
- **Backup Snapshot:** `_backup/versions/v2.7.2-quick-boss-fight-test-buttons/`

## [v2.7.1] - 2026-11-23
### ✅ แก้บั๊กตรวจคำตอบบอสบทที่ 2 & แท่นศิลาบทที่ 2 (`correct` / `exp`) + ปุ่มสู้บอสใหม่เมื่อแพ้
- **แก้ Schema เฉลยใน [public/js/chapter2-expansion.js](public/js/chapter2-expansion.js) (`CH2_ROOM_TRIALS` 12 ข้อ & `CH2_BOSS_QUESTIONS` 10 ข้อ):**
  - เดิมข้อสอบทั้ง 22 ข้อใช้คีย์ `ans` และ `explain` ขณะที่ระบบตรวจคำตอบ `submitAnswer()` ใน [public/js/main.js](public/js/main.js) อ่านค่าจาก `q.correct` และ `q.exp` ทำให้ `q.correct` เป็น `undefined` และตอบถูกแค่ไหนก็ถูกตัดสินว่าผิดทุกข้อ — แก้เปลี่ยนคีย์ครบทั้ง 22 ข้อให้ตรงกัน (`correct` และ `exp` โดยคงเนื้อหาและเฉลยเดิมที่ถูกต้องทั้งหมดไว้)
- **แก้ปุ่ม `ลุกขึ้นสู้ใหม่` หลังแพ้บอสบทที่ 2 และอัปเดตเวอร์ชันสคริปต์ใน [app/game/page.js](app/game/page.js) เป็น `?v=2.7.1`:**
  - เพิ่มตัวดัก `showGameOverScreen` / `loadRoom` ใน [public/js/chapter2-expansion.js](public/js/chapter2-expansion.js) ให้เปลี่ยนคำเยาะเย้ยเป็นราชันย์เถาวัลย์ทมิฬและพากลับไปแก้ตัวที่ `ch2_stage_10` แทนการเด้งกลับไปบอสบทที่ 1 (`boss_ruins`)
- **Backup Snapshot:** `_backup/versions/v2.7.1-fix-ch2-boss-and-altar-quiz-grading/`

## [v2.7.0] - 2026-11-23
### 🎨 ยกระดับครบวงจร 6 เฟส: ฉากหลัง Pixel Art, บอสใหม่ 4 ตัว, ท่าโต้ตอบ, Cutscene ใช้ซ้ำได้ & ความเสถียร
- **เฟส 1 — ฉากหลังและสภาพแวดล้อม Pixel Art แท้ (`480×270 → 2×` integer, แคช ≤ 8 ชั้น) ใน [public/js/art-backgrounds-upgrade.js](public/js/art-backgrounds-upgrade.js):**
  - แทนที่แถบ Gradient/วงกลมเดิมด้วย Pixel Art เรือนกระจกกระจกโค้ง/คานเหล็ก/ชั้นต้นกล้า, ซากปรักหักพังหินแตก, ท่อระบายน้ำ, สุสานคบเพลิง, หุบเขาหญ้าแฝก, เกาะลอยฟ้า, วิหารจันทรา, ลานลาวาแดนล่มสลาย, ป่าพฤกษาต้องสาปบทที่ 2, 3 โซนฤดูกาลบทที่ 3 (แล้ง/มรสุม/เหมันต์/แกนเวลา) และรังแมลงศัตรูพืชบทที่ 4 พร้อม Parallax แนวนอนแบบสมูท
- **เฟส 2 — รีดีไซน์บอสทั้ง 4 ตัวเป็น Pixel Art ละเอียด (`112×140 → 2×`) ใน [public/js/boss-art-upgrade.js](public/js/boss-art-upgrade.js):**
  - วาดบอสใหม่ทั้ง 4 ตัว (`drawDemonSprite`, `drawFloraArchfiendSprite`, `drawSeasonArchfiendSprite`, `drawOverlordFinalBossSprite`) แยกซิลลูเอต/วัสดุ/เกราะ/ปีก/เขี้ยว/ตา พร้อมเฟรม `idle`, `run`, `hit`, `cast`, `defeat` (สวยชัดแม้ปิดอนุภาค และจำกัดแคช ≤ 48 เฟรม)
- **เฟส 3 — ท่าโต้ตอบตัวละคร (`interact`) ใน [public/js/graphics-upgrade.js](public/js/graphics-upgrade.js):**
  - เพิ่มท่า `"interact"` ใน `getCharacterPose`, `resolveAnimState`, `update` และ `handleInteraction` โดยใช้จุดอ้างอิงและชุดแต่งตัวร่วมกับเกมเพลย์และห้องแต่งตัว
- **เฟส 4 — ระบบ Cutscene แบบใช้ซ้ำได้ใน [public/js/cutscene-engine.js](public/js/cutscene-engine.js) และ [public/css/style.css](public/css/style.css):**
  - สร้าง `CutsceneDirector` (`preparing`/`playing`/`finishing`/`completed`/`skipped`/`cancelled`) ต่อเข้า `gameLoop` เดิม พร้อมตัดแบ่งคำพิมพ์ภาษาไทยทีละกลุ่มพยางค์ไม่ฉีกสระ-วรรณยุกต์ (`Intl.Segmenter`), 3 ฉากจริง (`ch1_intro`, `ch1_boss_intro`, `ch1_boss_victory`), ปุ่ม `⏭️ ข้ามฉาก [Esc]`, ปุ่มดูย้อนหลังไม่เปลี่ยนความคืบหน้า (`Replay`) ใน Story Journal และรองรับเซฟเก่าโดยอัตโนมัติ (`cutscenesSeen`)
- **เฟส 5 — Input, Modal, Wall-Clock Quiz 20 วิ & Cleanup ใน [public/js/reliability-upgrade.js](public/js/reliability-upgrade.js) และ [public/css/style.css](public/css/style.css):**
  - นาฬิกาควิซ 20 วินาทีอิงเวลาจริง (`performance.now()`) + โทเคนกันตอบ/ข้ามข้อซ้อน, ปิด Modal ถูกชั้นด้วย `Esc`, กันคีย์ลัดรั่ว, ดีเบานซ์ `[E]` 160ms, ล้างปุ่มค้างเมื่อพับแท็บ (`visibilitychange`), `:focus-visible`, `@media (prefers-reduced-motion: reduce)` และล้าง Listener/Timer/Cache ครบใน `destroy()`
- **เฟส 6 — เชื่อมโหลด 7 โมดูลใน [app/game/page.js](app/game/page.js) (`?v=2.7.0`)** โดยคง [public/js/main.js](public/js/main.js) (`590,508` ไบต์) และเนื้อหาคำถาม-คำตอบเดิมไว้ 100%
- **Backup Snapshot:** `_backup/versions/v2.7.0-complete-pixel-art-bosses-cutscenes-reliability/`

## [v2.6.3] - 2026-11-23
### 🔍 ขยายหน้าจอสรุปผลผ่านด่าน & ระบบปรับขนาดตัวอักษร-GUI 4 ระดับ (85% / 100% / 120% / 138%)
- **ปุ่มขยายหน้าจอสรุปผลผ่านด่าน (`#modal-minigame-result`) ใน [app/game/page.js](app/game/page.js), [public/js/graphics-upgrade.js](public/js/graphics-upgrade.js) และ [public/css/style.css](public/css/style.css):**
  - เพิ่มปุ่ม `⛶ ขยายจอ` / `🗗 ย่อจอ` (`#btn-expand-mg-result`) บนมุมขวาบนของการ์ดสรุปผลผ่านด่าน พร้อมรองรับคีย์ลัด `F` และซิงก์ค่ากับมินิเกมบทที่ 1–2 (`hf_minigame_expanded`) ผ่าน `showMinigameResult()` โดยอัตโนมัติ (ขยายใหญ่สูงสุด `960px` ตัวอักษรคมชัดอ่านง่าย)
- **แก้ไขระบบขยาย-ย่อขนาดตัวอักษรและ GUI ครบทั้งเกม (`เล็ก 85% / ปกติ 100% / ใหญ่ 120% / ใหญ่พิเศษ 138%`):**
  - เพิ่มตัวเลือก `เล็ก (85%)` (`data-scale="small"`) และแถบแสดงตัวอย่างขนาดสด (`#settings-font-preview`) ในหน้าตั้งค่า [app/game/page.js](app/game/page.js) พร้อมเติมเครื่องหมายปิด `✕` บนปุ่มปิดหน้าต่างที่เคยว่างในโมดอลตั้งค่า, ช่องเซฟ, ยืนยันลบ, การ์ดความรู้, แท่นศิลา และบันทึกปัญญา
  - ครอบ `proto.applySettings` ใน [public/js/graphics-upgrade.js](public/js/graphics-upgrade.js) ด้วย `FONT_SCALE_PRESETS` ล้างคลาสเก่าครบทั้ง 4 คลาส (`font-scale-small..xlarge`), อัปเดต `--game-font-scale`, `--game-ui-scale` และซิงก์ป้ายตัวอย่างทันที รวมถึงตั้งค่า `?v=2.6.3`
  - เขียน CSS Scaling ครอบคลุมทุกหน้าต่าง GUI ใน [public/css/style.css](public/css/style.css) (ตั้งค่า, HUD บน-ล่าง, Quest Tracker, ป้ายแจ้งเตือน/Toast, ชื่อลอย/Prompt `[E]`, เมนูหลัก, บทสนทนา, การ์ดความรู้ `.kc-*`, สรุปผลผ่านด่าน, มินิเกมบทที่ 1–2 ทั้งโหมดปกติและขยาย, ควิซสู้บอส, แท่นศิลา, บันทึกปัญญา `[B]`, บันทึกเนื้อเรื่อง, ช่องเซฟ, แต่งตัวละคร, ถ้วยรางวัล และ Game Over) โดยไม่บิดเบือนสัดส่วนและพิกัดคลิกบน `#gameCanvas`
- **Backup Snapshot:** `_backup/versions/v2.6.3-result-expand-and-font-gui-scaling/`

## [v2.6.2] - 2026-11-23
### 🔍 คมชัดระดับ HiDPI & ตัวอักษรไทยอ่านง่ายเมื่อขยายหน้าจอมินิเกม (บทที่ 1 & บทที่ 2)
- **แก้ไข Canvas เบลอเมื่อขยายหน้าจอใน [public/js/chapter2-expansion.js](public/js/chapter2-expansion.js) และ [public/js/graphics-upgrade.js](public/js/graphics-upgrade.js):**
  - เพิ่ม `syncCh2HiDPICanvas` (`680×260` logical) และ `syncMinigameHiDPI` (`640×185` logical สำหรับบทที่ 1) ปรับขนาด backing resolution ตามขนาดจอที่ขยายจริง × `devicePixelRatio` (สูงสุด `3.5×` เช่น `1920×555` / `2040×780`) พร้อม `ctx.setTransform(...)` และรีเซ็ตเมทริกซ์ใน `finally` ทุกเฟรม โดยคงโหมดไม่ขยายไว้คมชัดตามปกติและรีวาดทันทีเมื่อกดขยาย/ย่อ (`setMinigameExpanded`)
  - ปรับการคำนวณพิกัดคลิกบน Canvas (`handleCh2CanvasClick`) ให้อิงขนาดเชิงตรรกะ `680×260` เสมอ ทำให้จุดคลิก Hitbox ตรงตำแหน่งแม่นยำ 100% แม้ความละเอียดภายใน Canvas ขยายเป็น `2040×780`
  - ปรับฟอนต์ป้ายคำอธิบาย Canvas (`drawTag`) เป็น `Prompt / Kanit` น้ำหนัก `600` (`effSize >= 10.5px`) และเปลี่ยนอิโมจิ `🪵` (ที่แสดงเป็นสี่เหลี่ยม `□` บน Windows 10 ในด่าน `2-1` และ `2-6`) เป็น `🌳` และ `🎋` พร้อมป้าย `กำลังเลือก:` ภาษาไทยเต็ม
- **ปรับความคมชัดฟอนต์หน้าต่างขยาย & Cache-Bust ใน [public/css/style.css](public/css/style.css) และ [app/game/page.js](app/game/page.js):**
  - เปิด `image-rendering: auto` บน `#ch1-mg-canvas` และ `#ch2-mg-canvas`, เพิ่มความคมชัดเฉพาะ `.mg-expanded` ด้วยฟอนต์ `"Prompt", "Kanit", sans-serif`, ขนาดตัวอักษร `15px–18px` และลบเงาตัวอักษรซ้อนบนหัวเรื่อง (`.ribbon-text`) โดยไม่กระทบโหมดปกติ และอัปเดต query เป็น `?v=2.6.2`
- **Backup Snapshot:** `_backup/versions/v2.6.2-hidpi-crisp-expanded-minigames/`

## [v2.6.1] - 2026-11-23
### ⛶ เพิ่มปุ่มขยายหน้าจอมินิเกมเกือบเต็มจอครบทุกด่าน (บทที่ 1 & บทที่ 2)
- **ปรับ [app/game/page.js](app/game/page.js), [public/js/graphics-upgrade.js](public/js/graphics-upgrade.js), [public/js/chapter2-expansion.js](public/js/chapter2-expansion.js), [public/css/style.css](public/css/style.css):**
  - เพิ่มปุ่ม `⛶ ขยายจอ` / `🗗 ย่อจอ` (`#btn-expand-ch1-mg`, `#btn-expand-ch2-mg`) และคีย์ลัด `F` ใช้งานได้ทั้งมินิเกมบทที่ 1 (10 ด่าน) และบทที่ 2 (10 ด่าน) พร้อมจดจำค่าใน `localStorage` (`hf_minigame_expanded`) และแสดงเครื่องหมายปิด `✕` บนหัวหน้าต่างชัดเจน
  - จัดสัดส่วนหน้าต่างขยายแบบ `min(95vw, 1480px) × min(92vh, 880px)` โดยล็อคอัตราส่วนแคนวาส (`aspect-ratio: 640/185` และ `680/260`) ให้จุดคลิก Hitbox บน Canvas ตรง 100% ไม่เพี้ยนและไม่บังปุ่มล่าง (รวมทั้งปรับปุ่ม `🔄 เริ่มด่านใหม่` ให้อยู่บรรทัดเดียวและอัปเดตเวอร์ชันสคริปต์เป็น `?v=2.6.1`)
- **Backup Snapshot:** `_backup/versions/v2.6.1-minigame-expand-fullscreen/`

## [v2.6.0] - 2026-11-23
### 🌿 สร้างบทที่ 2 (เกาะพืชพรรณ) ครบสมบูรณ์: มินิเกม Canvas ใหม่ 10 ด่าน, แท่นศิลา 6 แห่ง & ศึกบอสบทที่ 2 (10 ข้อ)
- **โมดูลใหม่ [public/js/chapter2-expansion.js](public/js/chapter2-expansion.js) + [app/game/page.js](app/game/page.js) & [public/css/style.css](public/css/style.css):**
  - ออกแบบเนื้อหาแบบปูพื้นไล่ระดับ **ป.4 – ป.6 → ม.ต้น → ม.6 / ปวช.3** อ้างอิงหลักวิชาการ สสวท., กรมส่งเสริมการเกษตร (DOAE), กรมป่าไม้, สารานุกรมไทยฯ และ ม.เกษตรศาสตร์ พร้อม **10 Interactive Canvas Minigames ใหม่ทั้งหมด (ไม่ซ้ำกลไกบทที่ 1)** คลิกโต้ตอบบนหน้าจอ `680×260` ได้โดยตรง:
    - `2-1` ประกอบร่างต้นไม้ 5 อวัยวะ (ราก ลำต้น ใบ ดอก ผล)
    - `2-2` จัดแปลงผัก 3 ประเภท (กินใบ/กินผล/กินหัว) พร้อมเช็คระยะปลูกไม่ให้แน่นอับชื้น
    - `2-3` ย้ายกระถางรับแสงแดด (แดดจัด/แดดรำไร) + กางสแลน 50% กันแดดเที่ยง
    - `2-4` สวิตช์ท่อลำเลียงน้ำ `Xylem` (ขึ้นทางเดียว) และอาหาร `Phloem` (ขึ้น-ลง) พร้อมหยดน้ำและพลังงานวิ่งจริง
    - `2-5` จังหวะเปิด-ปิดปากใบ (`Stomata`) ตามกลางวัน/ลมแล้ง/กลางคืน เพื่อปรุงอาหาร 100% โดยรักษาความชื้น ≥ 50%
    - `2-6` ช่างต่อค้างไม้ไผ่ทรงตัว A ให้เถาแตงกวาพันมือเกาะไต่รับแสงเหนือดินแฉะ
    - `2-7` พู่กันผสมเกสร (`Hand Pollination`) ป้ายเรณูจากเกสรตัวผู้สู่ 4 ดอกตัวเมีย (หลบละอองฝน)
    - `2-8` กรรไกรตัดแต่งกิ่งไม้ผล 4 กิ่งเสีย (กิ่งแห้ง/โรค/กระโดง/ไขว้) + เด็ดยอดอ่อนเปิดแสง
    - `2-9` เวิร์กช็อปตอนกิ่งมะนาว 4 ขั้นตอน (ควั่น→ขูดเมือก→หุ้มขุยมะพร้าว→มัดเชือกจนรากงอก) + จับคู่วิธีขยายพันธุ์ 3 โจทย์
    - `2-10` กู้ชีพมหาพฤกษาจาก 5 วิกฤตต่อเนื่องก่อนเจอบอส (สรุปทบทวนครบ 10 ด่าน)
  - ปรับชื่อด่าน NPC ทั้ง 10 คน, วางโต๊ะวิจัย `minigame_ch2_1`–`10`, เพิ่ม **ข้อสอบแท่นศิลา 6 แท่นเฉพาะบทที่ 2**, **ศึกบอสจริง 'ราชันย์เถาวัลย์ทมิฬ' (10 ข้อ จับเวลา 20 วิ/ข้อ, ผ่านที่ ≥ 6/10)** เพื่อปลดล็อกประตูสู่บทที่ 3, ซิงก์ [public/js/graphics-upgrade.js](public/js/graphics-upgrade.js) บันทึกปัญญา (`B`) บทที่ 2 และบันทึกความคืบหน้าลง Save Slot (คง [public/js/main.js](public/js/main.js) เดิม `590,508` ไบต์ ไม่ถูกแก้ไข)
- **Backup Snapshot:** `_backup/versions/v2.6.0-chapter2-10-minigames-and-boss/`

## [v2.5.0] - 2026-11-23
### 📖 บันทึกปัญญาแยกตามบท (Chapter-Aware Sky Codex เมื่อกด B / ปุ่มบันทึกปัญญา)
- **ปรับ [public/js/graphics-upgrade.js](public/js/graphics-upgrade.js) & [app/game/page.js](app/game/page.js) & [public/css/style.css](public/css/style.css):**
  - เพิ่มคลังเนื้อหา `CHAPTER_CODEX_DATA` ครบทั้ง **4 บท (บทละ 10 ด่าน รวม 40 หัวข้อ)** แยกตามบทที่ผู้เล่นกำลังยืนอยู่ (`getCurrentCodexChapter` + `renderChapterCodex` + `toggleCodex` + ซิงก์อัตโนมัติใน `loadRoom`):
    - **บทที่ 1 (เกาะเกษตรกรรมพื้นฐาน `1-1`–`1-10`):** คงเนื้อหาพื้นฐานดิน-น้ำ-ปุ๋ย-การเก็บเกี่ยวเดิมพร้อมป้าย `✅ ผ่านแล้ว` สำหรับมินิเกมที่ผ่านแล้ว
    - **บทที่ 2 (เกาะพืชพรรณ `2-1`–`2-10`):** เมล็ดและใบเลี้ยง, ระบบราก, ท่อลำเลียง Xylem/Phloem, ปากใบ/คลอโรฟิลล์, มอสส์-เฟิร์น, ดอก-เกสร, การตอบสนองต่อสิ่งเร้า, รังไข่-ผนังผล, เนื้อเยื่อเจริญ-วงปี, และบทสรุปสรีรวิทยาพืช
    - **บทที่ 3 (เกาะฤดูกาล `3-1`–`3-10`):** ความร้อนจัด-การคายน้ำ, การประหยัดน้ำ-ดินเค็ม, ไฟป่า-อินทรียวัตถุ, มรสุม-รากขาดอากาศ, น้ำหลาก, หน้าดินชะล้าง-หญ้าแฝก, น้ำค้างแข็ง, พายุลูกเห็บ-โรงเรือน, ช่วงแสง Photoperiodism-ปฏิทินปลูก, และบทสรุป 3 ฤดูกาล
    - **บทที่ 4 (เกาะแห่งศัตรูพืช `4-1`–`4-10`):** แมลงปากกัด, วงจรชีวิตหนอนกระทู้, ด้วงเจาะลำต้น, แมลงปากดูด-ราดำ, พาหะไวรัส, ไรแดง, เชื้อราโรคพืช-ไตรโคเดอร์มา, ไส้เดือนฝอย-แบคทีเรีย, การดื้อยา-IPM, และบทสรุปภูมิปัญญาทั้ง 4 เกาะ
  - ไฮไลต์การ์ดด่านที่ผู้เล่นยืนอยู่จริง (`📍 ด่านปัจจุบัน`), แยกสีธีมหน้าต่าง (`data-chapter="1..4"`), ล้างปุ่มเดินที่ค้างเมื่อเปิดหน้าต่าง และอัปเดตเวอร์ชันเป็น `?v=2.5.0` (ไม่แก้ไข [public/js/main.js](public/js/main.js) โดยตรง)
- **Backup Snapshot:** `_backup/versions/v2.5.0-chapter-aware-codex/`

## [v2.4.1] - 2026-11-16
### 🛠️ แก้บัคทรงผมเริ่มต้นค้างทับทรงผมอื่น ([public/js/graphics-upgrade.js](public/js/graphics-upgrade.js), [app/game/page.js](app/game/page.js))
- ถอดบล็อกครอบผมสั้นขอบดำ `20×7` ที่เคยวาดทับก่อนเลือกทรงผมใน `renderHairstylePixelArt` ออก และเปลี่ยนมาใช้ตัวช่วย `paintCrown` ที่วาดเส้นขอบเฉพาะด้านบน-ด้านข้าง พร้อมแยกซิลูเอตทรงผมทั้ง 24 แบบและปอยผมด้านหลัง (`Layer 1`) ให้เชื่อมเป็นทรงเดียวกันโดยไม่เหลือรอยตัดขวางหน้าผาก (อัปเดตสคริปต์เป็น `?v=2.4.1`)

## [v2.4.0] - 2026-11-16
### 🎨 รีเมคของแต่งตัวตัวละครทั้งหมด & ออกแบบไอเทมและหมวดหมู่ใหม่ (Dressing Room Remake)
- **1. รีเมคงานพิกเซลอาร์ตของแต่งตัวเดิมทั้งหมด ([public/js/graphics-upgrade.js](public/js/graphics-upgrade.js)):**
  - ปรับงานเส้นขอบเข้ม (Pixel Outlines), ไฮไลต์เงาสองระดับ, ริ้วรอยผ้า, และองค์ประกอบเคลื่อนไหวตามการก้าวเท้า/กระโดดให้ไอเทมเดิมทั้งหมด: **หมวก 14 แบบ**, **ทรงผม 20 แบบ**, **เสื้อ 5 แบบ**, **กางเกง/กระโปรง 4 แบบ** และ **ชุดคอสตูมเต็มตัว 7 ชุด** (`banana`, `kirito`, `naruto`, `luffy`, `goku`, `dino`, `cyber`)
- **2. ออกแบบหมวดหมู่ใหม่ & ไอเทมใหม่เพิ่มเติมรวม 36 ชิ้น:**
  - **หมวดใหม่ Tab 4 `🎒 อุปกรณ์ & ปีก` (`#pane-custom-gear`):**
    - **ของติดหลัง & ปีก 8 แบบ (`#grid-opt-back`):** ผ้าคลุมผู้กล้า (`hero_cape`), ไม่ใส่หลัง (`none`), ปีกเทวทูตขยับได้ (`wings_angel`), ปีกภูตพฤกษาเรืองแสง (`wings_fairy`), ปีกอสูรทมิฬ (`wings_demon`), เป้นักสำรวจ (`backpack`), ตะกร้าเมล็ดพันธุ์ (`seed_basket`), ดาบคู่ไขว้หลัง (`katana_back`)
    - **อุปกรณ์ถือในมือ 8 แบบ (`#grid-opt-tool`):** มือเปล่า (`none`), บัวรดน้ำทอง (`watering_can`), จอบทองคำ (`golden_hoe`), คทาพฤกษา (`magic_staff`), เคียวจันทรา (`harvest_scythe`), แว่นขยายวิจัย (`magnifying`), คทาทานตะวัน (`sunflower_wand`), ตะเกียงหิ่งห้อย (`spirit_lantern`)
  - **หมวดหัว & ผม เพิ่มใหม่ 10 แบบ:** หมวก/เครื่องประดับ 6 แบบ (`foxmask`, `halo`, `horns`, `sprout`, `headset`, `goggles`) รวมเป็น **20 แบบ** และทรงผม 4 แบบ (`ahoge`, `wolfcut`, `drill`, `halfup`) รวมเป็น **24 แบบ**
  - **หมวดเสื้อ & กางเกง เพิ่มใหม่ 9 แบบ:** เสื้อ 5 แบบ (`hoodie`, `haori`, `labcoat`, `royal`, `poncho`) รวมเป็น **10 แบบ** และกางเกง/กระโปรง 4 แบบ (`hakama`, `greaves`, `overall_skirt`, `joggers`) รวมเป็น **8 แบบ**
  - **หมวดคอสตูม เพิ่มใหม่ 5 ชุด:** มหาดรูอิดพงไพร (`druid`), นักเล่นแร่แปรธาตุ (`alchemist`), ซามูไรทุ่งรวงทอง (`samurai`), นักบินอวกาศ (`astronaut`), ยมทูตพฤกษา (`reaper`) รวมเป็น **12 ชุดเต็มตัว**
- **3. อัปเกรด UI ห้องแต่งตัว & ตัวควบคุมท่าทาง ([app/game/page.js](app/game/page.js), [public/css/style.css](public/css/style.css)):**
  - เพิ่มแถบเลือกท่าทางตัวอย่าง (`.custom-pose-bar`) เพื่อพรีวิวท่า **อัตโนมัติ / ยืนนิ่ง / เดิน / วิ่ง / กระโดด** บนเวทีขยาย `2.3x` พร้อมแคชที่รองรับ `backItem`/`tool` อย่างปลอดภัยกับเซฟเก่า (`hero_cape`/`none` อัตโนมัติ) และไม่แก้ไข [public/js/main.js](public/js/main.js) โดยตรง
- **Backup Snapshot:** `_backup/versions/v2.4.0-remade-customization-and-new-items/`

## [v2.3.0] - 2026-11-16
### 🎨 ยกเครื่องกราฟิก Pixel-Art, แอนิเมชัน 8 เฟรม, สภาพแวดล้อม, UI ภาษาไทย & ประสิทธิภาพการเรนเดอร์ (โดยคงเกมเพลย์ มินิเกม และกติกาบอสเดิม 100%)
- **1. โมดูลกราฟิกและแอนิเมชันแยกส่วนใหม่ ([public/js/graphics-upgrade.js](public/js/graphics-upgrade.js)) โหลดต่อจาก `main.js`:**
  - **Anime-Inspired Pixel-Art Character Renderer & 8-Frame Gait:** ยกระดับ `drawProceduralSprite` ด้วยสัดส่วนและแสงเงาแบบพิกเซลอาร์ต พร้อมโครงท่าทางแยกจริง: `Idle` (6 เฟรม หายใจ-กะพริบตา-ผ้าคลุมปลิว), `Walk` (8 เฟรม ก้าวเท้า ลงน้ำหนัก พักขา ยกตัว), `Run` (8 เฟรม โน้มตัว-ก้าวยาว), `Jump`, `Fall` และ `Land`
  - **รองรับการแต่งตัวละครครบชุด:** ทรงผม 20 แบบ, หมวก/เครื่องประดับ 14 แบบ, เสื้อ 5 แบบ, กางเกง/กระโปรง 4 แบบ, สีผิว-สีผม-สีเสื้อจาก Color Wheel และชุดคอสตูมเต็มตัวทั้ง 7 ชุด (`banana`, `kirito`, `naruto`, `luffy`, `goku`, `dino`, `cyber`)
  - **ห้องแต่งตัวโฉมใหม่ (`drawCustomizationScene`):** เวทีเรือนกระจกไม้ยามค่ำคืน ขยายตัวละคร `2.2x` พร้อมสลับแสดงท่ายืน `Idle` ↔ เดิน `Walk` อัตโนมัติระหว่างแต่งตัว
  - **Offscreen Sprite & Backdrop Caching:** แคชเฟรมสไปรต์บน Offscreen Canvas `128×160` (`_spriteCache` จำกัดไม่เกิน 180 รายการ), แคชชั้นแสง/บรรยากาศ 960×540 (`_bgStaticCache` จำกัดไม่เกิน 6 ห้อง), Viewport Culling วัตถุนอกจอ และป้องกันการทับซ้อนของ `requestAnimationFrame` ด้วย `_loopToken`, จำกัด `dt <= 50ms`, เคลียร์ปุ่มค้างเมื่อเปิด Modal และสั่งหยุดเพลง BGM + ล้างแคชใน `destroy()`
- **2. อัปเกรดฉาก พื้นดิน และจุดโต้ตอบในแผนที่ (`drawThematicGround`, `drawFloatingIsland`, `drawEntities`):**
  - พื้นดินแบ่งชั้นหน้าตัด (หญ้า/พื้นไม้ → ดินร่วน → ก้อนกรวดและรากไม้ฝังดินแบบ Deterministic ไม่กระพริบ) พร้อมฝุ่นเท้าและฝุ่นลงพื้นแบบจำกัดจำนวนพาร์ติเคิล (`<= 60`)
  - แยกซิลูเอตจุดโต้ตอบชัดเจน: **โต๊ะวิจัยภาคสนาม** (`minigame_ch1_*` พร้อมโหลแก้ว/ต้นกล้าและสถานะ ✅), **แท่นหินสลักบูชา** (`altar` พร้อมเปลวไฟชีวภาพ), **ซุ้มประตูไม้-หินพันเถาวัลย์** (`portal` มีซี่เหล็ก/แม่กุญแจเมื่อติดผนึก และม่านแสงเมื่อเปิด), **หีบเมล็ดพันธุ์** (`item`) และเงาใต้ฐานบอส
- **3. ยกระดับ UI ภาษาไทยธีม Field Journal & Greenhouse ([public/css/style.css](public/css/style.css), [app/game/page.js](app/game/page.js)):**
  - เพิ่ม CSS Tokens, ระยะบรรทัด `1.65` ให้สระ-วรรณยุกต์ภาษาไทยไม่ขาด, `:focus-visible`, สถานะปุ่ม `.active` มีเครื่องหมาย `✓`, ปรับความเข้มเส้นสแกน `#scanline-overlay` (`0.14`) ให้อยู่ใต้ UI และรองรับหน้าจอขนาดเล็ก + `prefers-reduced-motion`
- **Backup Snapshot:** `_backup/versions/v2.3.0-anime-pixel-art-graphics-animation-and-ui-upgrade/`

---

## [v2.2.0] - 2026-11-16
### 🌱 ออกแบบ บทที่ 1 (เกาะการเกษตร) ใหม่ทั้งหมด: จัดเรียง 10 ด่านพื้นฐานการเกษตรแบบเส้นตรง, ลบมินิเกมเก่าและสร้าง 10 มินิเกมใหม่แบบ Interactive Canvas + ปรับคำพูด NPC, แท่นความรู้ และคำถามบอสให้สอดคล้อง 100%
- **1. จัดเรียงด่านบทที่ 1 ใหม่เป็นเส้นตรง 10 ด่านหลัก + แดนล่มสลาย (`1-1` → `1-10` → `boss_ruins`):**
  - ลบห้องแตกแขนงเดิม (`ghost_town`, `laboratory`) และจัดเรียงการเชื่อมต่อพอร์ทัลและผังแผนที่ (`[M]` / `#modal-story-journal`) ให้เป็นลำดับเส้นตรงชัดเจน:
    1. `1-1 องค์ประกอบดิน` (`holy_chapel` — สัดส่วน 45% แร่ธาตุ : 25% น้ำ : 25% อากาศ : 5% อินทรียวัตถุ)
    2. `1-2 เตรียมแปลงปลูก` (`drawbridge` — เรียง 5 ขั้นตอนเตรียมแปลงปลูก)
    3. `1-3 ปรับค่า pH ดิน` (`abandoned_village` — ปรับดินกรด-ด่าง 3 แปลงสู่ช่วง pH 6.0–7.0)
    4. `1-4 คัดเมล็ด-เพาะกล้า` (`rodenia_chapel` — คัดเมล็ดจมน้ำ + คุมความชื้น 60–75%, 25–30°C, แสงรำไรกัน Etiolation)
    5. `1-5 ระบบให้น้ำพืช` (`sewers` — เลือกเวลาเช้าตรู่ 06:00–08:00 น. + จับคู่น้ำหยด/สปริงเกลอร์/ร่องน้ำ)
    6. `1-6 ปุ๋ยหมัก-จุลินทรีย์` (`buried_church` — สูตรปุ๋ยหมัก 4 ส่วน + บทบาทไส้เดือนดินและเชื้อราไมคอร์ไรซา)
    7. `1-7 ธาตุอาหาร N-P-K` (`white_cathedral` — วินิจฉัยอาการขาดธาตุ N-P-K ในพืช 3 ต้น)
    8. `1-8 อนุรักษ์ดิน-น้ำ` (`canyon` — คลุมฟาง หญ้าแฝกรากลึก 3–5 ม. ขั้นบันได & ฝายชะลอน้ำ)
    9. `1-9 พืชหมุนเวียน` (`pilgrimage` — ผังหมุนเวียน 4 ตระกูลไม่ซ้ำ + ไถกลบปอเทือง/ถั่วช่วงออกดอก)
    10. `1-10 เก็บเกี่ยว-เก็บรักษา` (`lunar_gallery` — เก็บเกี่ยวช่วงเช้า คัดผลเน่าช้ำ และคลังเมล็ด -18°C / 4–6% RH)
    11. `แดนล่มสลาย` (`boss_ruins` — ศึกตอบ 10 คำถามปราบบอสแห่งบทที่ 1)
- **2. ลบมินิเกมเก่า 11 อันทั้งหมด และสร้างระบบมินิเกมใหม่แบบ Interactive Canvas (`#modal-ch1-minigame` / `ch1_1`–`ch1_10`):**
  - ลบ modal เก่า (`#modal-minigame-nursery` ถึง `#modal-minigame-npk`) ใน `app/game/page.js` และแทนที่ด้วยชุดมินิเกมใหม่ที่มีจอ Canvas 2D แสดงภาพเคลื่อนไหวโต้ตอบแบบเรียลไทม์ + แถบสถานะสด (`#ch1-mg-live-status`) + พื้นที่ควบคุมประจำด่าน (`#ch1-mg-workspace`) และอัปเกรดการวาดแท่นมินิเกมในฉาก (`drawEntities`) พร้อมสไตล์ `.ch1-mg-*` ใน `public/css/style.css`
- **3. ปรับคำพูด NPC, แท่นความรู้ (`roomTrials`), สมุดความรู้ (`#modal-codex`) และคำถามบอส (`bossQuestions`) 10 ข้อ:**
  - คำพูด NPC ทั้ง 10 ด่านสอนเนื้อหาการเกษตรพื้นฐานประจำด่านพร้อมแนะนำเป้าหมายด่านถัดไปเป็นเส้นตรง และคำถามบอสทั้ง 10 ข้อใน `MASTER_DATABASE.bossQuestions` สอดคล้อง 1:1 กับบทเรียนจากมินิเกมด่าน 1-1 ถึง 1-10 ("แนวติวก่อนสอบ")
  - ปรับระบบเซฟ (`continueGameInSlot`), ปุ่มรีเซ็ตแอดมิน (`adminResetAllProgress`), ปุ่มปลดล็อคแอดมิน (`10/10`), และหัวข้อแผนที่ `[M]` ให้รองรับ `ch1_1`–`ch1_10` อย่างสมบูรณ์
- **Backup Snapshot:** `_backup/versions/v2.2.0-ch1-linear-redesign-and-10-new-minigames/`

---

## [v2.1.0] - 2026-11-09
### 🍂🐛 ออกแบบหมู่เกาะครบทั้ง 4 บท: เปิดตัว บทที่ 3 (เกาะฤดูกาล 10 ด่าน + บอสพายุสามฤดู), บทที่ 4 (เกาะแห่งศัตรูพืช 10 ด่าน + บอสใหญ่จอมมารแห่งความไม่รู้), ปุ่มแอดมินข้ามทุกบท, และแท็บสลับแผนที่ทั้ง 4 เกาะ
- **1. เพิ่มปุ่มแอดมินวาร์ปด่วนสู่ บทที่ 3 และ บทที่ 4 + ประตูมิติและฉากไตเติลเปลี่ยนบท (`startChapterTransition`):**
  - เพิ่มปุ่ม `บทที่ 3` (`#btn-admin-ch3`) และ `บทที่ 4` (`#btn-admin-ch4`) บนแถบแอดมิน (`#admin-quick-bar`) และปุ่มเล่นไตเติล/เลือกด่านทั้ง 43 ด่านในหน้าต่าง `📋 ทุกด่าน` (`#modal-story-journal`)
  - รองรับฉากเฟดจอดำขึ้นไตเติลสุดเท่ทั้ง 3 เกาะใหม่: **บทที่ 2 : ธรรมชาติหยั่งแท้ (เกาะแห่งพืชพรรณ)**, **บทที่ 3 : วัฏจักรวิปริต (เกาะฤดูกาล)**, และ **บทที่ 4 : รังอสูรล้างผลาญ (เกาะแห่งศัตรูพืช)**
  - วางประตูมิติเชื่อมเกาะไว้ที่ท้ายด่าน 2-10 (`portal_chapter3`) และท้ายด่าน 3-10 (`portal_chapter4`) รวมถึงรองรับการเดินชิดขอบขวาของจอเพื่อข้ามด่าน 1–10 และข้ามไปยังเกาะถัดไปได้ทันทีโดยไม่ต้องรอตีบอส
- **2. ออกแบบ บทที่ 3 : เกาะฤดูกาล — วัฏจักรวิปริต (`ch3_stage_1` ถึง `ch3_stage_10` ครบ 10 ด่าน + บอสประจำเกาะที่ด่าน 10):**
  - แบ่งออกเป็น 3 โซนสภาพภูมิอากาศวิปริตสุดขั้ว + 1 จุดศูนย์กลางพายุสามฤดู (`drawChapter3SeasonsBackground`):
    - **โซนที่ 1 คิมหันต์เพลิงแล้ง (`drought`, ด่าน 3-1 ถึง 3-3):** `3-1 ชายฝั่งสุริยะแผดเผา`, `3-2 แอ่งระเหยและคลองชลประทานมรณะ`, `3-3 หุบเหวธรณีแตกระแหงและไฟป่าทมิฬ`
    - **โซนที่ 2 วัสสานะมรสุมคลั่ง (`monsoon`, ด่าน 3-4 ถึง 3-6):** `3-4 กำแพงเมฆมรสุมพิษทมิฬ`, `3-5 สันเขื่อนแตกและหุบเขาน้ำป่าทะลัก`, `3-6 เนินดินถล่มและหน้าดินชะล้าง`
    - **โซนที่ 3 เหมันต์เยือกแข็งมรณะ (`frost`, ด่าน 3-7 ถึง 3-9):** `3-7 ทุ่งน้ำค้างแข็งสีเลือด (แม่คะนิ้งทมิฬ)`, `3-8 ป่าผลึกน้ำแข็งปริแตกและพายุลูกเห็บ`, `3-9 วิหารสุริยคติและปฏิทินฤดูกาลร้าว`
    - **ด่านบอสประจำเกาะ (`vortex`, ด่าน 3-10):** `3-10 จุดศูนย์กลางพายุสามฤดูวิปริต` พร้อมบอสประจำเกาะ **`boss_ch3_seasons` ("🌪️ อสูรวัฏจักรวิปริต : ราชันย์พายุสามฤดู")** (`drawSeasonArchfiendSprite`)
- **3. ออกแบบ บทที่ 4 : เกาะแห่งศัตรูพืช — รังอสูรล้างผลาญ (`ch4_stage_1` ถึง `ch4_stage_10` ครบ 10 ด่าน + บอสใหญ่เกาะสุดท้ายที่ด่าน 10):**
  - เกาะสุดท้ายที่ถูกกัดกร่อนหนักที่สุด แบ่งออกเป็น 3 โซนศัตรูพืชและโรคพืช + 1 บัลลังก์จอมมาร (`drawChapter4PestBackground`):
    - **โซนที่ 1 แมลงปากกัด (`chewing`, ด่าน 4-1 ถึง 4-3):** `4-1 ชายฝั่งซากใบพรุนและกรามแมลงยักษ์`, `4-2 โพรงรังหนอนกระทู้และดักแด้ทมิฬ`, `4-3 อุโมงค์ด้วงเจาะลำต้นและตอไม้กลวง`
    - **โซนที่ 2 แมลงปากดูดและพาหะไวรัสพืช (`sucking`, ด่าน 4-4 ถึง 4-6):** `4-4 บึงน้ำหวานเพลี้ยพิษและราดำ`, `4-5 หุบเขาใบหงิกเหลืองและหมอกไวรัสพืช`, `4-6 ป่าใยไรแดงและเข็มดูดน้ำเลี้ยง`
    - **โซนที่ 3 โรคพืช ไส้เดือนฝอย และพิษสารเคมี (`pathogen`, ด่าน 4-7 ถึง 4-9):** `4-7 ดงเส้นใยราสนิมและแผลใบไหม้`, `4-8 เหวไส้เดือนฝอยรากปมและหนองแบคทีเรีย`, `4-9 ป้อมปราการสารพิษตกค้างและดินตาย`
    - **ด่านบอสใหญ่เกาะสุดท้าย (`overlord`, ด่าน 4-10):** `4-10 บัลลังก์จอมมารแห่งความไม่รู้ (ศึกตัดสินเกาะสุดท้าย)` พร้อมบอสใหญ่ **`boss_ch4_overlord` ("👹 จอมมารแห่งความไม่รู้ : ราชันย์ศัตรูพืชล้างผลาญ")** (`drawOverlordFinalBossSprite`)
- **4. อัปเกรดระบบแผนที่โลก (`[M]` / `drawMapUI`) รองรับทั้ง 4 บท พร้อมแท็บสลับดูแผนที่ทั้ง 4 เกาะ:**
  - เปิดแผนที่ตามบทที่ผู้เล่นกำลังยืนอยู่โดยอัตโนมัติ และเพิ่มปุ่มแท็บ 4 เกาะด้านบน (`[🏝️ บทที่ 1] [🥀 บทที่ 2] [🍂 บทที่ 3] [🐛 บทที่ 4]`) ให้คลิกสลับดูผังด่านและดับเบิลคลิกวาร์ปไปด่านใดก็ได้ทันที
- **Backup Snapshot:** `_backup/versions/v2.1.0-all-4-chapters-seasons-and-pest-islands/`

---

## [v2.0.2] - 2026-11-09
### 🌦️ ระบบเอฟเฟกต์สภาพอากาศ (Dynamic Weather System), ออกแบบ บทที่ 2 : เกาะพืชพรรณ ใหม่ทั้งหมด (แยกคนละเกาะกับบทที่ 1), และวางบอสประจำเกาะที่ด่าน 10
- **1. โครงสร้างเนื้อเรื่องหลัก 4 บท (4-Chapter Official Story Roadmap):**
  - **บทที่ 1 : เกาะการเกษตร (Agricultural Island)** — ความรู้พื้นฐานการเกษตร การเตรียมดิน น้ำ ปุ๋ย และเทคโนโลยีฟาร์ม
  - **บทที่ 2 : เกาะพืชพรรณ — ธรรมชาติหยั่งแท้ (Botanical Island)** — คนละเกาะกับบทที่ 1! เน้นศาสตร์แห่งพืชพรรณ โครงสร้างและสรีรวิทยาของพืชที่ถูกปีศาจกัดกร่อน
  - **บทที่ 3 : เกาะฤดูกาล (Seasons Island)** — แผนพัฒนาถัดไป (สภาพภูมิอากาศและฤดูกาลที่แปรปรวนหนักขึ้น)
  - **บทที่ 4 : เกาะแห่งศัตรูพืช (Pest Island)** — แผนพัฒนาถัดไป (เกาะสุดท้ายที่บอสใหญ่รออยู่)
- **2. ออกแบบชื่อด่านและฉากหลัง บทที่ 2 : เกาะพืชพรรณ ใหม่ทั้ง 10 ด่าน (`ch2_stage_1` ถึง `ch2_stage_10`):**
  - `2-1 ผาเมล็ดพันธุ์ปริร้าว (Cracked Cotyledon Bluff)` — สุสานเมล็ดพันธุ์ยักษ์ที่เปลือกหุ้มเมล็ดและใบเลี้ยงปริแตก
  - `2-2 หุบเหวรากแก้วสูบโลหิต (Blood-Taproot Abyss)` — ระบบรากแก้วยักษ์และขนรากที่ถูกพิษปีศาจย้อมสี
  - `2-3 ป่าท่อลำเลียงที่ฉีกขาด (Ruptured Xylem & Phloem Woods)` — ลำต้นยักษ์ที่ท่อลำเลียงน้ำ (Xylem) และอาหาร (Phloem) ฉีกขาดมีน้ำเลี้ยงพิษไหลทะลัก
  - `2-4 โดมใบคลอโรฟิลล์มืดบอด (Eclipsed Chlorophyll Canopy)` — แผ่นใบไม้ยักษ์และปากใบ (Stomata) ที่ถูกพายุเขม่าอุดตัน
  - `2-5 โพรงมอสส์และเฟิร์นกลายพันธุ์ (Mutated Bryophyte & Fern Hollow)` — ดงยอดเฟิร์นม้วนงอยักษ์และอับสปอร์ (Sori) พ่นละอองพิษ
  - `2-6 หุบเขาบุปผาวิปริตและเกสรต้องสาป (Withered Corolla & Pollen Vale)` — ดอกไม้ยักษ์ที่วงกลีบดอก เกสรเพศผู้ และเกสรเพศเมียบิดเบี้ยว
  - `2-7 ดงพฤกษากินแมลงคลุ้มคลั่ง (Frenzied Carnivorous Thicket)` — กาบหอยแครงยักษ์และหม้อข้าวหม้อแกงลิงที่คลุ้มคลั่งหลั่งกรดพิษ
  - `2-8 เนินผลไม้เน่าเปื่อยและเปลือกผลร้าว (Putrid Pericarp Cliffs)` — ผลไม้ยักษ์ที่ผนังผล (Pericarp) เน่าสลายและปริแตก
  - `2-9 โถงวงปีและเนื้อเยื่อเจริญที่แหลกสลาย (Shattered Cambium Sanctum)` — ตอไม้บรรพกาลเห็นวงปี (Annual Rings) และชั้นแคมเบียมแตกร้าว
  - `2-10 บัลลังก์มหาพฤกษาต้องสาป (Throne of the Blighted World-Tree)` — ใจกลางเกาะพืชพรรณที่บอสประจำเกาะรออยู่
- **3. ระบบเอฟเฟกต์สภาพอากาศแบบไดนามิก (`initRoomWeather`, `updateWeatherSystem`, `drawWeatherEffects`):**
  - แสดงผลสภาพอากาศประจำด่านแบบเรียลไทม์ (หมอกกรดพิษ, ลมละอองสปอร์มืด, ฝนกรดพิษพร้อมวงน้ำกระเซ็นบนพื้น, พายุเขม่ามืด, พายุเกสรต้องสาป, พายุเถ้าถ่าน และสายฟ้าฟาดสีเลือด/ม่วงทมิฬ) พร้อมป้ายบอกสภาพอากาศและระดับการกัดกร่อนมุมขวาบน
- **4. บอสประจำเกาะพืชพรรณที่ด่าน 10 ตัวเดียว (`boss_ch2_flora` : อสูรพฤกษาต้องสาป — ราชันย์เถาวัลย์ทมิฬ):**
  - วางบอสประจำเกาะไว้ที่ด่านสุดท้าย (`ch2_stage_10`) เพียงตัวเดียว พร้อมสไปรต์เฉพาะตัว (`drawFloraArchfiendSprite`) และบทสนทนาเปิดตัวเมื่อกด `[E]`
  - **หมายเหตุแผนงานถัดไป (จดบันทึกตามคำสั่งผู้ใช้):** ยังไม่ออกแบบคำถามบอสและมินิเกมของบทที่ 2 ในตอนนี้ เพื่อให้ตรวจสอบแมพและบรรยากาศก่อน โดยในเฟสถัดไปจะสร้างมินิเกมบทที่ 2 (ด่าน 1-9) ให้สอดคล้องกับคำถามของบอสด่าน 10 ในรูปแบบ **"ติวก่อนสอบ"**
- **Backup Snapshot:** `_backup/versions/v2.0.2-ch2-botanical-redesign-weather-and-island-boss/`

---

## [v2.0.1] - 2026-11-09
### 🔄 เพิ่มปุ่มรีเซ็ตแอดมิน (เริ่มใหม่ทั้งหมด), หลอดเวลานับถอยหลัง 20 วินาทีใต้คำถามบอส, และแยกแผนที่โลก (Map UI) ของบทที่ 1 และบทที่ 2
- **1. เพิ่มปุ่มรีเซ็ตในหน้าแอดมิน (`🔄 รีเซ็ตใหม่` / `adminResetAllProgress()`):**
  - เพิ่มปุ่ม `🔄 รีเซ็ตใหม่` บนแถบลัดแอดมิน (`#admin-quick-bar`) และในหน้าต่างเลือกด่าน (`#modal-story-journal`)
  - เมื่อกดปุ่มจะรีเซ็ตทุกมินิเกมทั้ง 11 ด่านกลับเป็นยังไม่ผ่าน, รีเซ็ตบอสและประตูบทที่ 2, รีเซ็ตพื้นที่สำรวจ และพากลับไปยังจุดเริ่มต้นใหม่ (`holy_chapel` เขตเรือนเพาะชำลอยฟ้า) ทันทีเพื่อเทสใหม่ได้สะดวก
- **2. เพิ่มหลอดเวลานับถอยหลัง 20 วินาทีใต้คำถามบอส (`#boss-quiz-timer-fill`):**
  - แสดงหลอดเวลาใต้ข้อความคำถามในหน้าต่างสู้บอส (`#modal-boss-quiz`) ที่ลดลงอย่างต่อเนื่องและลื่นไหลทุก 0.1 วินาทีตลอด 20 วินาที
  - เปลี่ยนสีตามความตื่นเต้น: สีเขียวมรกต-ฟ้า (20–10 วินาที) -> สีส้มอำพัน (10–5 วินาที) -> สีแดงกะพริบเร่งเร้า (5–0 วินาที)
- **3. แยกหน้าแมพ (`drawMapUI`) ของ บทที่ 1 และ บทที่ 2 ออกจากกันตามพื้นที่ที่ผู้เล่นอยู่:**
  - หากผู้เล่นอยู่ในพื้นที่ **บทที่ 1**: หน้าแมพจะแสดงเฉพาะโหนดและเส้นทางของบทที่ 1 เท่านั้น
  - หากผู้เล่นอยู่ในพื้นที่ **บทที่ 2**: หน้าแมพจะแสดงเฉพาะโหนดและเส้นทางของบทที่ 2 ทั้ง 10 ด่านเท่านั้น พร้อมจัดเรียงโหนดบทที่ 2 แบบ Zig-Zag กลางหน้าจอให้สวยงาม ไม่ซ้อนทับกับบทที่ 1
- **Backup Snapshot:** `_backup/versions/v2.0.1-admin-reset-boss-timerbar-and-split-chapter-maps/`

---

## [v2.0.0] - 2026-11-09
### 🌿 เปิดตัวเนื้อเรื่อง บทที่ 2 : ธรรมชาติหยั่งแท้ (เกาะแห่งพืชพรรณ 10 ด่าน), ระบบเกรดสู้บอสแดนล่มสลาย (แพ้ Game Over / ชนะปลดล็อคบทที่ 2), และระบบแอดมินทดสอบด่าน
- **1. ระบบตัดเกรดศึกบอสแดนล่มสลาย (`boss_ruins`) แบบใหม่ (0-5 แพ้ Game Over / 6-10 ผ่านสู่บทที่ 2):**
  - **คะแนน 0-5 ข้อ (ต่ำกว่าหรือเท่ากับ 50%):** ผู้เล่นพ่ายแพ้ (`GAME OVER`) ปีศาจแห่งความไม่รู้จะพูดเยาะเย้ยถากถางแบบเจ็บแสบ กวนประสาท และกดดันให้ท้อแท้สิ้นหวังโดยไม่ใช้คำหยาบคาย ก่อนเข้าสู่หน้าจอ `GAME OVER` พร้อมกล่องคำพูดเยาะเย้ยของบอส และปุ่มท้าดวลใหม่ / กลับหน้าหลัก
  - **คะแนน 6-10 ข้อ (มากกว่า 50%):** ผู้เล่นผ่านด่าน! บอสจะยังคงพูดเยาะเย้ยหยิ่งผยองแต่ยอมเอ่ยชมฝีมือผู้เล่นเล็กน้อย ก่อนจะสลายร่างหนีไปยังเกาะแห่งสุดท้าย จากนั้นมุมกล้องจะแพนไปทางขวาอัตโนมัติเพื่อเผยให้เห็น **ประตูมิติปลดล็อคสู่ บทที่ 2 : เกาะแห่งพืชพรรณ**
- **2. ฉากเปลี่ยนบทสุดเท่ (Cinematic Chapter 2 Title Card Transition):**
  - เมื่อผู้เล่นกดหรือเดินเข้าประตูมิติในแดนล่มสลาย หน้าจอจะเฟดดำ (`#chapter-transition-overlay`) พร้อมขึ้นไตเติลคูลๆ **`CHAPTER II — บทที่ 2 : ธรรมชาติหยั่งแท้ (เกาะแห่งพืชพรรณ)`** แล้วเฟดออกจากจอดำเข้าสู่ด่านที่ 1 ของบทที่ 2 ทันที
- **3. เนื้อเรื่อง บทที่ 2 : เกาะแห่งพืชพรรณ (`ch2_stage_1` ถึง `ch2_stage_10` ครบ 10 ด่าน):**
  - ออกแบบเกาะและฉากหลังใหม่ (`drawCorruptedChapter2Background` & `drawCorruptedChapter2Ground`) ให้ดูทรุดโทรม พังทลาย และถูกไอมืดของปีศาจกัดกร่อนหนักขึ้นเรื่อยๆ ตามลำดับด่าน 1 ถึง 10 (`corruptionLevel: 1..10`)
  - ประกอบด้วย 10 ด่านต่อเนื่องกันโดยยังไม่ล็อคด่านและยังไม่มีมินิเกม เพื่อให้ตรวจสอบตัวเกมได้อย่างอิสระ
  - **ระบบเดินชิดขอบจอขวาเพื่อไปด่านถัดไปแบบเกมคลาสสิก:** เพียงเดินชิดขอบขวาของจอในด่านที่ 1-9 จะเปลี่ยนเข้าสู่ด่านถัดไปทันที (และเดินชิดขอบซ้ายเพื่อย้อนกลับด่านก่อนหน้าได้)
- **4. เลื่อนระดับผู้ใช้ทั้งหมดในฐานข้อมูลเป็น Admin & เพิ่มแถบปุ่มลัดทดสอบเกม (`#admin-quick-bar`):**
  - อัปเดตรายชื่อผู้ใช้ทั้งหมดในตาราง `users` (`llek9332`, `llek9223`, `koronhatoru`, `rakkiatsuwatphisrankit`, `lpanthong`) ให้มีระดับสิทธิ์ `role = 'admin'` และตั้งค่าเริ่มต้นผู้ใช้ใหม่เป็น `admin`
  - เพิ่มแถบเครื่องมือทดสอบสำหรับแอดมิน (`🛠️ ADMIN TEST` บนหน้าเมนูหลักและแถบลอยมุมซ้ายล่างขณะเล่น) สามารถกดเลือก **บทที่ 1**, **บทที่ 2**, **⏮️ ด่านก่อน**, **⏭️ ข้ามด่าน**, **⚔️ ชนะบอส (6-10)**, **💀 แพ้บอส (1-5)** และเปิดหน้าต่างเลือกวาร์ปทุกด่านได้ทันที
- **Backup Snapshot:** `_backup/versions/v2.0.0-chapter2-corrupted-and-boss-grading/`

---

## [v1.9.11] - 2026-09-23
### 👑 แก้ไขมหาศึกประชันปัญญาบอส: ต้องตอบคำถามครบ 10 ข้อบริบูรณ์ บอสถึงจะยอมสลายไป
- **1. แก้ไขบั๊ก Double-Click / คำถามข้ามข้อ (Fix Question Skipping Bug):**
  - ลบ Event Listener `addEventListener("click")` แบบคงที่บนปุ่ม `.choice-btn` ออก ซึ่งเดิมทำงานซ้ำซ้อนกับ `btn.onclick` ที่ผูกใน `loadQuestion()` ส่งผลให้การคลิกเพียง 1 ครั้ง สั่งรันฟังก์ชัน `submitAnswer` ซ้ำ 2 รอบพร้อมกัน
  - การรันซ้ำซ้อนเดิมทำให้เกิด `setTimeout` เลื่อนข้อถึง 2 ครั้ง ทำให้ดัชนีคำถามกระโดดข้ามทีละ 2 ข้อ (ตอบเพียง 5 ข้อจบ) และดาเมจลดเลือดบอสถูกหักเบิ้ล 2 เท่า (20% ต่อคลิก) จนบอสตายตั้งแต่ยังไม่ถึงข้อ 10
- **2. เพิ่มระบบล็อกการตอบแบบเข้มงวด (Strict Re-entrancy Lock):**
  - กำหนดตัวแปรแฟล็ก `this.isSubmittingQuizAnswer = true` ทันทีที่มีการตอบคำถาม และปิดการทำงานของปุ่มคำตอบทั้งหมดทันที (`btn.disabled = true; btn.onclick = null`) เพื่อป้องกันการคลิกซ้ำหรือ Race Condition จาก Timer
  - ตัวแปรจะถูกปลดล็อก (`this.isSubmittingQuizAnswer = false`) เฉพาะเมื่อคำถามข้อถัดไปถูกโหลดขึ้นมาสมบูรณ์แล้วเท่านั้น
- **3. บังคับเงื่อนไขกำจัดบอสต้องตอบถูกครบทั้ง 10 ข้อ (Strict 10/10 Defeat Condition):**
  - คำนวณเลือดบอสสัมพันธ์ตรงกับจำนวนข้อที่ตอบถูกจริง: `this.bossHp = Math.max(0, 100 - (this.bossQuizScore * 10))`
  - ผู้เล่นต้องผ่านคำถามครบตั้งแต่ข้อที่ 1 ถึง 10 (1/10 ถึง 10/10) และตอบถูกครบ 10 ข้อ เลือดบอสจึงจะลดลงเหลือ 0% พอดี
  - หากตอบไม่ครบหรือตอบถูกต่ำกว่า 10 ข้อ (`bossQuizScore < 10` หรือ `bossHp > 0`): บอสจะยังไม่ตายและกล่าวเยาะเย้ยพร้อมรายงานผลคะแนนจริง (เช่น "เจ้าตอบถูกเพียง X จาก 10 ข้อเท่านั้น!")
- **4. ยกเลิกการรีเซ็ตมินิเกมเมื่อสู้บอสไม่ผ่าน (Preserve Minigame Progress on Quiz Retry):**
  - ลบคำสั่ง `this.minigamesCompleted = {}` ออกเมื่อตอบคำถามบอสไม่ผ่าน ทำให้ผู้เล่นไม่ต้องกลับไปเล่นมินิเกมใหม่ทั้งหมด 11 ด่าน สามารถกลับมาท้าทายบอสใหม่ได้ทันที
- **5. อัปเดต Version Cache Buster:**
  - อัปเดต `Script src="/js/main.js?v=1.9.11"` ใน `app/game/page.js`
- **Backup Snapshot:** `_backup/versions/v1.9.11-boss-10-questions-fix/`

---

## [v1.9.10] - 2026-09-23
### ⚡ แก้ไขบั๊ก TypeError: Cannot read properties of undefined (reading 'ans') ในมินิเกม Speed Quiz Blitz
- **1. เสริมระบบป้องกัน Null-Safety และดักจับความผิดพลาด 100% (Robust Guard):**
  - ใน `handleSpeedQuizAnswer(isTrue)`: เพิ่มการตรวจสอบ `this.speedQuizQuestions`, `Array.isArray`, ขอบเขตดัชนี (`this.speedQuizIdx >= length`), และตรวจสอบ `curr && typeof curr.ans !== "undefined"` ก่อนอ่านค่า `.ans`
  - ป้องกันกรณีที่ผู้เล่นกดปุ่มรัวๆ หรือกดย้ำปุ่ม ถูก/ผิด ซ้ำในขณะที่คำถามกำลังเปลี่ยนผ่าน (Transition Timeout 600ms) ซึ่งเดิมทำให้ดัชนีวิ่งเกินขนาดของอาร์เรย์คำถามจนกลายเป็น `undefined.ans`
- **2. ป้องกันปุ่มเบิ้ล (Debounce & State Lock):**
  - เพิ่มสถานะ `this.isSpeedQuizAnswering = true` ทันทีที่มีการตอบ เพื่อปิดกั้นการคลิกซ้ำซ้อน
  - ปิดการทำงานของปุ่ม `btnSpeedTrue.disabled = true` และ `btnSpeedFalse.disabled = true` ในช่วงแสดงผลคะแนนและเคลียร์เมื่อพร้อมสำหรับข้อต่อไป
  - คืนค่าปุ่มและรีเซ็ต `this.speedInterval = null` ใน `closeSpeedQuiz()` เมื่อผู้เล่นกดยกเลิกหรือปิดมินิเกม
- **3. อัปเดต Version Cache Buster:**
  - อัปเดต `Script src="/js/main.js?v=1.9.10"` ใน `app/game/page.js`
- **Backup Snapshot:** `_backup/versions/v1.9.10-fix-speed-quiz-ans-null-guard/`

---

## [v1.9.9] - 2026-09-23
### 🗺️ แก้ไขข้อความตรวจสอบด่านมินิเกมก่อนเข้าบอสให้ตรงตามจริง & ขยายระยะห่างแผนที่ระหว่าง พฤกษาจันทรา กับ แดนล่มสลาย
- **1. ตรวจสอบสถานะมินิเกมที่แท้จริง 100% (Accurate Missing Minigames Count):**
  - ยกเลิกระบบ Fake Auto-Heal เดิมที่แอบทำเครื่องหมายผ่านมินิเกม `pest` และ `season` อัตโนมัติเมื่อผู้เล่นเดินถึงเกาะพฤกษาจันทรา
  - เพิ่มระบบตรวจสอบความถูกต้องของข้อมูล (Data Integrity Sanitization): มินิเกมจะถือว่าผ่านได้เฉพาะเมื่อเกาะนั้นถูกค้นพบจริงเท่านั้น (ป้องกันเซฟเดิมที่มีการตั้งค่าคลาดเคลื่อน)
  - ปรับปรุงข้อความบนป้ายลอย (`floating-nametag`) และ Toast แจ้งเตือนหน้าประตูบอส ให้รายงานจำนวนด่านและรายชื่อด่านที่ค้างอยู่จริงครบถ้วน (เช่น ขาด 3 ด่าน: ห้องทดลองรากพืช, บึงอควาโปนิกส์, สะวันนาวนเกษตร)
- **2. ปรับระยะห่างระหว่างเกาะบนแผนที่โลก (Map UI Spacing Fix):**
  - ขยายพิกัด `mapX` ของ **แดนล่มสลาย (boss_ruins)** จาก 950 เป็น **1000** (ขยายระยะห่างเพิ่ม 50px)
  - แก้ไขปัญหาขอบกล่องของ *พฤกษาจันทรา* ชนติดกับ *แดนล่มสลาย* ในแผนที่ ทำให้มีระยะห่าง 46px พร้อมแสดงเส้นเชื่อมต่อพลังงานและจุด Junction Dot สวยงามชัดเจน
  - ขยายขอบเขตการลาก/เลื่อนแผนที่ (`mapPanX` จาก -280 เป็น -360) เพื่อให้มองเห็นและเลือกเกาะแดนล่มสลายได้อย่างสบายตา
- **Backup Snapshot:** `_backup/versions/v1.9.9-fix-boss-missing-count-and-map-spacing/`

---

## [v1.9.8] - 2026-09-23
### 👑 ปรับปรุงเงื่อนไขกำจัดบอส (ต้องตอบถูกครบ 10 ข้อบอสถึงจะตาย) & ยกเครื่องหน้า Congratulations สุดอลังการ
- **1. ปรับระบบการโจมตีบอสให้ต้องตอบคำถามครบ 10 ข้อ (10 Questions Boss Defeat):**
  - ลบตัวคูณดาเมจคอมโบจากการลดเลือดบอส (คงตัวคูณไว้เฉพาะคะแนนโบนัส)
  - กำหนดให้ความเสียหายต่อข้อคิดเป็น `100 / 10 = 10%` พอดีเป๊ะทุกข้อ
  - บอสจะตาย (HP ลดเหลือ 0%) ได้เมื่อผู้เล่นตอบคำถามปัญญาพืชพันธุ์ครบทั้ง 10 ข้อในรอบการต่อสู้เท่านั้น หากตอบไม่ครบหรือตอบผิด เลือดบอสจะไม่หมดและบอสจะไม่ยอมแพ้
- **2. ยกเครื่องดีไซน์หน้าจอแสดงความยินดี (Congratulations / Grand Victory Screen):**
  - **ลบปุ่มดูตารางคะแนน (Admin) ออกตามคำขอ:** เหลือเฉพาะปุ่ม `🏠 กลับสู่หน้าหลัก` ที่เด่นชัดและใช้งานสะดวก
  - **พื้นหลังแฟนตาซีอวกาศเรโทร (Atmospheric Cosmic Glow):** เพิ่มแบ็กกราวด์ไล่เฉดเรืองแสง Radial Gradient พร้อมเอฟเฟกต์แสงออร่าหมุนพริ้วแบบ Animated Pulse
  - **เหรียญเกียรติยศถ้วยรางวัลทองคำ (Golden Trophy Badge):** แสดงถ้วยรางวัล `🏆` พร้อมแอนิเมชันลอยนุ่มนวลและกรอบแสงทองนีออน
  - **ไตเติลตัวอักษรทองคำ 3 มิติ (Layered Golden Typography):** ปรับหัวข้อ `CONGRATULATIONS` พร้อมเงาแสงเปล่งประกายสีทองอร่าม
  - **กล่องบรรยายเนื้อเรื่อง (Story Lore Card):** กล่อง Glassmorphism โทนน้ำเงินเข้มขอบทอง สรุปการปลดปล่อยเกาะเกษตรกรรมจากปีศาจแห่งความไม่รู้
  - **สรุปผลงานผู้กล้า 3 มิติ (Stats Summary Grid):** แสดงชื่อผู้กล้า, คะแนนรวมสะสม (ตัวเลขสีทอง), และสถิติพิชิตบอส 10/10 ข้อ
  - **ปุ่มกลับหน้าหลักสุดพรีเมียม (Emerald Neon CTA Button):** ปุ่มไล่เฉดเขียวมรกตเรืองแสงขนาดใหญ่ มี Micro-animation เมื่อโฮเวอร์และคลิก
- **Backup Snapshot:** `_backup/versions/v1.9.8-boss-10-questions-and-congrats-redesign/`

---

## [v1.9.7] - 2026-09-23
### 🐛 แก้ไขบั๊ก TypeError: Cannot read properties of undefined (reading 'length') ในกล่องบทสนทนา (closeDialogue)
- **1. ตรวจสอบความปลอดภัยบทสนทนาแบบ Null-Safe Guard 100%:**
  - เพิ่มการตรวจสอบและป้องกันใน `closeDialogue()`: หาก `this.dialogueLines` เป็น `undefined` หรือว่าง จะปิดกล่องข้อความและคืนค่าสถานะเกมอย่างปลอดภัยทันที ไม่เกิด Error
  - ปรับปรุง `openDialogue()` ให้รองรับทั้ง Array, String หรือกรณีไม่มีข้อความ เพื่อให้แน่ใจว่า `this.dialogueLines` จะมีข้อมูลที่ถูกต้องเสมอ
  - กำหนดค่าเริ่มต้น `this.dialogueLines = []` และ `this.dialogueIndex = 0` ใน Constructor
- **2. เพิ่มเงื่อนไข Event Listener ป้องกันคลิกผิดสถานะ:**
  - กำหนดให้ Event Listener บน `#dialogue-box` ทำงานเฉพาะตอนที่ `this.gameState === "DIALOGUE"` เท่านั้น ป้องกันการสั่งปิดบทสนทนาที่ยังไม่ได้เปิด
- **3. จัดการ Engine Lifecycle & React Strict Mode Cleanup:**
  - เพิ่มเมธอด `destroy()` ให้กับ `TerraQuestSuperEngine` เพื่อสั่งหยุด `gameLoop` (`requestAnimationFrame`) และเคลียร์ Timer ป้องกัน instance ซ้ำซ้อนจากการ unmount/remount ของ Next.js
  - ปรับปรุง `GamePage` (app/game/page.js) ให้เรียก `destroy()` เมื่อ component ถูก unmount หรือ mount ซ้ำ
  - อัปเดต Cache Buster เป็น `v=1.9.7`
- **Backup Snapshot:** `_backup/versions/v1.9.7-fix-dialogue-null-pointer-and-cleanup/`

---

## [v1.8.0] - 2026-09-22
### 🐛 แก้ไขบั๊กมินิเกมเล่นแล้วไม่บันทึกผล (ชีววิธีจัดการแมลง & จัดสรรพืชทนแล้ง) พร้อมระบบ Auto-Heal เซฟเดิม
- **1. บันทึกผลการผ่านมินิเกมครบ 100% (Completion & Auto-Save):**
  - แก้ไข `btnSubmitSeason`: เพิ่มการตั้งค่า `this.minigamesCompleted.season = true;` พร้อมสั่ง `this.saveCurrentSlot()` ทันทีเมื่อจัดสรรพืชสำเร็จ
  - แก้ไข `btnSubmitPest`: เพิ่มการตั้งค่า `this.minigamesCompleted.pest = true;` พร้อมสั่ง `this.saveCurrentSlot()` ทันทีเมื่อปกป้องแปลงสำเร็จ
- **2. ระบบ Auto-Heal ซ่อมแซมเซฟเดิมอัตโนมัติ (Zero Player Frustration):**
  - เพิ่มระบบตรวจจับใน `loadSlot()` และขณะเดินสำรวจมหาประตูบอส (`handleInteraction`)
  - หากผู้เล่นผ่านมินิเกมอื่นครบหมดแล้ว (9/11 ด่าน) หรือเดินทางมาถึงเกาะบอสแล้ว ระบบจะกู้คืนและบันทึกสถานะผ่านของ `pest` และ `season` ให้ทันทีโดยไม่ต้องเดินย้อนกลับไปเล่นใหม่
- **3. ปรับปรุงการแสดงผล Nametag บนแผนที่:**
  - เพิ่มป้าย `✅ ผ่านแล้ว` บนแท่นมินิเกมที่ผู้เล่นเคลียร์แล้ว
  - ปรับการตรวจจับสถานะปิดผนึกของประตูบอสบน Canvas ให้ตรวจสอบครบทั้ง 11 เขตกสิกรรมตรงกันทั้งหมด
- **Backup Snapshot:** `_backup/versions/v1.8.0-fix-minigame-completion-pest-season/`

---

## [v1.7.6] - 2026-09-22
### 🪞 ขยายความกว้างหน้าต่างแต่งตัวรอบสองสู่ 880px เต็มพื้นที่ และจัด Grid 4-5 คอลัมน์ระดับสตูดิโอ
- **1. ขยายความกว้างหน้าต่างสู่ 880px ตามเส้นมาร์กเกอร์สีแดงรอบใหม่ (Extra-Wide 880px Studio):**
  - ขยายความกว้างของการ์ดแต่งตัวละคร (`.customization-card`) จาก 620px เพิ่มขึ้นเป็น **880px** (`max-width: calc(100% - 440px)`)
  - ทำให้ขอบซ้ายของการ์ดขยายยาวต่อเนื่องไปทางซ้ายจนถึงบริเวณขอบวงสปอตไลต์ของตัวละครตามกรอบสีแดงที่ผู้ใช้วาดใหม่อย่างแม่นยำ
  - ขยายความกว้าง padding ภายในเป็น `18px 24px` ให้ความรู้สึกโปร่งโล่งแบบเกมระดับ AAA
- **2. ยกระดับการจัดเรียง Grid แบบ 4 และ 5 คอลัมน์ (Optimized Multi-Column Grids):**
  - **หมวก & เครื่องประดับ (Hats):** ปรับเป็น 4 คอลัมน์ (`repeat(4, 1fr)`) จัดเรียงกระชับสวยงาม ไม่กินพื้นที่แนวตั้ง
  - **ทรงผม (Hairstyles):** ปรับเป็น 4 คอลัมน์ ครบ 20 ทรงพอดีเป๊ะใน 5 แถว มองเห็นครบถ้วนรวดเร็ว
  - **แบบเสื้อผ้า (Shirts):** ปรับเป็น 5 คอลัมน์ วางครบทั้ง 5 สไตล์บนแถวเดียว ไม่ต้องเลื่อนจอ
  - **แบบกางเกง (Pants):** ปรับเป็น 4 คอลัมน์ วางครบทั้ง 4 สไตล์บนแถวเดียว
  - **ชุดคอสตูมพิเศษ (Costumes):** ปรับเป็น 4 คอลัมน์ 8 สไตล์ใน 2 แถวสมดุล สวยงาม
- **3. เสริมความชัดเจนของฟอนต์และองค์ประกอบ (Enhanced Typography & Controls):**
  - ริบบอนหัวข้อปรับขนาดเป็น **18px** เด่นสง่า
  - แท็บเมนูและหัวข้อย่อยปรับขนาดเป็น **15px**
  - ปุ่มตัวเลือกขนาด **14px** พร้อม padding หนานุ่มกดสบาย
  - สวอทช์สีขยายเป็น **34px** สวยงามชัดเจน
  - ปุ่มสั่งการด้านล่าง: สุ่มชุด/หมุนตัว **15px**, ยืนยันผจญภัย **18px**
- **Backup Snapshot:** `_backup/versions/v1.7.6-extra-wide-dressing-room/`

---

## [v1.7.5] - 2026-09-22
### 🪞 ขยายขนาดหน้าต่างแต่งตัว (Dressing Room), ปรับฟอนต์ใหญ่ขึ้น +2 ขนาด และยกเครื่องดีไซน์พรีเมียม
- **1. ขยายขนาดหน้าต่างแต่งตัวให้กว้างและโปร่งขึ้นอย่างลงตัว (Expanded Dressing Room Window):**
  - ขยายความกว้างของการ์ดแต่งตัวละคร (`.customization-card`) จาก 500px เพิ่มเป็น **620px** (ขยายออกไปทางซ้ายตามเส้นมาร์กเกอร์สีแดงของผู้ใช้)
  - ปรับระยะขอบหน้าจอ (`#customization-ui-overlay`) เป็น `padding-right: 24px` เพื่อให้ขอบซ้ายของการ์ดยื่นออกไปพอดีติดกับรัศมีวงแสงสปอตไลต์ของตัวละครทางด้านซ้ายโดยไม่ทับตัวละคร
  - ขยายความสูง `max-height: 92vh` และพื้นที่เนื้อหาด้านใน `max-height: 55vh` ทำให้มองเห็นตัวเลือกได้โปร่งสบายตา ไม่แออัด
- **2. ปรับขนาดฟอนต์ใหญ่ขึ้น +2 ขนาดทั่วทั้งหน้าต่าง (Font Size +2 Upgrade):**
  - **ริบบอนหัวข้อหน้าต่าง (Header Ribbon):** ปรับฟอนต์จาก 15px -> **17px** พร้อมเอฟเฟกต์แสงเงาคมชัด
  - **แท็บเมนูหมวดหมู่ (Custom Nav Tabs):** ปรับฟอนต์จาก 12px -> **14px** พร้อมระยะกดที่กดง่ายขึ้น
  - **หัวข้อย่อย (Subgroup Titles):** ปรับฟอนต์จาก 12px -> **14px** โดดเด่นด้วยโทนสีทองสว่าง
  - **ปุ่มตัวเลือกทรงผม/หมวก/เสื้อผ้า (Option Buttons):** ปรับฟอนต์จาก 11px -> **13.5px / 14px** อ่านชื่อภาษาไทยและอังกฤษได้ชัดเจนในระยะสายตา
  - **ปุ่มชุดคอสตูมพิเศษ (Costume Buttons):** จัดวางแบบ 2 คอลัมน์กว้างขวาง ฟอนต์ **14px**
  - **กล่องข้อความและวงล้อสีอิสระ (Color Pickers):** ปรับฟอนต์หัวข้อเป็น **13px** และคำอธิบายย่อยเป็น **12px**
  - **ปุ่มสั่งการด้านล่าง (Action Buttons):**
    - ปุ่ม `🎲 สุ่มชุด` และ `🔄 หมุนตัว`: ปรับฟอนต์เป็น **14px**
    - ปุ่ม `🌟 เข้าสู่การผจญภัย`: ปรับฟอนต์เป็น **17px** ชัดเจนและน่ากดมากยิ่งขึ้น
- **3. ยกระดับดีไซน์เรโทรแฟนตาซีสุดพรีเมียม (Rich Aesthetics & Visual Enhancement):**
  - **กรอบการ์ดแบบ Obsidian Glass:** พื้นหลังไล่เฉดเข้มเงาหรูหรา พร้อมกรอบทอง 2 ชั้น (`var(--gold-highlight)`) และเอฟเฟกต์แสงเงาออร่าทองเรืองแสงรอบขอบหน้าต่าง
  - **ริบบอนสีทับทิมหลวง (Imperial Ruby Ribbon):** สีแดงเข้มไล่เฉด ขอบทองนูน มีมิติแบบหน้าต่างเกม RPG คลาสสิก
  - **ปุ่มสัมผัส Tactile 3D Buttons:** ดีไซน์ปุ่มแบบมีมิติ พร้อมเอฟเฟกต์ Hover ยกตัวนุ่มนวลและเรืองแสงสีฟ้ามานา (`#38bdf8`) สถานะ Active เป็นสีเขียวมรกตเรืองแสงพร้อมเงาสะท้อนสวยงาม
  - **สวอทช์สีขนาดใหญ่ขึ้น (32px):** มองเห็นเฉดสีได้ชัดเจน เมื่อเลือกจะขยายขนาดพร้อมวงแหวนสีทองเรืองแสง
  - **แถบเลื่อน Scrollbar สไตล์แฟนตาซี:** โทนสีอำพันทอง-ดำกลมกลืนกับตัวเกม
- **Backup Snapshot:** `_backup/versions/v1.7.5-expanded-dressing-room/`

---

## [v1.7.4] - 2026-09-22
### 🌿 เกาะที่ 1 ครบทุกด่าน: 11 มินิเกมพืชพรรณ, ย้ายประตูบอสสู่พฤกษาจันทรา (โซนสุดท้าย), และมหาศึกบอส 10 ข้อ
- **1. เติมเต็มมินิเกมครบถ้วนทุกโซนในเกาะที่ 1 (Complete All Minigames for Island 1):**
  - เกาะที่ 1 มีทั้งหมด 12 เขต (12 Eco-Zones) โดยได้รับการออกแบบมินิเกมครบถ้วน 11 เขต และเขตสุดท้ายเป็นแดนพำนักศักดิ์สิทธิ์:
    - **Zone 1 (`holy_chapel` - เรือนเพาะชำ Sky Nursery):** มินิเกมจำลองเพาะกล้าอัจฉริยะ (Aeroponics Seedling Simulator) รักษาสมดุลความชื้น อุณหภูมิ และแสง ป้องกันต้นยืด (Etiolation)
    - **Zone 2 (`abandoned_village` - ทุ่งฟื้นฟูดิน Farmland):** มินิเกมห้องทดลองปรับปรุงค่า pH ของดิน (Soil pH Mixer Lab) เติมปูนขาว/โดโลไมท์ปรับสู่ 6.0 - 7.0
    - **Zone 3 (`drawbridge` - เตรียมแปลงปลูก Land Prep):** มินิเกมจัดเรียงขั้นตอนการเตรียมแปลงดิน (Sort It Right) ไถดะ -> ตากดิน -> ไถแปร -> ใส่ปุ๋ย/ปูนขาว -> ยกร่องคลุมดิน
    - **Zone 4 (`rodenia_chapel` - พฤกษาสมุนไพร Botanical):** [NEW] มินิเกมสกัดและจับคู่สมุนไพรอารักขาพืช (Herbal Bio-Extract Lab) — สะเดา (Neem) กำจัดหนอน/เพลี้ย, ตะไคร้หอมขับไล่แมลงบิน, ข่า/ขมิ้นชันยับยั้งเชื้อรา, ดาวเรืองกำจัดไส้เดือนฝอยรากปม
    - **Zone 5 (`buried_church` - รากพืชใต้พิภพ Rhizosphere):** มินิเกมชีววิธีพิทักษ์แปลง (Bug Defender) เลือกแมลงเต่าทอง (ตัวห้ำ) และสารสกัดสะเดา
    - **Zone 6 (`ghost_town` - เกษตรอัจฉริยะ AgriTech City):** มินิเกมจิ๊กซอว์จับคู่วิเคราะห์และแก้ปัญหาเกษตรอัจฉริยะ (Knowledge Jigsaw)
    - **Zone 7 (`sewers` - บึงอควาโปนิกส์ Aquaponics):** มินิเกมสปีดควิซระบบหมุนเวียนน้ำและระบบนิเวศปลา-พืช (Speed Quiz Blitz)
    - **Zone 8 (`canyon` - สะวันนาวนเกษตร Agroforestry):** มินิเกมจัดสรรพืชทนแล้งตามฤดูกาล (Drought Crop Selector) ปลูกข้าวโพดและมันสำปะหลังหยั่งรากลึก
    - **Zone 9 (`pilgrimage` - นาขั้นบันได Rice Terraces):** [NEW] มินิเกมควบคุมระบบผันน้ำนาขั้นบันไดและฝายชะลอน้ำ (Sky Rice Terraces Water Dam) ปรับวาล์ว 3 ขั้นสู่สภาวะ Slow & Store ดักตะกอนและป้องกันดินถล่ม
    - **Zone 10 (`laboratory` - คลังเมล็ดพันธุ์ Seed Vault):** [NEW] มินิเกมคาลิเบรตคลังเมล็ดพันธุ์ไครโอเจนิก (Cryogenic Seed Vault Calibrator) ปรับอุณหภูมิห้องเย็น -18°C และความชื้นเมล็ด 4% - 6% ตามมาตรฐาน Svalbard
    - **Zone 11 (`white_cathedral` - ทุ่งรวงทอง Golden Harvest):** [NEW] มินิเกมปรุงธาตุอาหารพืชหลักทองคำ N-P-K (N-P-K Golden Harvest Blender) ผสมสัดส่วน 1-2-3 เน้นโพแทสเซียม (K) สูงสุดในระยะออกรวงสะสมแป้งเมล็ดเต่ง
- **2. ย้ายประตูบอสสู่โซนสุดท้าย: 'พฤกษาจันทรานิรันดร์' (Zone 12 - Sacred Sanctuary):**
  - **Zone 12 (`lunar_gallery` - พฤกษาจันทรา Tree of Life):** เป็นโซนเดียวที่ **ไม่มีมินิเกม** ตามคำสั่งของผู้ใช้!
  - ภายในโซนทำหน้าที่เป็นแดนพำนักศักดิ์สิทธิ์สูงสุด (Sacred Final Haven):
    - จุดเซฟประจำโซน: แท่นพฤกษาใต้แสงจันทร์ (`altar_lunar`)
    - ตัวละคร Lore NPC: ผู้เฒ่าเทพีแห่งพฤกษาจันทรา (`The Moon Witch`) มอบคำอวยพรและเรื่องราว
    - ไอเทมล้ำค่า: กุญแจจันทรานิรันดร์ (`item_lunar_key`)
    - ประตูบอสสุดท้าย (`portal_boss`): ตรวจสอบความพร้อม หากผู้เล่นพิชิตมินิเกมครบทั้ง 11 เขตกสิกรรม มหาประตูจะปลดล็อคให้เข้าสู่ศึกประลองปัญหาสูงสุด
- **3. ยกระดับคำถามบอสเป็น 10 ข้อครอบคลุมทุกมินิเกมในเกาะที่ 1 (10 Comprehensive Boss Questions):**
  - ปรับปรุงข้อสอบบอสใน `MASTER_DATABASE.bossQuestions` ให้มี **10 ข้อตรงตามความรู้จริง** จากทั้ง 11 เขตของเกาะพืชพรรณ:
    1. ละอองสารอาหารและออกซิเจนในระบบ Aeroponics (Zone 1)
    2. การแก้ดินกรดด้วยปูนขาวและโดโลไมท์ pH 6.0 - 7.0 (Zone 2)
    3. ลำดับมาตรฐานการเตรียมแปลงปลูกและการไถตากดิน (Zone 3)
    4. สาร Azadirachtin ในสะเดาขัดขวางการลอกคราบหนอน (Zone 4)
    5. ชีววิธีโดยแมลงเต่าทองตัวห้ำกินเพลี้ยอ่อน (Zone 5)
    6. เซนเซอร์ความชื้นดินและระบบ Fertigation ใน Smart Farm (Zone 6)
    7. วงจรไนโตรเจนและแบคทีเรียไนตริฟายอิงใน Aquaponics (Zone 7)
    8. พืชทนแล้งรากลึกและการคลุมฟางรักษาความชื้น (Zone 8)
    9. การชะลอน้ำและดักตะกอนดินในนาขั้นบันไดและฝายชะลอน้ำ (Zone 9)
    10. อุณหภูมิ -18°C / ความชื้น 4-6% ในคลังเมล็ดพันธุ์ + บทบาทของโพแทสเซียม (K) ในการสร้างแป้งเมล็ดเต่ง (Zone 10 & 11)
- **4. Sub-map & UI Enhancement:**
  - แผนที่ย่อย Sub-map (กด M) เพิ่มแท็กไอคอน `🎮` บนโหนดที่มีมินิเกม และไอคอนกะโหลก `💀` บนเขตพฤกษาจันทราที่มีบอส
  - มินิเกมใหม่ทุกด่านมีปุ่ม `🚪 ออกจากมินิเกม`, ปุ่ม `✕`, และรองรับคีย์บอร์ด `Escape` ครบถ้วน
- **Backup Snapshot:** `_backup/versions/v1.7.4-complete-island1-minigames/`

---

## [v1.7.3] - 2026-09-22
### 💾 ยกเครื่องระบบเซฟ: ลบข้อมูลเกลี้ยง 100%, แยกช่องเซฟอิสระ, และแยกข้อมูลตามบัญชีผู้ใช้ (Save System Overhaul)
- **1. ตรวจสอบและแก้ไขการลบข้อมูลในเซฟ (Complete Wipe on Deletion):**
  - ลบข้อมูล JSON ออกจาก LocalStorage อย่างถาวร (`localStorage.removeItem`) ทั้งคีย์แบบระบุบัญชีและคีย์ Legacy เดิม
  - **แก้ปัญหาข้อมูลค้างในหน่วยความจำ (In-Memory Leak):** หากผู้เล่นลบช่องเซฟที่กำลังเล่นอยู่ ระบบจะเรียก `resetGameProgressState()` เพื่อล้างคะแนน (`totalScore = 0`), กระเป๋าไอเทม (`inventory = []`), มินิเกมที่ผ่านแล้ว (`minigamesCompleted = {}`), แผนที่ที่ค้นพบ, รูปร่าง NPC, และพิกัดตัวละครใน RAM ทันที พร้อมเซ็ต `currentSaveSlot = null` เพื่อป้องกันไม่ให้การ Auto-save นำข้อมูลเก่ามาเขียนทับช่องที่เพิ่งลบไป
- **2. แก้ปัญหาช่องเซฟปะปนกัน (100% Slot Isolation):**
  - เดิมทีเมื่อผู้เล่นกด "➕ เล่นเกมใหม่ (New Game)" ในช่องเซฟที่ 2 หรือ 3 ระบบไม่ได้รีเซ็ตตัวแปรเกมใน RAM ทำให้ตัวละครใหม่ใน Slot 2 ได้รับคะแนน, ไอเทม และมินิเกมที่ผ่านแล้วมาจาก Slot 1
  - เพิ่มการเรียก `resetGameProgressState()` ก่อนเริ่ม New Game และก่อนโหลด Continue Game ในทุกช่องเซฟ ทำให้ช่องเซฟ 1, 2, 3 แยกขาดจากกันโดยสิ้นเชิง ไม่มีการรั่วไหลของข้อมูลระหว่างช่อง
- **3. ระบบแยกช่องเซฟตามบัญชีผู้ใช้ (Account-Scoped Save Slots):**
  - เดิมทีใช้คีย์กลางร่วมกัน (`harvest_frontier_save_slot_X`) ทำให้ผู้ใช้ต่างคนบนคอมเครื่องเดียวกันมองเห็นและเล่นทับเซฟของกันและกัน
  - ปรับระบบคีย์ใหม่ให้ผูกกับ User ID:
    - สมาชิกที่ล็อกอิน: `harvest_frontier_u_{userId}_save_slot_{slotId}` (เช่น บัญชีคุณ mild จะมี 3 สล็อตของตัวเอง)
    - ผู้เล่นทั่วไป (Guest): `harvest_frontier_guest_save_slot_{slotId}`
  - **ระบบ Legacy Migration:** ตรวจสอบอัตโนมัติว่าหากผู้ใช้มีเซฟเดิมก่อนการปรับปรุง ระบบจะโอนย้ายข้อมูลเดิมเข้ามาผูกกับบัญชีปัจจุบันให้อัตโนมัติ โดยข้อมูลไม่สูญหาย
  - เพิ่มป้ายแสดงสถานะบัญชีบนหน้าต่างเลือกเซฟ (`#save-slots-account-badge`) ให้เห็นชัดเจนว่ากำลังเปิดดูเซฟของบัญชีใด
- **Backup Snapshot:** `_backup/versions/v1.7.3-save-isolation-account-scoping/`

---

## [v1.7.2] - 2026-09-22
### 🚪 เพิ่มปุ่มและช่องทางออกจากมินิเกมทุกด่าน (Minigame Exit & Close Overhaul)
- **Root Cause & Feedback:** ผู้เล่นเปิดมินิเกมจัดเรียงขั้นตอนการเตรียมแปลงปลูก (`🔀 มินิเกม : เรียงลำดับขั้นตอนให้ถูกต้อง`) แล้วจำเนื้อหาไม่ได้ หรือไม่รู้คำตอบ แต่เดิมทีมีเพียงปุ่ม `✨ ยืนยันลำดับ` เพียงปุ่มเดียว ทำให้ผู้เล่นติดอยู่ในมินิเกม (Trapped in Modal) ไม่สามารถปิดหน้าต่างเพื่อกลับไปอ่านความรู้กับ NPC หรือเดินสำรวจใหม่ได้
- **Comprehensive Solution:**
  - **1. ปุ่มกากบาทปิดหน้าต่าง (`✕`) ใน Ribbon หัวข้อ:** เพิ่มปุ่ม `.retro-btn-close` สีแดงคริมสันที่มุมบนขวาของริบบอนชื่อมินิเกมทุกด่าน
  - **2. ปุ่มออกจากมินิเกม (`🚪 ออกจากมินิเกม`):** เพิ่มปุ่มสไตล์ `.retro-btn-secondary` สีสเลทเข้มคมชัด ด้านข้างปุ่มยืนยันคำตอบอย่างลงตัว ไม่กินพื้นที่ และมองเห็นได้ชัดเจน
  - **3. คีย์ลัดแป้นพิมพ์ `Escape`:** อัปเดตคีย์บอร์ดอีเวนต์ให้กดปุ่ม `Escape` แล้วปิดมินิเกมใดๆ ที่เปิดอยู่ทันที พร้อมคืนค่าสถานะเกมสู่การเดินสำรวจ (`gameState = "PLAYING"`) และเล่นเสียงตอบสนอง
  - **4. ปรับใช้ครอบคลุมทุกมินิเกมของเกาะ:**
    - ด่านจัดเรียงขั้นตอนเตรียมดิน (`modal-minigame-sort`)
    - ด่านห้องทดลองผสมสารปรับ pH ดิน (`modal-minigame-soil`)
    - ด่านระบบจำลองเพาะกล้า Aeroponics (`modal-minigame-nursery`)
    - ด่านจัดสรรพืช (`modal-minigame-season`)
    - ด่านชีววิธีศัตรูพืช (`modal-minigame-pest`)
    - ด่านจับคู่ปัญหาเกษตร (`modal-minigame-jigsaw`)
    - ด่าน Speed Quiz (`modal-minigame-speed`)
    - หน้าต่างการ์ดความรู้ก่อนเริ่มมินิเกม (`modal-knowledge-card`)
- **Backup Snapshot:** `_backup/versions/v1.7.2-minigame-exit-buttons/`

---

## [v1.7.1] - 2026-09-22
### 🗑️ เพิ่มหน้าต่างยืนยันการลบเซฟแบบ Custom GUI สวยงาม (Custom Delete Save Slot Modal)
- **Root Cause & Feedback:** เดิมทีการกดปุ่มถังขยะสีแดงเพื่อลบช่องเซฟในหน้าเลือกเซฟ จะขึ้นกล่องข้อความเตือนของเบราว์เซอร์ (`window.confirm`) ซึ่งดูไม่สวยงามและขัดกับธีมเกมเรโทร-พิกเซลแฟนตาซี
- **Custom GUI Overhaul:**
  - สร้าง Modal ยืนยันการลบข้อมูล `#modal-confirm-delete-slot` สไตล์เรโทรแฟนตาซี พร้อมเอฟเฟกต์ไฟนีออนสีแดงเรืองแสงรอบขอบหน้าต่าง
  - ไอคอนถังขยะอนิเมชันสั่นเตือน `🗑️` พร้อมวงแสงออร่าสีแดงพัลส์ (Pulsing Red Aura)
  - กล่องพรีวิวข้อมูลเซฟที่จะลบ: แสดงหมายเลขช่องเซฟ, ชื่อตัวละคร, โลเคชันปัจจุบัน, คะแนนสะสม และวันเวลาที่บันทึก
  - กล่องข้อความแจ้งเตือนสีแดงเตือนความปลอดภัย: ระบุชัดเจนว่าข้อมูลจะสูญหายถาวร
  - ปุ่มกดยืนยันการลบ `🗑️ ยืนยันการลบข้อมูล` สีแดงไล่ระดับ และปุ่ม `❌ ยกเลิก` พร้อมรองรับการกดปุ่ม `Escape` บนคีย์บอร์ดเพื่อยกเลิกได้อย่างรวดเร็ว
- **Backup Snapshot:** `_backup/versions/v1.7.1-custom-delete-gui/`

---

## [v1.7.0] - 2026-09-22
### 🌾 ยกเครื่องระบบเกมตามข้อเสนอแนะการนำเสนอ (Presentation Feedback Overhaul)
- **1. ระบบล็อกประตูตามเงื่อนไขมินิเกม (Stage Minigame Gate Locking):**
  - ล็อกประตูทางผ่านทุกด่าน ไม่ให้ผู้เล่นเดินข้ามด่านได้โดยไม่ผ่านมินิเกมประจำด่านก่อน
  - ด่าน 1 (`holy_chapel`): ต้องผ่านห้องเพาะกล้าลอยฟ้า (`reqMinigame: "nursery"`) จึงจะเปิดประตูไปด่าน 2
  - ด่าน 2 (`abandoned_village`): ต้องผ่านแปลงทดสอบดินกรด pH 6.0-7.0 (`reqMinigame: "soil"`) จึงจะเปิดประตูไปด่าน 3
  - ด่าน 3 (`drawbridge`): ต้องผ่านแท่นจัดเรียงขั้นตอนเตรียมแปลงดิน (`reqMinigame: "sort"`) จึงจะเปิดประตูสู่มหาวิหารห้องบอส
  - แสดงป้ายชื่อประตูสีแดงเรืองแสง `tag-portal-locked` พร้อมไอคอน 🔒 และเรนเดอร์ม่านพลังศิลาพร้อมแม่กุญแจบน Canvas
  - เมื่อผู้เล่นพยายามกด [E] จะมีเสียงปฏิเสธพร้อมแจ้งเตือน Toast บอกเงื่อนไขที่ต้องทำอย่างชัดเจน
- **2. ระบบปรับขนาดตัวอักษรในหน้าตั้งค่า สำหรับฉายโปรเจกเตอร์ (Font Size & Accessibility):**
  - เพิ่มตัวเลือกปรับขนาดตัวอักษร 3 ระดับในหน้าตั้งค่า (กด Esc หรือกดปุ่มตั้งค่า): ปกติ (100%), ใหญ่ (120%), ใหญ่พิเศษ (138%)
  - ควบคุมผ่าน CSS Variable `--game-font-scale` และคลาสบน `body` (`font-scale-normal`, `font-scale-large`, `font-scale-xlarge`)
  - รองรับทั้งกล่องบทสนทนา NPC (`dialogue-text`), ข้อสอบบอส (`quiz-question-text`), ป้ายชื่อลอย (`floating-nametag`) โดยจัดวางเลย์เอาต์ยืดหยุ่น ป้องกันตัวหนังสือล้นจอ 100%
- **3. ปรับสมดุลและปรับเนื้อหาให้ตรงกับเกาะแห่งพืชพันธุ์ (Curriculum Alignment):**
  - เกาะที่ 1 เป็น **"เกาะแห่งพืชพันธุ์" (Plants & Soil)** โดยเฉพาะ: ลบมินิเกมและคำถามเกี่ยวกับภัยแล้ง/ศัตรูพืชออกจากเกาะ 1 เพื่อไม่ให้เนื้อหาข้ามไปทับเกาะ 2 (ฤดูกาล) และเกาะ 3 (ศัตรูพืช)
  - ปรับคำถามบอส 8 ข้อให้สะท้อนความรู้จากมินิเกม 3 ด่าน (การงอกของเมล็ดพันธุ์, แสงแดด, ดินกรดและปูนขาว/โดโลไมท์, การเตรียมดินไถดะตากดิน, ธาตุอาหาร N-P-K)
- **4. แก้ไขบั๊กทางเข้าห้องบอสสุดท้าย (Boss Room Entry Fix):**
  - แก้ไข `portal_boss` ในห้อง `white_cathedral` ให้ตรวจสอบเงื่อนไขมินิเกมครบทั้ง 3 ด่าน และเรียก `startBossBattle()` ได้อย่างสมบูรณ์
- **5. ระบบคะแนนต่อสู้บอสและแสดงผลในหน้าโปรไฟล์ (Boss Scoring & Profile Progress):**
  - การตอบคำถามบอสถูกแต่ละข้อจะได้รับคะแนนตามคอมโบ (100 แต้ม x Combo)
  - เมื่อพิชิตบอส คะแนนรวมจะถูกบันทึกลงฐานข้อมูล PostgreSQL ผ่าน `/api/scores` พร้อมชื่อผู้เล่น และถ้วยรางวัล "พิทักษ์พืชพันธุ์"
  - อัปเดต `/api/me` และ `/profile` ให้ดึงคะแนนและประวัติการเล่นจริง แสดงสถานะ "เกาะที่ 1: พืชพันธุ์และดิน - ผ่านแล้ว 🎉", คะแนนบอส, และถ้วยรางวัล
- **Backup Snapshot:** `_backup/versions/v1.7.0-presentation-feedback-overhaul/`

---

## [v1.6.3] - 2026-09-22
### 🔒 ป้องกันบั๊ก redirect_uri_mismatch ด้วย Canonical Domain บน Cloud
- **Root Cause:** เมื่อกดเปิดเว็บจากปุ่ม Deployment บน Vercel Dashboard บัญชีเบราว์เซอร์จะเปิดผ่านโดเมนพรีวิวชั่วคราว (`https://897-njp59jvih-harvestfrontiergame.vercel.app`) ทำให้ Redirect URI ที่ส่งไป Google ไม่ตรงกับที่ลงทะเบียนไว้ใน Google Cloud Console
- **Fix Applied:**
  - ปรับปรุง [app/api/auth/google/route.js](file:///c:/Users/MILD2/Documents/%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%99%E0%B9%89%E0%B8%AD%E0%B8%87%E0%B8%9D%E0%B8%B6%E0%B8%81%E0%B8%87%E0%B8%B2%E0%B8%99/Project%20harvest%20frontier/app/api/auth/google/route.js) และ [app/api/auth/callback/google/route.js](file:///c:/Users/MILD2/Documents/%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%99%E0%B9%89%E0%B8%AD%E0%B8%87%E0%B8%9D%E0%B8%B6%E0%B8%81%E0%B8%87%E0%B8%B2%E0%B8%99/Project%20harvest%20frontier/app/api/auth/callback/google/route.js) ให้ล็อกใช้ Canonical Domain `https://897-three.vercel.app/api/auth/callback/google` เสมอเมื่อรันบน Cloud
  - ส่งผลให้ไม่ว่าจะเปิดเว็บผ่านโดเมนใด หรือพรีวิวตัวไหนของ Vercel ระบบจะวิ่งเข้า Google OAuth ได้อย่างถูกต้อง 100% เสมอ
- **Backup Snapshot:** `_backup/versions/v1.6.3-fix-oauth-canonical-redirect/`

---

## [v1.6.2] - 2026-09-22
### 🧹 รีเซ็ตข้อมูลผู้ใช้ทั้งหมดในฐานข้อมูล (Database User Clean Reset)
- **Data Backup:** สำรองข้อมูลผู้ใช้เดิมทั้งหมด (6 บัญชี) ลงใน `_backup/users_backup_1790047821809.json` เพื่อความปลอดภัย
- **Truncate & Identity Restart:** ทำการ Truncate ตาราง `users` และ `player_scores` พร้อม Restart Auto-Increment Sequence (เริ่มนับ ID ใหม่จาก 1)
- **Verification:** ตรวจสอบยอดคงเหลือ `users = 0`, `player_scores = 0` พร้อมสำหรับการทดสอบสมัครสมาชิกใหม่ทั้งแบบปกติและผ่าน Google
- **Utility Script:** เพิ่มสคริปต์ [clean-users.js](file:///c:/Users/MILD2/Documents/%E0%B8%87%E0%B8%B2%E0%B8%99%E0%B8%99%E0%B9%89%E0%B8%AD%E0%B8%87%E0%B8%9D%E0%B8%B6%E0%B8%81%E0%B8%87%E0%B8%B2%E0%B8%99/Project%20harvest%20frontier/clean-users.js) สำหรับการบำรุงรักษาในอนาคต

---

## [v1.6.1] - 2026-09-22
### 🛠️ แก้ไขข้อผิดพลาด Turbopack Font Rewrite ตอน Build บน Vercel
- **Root Cause:** แท็ก `<link href="https://fonts.googleapis.com/css2?...">` ในหน้า HTML สำรองของ `/api/auth/google` ถูกระบบ Turbopack ของ Next.js พยายามแปลงเป็น Font Asset ทำให้ติดเงื่อนไข Assertion `next/font/google queries have exactly one entry`
- **Fix Applied:**
  - นำแท็ก `<link>` ของ Google Fonts ภายนอกออกจาก Route Handler และสลับมาใช้ System Font Stack ที่เบาและปลอดภัย
- **Verification:** ผ่านการทดสอบ `next build` ผ่านฉลุย 100% (Compiled successfully in 5.5s, 23 routes)

---

## [v1.6.0] - 2026-09-22
### 🔑 เพิ่มระบบเชื่อมต่อ Google OAuth (Sign in & Sign up with Google)
- **Google Social Authentication Button & UI:**
  - เพิ่มปุ่ม "เข้าสู่ระบบด้วย Google" ในหน้า `/auth/login` และ "สมัครสมาชิกด้วย Google" ในหน้า `/auth/register` พร้อมโลโก้ SVG Google ตามมาตรฐาน
  - เพิ่มเส้นแบ่งโมเดิร์น "หรือ" ใน `styles/auth.module.css`
- **Backend OAuth Engine:**
  - สร้าง Endpoint `/api/auth/google`: นำทางไปยัง Google OAuth Consent Screen พร้อมหน้าแนะนำการตั้งค่าในกรณีที่ยังไม่ได้ใส่ Client ID
  - สร้าง Endpoint `/api/auth/callback/google`: รับ Authorization Code แลก Token ดึงโปรไฟล์ผู้ใช้ เชื่อมโยงบัญชีอัตโนมัติในฐานข้อมูล PostgreSQL และสร้าง Session Cookie เข้าเล่นเกมทันที
- **Backup Snapshot:** `_backup/versions/v1.6.0-google-oauth-integration/`

---

## [v1.5.1] - 2026-09-22
### 🐛 แก้ไขบั๊กหน้าสมัครสมาชิก (/auth/register) รีเฟรชตัวเองไม่หยุด (Infinite Reload Loop Fix)
- **Root Cause:** Next.js 16 Dev Server รันด้วย Turbopack และเกิดข้อผิดพลาดระดับ Fatal Panic ใน Windows (`Failed to write app endpoint /auth/register/page: Next.js package not found`) เมื่อ HMR แครชจึงสั่งให้ไคลเอนต์เบราว์เซอร์ทำ Hard Reload วนลูปไม่สิ้นสุด
- **Fix Applied:**
  - ล้างไฟล์แคชเก่าตกค้าง `.next` ที่ติดมาจากการย้ายเครื่อง
  - สลับโหมด Dev Server เป็น `--webpack` เพื่อเสถียรภาพสูงสุดบน Windows
- **Verification:** ผ่านการทดสอบด้วย Browser Subagent: หน้าเว็บนิ่ง 100%, กรอก Username, Email, Password ได้ราบรื่น
- **Files Modified:**
  - `package.json` — อัปเดตสคริปต์ `"dev": "next dev --webpack"`
- **Backup Snapshot:** `_backup/versions/v1.5.1-fix-register-reload-loop/`

---

## [v1.5.0] - 2026-09-16
### 🌱 เพิ่มมินิเกม "ห้องเพาะกล้าลอยฟ้า" — เรือนเพาะชำ (เกาะ 1 ด่าน 1) ให้ความรู้ควบคู่การเล่น
- **Nursery Seedling Lab Minigame (ห้องเพาะกล้า):**
  - ผู้เล่นเลือกสภาวะ 3 ด้าน (ความชื้น, อุณหภูมิ, แสง) เพื่อเพาะเมล็ดพันธุ์ให้งอกสำเร็จ
  - คำตอบที่ถูกต้อง: ชุ่มชื้นพอดี + อบอุ่น 25-30°C + แสงเพียงพอ
  - แสดง Visual Feedback แบบ Real-time: เมล็ดงอก ✨ หรือเหี่ยว 🥀 ตามสภาวะ
  - ตอบผิดจะบอกสภาวะที่ไม่ถูกต้อง + ให้ลองใหม่ ตอบถูกจะสรุปความรู้ 3 ปัจจัย + Aeroponics
- **Knowledge Card ก่อนเข้ามินิเกม:**
  - แสดงเนื้อหาเรื่อง Germination, Etiolation, Aeroponics ให้ผู้เล่นอ่านก่อนเริ่มเล่น
- **อัปเดต NPC Vendetta:** ปรับ dialogue ให้แนะนำผู้เล่นไปเล่นมินิเกมก่อนออกเกาะ
- **Entity Layout:** เพิ่ม minigame_nursery entity ที่ x:550, ขยับ altar ไป x:900 และ item ไป x:1250
- **Files Modified:**
  - `public/js/main.js` — เพิ่ม nursery state, entity, handleInteraction handler, startNurseryLab, submitNurseryLab
  - `app/game/page.js` — เพิ่ม modal HTML ห้องเพาะกล้า
  - `public/css/style.css` — เพิ่ม nursery minigame CSS styles + animations
- **Backup Snapshot:** `_backup/versions/v_nursery_minigame/`

---

## [v1.4.4] - 2026-09-10
### 🎭 ปรับระบบคอสตูม NPC: สุ่มเพียง 1 ชุดพิเศษให้กับ NPC เพียง 1 ตัวในทั้งเกม (Single Lucky NPC Costume Easter Egg)
- **Single Lucky NPC Costume System (1 เกม มี NPC ใส่ชุดคอสตูมพิเศษเพียง 1 ตัวเท่านั้น):**
  - ปรับตรรกะ `randomizeAllNpcAppearances` จากเดิมที่กระจายคอสตูมทั้ง 7 ชุดให้กับ 7 NPC เป็นการสุ่มคอสตูม 1 ชุด (จาก กล้วย, คิริโตะ, นารูโตะ, ลูฟี่, โกคู, ไดโนเสาร์, ไซเบอร์) ให้กับ NPC ผู้โชคดีเพียง **1 ตัวเดียวในทั้งเกม** จากบรรดา NPC ทุกเกาะ
  - NPC ตัวอื่นๆ ที่เหลือทั้งหมดในทั้ง 12 เกาะ จะสวมใส่เสื้อผ้า เครื่องแต่งกาย ทรงผม หมวก และสีสันที่สุ่มตามปกติในธีมชาวสวน/ชาวบ้านทั่วไป
  - เพิ่มระบบตรวจจับและปรับแก้ Save Slot เดิม (Sanitization) หากผู้เล่นโหลดเซฟเก่าที่มี NPC สวมคอสตูมหลายตัว ระบบจะคงไว้เพียง 1 ตัวแบบสุ่ม และรีเซ็ตตัวที่เหลือให้เป็นชุดปกติทันที
- **Browser Cache Buster:**
  - อัปเดตพารามิเตอร์ `?v=1.4.4` ใน `page.js`
- **Files Modified:**
  - `app/game/page.js`
  - `public/js/main.js`
- **Backup Snapshot:** `_backup/versions/v1.4.4-single-npc-costume/`

---

## [v1.4.3] - 2026-09-10
### 🏷️ คืนชีพและอัปเกรดป้ายชื่อลอยเหนือหัวระดับ Vector คมชัด 100% (Ultra-Crisp HTML Overhead Badges & HUD Notification)
- **100% Vector HTML Overhead Nametags (ป้ายชื่อและข้อความลอยเหนือหัวคมชัดเทียบเท่า UI):**
  - ย้ายการแสดงผลชื่อผู้กล้า (`👑 ผู้กล้า`), ชื่อ NPC (`พฤกษากร Vendetta`), แท่นศักดิ์สิทธิ์ (`🌱 แท่นพฤกษาเวหา`), กล่องไอเทม, ซุ้มประตูมิติ, และข้อความปฏิสัมพันธ์ (`💬 กด [E]`) จาก 540p Canvas มาเป็น HTML DOM Element แบบ Vector
  - แก้ไขจุดที่ทำให้ป้ายชื่อไม่ขึ้นในหน้าจอ (เชื่อมต่อ `updateFloatingTags()` ใน Game Render Loop พร้อมรองรับทั้งโหมด `PLAYING` และ `DIALOGUE`)
  - ตรวจจับชื่อผู้กล้าพร้อม Fallback อัตโนมัติ (หากยังไม่ได้ตั้งชื่อจะแสดง "ผู้กล้า" อย่างสวยงาม ไม่เป็นค่าว่างหรือขีด)
  - ดีไซน์กรอบป้ายชื่อแบบ Modern Fantasy RPG: ขอบมน โทนสีตามประเภทเอนทิตี เงาละมุน (Soft Shadow) และไม่เกิดอาการเบลอเมื่อขยายหน้าจอเป็น Full HD / 2K / 4K
- **Crisp HUD Top Notification Banner:**
  - อัปเกรดแถบแจ้งเตือนด้านบน (`✨ ได้รับไอเทม...`, `📍 เข้าสู่...`) เป็น Vector HTML Animation แบนเนอร์ลอยเด่นชัดสวยงาม
  - ปรับตำแหน่งลงมาที่ `top: 60px` เพื่อไม่ให้ทับซ้อนกับ Top HUD Tracker และปุ่มเมนู
- **Zero-Distortion 16:9 Viewport Sync:**
  - ปรับสมดุล `#game-viewport-wrapper`, `#gameCanvas`, และ `#floating-tags-container` ให้ล็อกอัตราส่วน 16:9 ตรงกันอย่างสมบูรณ์แบบ
- **Browser Cache Buster:**
  - เพิ่มเวอร์ชันพารามิเตอร์ `?v=1.4.3` ใน Script Tag เพื่อให้เบราว์เซอร์โหลดไฟล์สคริปต์ตัวใหม่ทันที
- **Files Modified:**
  - `app/game/page.js`
  - `public/css/style.css`
  - `public/js/main.js`
- **Backup Snapshot:** `_backup/versions/v1.4.3-crisp-html-overhead-nametags/`

---

## [v1.4.2] - 2026-09-10
### 💎 แก้ไขตัวอักษรแตก/เบลอ ปรับใช้ฟอนต์ Prompt & Kanit พร้อมระบบ Smooth Anti-Aliasing และ Text Outline
- **Crystal-Clear Typography (เปลี่ยนฟอนต์หลักให้อ่านง่าย คมกริบ ไม่แตก ไม่เบลอ):**
  - นำเข้า Google Fonts **`Prompt`** และ **`Kanit`** เสริมทัพด้วย `Chakra Petch`
  - แก้ปัญหาฟอนต์เดิมที่มีการตัดมุมแบบเหลี่ยม 45 องศา (Octagonal Matrix) ที่ทำให้ตัวหนังสือภาษาไทยดูเหมือนมีรอยหยัก/แตกเป็นเม็ดพิกเซล
  - ฟอนต์ `Prompt` และ `Kanit` ให้เส้นโค้งและสระภาษาไทยที่กลมมน คมชัด สวยงามและอ่านง่ายในทุกขนาด
- **High-Quality Vector & Canvas Anti-Aliasing:**
  - เปลี่ยนจาก `image-rendering: pixelated` เป็น `image-rendering: auto` และ `-webkit-optimize-contrast` เพื่อให้การขยายภาพบนหน้าจอ Full HD / 2K มีความสมูท ไม่แตกเป็นก้อนพิกเซล
  - เปิดใช้งาน `ctx.imageSmoothingEnabled = true` และ `ctx.imageSmoothingQuality = "high"` ใน Game Canvas
  - เพิ่ม `-webkit-font-smoothing: antialiased` และ `text-rendering: optimizeLegibility` ใน CSS
- **High-Contrast Text Outlines & Shadows (ขอบตัวหนังสือคมชัดทุกสภาพแวดล้อม):**
  - เพิ่มเส้นขอบมืด `ctx.strokeText` ความหนา 3px ให้กับชื่อตัวละคร (`👑 ปุณณ์`), NPC (`พฤกษากร Vendetta`), แท่นบูชา, ไอเทม, ซุ้มประตูวาร์ป และป้ายบอกทาง
  - ป้องกันปัญหาตัวหนังสือสีกลืนกับฉากหลังสว่างของเรือนกระจกหรือทุ่งหญ้า
- **Scanline Softening:**
  - ปรับความเข้มของเส้นสแกน CRT (`#scanline-overlay`) ให้อ่อนลง เพื่อไม่ให้มีแถบดำพาดตัดตัวหนังสือจนอ่านยาก
- **Files Modified:**
  - `app/game/page.js`
  - `public/css/style.css`
  - `public/css/undertale.css`
  - `public/js/main.js`
- **Backup Snapshot:** `_backup/versions/v1.4.2-crystal-clear-fonts/`

---

## [v1.4.1] - 2026-09-02
### 🗺️ แก้ไข UI แผนที่โลก: เลื่อนแมพได้, เปิด-ปิดคำอธิบายได้, และแก้ชื่อแมพเกินช่อง (Pannable Map & Toggleable Detail Panel)
- **Collapsible / Toggleable Inspection Sidebar:**
  - เพิ่มปุ่มเปิด-ปิดแผงคำอธิบายเกาะด้านขวา `[ 📖 ข้อมูลเกาะ [Tab] ]` / `[ ✕ ซ่อนข้อมูล [Tab] ]` ที่มุมขวาบนของแผนที่ และปุ่ม `[ ✕ ]` บนแถบหัวข้อแผงคำอธิบาย
  - ค่าเริ่มต้นแผงคำอธิบายจะไม่บังแมพ ทำให้สามารถมองเห็นและคลิกวาร์ปไปยังทั้ง 12 เกาะได้อย่างอิสระ 100%
  - รองรับปุ่มคีย์ลัด `Tab` หรือ `I` เพื่อสลับเปิด-ปิดแผงคำอธิบายได้อย่างรวดเร็ว
- **Smooth Map Panning & Dragging (ระบบลากเลื่อนแผนที่):**
  - สามารถคลิกลากเมาส์ (Mouse Drag) เพื่อเลื่อนดูแมพได้อย่างอิสระ
  - รองรับการหมุนล้อเลื่อนเมาส์ (Mouse Wheel) และปุ่มลูกศร / WASD ในการเลื่อนมุมมองแผนที่
  - เพิ่มปุ่ม `[ 🔄 รีเซ็ตมุม [R] ]` เพื่อรีเซ็ตตำแหน่งกลับมาที่กึ่งกลาง
- **Zero-Overflow Node Box & Name Fitting (จัดขนาดกล่องและชื่อเกาะ):**
  - ขยายขนาดกล่องโหนดเป็น `94x48px` พร้อมจัดวางข้อความเป็น 3 บรรทัดพอดีกรอบ: (1) ไอคอน + ชื่อไทยย่อ, (2) ชื่ออังกฤษย่อ, (3) ป้ายสถานะ `🕯️ ⚔️ 📦 💀`
  - ปรับปรุงแถบหัวข้อแผงคำอธิบายให้แบ่งบรรทัดชื่อภาษาอังกฤษและไทยอย่างสวยงาม ไม่ล้นขอบ 280px อีกต่อไป
  - จัดระยะห่างพิกัด (`mapX, mapY`) ของทั้ง 12 เกาะลอยฟ้าใหม่ให้มีช่องว่างห่างกันอย่างน้อย 120-140px ไม่มีกล่องซ้อนทับกัน
- **Warp & Double Click Integration:**
  - สามารถดับเบิลคลิกที่โหนดเกาะใดก็ได้เพื่อวาร์ปทันที หรือกด `T / Enter`
- **Fix Runtime Error `saveGameSlot`:**
  - แก้ไขข้อผิดพลาด `this.saveGameSlot is not a function` โดยเพิ่มฟังก์ชัน `saveGameSlot` และเชื่อมเข้ากับ `saveCurrentSlot` อย่างปลอดภัย
- **Files Modified:**
  - `public/js/main.js`
  - `public/css/style.css`
- **Backup Snapshot:** `_backup/versions/v1.4.1-map-scroll-and-sidebar-toggle/`

---

## [v1.4.0] - 2026-09-02
### 🎯 ปรับคำถาม มินิเกม แท่นบูชา และสภาพแวดล้อมให้ตรงกันครบทั้ง 12 เกาะ (Stage-Matched Environment & Quizzes)
- **12-Room Stage Knowledge Matrix:** ออกแบบและจับคู่เนื้อหาคำถาม บททดสอบ และมินิเกม ให้สอดคล้องกับสภาพแวดล้อมและธีมของเกาะลอยฟ้าทั้ง 12 แห่งโดยเฉพาะ:
  1. *เกาะเรือนเพาะชำลอยฟ้า:* การเพาะเมล็ดพันธุ์, ระบบแอโรโปนิกส์ (Aeroponics), การดูแลต้นกล้า
  2. *เกาะทุ่งกสิกรรมฟื้นฟูดิน:* ค่า pH ดิน (6.0 - 7.0), การแก้ดินกรดด้วยปูนขาว/โดโลไมท์, มินิเกม Mixer Lab
  3. *เกาะสวนผลไม้และน้ำตกเวหา:* การจัดการน้ำในฤดูแล้ง, พืชทนแล้งรากลึก (ข้าวโพด/มันสำปะหลัง), มินิเกม Crop Planting
  4. *เกาะพฤกษศาสตร์สมุนไพร:* ลำดับการเตรียมแปลงดิน (ไถดะตากดิน), สารสกัดสะเดา, มินิเกม Sort It Right
  5. *เกาะห้องทดลองรากพืชใต้พิภพ:* ชีววิทยาของราก, เชื้อราไมคอร์ไรซา, แมลงเต่าทองกินเพลี้ย, มินิเกม Bug Defender
  6. *เกาะนครเกษตรอัจฉริยะ:* การปลูกพืชแนวตั้ง (Vertical Farming), เซนเซอร์ IoT, โดรนเกษตร, มินิเกม Knowledge Jigsaw
  7. *เกาะบึงน้ำลอยฟ้าอควาโปนิกส์:* ระบบอควาโปนิกส์ (มูลปลาสู่ไนเตรต), การบำบัดน้ำด้วยพืชน้ำ, มินิเกม Speed Quiz Blitz
  8. *เกาะนาขั้นบันไดเสียดฟ้า:* นาขั้นบันไดลดการชะล้างหน้าดิน, หอยเชอรี่, ฝายชะลอน้ำ
  9. *เกาะสะวันนาลอยฟ้าพืชทนแล้ง:* ศาสตร์วนเกษตร (Agroforestry), การปลูกหญ้าแฝกยึดดินตามแนวพระราชดำริ
  10. *เกาะคลังพันธุกรรมเมล็ดพันธุ์:* การอนุรักษ์พันธุกรรมพืช (Seed Vault), การเพาะเลี้ยงเนื้อเยื่อ (Tissue Culture)
  11. *เกาะทุ่งรวงทองแห่งสวรรค์:* ประมวลความรู้มหากสิกรรมครบวงจร + ศึกประลองปัญญาบอส 10 ข้อ
  12. *เกาะพฤกษาจันทราลอยฟ้า:* เกษตรกรรมยั่งยืนนิรันดร์, เศรษฐกิจหมุนเวียน (Circular Agriculture)
- **Interactive Altar Knowledge Trials:** เพิ่มระบบแท่นบูชาประจำเกาะ (`modal-altar-trial`) ให้ผู้เล่นสามารถเลือกทำ "บททดสอบปัญญาประจำเกาะ" เพื่อรับดาวปัญญา ⭐ หรือเลือก "พักผ่อนเซฟจุดเกิด"
- **12-Islands Sky Codex:** ปรับปรุงมหาบันทึกปัญญา (กด B) ให้อัปเดตเนื้อหาสรุปความรู้ครบถ้วนทั้ง 12 เกาะ
- **Grand Boss Battle Integration:** บอสวิหารรวงทองใช้ข้อสอบสังเคราะห์องค์ความรู้รวม 10 ข้อจากทุกเกาะ
- **Files Modified:**
  - `public/js/main.js`
  - `app/game/page.js`
- **Backup Snapshot:** `_backup/versions/v1.4.0-stage-matched-quizzes/`

---

## [v1.3.1] - 2026-09-02
### 🎨 เชื่อมต่อพื้นดินและฉากหลังให้เนียนสนิทไร้รอยต่อ (Seamless Ground & Scenery Blending)
- **Mathematical Anchor Alignment:** ผูกพิกัดตำแหน่งขององค์ประกอบฉากทั้งหมด (ทุ่งข้าวสาลี, แปลงลาเวนเดอร์, รั้วไม้ฟาร์ม, ต้นไม้ผล, กังหันลม, โดมเรือนกระจก, หอปลูกพืชแนวตั้ง, ซุ้มสมุนไพร) ให้ปักหลักแนบสนิทลงบนระดับพื้นดิน `this.groundY = 440` โดยตรง แก้ปัญหาฉากลอยเคว้งหรือขาดช่วง
- **Backdrop Ridge & Horizon Slopes:** เพิ่มเนินเขาและแนวหลังคา/พื้นผิวในเลเยอร์ Backdrop ให้ลาดเอียงลงมาบรรจบกับผืนดินอย่างนุ่มนวล
- **Soft Horizon Shadow & Multi-Layer Soil:** เพิ่มเงาเบลอขอบเส้นขอบฟ้า (`Soft Horizon Gradient`) และชั้นดินฮิวมัส-หินดินดานพร้อมรากไม้ห้อยเวหาและหมอกเมฆใต้เกาะ
- **Upper Sky Island Floating Perspective:** ปรับระดับเกาะลอยฟ้าและสิ่งก่อสร้างเวหาในฉากหลังให้อยู่บนท้องฟ้าชั้นบน (y=100–160) พร้อมไอหมอกละอองเมฆ สร้างมิติความลึก (Depth of Field) ชัดเจน
- **Files Modified:**
  - `public/js/main.js`
- **Backup Snapshot:** `_backup/versions/v1.3.1-seamless-ground-scenery/`

---

## [v1.3.0] - 2026-09-02
### ☁️ ปรับธีมโลกและฉากทั้งหมดเป็น "12 หมู่เกาะลอยฟ้าการเกษตร" (Agricultural Floating Sky Islands)
- **Procedural Floating Island Engine:** พัฒนาฟังก์ชัน `drawFloatingIsland()` วาดเกาะลอยฟ้าที่มีหน้าผาหินใต้เกาะ รากไม้ห้อยเวหา น้ำตกจากเกาะลอยฟ้า และกังหันลม
- **Thematic Parallax Scenery:** ปรับปรุงฉากหลังและท้องฟ้าของทั้ง 12 ธีมให้เป็นหมู่เกาะลอยฟ้าในชั้นบรรยากาศ (เกาะเรือนเพาะชำลอยฟ้า, เกาะทุ่งกสิกรรมฟื้นฟู, เกาะสวนผลไม้น้ำตกเวหา, เกาะสมุนไพรลอยฟ้า, เกาะนครเกษตรอัจฉริยะ ฯลฯ) พร้อมบอลลูนตรวจสภาพอากาศ โดรนเกษตร และสายรุ้งละอองเมฆ
- **Floating Island Terrain & Cliff Bottom:** ปรับปรุง `drawThematicGround()` ให้แสดงผืนดินเกาะลอยฟ้า ชั้นดินฮิวมัส หน้าผาหินใต้เกาะ และรากไม้ห้อยไกวในสายลมเวหา
- **World Map 12 Sky Islands:** ปรับชื่อเกาะ คำบรรยาย และบทสนทนา NPC ทั้ง 12 เกาะใน `defineWorldMap()` ให้เป็นเนื้อเรื่องกอบกู้ความอุดมสมบูรณ์ของหมู่เกาะลอยฟ้าการเกษตร
- **Files Modified:**
  - `public/js/main.js`
  - `public/css/style.css`
  - `app/game/page.js`
- **Backup Snapshot:** `_backup/versions/v1.3.0-sky-islands/`

---

## [v1.2.1] - 2026-09-02
### 🐛 แก้ไขบั๊กเสียงเอฟเฟกต์ (SoundFX Hotfix)
- **Fix Runtime TypeError:** เพิ่มเมธอด `playVictory()` ในคลาส `SoundFX` (`public/js/main.js`) เพื่อสร้างเสียงแฟนเฟร์แห่งชัยชนะแบบ Retro Fanfare (C5-E5-G5-C6) เมื่อผู้เล่นชนะมินิเกมหรือจบเควสต์
- **Files Modified:**
  - `public/js/main.js`
- **Backup Snapshot:** `_backup/versions/v1.2.1-fix-sound-victory/`

---

## [v1.2.0] - 2026-09-02
### 🌟 เพิ่มเติมและปรับปรุงระบบมินิเกมและการเรียนรู้ (Minigame & Educational Gameplay)
- **Knowledge Card System:** เพิ่มหน้าต่างปูพื้นฐานความรู้ก่อนเริ่มมินิเกม เพื่อให้ผู้เล่นเข้าใจปัญหาและหลักการเกษตร
- **Minigame Result System:** เพิ่มหน้าต่างสรุปผลคะแนน 1-3 ดาว (⭐) และกล่องสรุปความรู้ที่ได้รับ
- **In-Game Toast Notification:** กำจัด `alert()` ทั้งหมด เปลี่ยนเป็นระบบ Retro HUD Toast ลอยแจ้งเตือนแบบไม่ขัดจังหวะ
- **Minigame 1 (pH Mixer Lab):** พัฒนาห้องทดลองผสมสารปรับค่า pH ดินแบบ Interactive (ปูนขาว, โดโลไมท์, กำมะถัน) พร้อมบีกเกอร์แสดงผลสด
- **Minigame 2 (Crop Planting Grid):** แปลงจัดสรรพืชทนแล้งตามฤดูกาล (ข้าวโพด, มันสำปะหลัง)
- **Minigame 3 (Bug Defender):** แก้ไขบั๊ก Logic Flow และพัฒนาชีววิธีพิทักษ์แปลงมะเขือเทศ (แมลงเต่าทอง, น้ำหมักสะเดา)
- **Minigame 4 (Knowledge Jigsaw):** เพิ่มมินิเกมจับคู่ปัญหากับวิธีแก้ปัญหาเกษตร 4 รูปแบบ พร้อมระบบจับเวลา 30 วินาที
- **Minigame 5 (Sort It Right):** เพิ่มมินิเกมเรียงลำดับขั้นตอนเตรียมดินมาตรฐาน ด้วยปุ่มสลับขึ้น-ลง
- **Minigame 6 (Speed Quiz Blitz):** เพิ่มมินิเกมทบทวนความเร็ว ถูก/ผิด 5 วินาทีต่อข้อ พร้อมระบบ Combo Streak
- **Boss Quiz Arena Enhancement:** เพิ่มระบบ Combo Multiplier และโบนัสดาเมจ x1.2 - x2.0
- **World Map Distribution:** วางจุด Entity มินิเกมทั้ง 6 ลงในแต่ละห้องของแผนที่อย่างครบถ้วน
- **Files Modified:**
  - `public/js/main.js`
  - `public/css/style.css`
  - `app/game/page.js`

---

## [v1.1.0] - 2026-09-01
### 🏰 ระบบ World Map & Undertale UI Engine
- เพิ่มระบบ Naming Keyboard (TH/EN) สไตล์ Undertale
- เพิ่มระบบเลือกเพศและสร้างตัวละคร (Customization Scene)
- พัฒนาระบบแผนที่หลายห้อง (Multi-room RPG Map) และ Sprite Animation
- พัฒนาระบบ Boss Arena และระบบต่อสู้ตอบคำถามเกษตรกรรม
- **Files Modified:**
  - `public/js/main.js`
  - `public/css/undertale.css`
  - `app/game/page.js`

---

## [v1.0.0] - 2026-08-30
### 🚀 Initial Release
- โครงสร้างโปรเจกต์ Next.js + React
- ระบบ Authenticate (Login / Register / Profile)
- ระบบจัดการคะแนนและ Leaderboard
- ฐานข้อมูลคำถาม `questions.json`

## [v1.9.6] - Boss Quiz and UI Fixes
- Moved the boss quiz UI dialog box down so it doesn't overlap the boss sprite
- Removed the floating nametag text above the boss to keep the screen cleaner
- Fixed an issue where clicking choices in the boss quiz wouldn't register the answer due to event listeners disconnecting
