(function (global) {
  "use strict";
  if (global.__HF_LEARNING_GUIDE_APPLIED__) return;

  // Each exercise is independent of the live puzzle. The two actions teach one
  // small example, with an alternative to try and immediate feedback at each step.
  const lessons = {};
  function lesson(id, title, goal, first, next, tip) {
    lessons[id] = { title, goal, steps: [first, next], tip };
  }
  // Prompt, action, alternative, visible result, coaching on a wrong action.
  lesson("1-1", "ผสมดินให้พอดี", "ปรับน้ำและอากาศให้เท่ากัน รวมกันได้ 50% ใช้อินทรียวัตถุ 5% และให้ครบ 100% ด้วยแร่ธาตุ",
    ["สมมติน้ำมี 20% ลองเพิ่มให้ถึง 25%", "+5%", "−5%", "น้ำ 20% → 25%", "ปุ่มบวกเพิ่มทีละ 5 จุด"],
    ["อากาศมี 30% ทำให้เท่ากับน้ำ", "−5%", "+5%", "อากาศ 30% → 25%", "30 มากกว่า 25 อยู่ 5 ลองลดดู"],
    "ดูตัวเลขของแต่ละช่อง น้ำกับอากาศอย่างละ 25% อีกครึ่งแบ่งเป็นแร่ธาตุ 45% และอินทรียวัตถุ 5%");
  lesson("1-2", "เรียงงานเตรียมดิน", "ใช้ลูกศรข้างแถว จัดงาน 5 อย่างจากบนลงล่าง",
    ["กำจัดวัชพืชอยู่แถว 3 เลื่อนขึ้นหนึ่งแถว", "▲ ขึ้น", "▼ ลง", "วัชพืชขึ้นมาอยู่แถว 2", "กดสามเหลี่ยมชี้ขึ้นข้างงานที่อยากย้าย"],
    ["เลื่อนกำจัดวัชพืชไปไว้แถวแรก", "▲ ขึ้น", "▼ ลง", "เริ่มจากแปลงที่สะอาด", "จากแถว 2 ขยับขึ้นอีกครั้ง"],
    "เลื่อนทีละช่อง เริ่มจากถางหญ้า ตามด้วยไถดะ ไถแปร เติมปุ๋ย แล้วค่อยยกร่อง");
  lesson("1-3", "อ่านค่า pH", "แตะแปลงก่อนปรับ ให้ทั้ง 3 แปลงอยู่ระหว่าง 6.0–7.0",
    ["เลือกแปลงที่ยังต่ำกว่าเป้าหมาย", "แปลง C · 5.4", "ตัวอย่าง · 6.5", "เลือก C แล้ว · pH 5.4", "6.5 อยู่ในช่วงแล้ว เลือกค่าต่ำกว่า 6"],
    ["ลองเพิ่ม pH จาก 5.4 ให้ถึง 6.0", "ปูนขาว +0.6", "กำมะถัน −0.5", "5.4 → 6.0 อยู่ในช่วงแล้ว", "ดูเครื่องหมายบวกข้างปุ่ม"],
    "เลือกแปลงโดยแตะการ์ด A B หรือ C ก่อนทุกครั้ง ดินกรดมี pH ต่ำ ดินด่างมี pH สูง");
  lesson("1-4", "คัดเมล็ดและตั้งโรงเรือน", "เลือกเมล็ดจม 3 เมล็ด แล้วตั้งความชื้น อุณหภูมิ และแสง",
    ["แตะเมล็ดที่เกมจัดว่าเต็มเมล็ด", "#1 จมก้น", "#2 ลอยผิว", "เก็บแล้ว 1 จาก 3 เมล็ด", "ในแบบจำลองนี้เลือกเมล็ดที่จม"],
    ["เลือกแสงที่ไม่จ้าหรือมืดเกินไป", "แสงรำไร", "มืดทึบ", "โรงเรือนได้แสงอ่อน", "แสงรำไรคือแสงที่ผ่านร่มเงามาบางส่วน"],
    "แตะซ้ำเพื่อเลิกเลือก ใช้ปุ่มบวกหรือลบตั้งความชื้น 60–75% และอุณหภูมิ 25–30°C");
  lesson("1-5", "ให้น้ำตรงจุด", "เลือกเวลาหนึ่งครั้ง แล้วเลือกระบบน้ำให้ครบ 3 แปลง",
    ["เลือกช่วงที่แดดยังไม่แรงและใบแห้งได้ระหว่างวัน", "เช้าตรู่", "กลางคืน", "เลือกช่วงเช้าแล้ว", "ลองเลือกช่วงที่กำลังจะมีแดด"],
    ["ส่งน้ำทีละน้อยที่โคนมะเขือเทศ", "น้ำหยด", "น้ำขัง", "แปลงมะเขือเทศมีระบบน้ำแล้ว", "มองหาวิธีที่หยดน้ำลงตรงโคน"],
    "แต่ละแถวเลือกได้หนึ่งระบบ ดูว่าผักใบต้องการน้ำกระจาย ส่วนนาข้าวในโจทย์ต้องการน้ำขัง");
  lesson("1-6", "ทีมงานใต้ดิน", "เลือกวัสดุ 4 อย่าง แล้วจับคู่ผู้ช่วยในดินกับหน้าที่",
    ["เลือกเศษพืชแห้งที่ย่อยสลายได้", "ใบไม้แห้ง / ฟาง", "เศษพลาสติก", "เลือกวัสดุได้ 1 จาก 4", "ลองเลือกวัสดุที่เคยเป็นส่วนของต้นไม้"],
    ["ไส้เดือนชอนไชผ่านดิน เกิดอะไรขึ้น", "สร้างโพรงอากาศ", "กัดกินรากแก้ว", "จับคู่ไส้เดือนกับโพรงอากาศแล้ว", "ทางที่ไส้เดือนผ่านช่วยให้ดินโปร่ง"],
    "แตะวัสดุซ้ำเพื่อเอาออก เลื่อนลงไปตอบหน้าที่ของผู้ช่วยทั้งสองด้วย");
  lesson("1-7", "อ่านอาการขาดธาตุ", "อ่านอาการทีละต้น แล้วเลือก N P หรือ K ให้ครบ 3 กรณี",
    ["ต้นตัวอย่างใบแก่เหลืองทั่วใบ เลือกธาตุที่ช่วยเรื่องใบ", "N · ไนโตรเจน", "P · ฟอสฟอรัส", "เลือก N ให้ต้นแรกแล้ว", "จำ N คู่กับการเติบโตของใบ"],
    ["ต้นถัดไปรากไม่แข็งแรง ลองเลือกธาตุที่ช่วยพัฒนาราก", "P · ฟอสฟอรัส", "K · โพแทสเซียม", "จับคู่ P กับรากแล้ว", "มองหาฟอสฟอรัสที่ย่อว่า P"],
    "ตัวช่วยจำของด่านนี้คือ N ใบ P ราก K คุณภาพผล แตะตัวเลือกใหม่ในแถวเดิมเพื่อเปลี่ยนคำตอบ");
  lesson("1-8", "รักษาหน้าดิน", "เปิด 3 วิธีที่ปกป้องหน้าดิน ปิดวิธีที่ทำให้ดินเสียหาย",
    ["การเผาตอซังเปิดอยู่ ลองปิดสวิตช์นั้น", "เผาตอซัง · เปิด", "หญ้าแฝก · ปิด", "การเผาตอซังถูกปิดแล้ว", "แตะแถวที่เปิดอยู่เพื่อปิด"],
    ["เปิดวิธีช่วยบังหน้าดินจากเม็ดฝน", "คลุมดินด้วยฟาง", "ไถขึ้นลงตามลาด", "ดินมีฟางปกคลุมแล้ว", "ฟางช่วยรับแรงกระแทกของฝน"],
    "สวิตช์บางตัวเปิดมาตั้งแต่ต้น เช็กทั้งตัวที่เปิดและปิดก่อนยืนยัน");
  lesson("1-9", "วางแผนปลูกหมุนเวียน", "เลือกพืช 4 ฤดูไม่ซ้ำตระกูล แล้วกำหนดช่วงไถกลบ",
    ["กดสลับตระกูลพืชในฤดูแรกจนเจอถั่ว", "ถั่วเขียว", "คะน้า", "ฤดู 1 · ตระกูลถั่ว", "ถั่วเขียวอยู่ในกลุ่มพืชตระกูลถั่ว"],
    ["ฤดู 2 ใช้ตระกูลต่างจากเดิม", "ผักกินใบ", "ตระกูลถั่ว", "ใช้แล้ว 2 ตระกูล", "เปลี่ยนตระกูล แม้จะเปลี่ยนชื่อพืชแล้วก็ตาม"],
    "เมื่อเลือกครบ 4 ตระกูล เลื่อนลงไปตั้งช่วงไถกลบพืชปุ๋ยสดตอนออกดอก");
  lesson("1-10", "คัดลังเข้าคลัง", "เลือกเวลาเก็บ คัดผลผลิต 6 ลัง แล้วตั้งคลังเมล็ด",
    ["ลองแตะลังช้ำครั้งแรกเพื่อดูสถานะ", "แตะลังช้ำ", "แตะลังดี", "ลังช้ำ · เลือกเก็บอยู่", "เลือกเฉพาะลังช้ำในตัวอย่างก่อน"],
    ["เปลี่ยนสถานะลังเดิมจากเก็บเป็นคัดทิ้ง", "แตะลังช้ำอีกครั้ง", "ย้ายไปลังอื่น", "ลังช้ำ · คัดทิ้งแล้ว", "แต่ละลังเปลี่ยนสถานะได้ด้วยการแตะซ้ำ"],
    "ของดีแตะครั้งเดียว ของเสียแตะสองครั้ง เช็กเวลาเก็บเช้าและคลังเมล็ด −18°C ความชื้น 4–6%");
  lesson("2-1", "ต่อชิ้นส่วนต้นไม้", "เลือกชิ้นส่วน แล้วแตะหน้าที่ให้ตรงกันในภาพทั้ง 5 จุด",
    ["เลือกชิ้นส่วนที่อยู่ใต้ดิน", "ราก", "ดอก", "กำลังถือรากอยู่", "รากช่วยยึดต้นไว้ในดิน"],
    ["แตะช่องในภาพที่ตรงกับหน้าที่ของราก", "ดูดน้ำ", "ปรุงอาหาร", "ต่อรากเข้ากับต้นแล้ว", "ใบทำอาหาร รากดูดน้ำ"],
    "แตะชิ้นส่วนแล้วแตะหน้าที่ในภาพ หรือใช้ปุ่มวางด้านล่าง ถ้าเลือกชื่ออย่างเดียวยังไม่ได้วาง");
  lesson("2-2", "จัดแถวผัก", "เลือกชนิดผัก แล้วแตะช่องดินในภาพ ปลูกแถวละ 2 ต้นโดยไม่ติดกัน",
    ["เลือกเครื่องมือปลูกสำหรับแถวบน", "ผักกินใบ", "ผักกินหัว", "พร้อมปลูกผักใบแถวบน", "ดูชื่อแถวในวงเล็บข้างเครื่องมือ"],
    ["มีต้นอยู่ช่อง 1 แล้ว เลือกช่องที่เว้นระยะ", "แถวบน · ช่อง 3", "แถวบน · ช่อง 2", "ต้นที่สองมีช่องว่างให้โต", "เว้นช่องว่างไว้อย่างน้อย 1 ช่อง"],
    "แถวกลางกินผล แถวล่างกินหัว แตะในภาพหรือใช้ปุ่มวางด้านล่าง แตะซ้ำด้วยชนิดเดิมเพื่อเอาออก");
  lesson("2-3", "ย้ายกระถางตามแสง", "เลือกกระถางทีละใบ ย้ายทั้ง 4 ใบไปที่แสงพอดี แล้วกางสแลน",
    ["ลองเลือกสมุนไพรที่ชอบแสงอ่อน", "สะระแหน่", "มะเขือเทศ", "เลือกกระถางสะระแหน่แล้ว", "สะระแหน่ในด่านนี้ไม่ชอบแดดจัด"],
    ["ย้ายกระถางไปมุมที่ได้แสงวันละ 3–4 ชั่วโมง", "แดดรำไร", "แดดจัด", "สะระแหน่อยู่ในร่มบางส่วน", "เลือกมุมแดดรำไรที่ยังมีแสงผ่าน"],
    "มะเขือเทศและพริกชอบแดดมากกว่า สแลนคือตาข่ายช่วยบังแดดเที่ยง");
  lesson("2-4", "ซ่อมท่อลำเลียง", "กดปุ่มท่อเพื่อสลับทิศน้ำ และเปิดเส้นทางส่งอาหารให้ครบ",
    ["ซ่อมท่อส่งน้ำจากรากขึ้นใบ", "Xylem · ท่อน้ำ", "Phloem · ท่ออาหาร", "น้ำไหลขึ้นจากรากแล้ว", "Xylem อ่านว่าไซเล็ม เป็นท่อน้ำ"],
    ["ใบสร้างอาหารแล้ว เปิดทางส่งลงไปเลี้ยงราก", "Phloem ลง", "Phloem ขึ้น", "รากได้รับอาหารแล้ว", "รากอยู่ด้านล่างของใบ"],
    "ท่ออาหารมีสองปุ่มแยกกัน อย่าลืมเปิดทางขึ้นไปเลี้ยงผลด้วย");
  lesson("2-5", "ปากใบกับการเก็บน้ำ", "สะสมอาหารถึง 100% และรักษาความชื้นอย่างน้อย 50%",
    ["ตอนกลางวันมีแสง เปิดช่องรับก๊าซให้ใบปรุงอาหาร", "เปิดปากใบ", "สลับช่วงเวลา", "อาหารเริ่มเพิ่มขึ้น", "กดปุ่มปากใบที่กำลังปิดอยู่หนึ่งครั้ง"],
    ["ลมแล้งมาแล้ว รีบลดการสูญเสียน้ำ", "ปิดปากใบ", "เปิดค้างไว้", "ความชื้นลดช้าลง", "ปากใบเป็นช่องเล็ก ๆ ที่น้ำระเหยออกได้"],
    "ดูชื่อช่วงเวลาเหนือปุ่ม ปิดช่วงลมแล้งและกลางคืน กดสลับช่วงเวลาเพื่อกลับมากลางวันแล้วเปิดใหม่");
  lesson("2-6", "สร้างค้างให้เถาเลื้อย", "ทำตามปุ่ม 1–5 ที่ทยอยเปิดให้กด จนเถาไต่ขึ้นค้าง",
    ["เริ่มตั้งโครงด้านซ้ายก่อน", "ปักเสาไม้ไผ่ซ้าย", "มัดคานบน", "เสาซ้ายตั้งแล้ว", "คานต้องมีเสารองรับก่อน"],
    ["ตั้งเสาอีกฝั่งให้ครบคู่", "ปักเสาไม้ไผ่ขวา", "ขึงตาข่าย", "พร้อมมัดคานบนแล้ว", "หาเสาอีกต้นก่อนขึงตาข่าย"],
    "ค้างคือโครงให้เถาเกาะ ปุ่มสีจางจะเปิดเมื่อทำขั้นก่อนหน้าสำเร็จ");
  lesson("2-7", "พู่กันช่วยผสมเกสร", "เก็บเรณูแล้วแตะดอกตัวเมียที่พ้นฝน ให้ติดผล 4 ดอก",
    ["พู่กันยังว่างอยู่ ลองเก็บผงเรณู", "แตะเกสรตัวผู้", "ดอกตัวเมีย #1", "พู่กันมีเรณูสีทองแล้ว", "เริ่มที่ดอกตัวผู้ก่อนทุกครั้ง"],
    ["เมฆอยู่เหนือดอก 1 เลือกดอกที่แห้ง", "ดอกตัวเมีย #2", "ดอกตัวเมีย #1", "ติดผล 1 จาก 4 ดอก", "หยดฝนชะเรณูได้ เลือกดอกที่ไม่มีเมฆบัง"],
    "ดูเมฆในภาพก่อนป้ายแต่ละครั้ง ถ้าพู่กันว่างให้กลับไปแตะเกสรตัวผู้อีกครั้ง");
  lesson("2-8", "เปิดพุ่มรับแสง", "เลือกตัดกิ่งที่มีปัญหา 4 กิ่ง เก็บกิ่งดีไว้ แล้วจัดการยอด",
    ["เลือกกิ่งที่ไม่โตต่อแล้ว", "กิ่งแห้งตาย", "กิ่งหลักซ้ายดี", "ตัดกิ่งแห้งแล้ว", "สังเกตคำว่าแห้งหรือตาย"],
    ["เลือกกิ่งที่เบียดเสียดกับกิ่งอื่น", "กิ่งไขว้ทับซ้อน", "กิ่งตาดอกขวาดี", "แสงเข้ากลางพุ่มได้เพิ่ม", "กิ่งไขว้จะเสียดสีกัน"],
    "มองหากิ่งโรคและกิ่งกระโดงที่พุ่งตรงกลางด้วย แล้วดูปุ่มจัดการยอดด้านล่าง");
  lesson("2-9", "เลือกวิธีขยายพันธุ์", "กดทำตัวอย่างตอนกิ่งจนครบ 4 ขั้น แล้วจับคู่วิธีกับพืช 3 ชนิด",
    ["ลองเดินหน้าตามปุ่มขั้นแรก", "1. ควั่นเปลือก", "4. ห่อพลาสติก", "ขั้นแรกเสร็จแล้ว", "ปุ่มเดิมจะเปลี่ยนชื่อไปทีละขั้น"],
    ["เมื่อครบแล้ว เลือกวิธีที่เพิ่งทำให้มะนาว", "ตอนกิ่ง", "เพาะเมล็ด", "จับคู่มะนาวแล้ว", "ตัวอย่างทำให้กิ่งมีรากขณะยังติดกับต้นแม่"],
    "เลื่อนลงดูโจทย์ของพืชแต่ละชนิด โหระพาออกรากง่าย ส่วนมะม่วงต้องจับคู่ยอดกับต้นตอ");
  lesson("2-10", "รับมือห้าวิกฤต", "อ่านเหตุการณ์ แล้วเลือกทางแก้ทีละข้อให้ผ่าน 5 ครั้ง",
    ["ตัวอย่าง พริกอยู่มุมมืดและยืดหาแสง ลองแก้ที่สาเหตุ", "ย้ายไปรับแสง", "เพิ่มเวลารดน้ำ", "แก้ปัญหาแสงไม่พอแล้ว", "มองหาคำว่าแสงในสถานการณ์"],
    ["โจทย์ใหม่ เถาแตงทอดบนพื้นเปียก จะยกเถาได้อย่างไร", "ทำค้างให้เกาะ", "บังแดดให้เถา", "ผ่านตัวอย่างทั้งสองเหตุการณ์", "ค้างเป็นโครงให้ต้นไม้เลื้อยขึ้นจากพื้น"],
    "บางเหตุการณ์มี 2 ปัญหาในข้อเดียว เลือกคำตอบที่แก้ได้ทั้งคู่ ถ้ายังไม่ผ่านให้อ่านคำใบ้แล้วเลือกใหม่");

  lesson("3-1", "ปฏิทินสามฤดู", "เลือกพืชด้านบนแล้วแตะช่องฤดูด้านล่าง จับคู่ให้ครบ 3 คู่",
    ["เริ่มจากพืชผลใหญ่ที่ชอบแดด", "แตงโม", "กะหล่ำ", "เลือกแตงโมแล้ว", "มองหาแตงโม ตำแหน่งอาจสลับกันทุกครั้ง"],
    ["แตะฤดูที่มีแดดจัดสำหรับแตงโม", "ฤดูร้อน", "ฤดูหนาว", "แตงโมอยู่ช่องฤดูร้อนแล้ว", "อ่านลักษณะอากาศที่เขียนข้างชื่อฤดู"],
    "เลือกพืชใหม่ทุกครั้ง จับคู่ข้าวกับฤดูที่มีน้ำมาก และกะหล่ำกับอากาศเย็น");
  lesson("3-2", "เปิดทางน้ำหลังฝน", "ยกแปลงต่ำทั้งผืน เปิดทางน้ำต่อไปทางขวา แล้วตรวจดิน",
    ["จุดแรกยังราบอยู่ ยกให้รากพ้นน้ำ", "แตะแปลงราบ", "ตรวจดิน", "หน้าดินสูงขึ้นแล้ว", "แตะแปลงต่ำในรูปเพื่อสลับความสูง"],
    ["น้ำยังขังเพราะมีจุดปิดอยู่ เปิดทางให้น้ำออก", "แตะร่องที่ปิด", "แตะแปลงสูง", "น้ำมีทางออกแล้ว", "ตามแนวน้ำไปทางขวา หาจุดที่ยังปิด"],
    "เช็กแปลงสูงและร่องเปิดให้ครบทั้ง 3 จุดก่อนกดตรวจดินหลังฝน ถ้าปรับแปลงอีกต้องตรวจดินใหม่");
  lesson("3-3", "คลายร้อนให้แปลง", "แตะการ์ดเพื่อเปลี่ยนค่า เลือกแสง หน้าดิน และเวลารดน้ำ",
    ["สแลนยังไม่กาง แตะหัวข้อที่ใช้เปลี่ยนแสง", "สแลน", "เวลาให้น้ำ", "ไม่กาง → พรางแสง 50%", "สแลนคือตาข่ายกรองแสง"],
    ["หน้าดินยังเปลือย แตะช่องที่จะช่วยเก็บความชื้น", "หน้าดิน", "สแลน", "ดินเปลือย → คลุมฟาง", "ฟางอยู่ในช่องหน้าดิน"],
    "กดช่องเดิมซ้ำเพื่อวนค่า อ่านค่าปัจจุบันก่อนเปลี่ยน บางช่องอาจถูกอยู่แล้ว");
  lesson("3-4", "พาลมผ่านแปลง", "ปรับระยะต้น เวลาให้น้ำ และพุ่มใบ เพื่อลดเวลาใบเปียก",
    ["ต้นกำลังเบียดกัน เลือกช่องที่ต้องเปลี่ยน", "ระยะต้น", "เวลาให้น้ำ", "เบียดแน่น → เว้นให้ลมโกรก", "ระยะต้นคือช่องว่างระหว่างต้น"],
    ["กิ่งยังรกบังลมอยู่ แตะหัวข้อที่เหลือให้ถูก", "ทรงพุ่ม", "ระยะต้น", "ปล่อยรก → ตัดแต่งให้โปร่ง", "มองหาช่องที่เกี่ยวกับกิ่งและใบ"],
    "แต่ละปุ่มวนค่าของตัวเอง เลือกเวลาที่ใบแห้งได้หลังรดน้ำด้วย");
  lesson("3-5", "แบ่งพื้นที่ 10 ช่อง", "เลือกสีแล้วระบายผังให้ครบ 10 ช่อง แต่ละช่องแทนพื้นที่ 10%",
    ["เลือกประเภทพื้นที่เก็บน้ำ", "สระน้ำ", "นาข้าว", "เลือกสีสระน้ำแล้ว", "เริ่มจากแตะชื่อประเภทที่ดินก่อนแตะผัง"],
    ["ระบายไปแล้ว 2 ช่อง เพิ่มอีกช่องให้ได้ 30%", "แตะช่องว่าง", "เปลี่ยนเป็นไม้ผล", "สระน้ำ 20% → 30%", "ใช้สีเดิมแล้วแตะช่องที่ยังว่างอยู่"],
    "สระ นา ไม้ผล อย่างละ 3 ช่อง บ้านอีก 1 ช่อง ระบายทับช่องเก่าได้เลยถ้าเลือกผิด");
  lesson("3-6", "ต่อท่อรับน้ำฝน", "เปิดอุปกรณ์ 3 อย่าง แล้วแตะท่อ 5 ชิ้นจนเส้นทางต่อถึงถัง",
    ["เริ่มจากกันน้ำชุดแรกที่พาฝุ่นมาด้วย", "แยกฝนแรก", "หมุนท่อ", "อุปกรณ์พร้อม 1 จาก 3 อย่าง", "แยกน้ำชุดแรกเป็นหน้าที่ของอุปกรณ์"],
    ["ท่อตรงตั้งอยู่ │ ต้องให้น้ำไหลไปทางขวา", "แตะท่อ │", "แตะฝาถัง", "ท่อหมุนจาก │ เป็น ─", "แตะตัวท่อเพื่อหมุนครั้งละหนึ่งจังหวะ"],
    "ไล่จากปากท่อไปถัง ปลายข้อต่อแต่ละคู่ต้องชนกัน ดูตะแกรงและฝาถังด้วย");
  lesson("3-7", "รับมือน้ำค้างแข็ง", "แตะแต่ละช่วงเวลาเพื่อสลับวิธีป้องกันความเย็น",
    ["ก่อนค่ำยังเปิดแปลงอยู่ เลือกช่วงที่จะคลุม", "ก่อนค่ำ", "เมื่อแดดออก", "เปิดแปลง → คลุมผ้า / ฟาง", "เตรียมก่อนอุณหภูมิลดตอนกลางคืน"],
    ["รุ่งเช้าอยากให้แปลงได้รับแสงอีกครั้ง", "เมื่อแดดออก", "ก่อนค่ำ", "เปิดรับแสงและอากาศ", "มองหาช่วงที่แดดกลับมา"],
    "แม่คะนิ้งคือน้ำค้างแข็ง เช็กเรื่องน้ำช่วงกลางวันให้ครบอีกหนึ่งช่อง");
  lesson("3-8", "วางแนวไม้กันลม", "ตั้งด้านที่ปลูก ช่องว่าง และทิศแนวไม้ให้ช่วยชะลอลม",
    ["แนวไม้อยู่ปลายลม เปลี่ยนด้านที่จะปลูก", "ตำแหน่งแนวไม้", "ช่องโปร่ง", "ย้ายมาด้านต้นลมแล้ว", "ต้นลมคือด้านที่ลมพัดเข้ามาก่อน"],
    ["แนวไม้ขนานลมอยู่ เปลี่ยนให้ขวางลม", "แนวปลูก", "ตำแหน่งแนวไม้", "ขนานลม → ขวางทิศลมหลัก", "เลือกช่องแนวปลูกเพื่อเปลี่ยนทิศ"],
    "กดซ้ำเพื่อวนค่า อย่าลืมเว้นช่องให้ลมผ่านได้บ้าง");
  lesson("3-9", "ผ่านหน้าแล้ง", "ตั้งค่าพืช หน้าดิน ระบบน้ำ และความมืดตอนกลางคืน",
    ["น้ำมีน้อย ลองเปลี่ยนชนิดพืชก่อน", "พืชหน้าแล้ง", "หน้าดิน", "เลือกพืชที่ใช้น้ำน้อยลง", "ดูที่หัวข้อพืชหน้าแล้ง"],
    ["ระบบกำลังปล่อยน้ำท่วมขัง เปลี่ยนเป็นส่งน้ำทีละน้อย", "ให้น้ำ", "คืนของพืชวันสั้น", "เปลี่ยนเป็นน้ำหยดแล้ว", "น้ำหยดเป็นตัวเลือกในช่องให้น้ำ"],
    "ดูให้ครบ 4 ช่อง พืชวันสั้นในโจทย์ต้องการช่วงมืดยาวต่อเนื่อง");
  lesson("4-1", "อ่านสีใบ", "ดูว่าใบส่วนไหนเหลืองก่อน แล้วปรับข้อสันนิษฐานและการตรวจซ้ำ",
    ["ใบล่างที่แก่เริ่มเหลือง แตะช่องที่เกี่ยวข้อง", "ใบแก่เหลืองก่อน", "ยอดอ่อนเหลือง", "กำลังดูใบแก่ · N", "ใบแก่กับยอดอ่อนคนละช่องกัน"],
    ["ก่อนตัดสินใจแก้ ต้องตรวจดินและราก เลือกแถวให้ตรง", "ก่อนแก้ไข", "ยอดอ่อนเหลือง", "เลือกตรวจดินและรากแล้ว", "แถวสุดท้ายเป็นขั้นตรวจสอบ"],
    "แตะซ้ำเพื่อเปลี่ยนค่า N คือไนโตรเจน Fe คือเหล็ก สีใบเป็นเบาะแสเบื้องต้นเท่านั้น");
  lesson("4-2", "นักสืบรอยบนใบ", "อ่านรอยในภาพแล้วเลือกสาเหตุทีละใบ ให้ครบ 3 ตัวอย่าง",
    ["ใบเป็นรู เนื้อใบหายไป เกิดจากปากแบบไหน", "หนอนปากกัด", "แมลงปากดูด", "ผ่านตัวอย่างรอยกัด", "การกัดทำให้เนื้อใบหายไป"],
    ["ใบถัดมายอดหงิก มีหยดเหนียว ลองเปลี่ยนสาเหตุ", "แมลงปากดูด", "หนอนปากกัด", "แยกรอยดูดออกจากรอยกัดได้แล้ว", "มองหาร่องรอยหยดเหนียวแทนรู"],
    "ด่านจริงสุ่มลำดับใบ อ่านคำบรรยายทุกครั้ง คราบดำต่างจากหยดเหนียว");
  lesson("4-3", "แยกมิตรในแปลง", "แตะเฉพาะแมลงตัวห้ำที่ช่วยกินเพลี้ยให้ครบทุกตัว",
    ["ตัวไหนควรเก็บไว้ช่วยกินเพลี้ย", "ด้วงเต่าลาย", "เพลี้ยอ่อน", "ทำเครื่องหมายให้ด้วงแล้ว", "ด้วงเต่าลายในด่านนี้เป็นผู้ช่วย"],
    ["เลือกผู้ช่วยอีกชนิดที่ยังเป็นตัวอ่อน", "ตัวอ่อนช้างปีกใส", "เพลี้ยอ่อน", "พบผู้ช่วยอีกชนิดแล้ว", "ลองหาชื่อที่มีคำว่าตัวอ่อน"],
    "ตัวห้ำคือสัตว์ที่กินสัตว์อื่นในแปลง เจอผู้ช่วยชนิดเดิมหลายตัวให้เลือกทุกตัว แตะซ้ำเพื่อเอาออก");
  lesson("4-4", "แขวนกับดักสี", "เลือกสีแผ่นกาว แล้วแตะจุดแขวนที่เหมาะในแต่ละแปลง",
    ["แปลงเพลี้ยไฟใช้แผ่นสีเดียวกับท้องฟ้า", "ฟ้า", "เหลือง", "เลือกแผ่นกาวสีฟ้าแล้ว", "มองหาปุ่มสีฟ้าเหนือแปลง"],
    ["เลือกตำแหน่งที่อยู่ใกล้ยอด แต่อยู่สูงกว่าใบ", "เหนือยอดเล็กน้อย", "ใต้พุ่ม", "แขวนกับดักแล้ว 1 จาก 3", "เลือกจุดกลางในแปลงตัวอย่าง"],
    "อย่าลืมเปลี่ยนสีก่อนย้ายแปลง หวี่ขาวกับเพลี้ยอ่อนมีปีกใช้สีเดียวกัน");
  lesson("4-5", "อ่านเงื่อนไขการดูแล", "ตรวจทีละช่อง ทั้งเวลา บริเวณ และข้อความเรื่องอัตราใช้",
    ["จะแก้ช่วงของวัน เลือกหัวข้อไหน", "เวลาพ่น", "บริเวณพ่น", "สลับช่วงเวลาแล้ว", "เวลาในด่านนี้แยกจากตำแหน่ง"],
    ["ต้องการดูตัวเลือกที่กล่าวถึงฉลาก", "อัตราใช้", "เวลาพ่น", "พบคำแนะนำเรื่องฉลากแล้ว", "ดูข้อมูลอัตราใช้ที่ช่องสุดท้าย"],
    "กดที่ชื่อช่องเพื่อวนค่า หยุดที่ข้อความตรงกับการ์ดความรู้ แล้วตรวจผล");
  lesson("4-6", "อ่านการ์ดดูแลราก", "จับคู่ข้อความในด่านกับหัวข้อทั้ง 3 ช่องบนกระดาน",
    ["ข้อความพูดถึงดิน เลือกช่องที่เกี่ยวข้อง", "สภาพดิน", "ตำแหน่งใช้", "พบช่องสภาพดินแล้ว", "ดูชื่อหัวข้อก่อนดูตัวเลือก"],
    ["ถ้าจะเปลี่ยนช่องเดิมอีกครั้งต้องกดตรงไหน", "แตะสภาพดินซ้ำ", "เริ่มทดลองใหม่", "วนกลับมาค่าเดิมได้แล้ว", "การเริ่มใหม่จะเปลี่ยนทั้งกระดาน"],
    "ตรวจทีละช่องตามการ์ดความรู้ ถ้าตรวจไม่ผ่าน ดูชื่อช่องที่เกมแนะนำก่อนแก้");
  lesson("4-7", "แยกปัญหาใบด่าง", "ตรวจต้นที่มีอาการ แมลงพาหะ และต้นปลูกใหม่ให้ครบ",
    ["ข้อความพูดถึงอาการของต้นเดิม เลือกแถวให้ตรง", "ต้นใบด่างหงิก", "ต้นปลูกใหม่", "เลือกหัวข้อต้นที่มีอาการแล้ว", "มองหาคำอธิบายลักษณะใบ"],
    ["ต้องการทบทวนเรื่องแมลงพาหะ เลือกช่องไหน", "เพลี้ย / หวี่ขาว", "ต้นปลูกใหม่", "พบหัวข้อแมลงแล้ว", "พาหะคือสิ่งที่พาโรคไปยังต้นอื่น"],
    "แตะแต่ละช่องเพื่อเปลี่ยนข้อความ เช็กที่มาของต้นใหม่ด้วยก่อนส่ง");
  lesson("4-8", "วางเพื่อนร่วมแปลง", "เลือกพืชที่ขอบแปลง แถวสมุนไพร และวิธีเฝ้าระวัง",
    ["อยากเพิ่มดอกไม้ที่ริมแปลง", "แถวขอบแปลง", "เฝ้าระวัง", "เลือกดาวเรืองที่ขอบแปลง", "แตะช่องแถวขอบแปลงเพื่อวนหาดอกไม้"],
    ["ปลูกเสร็จยังต้องคอยสังเกต เลือกหัวข้อให้ตรง", "เฝ้าระวัง", "แถวสมุนไพร", "ตั้งให้ตรวจแปลงต่อแล้ว", "การติดตามหลังปลูกอยู่ในช่องเฝ้าระวัง"],
    "มองหาชื่อสมุนไพรในแถวที่สอง การปลูกพืชร่วมกันอย่างเดียวยังต้องติดตามผล");
  lesson("4-9", "อ่านฉลากก่อนเก็บ", "อ่านแถบสีและระยะเว้นบนฉลากตัวอย่าง แล้วตรวจให้ครบ 4 ช่อง",
    ["มองหาช่องจำนวนวันที่ต้องเว้นตามฉลาก", "ระยะเว้นก่อนเก็บ (PHI)", "แถบสี", "ฉลากตัวอย่างในเกมกำหนด 7 วัน", "PHI ในบทนี้คือระยะเว้นก่อนเก็บเกี่ยว"],
    ["เทียบวันเริ่มเก็บกับตัวเลขบนฉลากตัวอย่าง", "7 วัน", "3 วัน", "วันเก็บตรงกับฉลากตัวอย่าง", "กดซ้ำที่ช่องเริ่มเก็บจนถึงจำนวนวันที่อ่านได้"],
    "จำนวนวันในเกมเป็นเพียงตัวอย่าง ดูช่องลำดับ IPM ให้ครบก่อนตรวจผล");

  const glossary = [
    [1, "อินทรียวัตถุ", "เศษซากพืชและสัตว์ที่กำลังย่อยสลายหรือผุพังอยู่ในดิน"],
    [1, "ไถดะ / ไถแปร", "ไถดะคือพลิกเปิดหน้าดินรอบแรก ไถแปรคือย่อยก้อนดินให้เล็กลงในรอบถัดไป"],
    [1, "pH · พีเอช", "ตัวเลขบอกความเป็นกรดหรือด่าง ต่ำกว่า 7 เป็นกรด เท่ากับ 7 เป็นกลาง สูงกว่า 7 เป็นด่าง"],
    [1, "แสงรำไร", "แสงที่มีร่มเงากรองบางส่วน เช่น แสงใต้ต้นไม้"],
    [1, "สปริงเกลอร์", "หัวกระจายน้ำเป็นฝอยคล้ายฝน ตรงข้ามกับน้ำหยดที่ส่งเป็นจุด"],
    [1, "ไมคอร์ไรซา", "ความสัมพันธ์ของราบางชนิดกับรากพืชที่ช่วยให้พืชได้ธาตุอาหาร เช่น ฟอสฟอรัส"],
    [1, "NPK · ไนโตรเจน ฟอสฟอรัส โพแทสเซียม", "จำจากด่านนี้ว่า N ช่วยใบ P เกี่ยวกับรากและดอก K เกี่ยวกับคุณภาพผล"],
    [1, "ชะล้างพังทลาย", "หน้าดินถูกน้ำพัดหรือถูกลมพาออกจากแปลง"],
    [1, "ปุ๋ยพืชสด / ไถกลบ", "พืชที่ปลูกเพื่อพลิกกลบลงดินให้ย่อยสลาย ช่วยเพิ่มอินทรียวัตถุ"],
    [1, "คัดเกรด", "แยกของดีและของเสียออกจากกันก่อนเก็บหรือขนส่ง"],
    [2, "ระยะปลูก", "ระยะห่างระหว่างต้น ให้แต่ละต้นมีที่กางใบและให้ลมผ่าน"],
    [2, "สแลน", "ตาข่ายลดแสงแดด ตัวเลขเปอร์เซ็นต์ยิ่งมากยิ่งบังแสงมาก"],
    [2, "Xylem · ไซเล็ม", "ท่อลำเลียงน้ำและแร่ธาตุจากรากขึ้นไปเลี้ยงส่วนบน"],
    [2, "Phloem · โฟลเอ็ม", "ท่อลำเลียงอาหารที่ใบสร้างไปยังส่วนที่ต้องใช้ เช่น ยอด ผล หรือราก"],
    [2, "ปากใบ", "ช่องเล็ก ๆ บนผิวใบที่เปิดปิดได้ ช่วยแลกเปลี่ยนก๊าซและควบคุมการสูญเสียน้ำ"],
    [2, "สังเคราะห์แสง", "พืชใช้พลังงานแสง น้ำ และคาร์บอนไดออกไซด์ (CO₂) ในการสร้างอาหาร"],
    [2, "ค้าง", "โครงสำหรับให้เถาพืชเลื้อยเกาะขึ้นจากพื้น เช่น ค้างแตงกวา"],
    [2, "เรณู", "ผงเล็ก ๆ จากเกสรตัวผู้ที่ต้องไปถึงส่วนรับของเกสรตัวเมียในการผสมเกสร"],
    [2, "กิ่งกระโดง / ทรงพุ่ม", "กิ่งกระโดงเป็นกิ่งที่พุ่งตั้งขึ้น ทรงพุ่มคือรูปร่างรวมของกิ่งและใบ"],
    [2, "ปักชำ / ตอนกิ่ง", "ปักชำใช้ส่วนที่ตัดออกจากต้นแม่ ส่วนกิ่งตอนเกิดรากขณะยังติดกับต้นแม่"],
    [3, "ยกร่อง", "ยกบริเวณปลูกให้สูงกว่าทางน้ำระหว่างแปลง"],
    [3, "ทฤษฎีใหม่", "ผังตัวอย่างในเกมแบ่งพื้นที่เป็นสระ นา พืชผสม และที่อยู่อาศัย"],
    [3, "ฝนแรก", "น้ำฝนชุดแรกที่ไหลจากหลังคา อาจพาฝุ่นหรือเศษใบไม้มาด้วย"],
    [3, "แม่คะนิ้ง", "น้ำค้างแข็งที่พบตามยอดหญ้าหรือผิวใบในช่วงหนาวจัด"],
    [3, "ต้นลม / ปลายลม", "ต้นลมคือด้านที่ลมพัดมา ปลายลมคือด้านที่ลมพัดไป"],
    [3, "พืชวันสั้น", "พืชที่ต้องการช่วงมืดยาวพอเพื่อกระตุ้นการออกดอก"],
    [4, "Fe · เหล็ก", "ธาตุอาหารที่โจทย์ให้พิจารณาเมื่อยอดอ่อนเริ่มเหลือง"],
    [4, "ตัวห้ำ", "สัตว์ที่จับสัตว์อื่นกิน เช่น ด้วงเต่าลายในเกมที่กินเพลี้ย"],
    [4, "พาหะ", "ตัวกลางที่นำโรคจากต้นหนึ่งไปยังต้นอื่น เช่น แมลงบางชนิด"],
    [4, "PHI · ระยะเว้นก่อนเก็บเกี่ยว", "ระยะที่ต้องเว้นนับจากการใช้ครั้งสุดท้ายถึงวันเก็บ ดูจำนวนวันบนฉลากของตัวอย่างแต่ละชนิด"],
    [4, "IPM · การจัดการศัตรูพืชแบบผสมผสาน", "การเลือกหลายวิธีให้เหมาะกับปัญหา เริ่มจากป้องกันและสำรวจแปลงก่อนตัดสินใจ"]
  ];

  const byId = id => document.getElementById(id);
  const escape = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const button = (action, text, style = "") => '<button type="button" data-guide="' + action + '" class="' + style + '">' + escape(text) + '</button>';
  const cards = items => items.map(([label, text]) => '<details><summary>' + escape(label) +
    '</summary><p>' + escape(text) + '</p></details>').join("");
  const questions = (Engine, chapter) => Engine["CH" + chapter + "_BOSS_QUESTIONS"] || [];
  function shuffled(array) {
    const copy = array.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function trainingSet(bank, missed = []) {
    const priority = new Set(missed.map(m => m.qNum - 1));
    const pool = shuffled(bank.filter((_, i) => priority.has(i)))
      .concat(shuffled(bank.filter((_, i) => !priority.has(i))));
    return pool.slice(0, 3).map(q => ({
      ...q, choices: shuffled(q.options.map((text, index) => ({ text, right: q.correct === index })))
    }));
  }

  function renderGuide(engine) {
    const g = engine._learningGuide;
    const { id, chapter, view, modal } = g;
    const lesson = lessons[id];
    const bank = questions(engine.constructor, chapter);
    let heading, info, body, footer;
    let eyebrow = "บทที่ " + chapter;
    const back = button("back", "← ย้อนกลับ");
    const book = button("book", "สมุดศัพท์");
    const start = button("start", "เริ่มสู้บอส →", "hg-primary");
    if (view === "lesson") {
      const step = lesson.steps[g.step];
      heading = lesson.title;
      eyebrow = "ด่าน " + id + (g.reopening ? "　/　พักดูวิธีเล่น" : "　/　ลองก่อนเล่น");
      info = lesson.goal + (g.reopening ? " · เกมหยุดรออยู่" : "");
      const history = lesson.steps.slice(0, g.quick ? 0 : g.step).map(row => '<div class="hg-result">✓ ' + escape(row[3]) + '</div>').join("");
      const progress = '<div class="hg-progress" aria-hidden="true"><i class="on"></i><i class="' + (g.step ? "on" : "") + '"></i></div>';
      body = '<div class="hg-example">' + progress + history;
      if (step) {
        const choices = [button("try1", step[1]), button("try2", step[2])];
        if ((chapter + Number(id.split("-")[1]) + g.step) % 2) choices.reverse();
        body += '<div class="hg-step">ลองทำ ' + (g.step + 1) + ' / 2</div><h3>' + escape(step[0]) +
          '</h3><div class="hg-pair">' + choices.join("") +
          '</div><p role="status" class="hg-note">เลือกหนึ่งปุ่ม ลองผิดได้ ไม่เสียดาวหรือคะแนน</p>';
      } else {
        body += (g.reopening ? '<h3>จำไว้ตอนลงมือ</h3>' : '<h3>พร้อมแล้ว! เมื่อลงแปลงจริง</h3>') + '<p>' + escape(lesson.tip) +
          '</p><p class="hg-note">' + (g.reopening ? "" : "เริ่มที่ปุ่มกรอบทอง ") + 'เมื่อทำครบ กด “' + (chapter > 2 ? "ตรวจผล" : "ยืนยันคำตอบ") + '” ด้านล่างเพื่อส่งผลงาน</p>';
      }
      body += '</div>';
      footer = book + (step ? button("hint", "ขอคำใบ้") : button("replay", g.reopening ? "ลองตัวอย่าง" : "ลองอีกครั้ง")) +
        button("finish", g.reopening ? "กลับไปเล่นต่อ" : step ? "ข้ามไปเล่นจริง →" : "เริ่มเล่นจริง →", step ? "hg-next" : "hg-primary");
    } else if (view === "book") {
      heading = "สมุดศัพท์เกษตร";
      info = "แตะคำเพื่อเปิดความหมาย ค้นหาได้ทั้งภาษาไทยและตัวย่อ";
      const sorted = glossary.slice().sort((a, b) => Number(b[0] === chapter) - Number(a[0] === chapter));
      body = '<input type="search" aria-label="ค้นหาคำศัพท์" placeholder="ลองพิมพ์ pH, ไซเล็ม หรือ PHI" autocomplete="off"><div class="hg-cards">' +
        cards(sorted.map(([ch, word, meaning]) => ["บท " + ch + " · " + word, meaning])) +
        '</div><p class="hg-empty" hidden>ยังไม่พบคำนี้ ลองพิมพ์สั้นลงอีกนิด</p>';
      footer = g.home === "book" ? button("finish", g.fromCard ? "กลับไปอ่านต่อ" : "กลับไปเดินต่อ", "hg-primary") : back;
    } else if (view === "review" || view === "mistakes") {
      const missed = view === "mistakes";
      heading = missed ? "ทบทวนข้อที่พลาด" : "เตรียมตัวก่อนเจอบอส";
      info = missed ? "ค่อย ๆ อ่านเหตุผลได้เต็มที่ เมื่อกลับไปยังเลือกรับคำท้าหรือถอยได้เหมือนเดิม" :
        "ตอบถูก 6 จาก 10 ข้อเพื่อผ่าน มีเวลา 20 วินาทีต่อข้อ ใช้ตัวช่วยตัดสองตัวเลือกหรือขอคำใบ้ได้";
      const rows = missed ? g.missed.map(m => ["ข้อ " + m.qNum + " · " + m.qText, m.exp]) :
        bank.map((q, i) => [(i + 1) + "　" + q.topic, q.exp]);
      body = '<p class="hg-note">' + (missed ? "รอบแก้ตัวมีเวลา 5 วินาทีต่อข้อ" : "แตะหัวข้อเพื่อทบทวน เวลาจะเริ่มเมื่อเข้าสู้จริง") +
        '</p><div class="hg-cards">' + cards(rows) + '</div>';
      footer = book + button("drill", missed ? "ซ้อมข้อที่พลาด 3 ข้อ" : "ซ้อม 3 ข้อ") + (missed ? button("finish", "กลับไปตัดสินใจ", "hg-primary") : start);
    } else if (view === "drill") {
      const item = g.practice[g.index];
      heading = "ซ้อมก่อนสู้　" + (g.index + 1) + " / 3";
      info = "ไม่จับเวลา ไม่บันทึกคะแนน และไม่ใช้สิทธิ์ตัวช่วย";
      body = '<h3>' + escape(item.q) + '</h3><div class="hg-options">' +
        item.choices.map((choice, i) => button("answer" + i, choice.text)).join("") + '</div><p role="status" class="hg-answer"></p>';
      footer = back + button("next", g.index < 2 ? "ข้อถัดไป →" : "ดูผลซ้อม", "hg-primary");
    } else {
      heading = "ซ้อมเสร็จแล้ว";
      info = "ตอบถูก " + g.practice.filter(q => q.solved).length + " จาก 3 ข้อ · คะแนนจริงยังเท่าเดิม";
      body = '<div class="hg-cards">' + cards(g.practice.map(q => [(q.solved ? "✓ " : "ทบทวน · ") + q.topic, q.exp])) + '</div>';
      footer = back + button("drill", "ซ้อมอีกครั้ง") + (g.home === "review" ? start : "");
    }
    modal.innerHTML = '<div class="hg-top"><div class="hg-sprout" aria-hidden="true"><i></i></div><div><div class="hg-label">' +
      escape(eyebrow) + '</div><h2 id="hg-title" tabindex="-1">' + escape(heading) + '</h2></div></div><p class="hg-goal">' +
      escape(info) + '</p><div class="hg-body">' + body + '</div><footer>' + footer + '</footer>';
    if (view === "drill") modal.querySelector('[data-guide="next"]').disabled = true;
    modal.querySelector("h2").focus({ preventScroll: true });
    modal.scrollTop = 0;
  }

  // Mark the first group of controls, not the answer. Remove on first interaction.
  const startingPoints = {
    1: ["[data-comp=water]", "[data-move]", "[data-select-plot]", "[data-seed-id]", "[data-time]",
      "[data-compost]", "[data-case='0']", "[data-measure]", "[data-cycle-season]", "[data-ht]"],
    2: ["[data-part]", "[data-veg]", "[data-pot]", "[data-v]", "[data-st]", "[data-step]:enabled",
      "#ch2-p7-male", "[data-br]", "#ch2-p9-air", "[data-ans]"]
  };
  function clearMarkers(event) {
    const area = event.currentTarget;
    area.querySelectorAll(".hg-first").forEach(el => el.classList.remove("hg-first"));
    area.removeEventListener("click", clearMarkers, true);
  }
  function pointToControls(g) {
    const stage = Number(g.id.split("-")[1]);
    const area = byId(g.chapter < 3 ? "ch" + g.chapter + "-mg-workspace" : "ch34-controls");
    if (!area) return;
    const targets = area.querySelectorAll(startingPoints[g.chapter]?.[stage - 1] || "button[data-field]");
    targets.forEach(el => el.classList.add("hg-first"));
    if (targets.length) {
      targets[0].scrollIntoView({ block: "nearest" });
      area.addEventListener("click", clearMarkers, true);
    }
  }

  function finish(engine, resume = true) {
    const g = engine._learningGuide;
    if (!g) return;
    engine._learningGuide = null;
    g.modal.close();
    g.modal.remove();
    engine.clearHeldInputs?.();
    if (engine.gameState === "FIELD_GUIDE") engine.gameState = g.previous;
    if (!resume) return;
    if (g.paused?.active && engine.gameState === "MINIGAME" && g.paused === engine["ch" + g.chapter + "Mg"]) {
      engine["startCh" + g.chapter + "MinigameLoop"]();
    }
    if (g.home === "lesson" && !g.reopening && g.step === 2) pointToControls(g);
    if (g.start) g.start();
  }

  function act(engine, target) {
    const g = engine._learningGuide;
    const action = target.dataset.guide;
    const root = g.modal;
    if (action === "finish" || action === "start") return finish(engine);
    if (action === "book") g.view = "book";
    if (action === "back") g.view = g.home;
    if (action === "replay") { g.step = 0; g.quick = false; }
    if (action === "hint" || action === "try2") {
      const note = root.querySelector(".hg-note");
      note.textContent = (action === "hint" ? "คำใบ้ · " : "ลองอีกครั้ง · ") + lessons[g.id].steps[g.step][4];
      note.classList.add("hg-warm");
      root.querySelector('[data-guide="try1"]').classList.add("hg-suggest");
      return;
    }
    if (action === "try1") g.step++;
    if (action === "drill") {
      g.view = "drill";
      g.index = 0;
      g.practice = trainingSet(questions(engine.constructor, g.chapter), g.missed);
    }
    if (action.startsWith("answer")) {
      const q = g.practice[g.index];
      if (q.solved !== undefined) return;
      q.solved = q.choices[Number(action.slice(6))].right;
      root.querySelectorAll(".hg-options button").forEach((el, i) => {
        el.disabled = true;
        if (q.choices[i].right) {
          el.classList.add("hg-right");
          el.textContent = "✓ " + el.textContent;
        } else if (el === target) {
          el.classList.add("hg-wrong");
          el.textContent = "✗ " + el.textContent;
        }
      });
      const note = root.querySelector(".hg-answer");
      note.textContent = (q.solved ? "ถูกแล้ว · " : "ลองจำแบบนี้ · ") + q.exp;
      root.querySelector('[data-guide="next"]').disabled = false;
      note.scrollIntoView({ block: "nearest" });
      return;
    }
    if (action === "next" && ++g.index === g.practice.length) g.view = "summary";
    renderGuide(engine);
  }

  function open(engine, home, chapter, opts = {}) {
    if (engine._learningGuide || engine._judgeDemo || typeof document === "undefined" ||
        !byId("game-viewport-wrapper") || !document.body) return false;
    const modal = document.createElement("dialog");
    if (typeof modal.showModal !== "function") return false;
    modal.id = "hf-guide";
    modal.setAttribute("aria-labelledby", "hg-title");
    const g = { ...opts, chapter, modal, home, view: home, previous: engine.gameState, quick: !!opts.reopening, step: opts.reopening ? 2 : 0 };
    engine._learningGuide = g;
    engine.clearHeldInputs?.();
    if (home === "lesson") {
      if (chapter < 3) {
        g.paused = engine["ch" + chapter + "Mg"];
        engine["stopCh" + chapter + "MinigameLoop"]();
      }
    } else engine.gameState = "FIELD_GUIDE";
    modal.addEventListener("click", event => {
      const target = event.target.closest("[data-guide]");
      if (target && !target.disabled && engine._learningGuide === g) act(engine, target);
    });
    modal.addEventListener("input", event => {
      const query = event.target.value.toLowerCase().trim();
      let found = false;
      modal.querySelectorAll("details").forEach(row => {
        row.hidden = !row.textContent.toLowerCase().includes(query);
        if (!row.hidden) found = true;
      });
      modal.querySelector(".hg-empty").hidden = found;
    });
    modal.addEventListener("cancel", event => {
      event.preventDefault();
      if (g.view !== g.home) {
        g.view = g.home;
        renderGuide(engine);
      } else if (!g.start) finish(engine);
    });
    document.body.appendChild(modal);
    renderGuide(engine);
    modal.showModal();
    return true;
  }

  function help(engine) {
    if (!engine || engine._learningGuide || engine._judgeDemo) return;
    const card = byId("modal-knowledge-card");
    const fromCard = engine.gameState === "MINIGAME" && card && !card.classList.contains("hidden");
    if (engine.gameState === "PLAYING" || fromCard) {
      const node = engine.getWorldMapNodes?.().find(n => n.id === engine.currentRoomId);
      return open(engine, "book", node?.chapter || 1, { fromCard });
    }
    if (engine.gameState !== "MINIGAME") return;
    let id;
    if (engine.ch34Mg?.active) id = engine.ch34Mg.spec.chapter + "-" + engine.ch34Mg.spec.stage;
    else if (engine.ch2Mg?.active) id = "2-" + engine.ch2Mg.stageNum;
    else if (engine.ch1Mg?.active) id = "1-" + engine.ch1Mg.stageNum;
    if (lessons[id]) return open(engine, "lesson", Number(id[0]), { id, reopening: true });
  }

  function patch(Engine) {
    if (global.__HF_LEARNING_GUIDE_APPLIED__) return;
    const proto = Engine.prototype;
    Engine.LEARNING_GUIDE = { lessons, glossary, trainingSet };
    proto.openLearningGuide = function () { return help(this); };
    const knowledge = proto.showKnowledgeCard;
    proto.showKnowledgeCard = function (opts) {
      const result = knowledge.call(this, opts);
      const ok = byId("btn-kc-ok");
      if (ok && opts.onStart) {
        const node = this.getWorldMapNodes().find(n => n.id === this.currentRoomId);
        if (node && !this.minigamesCompleted?.["ch" + node.chapter + "_" + (node.index + 1)]) {
          ok.textContent = "ลองวิธีเล่นก่อน →";
        }
      }
      return result;
    };
    for (const n of [1, 2, 34]) {
      const method = "openCh" + n + "Minigame";
      const original = proto[method];
      proto[method] = function (...args) {
        finish(this, false);
        const result = original.apply(this, args);
        const [ch, stage] = n === 34 ? args : [n, args[0]];
        const id = ch + "-" + stage;
        // Start paused on the same tick, before a timed puzzle can advance.
        if (this.gameState === "MINIGAME" && this["ch" + n + "Mg"]?.active && lessons[id] &&
            !this.minigamesCompleted?.["ch" + ch + "_" + stage]) {
          open(this, "lesson", ch, { id });
        }
        return result;
      };
    }
    for (const method of ["closeCh1Minigame", "closeCh2Minigame", "closeCh34Minigame", "loadRoom",
      "resetGameProgressState", "returnToMainMenu", "destroy"]) {
      const original = proto[method];
      if (!original) continue;
      proto[method] = function (...args) {
        if (this._learningGuide) finish(this, false);
        return original.apply(this, args);
      };
    }

    for (const ch of [1, 2, 3, 4]) {
      const method = ch === 1 ? "startBossBattle" : "startCh" + ch + "BossBattle";
      const original = proto[method];
      proto[method] = function (...args) {
        if (this._learningGuide?.start) return;
        const start = () => original.apply(this, args);
        if (this.isProloguePreTest || this.bossRetryAttempt > 0 || this.isPracticeSession?.() ||
            !open(this, "review", ch, { start })) return start();
      };
    }
    const offer = proto.showBossRematchOffer;
    proto.showBossRematchOffer = function (chapter, score) {
      const result = offer.call(this, chapter, score);
      const missed = this.lastBossMistakes?.length ? this.lastBossMistakes : this.currentBossMistakes;
      const container = typeof document !== "undefined" && byId("boss-rematch-mistakes");
      if (container?.replaceChildren && missed?.length) {
        const review = document.createElement("button");
        review.type = "button";
        review.className = "retro-btn-sm hg-review";
        review.textContent = "ทบทวนข้อที่พลาด (" + missed.length + " ข้อ)";
        review.onclick = () => open(this, "mistakes", Number(chapter), { missed });
        container.replaceChildren(review);
        container.classList.remove("hidden");
      }
      return result;
    };

    // One listener per page, even when Next remounts the game.
    if (global.addEventListener && global.document?.addEventListener) {
      global.addEventListener("keydown", event => {
        const engine = global.gameEngine;
        if (!engine) return;
        if (engine._learningGuide) {
          event.stopImmediatePropagation();
          return; // native dialog handles Tab, Escape and text input
        }
        if (event.code === "KeyH" && !event.ctrlKey && !event.metaKey && !event.altKey &&
            !event.repeat && !event.target.closest?.("input,textarea,[contenteditable]") && help(engine)) {
          event.preventDefault();
          event.stopImmediatePropagation();
        }
      }, true);
      document.addEventListener("click", event => {
        if (event.target.closest?.("[data-guide-open]")) help(global.gameEngine);
      });
    }
    global.__HF_LEARNING_GUIDE_APPLIED__ = true;
  }
  (function wait() {
    if (global.TerraQuestSuperEngine && global.__HF_PRESENTATION_APPLIED__) patch(global.TerraQuestSuperEngine);
    else global.setTimeout(wait, 20);
  })();
})(typeof window === "undefined" ? globalThis : window);
