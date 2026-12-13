(function (global) {
  "use strict";

  const STEP = 1000 / 60;
  const W = 640;
  const H = 260;
  const field = (label, values, target, hint) => ({ label, values, target, hint });
  const STAGES = {
    ch3_stage_1: {
      title: "ปฏิทินสามฤดู", icon: "📅", scene: "calendar",
      fields: [field("ฤดูร้อน", ["กะหล่ำ", "แตงโม / เมลอน", "ข้าว"], 1, "จับคู่พืชกับอุณหภูมิและน้ำของแต่ละฤดู"), field("ฤดูฝน", ["สตรอว์เบอร์รี", "เมลอน", "ข้าว / ผักบุ้ง"], 2), field("ฤดูหนาว", ["สตรอว์เบอร์รี / กะหล่ำ", "แตงโม", "ผักบุ้ง"], 0)],
      facts: ["<b>ฤดูร้อน</b> แดดดีเหมาะกับแตงโมและเมลอนเมื่อมีน้ำเพียงพอ", "<b>ฤดูฝน</b> เลือกข้าวหรือผักบุ้ง พร้อมจัดการน้ำตามชนิดพืช", "<b>ฤดูหนาว</b> อากาศเย็นเหมาะกับกะหล่ำและสตรอว์เบอร์รีในพื้นที่เหมาะสม"]
    },
    ch3_stage_2: {
      title: "ยกร่องรับมรสุม", icon: "🌧️", scene: "drain",
      fields: [field("ระดับแปลง", ["แปลงราบ", "ยกร่องสูง"], 1, "ยกแปลงให้รากพ้นน้ำ และต่อทางระบายออกนอกแปลง"), field("ร่องระบาย", ["อุดปิด", "ขุดเชื่อมทางออก"], 1), field("น้ำหลังฝน", ["รดเพิ่มทันที", "ตรวจดินก่อนให้น้ำ"], 1)],
      facts: ["<b>น้ำขัง</b> ลดอากาศในดิน รากขาดออกซิเจนและเสี่ยงเน่า", "<b>ยกร่องสูง</b> ร่วมกับร่องระบายน้ำที่มีทางออกช่วยลดน้ำขัง", "<b>หลังฝน</b> ตรวจความชื้นก่อนให้น้ำเพิ่ม ไม่ปิดร่องด้วยพลาสติก"]
    },
    ch3_stage_3: {
      title: "กู้แปลงจากคลื่นร้อน", icon: "☀️", scene: "shade",
      fields: [field("สแลน", ["ไม่กาง", "พรางแสง 50%", "ทึบ 95% ทั้งวัน"], 1, "ลดแดดแรง คลุมดิน และให้น้ำเช้าตรู่ตามความชื้นดิน"), field("หน้าดิน", ["ดินเปลือย", "คลุมฟาง"], 1), field("เวลาให้น้ำ", ["เที่ยงแดดจัด", "เช้าตรู่"], 1)],
      facts: ["<b>สแลนพรางแสง</b> ช่วยลดแสงและความร้อนช่วงแดดจัด โดยเลือกให้เหมาะกับพืช", "<b>ฟางคลุมดิน</b> ลดการระเหยและช่วยรักษาอุณหภูมิดิน", "<b>ให้น้ำเช้าตรู่</b> ตามความชื้นดิน ช่วยให้พืชมีน้ำรับมือความร้อน"]
    },
    ch3_stage_4: {
      title: "จัดแปลงลดใบเปียก", icon: "🌫️", scene: "airflow",
      fields: [field("ระยะต้น", ["เบียดแน่น", "เว้นให้ลมโกรก"], 1, "ลดระยะเวลาที่ใบเปียกและเปิดทางลม เพื่อลดความเสี่ยงโรค"), field("เวลาให้น้ำ", ["หัวค่ำ", "สายเมื่อแดดออก"], 1), field("ทรงพุ่ม", ["ปล่อยรก", "ตัดแต่งให้โปร่ง"], 1)],
      facts: ["<b>หมอกและน้ำค้าง</b> ทำให้ใบเปียกนาน เอื้อต่อโรคบางชนิด เช่น ราน้ำค้าง", "<b>เว้นระยะและแต่งพุ่ม</b> ช่วยให้อากาศถ่ายเทและใบแห้งเร็ว", "<b>เลี่ยงรดน้ำหัวค่ำ</b> ในสภาพชื้นจัด ตรวจแปลงและให้น้ำเมื่อจำเป็น"]
    },
    ch3_stage_5: {
      title: "วางผังทฤษฎีใหม่", icon: "🗺️", scene: "land",
      fields: [field("สระน้ำ", [10, 20, 30, 40], 2, "ผังตัวอย่าง: น้ำ 30 ข้าว 30 พืชผสม 30 ที่อยู่ 10 รวม 100%"), field("นาข้าว", [10, 20, 30, 40], 2), field("ไม้ผล / พืชผสม", [10, 20, 30, 40], 2), field("ที่อยู่ / ทางเดิน", [10, 20, 30, 40], 0)],
      facts: ["<b>30 : 30 : 30 : 10</b> เป็นแนวทางแบ่งพื้นที่เพื่อพึ่งพาตนเอง", "<b>น้ำ 30% ข้าว 30% พืชผสม 30%</b> ช่วยสำรองน้ำ อาหาร และรายได้", "<b>ที่อยู่อาศัย 10%</b> รวมพื้นที่ใช้งาน สัดส่วนจริงปรับตามสภาพพื้นที่ได้"],
      source: "กรมวิชาการเกษตร — เกษตรทฤษฎีใหม่", url: "https://www.doa.go.th/rdpd/?page_id=465"
    },
    ch3_stage_6: {
      title: "ต่อระบบรองน้ำฝน", icon: "💧", scene: "tank",
      fields: [field("น้ำฝนแรก", ["เข้าถังทันที", "แยกทิ้งก่อน"], 1, "แยกน้ำฝนแรก กรองเศษใบไม้ กันยุง และปิดถังทึบแสง"), field("ปากท่อ", ["เปิดโล่ง", "กรองใบไม้ / กันยุง"], 1), field("ถังเก็บ", ["เปิดฝารับแดด", "ปิดฝาทึบแสง"], 1)],
      facts: ["<b>แยกน้ำฝนแรก</b> เพื่อลดฝุ่นและสิ่งสกปรกจากหลังคา", "<b>ตะแกรงและตาข่าย</b> กรองใบไม้และป้องกันยุงเข้าวางไข่", "<b>ปิดฝาถังทึบแสง</b> และดูแลความสะอาด น้ำเพื่อเกษตรไม่ใช่น้ำดื่มโดยอัตโนมัติ"]
    },
    ch3_stage_7: {
      title: "ป้องกันแม่คะนิ้ง", icon: "❄️", scene: "frost",
      fields: [field("ก่อนค่ำ", ["เปิดแปลง", "คลุมผ้า / ฟาง"], 1, "คลุมก่อนค่ำ เก็บความร้อนในดิน และเปิดรับแสงกลางวัน"), field("น้ำช่วงกลางวัน", ["งดจนแห้ง", "ให้น้ำพอชุ่ม"], 1), field("เมื่อแดดออก", ["คลุมทึบต่อทั้งวัน", "เปิดรับแสง / อากาศ"], 1)],
      facts: ["<b>น้ำค้างแข็ง</b> ทำลายเนื้อเยื่อพืช โดยเฉพาะกล้าและยอดอ่อน", "<b>คลุมแปลงก่อนค่ำ</b> ช่วยลดการสูญเสียความร้อนจากดิน", "<b>ให้น้ำพอชุ่มกลางวัน</b> และเปิดวัสดุคลุมรับแสงเมื่อสภาพอากาศเหมาะสม"]
    },
    ch3_stage_8: {
      title: "วางแนวไม้กันลม", icon: "🎋", scene: "wind",
      fields: [field("ตำแหน่งแนวไม้", ["ด้านปลายลม", "ด้านต้นลม", "กลางแปลง"], 1, "วางแนวด้านต้นลมและมีช่องโปร่ง ไม่สร้างกำแพงทึบ"), field("ช่องโปร่ง", ["0% ทึบสนิท", "โปร่งพอดี (ตัวอย่าง 30–40%)", "เหลือแต่ตอ"], 1), field("แนวปลูก", ["ขนานทิศลม", "ขวางทิศลมหลัก"], 1)],
      facts: ["<b>ต้นลม</b> คือด้านที่ลมพัดเข้าหาแปลง ควรวางแนวกันลมด้านนี้", "<b>แนวโปร่งพอดี</b> ชะลอลมได้โดยลดการเกิดลมปั่นหลังแนวไม้", "<b>แนวขวางลมหลัก</b> และชนิดไม้เหมาะสมช่วยลดความเสียหายของพืช"]
    },
    ch3_stage_9: {
      title: "แผนรับภัยแล้งและช่วงแสง", icon: "🌾", scene: "drought",
      fields: [field("พืชหน้าแล้ง", ["นาปรังเต็มพื้นที่", "ถั่วเขียว / มันเทศ"], 1, "ปรับพืชให้เหมาะกับน้ำสำรอง ใช้ฟางและน้ำหยดร่วมกัน"), field("หน้าดิน", ["เปิดดินเปลือย", "คลุมฟาง"], 1), field("ให้น้ำ", ["ท่วมขัง", "น้ำหยดตามความชื้น"], 1)],
      facts: ["<b>น้ำสำรองจำกัด</b> ควรปรับชนิดพืช อายุเก็บเกี่ยว และพื้นที่ปลูกให้พอกับน้ำ", "<b>พืชใช้น้ำน้อย + ฟาง + น้ำหยด</b> เป็นแผนลดความเสี่ยงช่วงแล้ง", "<b>พืชวันสั้น</b> เช่น เบญจมาศ ต้องมีช่วงมืดต่อเนื่องยาวพอจึงกระตุ้นออกดอก"],
      bonus: field("คืนของพืชวันสั้น", ["เปิดไฟคั่นกลางคืน", "มืดต่อเนื่องยาวพอ"], 1)
    },
    ch4_stage_1: {
      title: "นักสืบธาตุอาหาร", icon: "🔬", scene: "nutrients",
      fields: [field("ใบแก่เหลืองก่อน", ["เหล็ก Fe", "ไนโตรเจน N"], 1, "N เคลื่อนย้ายจากใบแก่ไปยอดได้ ส่วน Fe เคลื่อนย้ายยาก"), field("ยอดอ่อนเหลือง", ["เหล็ก Fe", "ไนโตรเจน N"], 0), field("ก่อนแก้ไข", ["ใส่ปุ๋ยเข้มข้นทันที", "ตรวจดิน / ราก / อาการ"], 1)],
      facts: ["<b>ไนโตรเจน (N) เคลื่อนย้ายได้</b> จึงมักเห็นอาการขาดที่ใบแก่ก่อน", "<b>เหล็ก (Fe) เคลื่อนย้ายยาก</b> อาการขาดจึงมักเริ่มที่ใบอ่อน", "<b>อาการเหลืองมีหลายสาเหตุ</b> ตรวจดิน ราก และรูปแบบอาการประกอบก่อนแก้ไข"]
    },
    ch4_stage_2: {
      title: "แยกรอยปากกัดและปากดูด", icon: "🐛", scene: "damage",
      fields: [field("ใบแหว่งเป็นรู", ["เพลี้ยอ่อน", "หนอนปากกัด"], 1, "ปากกัดทำใบแหว่ง ส่วนปากดูดทำยอดหงิก และบางชนิดมีมูลน้ำหวาน"), field("ยอดหงิก / น้ำหวาน", ["เพลี้ยอ่อน / หวี่ขาว", "ตั๊กแตน"], 0), field("ราดำบนใบ", ["ตามมูลน้ำหวาน", "ธาตุอาหารเพิ่ม"], 0)],
      facts: ["<b>แมลงปากกัด</b> เช่น หนอนและตั๊กแตน ทำใบแหว่งหรือขาด", "<b>แมลงปากดูด</b> ทำยอดหงิก ซีด และบางชนิดเป็นพาหะไวรัส", "<b>มูลน้ำหวาน</b> จากเพลี้ยอ่อนหรือหวี่ขาวเอื้อให้ราดำเกาะใบ ไม่ใช่ปากดูดทุกชนิดที่ขับน้ำหวาน"]
    },
    ch4_stage_3: {
      title: "อนุรักษ์ตัวห้ำในแปลง", icon: "🐞", scene: "predators",
      fields: [field("ด้วงเต่าลาย", ["จับออก", "อนุรักษ์ไว้"], 1, "เก็บตัวห้ำไว้ช่วยควบคุมเพลี้ย ลดการใช้สารแบบหว่านแห"), field("ตัวอ่อนช้างปีกใส", ["อนุรักษ์ไว้", "พ่นฆ่าทันที"], 0), field("การพ่นทั้งแปลง", ["พ่นประจำ", "สำรวจก่อนตัดสินใจ"], 1)],
      facts: ["<b>ด้วงเต่าลาย</b> หลายชนิดกินเพลี้ย เป็นศัตรูธรรมชาติที่ควรอนุรักษ์", "<b>ตัวอ่อนแมลงช้างปีกใส</b> เป็นตัวห้ำ ช่วยกินศัตรูพืชขนาดเล็ก", "<b>สำรวจแปลงก่อนพ่น</b> สารไม่จำเพาะอาจทำลายตัวห้ำและตัวเบียน"]
    },
    ch4_stage_4: {
      title: "ติดกับดักเหนือยอด", icon: "🟨", scene: "traps",
      fields: [field("หวี่ขาว / เพลี้ยอ่อน", ["กาวสีฟ้า", "กาวสีเหลือง"], 1, "เหลืองสำหรับหวี่ขาวและเพลี้ยอ่อนมีปีก ฟ้าสำหรับเพลี้ยไฟ"), field("เพลี้ยไฟ", ["กาวสีฟ้า", "กาวสีดำ"], 0), field("ระดับแขวน", ["ฝังใต้ดิน", "เหนือยอดเล็กน้อย"], 1)],
      facts: ["<b>แผ่นกาวสีเหลือง</b> ใช้ติดตามแมลงหวี่ขาวและเพลี้ยอ่อนมีปีก", "<b>แผ่นกาวสีฟ้า</b> ใช้ติดตามเพลี้ยไฟ", "<b>แขวนเหนือยอดเล็กน้อย</b> ตรวจและเปลี่ยนแผ่นเมื่อเต็ม ใช้ร่วมกับวิธีอื่น"]
    },
    ch4_stage_5: {
      title: "พ่นสะเดาให้ถูกเวลา", icon: "🌿", scene: "neem",
      fields: [field("เวลาพ่น", ["เที่ยงแดดจัด", "เย็นแดดร่ม"], 1, "เลือกช่วงเย็น ใช้อัตราตามฉลาก และให้ถึงบริเวณศัตรูพืชอาศัย"), field("บริเวณพ่น", ["ดินอย่างเดียว", "ใต้ใบที่พบเพลี้ย"], 1), field("อัตราใช้", ["สบู่เข้มข้น 50%", "ตามฉลาก / ทดสอบใบ"], 1)],
      facts: ["<b>Azadirachtin</b> ในสะเดาสลายตัวได้เมื่อรับแสง จึงมักเลือกพ่นช่วงเย็น", "<b>พ่นให้ถึงใต้ใบ</b> เมื่อเป็นบริเวณที่พบศัตรูพืช และเลี่ยงช่วงผึ้งหากิน", "<b>ใช้ตามฉลาก</b> ทดสอบการแพ้ของใบก่อน ไม่ใช้สบู่หรือสารจับใบเข้มข้นเกินคำแนะนำ"]
    },
    ch4_stage_6: {
      title: "ฟื้นรากด้วยไตรโคเดอร์มา", icon: "🍄", scene: "roots",
      fields: [field("ตำแหน่งใช้", ["คลุกปุ๋ยหมัก / ราดโคน", "ฉีดฆ่าไวรัส"], 0, "เชื้อดีใช้ดูแลโรคทางดิน ไม่ผสมสารฆ่าเชื้อราในถังเดียว"), field("สารฆ่าเชื้อรา", ["ผสมถังเดียวกัน", "แยกตามคำแนะนำ"], 1), field("สภาพดิน", ["น้ำขัง", "ระบายดี ชื้นพอดี"], 1)],
      facts: ["<b>ไตรโคเดอร์มา</b> เป็นเชื้อราปฏิปักษ์ ใช้ช่วยควบคุมเชื้อก่อโรคพืชทางดิน", "<b>คลุกปุ๋ยหมักหรือราดโคน</b> ตามคำแนะนำผลิตภัณฑ์ ร่วมกับการจัดการน้ำ", "<b>ไม่ผสมสารฆ่าเชื้อราโดยตรง</b> เพราะอาจทำลายเชื้อดี และใช้รักษาไวรัสไม่ได้"]
    },
    ch4_stage_7: {
      title: "ตัดวงจรไวรัสพืช", icon: "🦠", scene: "virus",
      fields: [field("ต้นใบด่างหงิก", ["ใส่ N สูง", "ถอนออกนอกแปลง"], 1, "ไวรัสไม่มียารักษาต้นป่วย ต้องกำจัดแหล่งโรคและควบคุมพาหะร่วมกัน"), field("เพลี้ย / หวี่ขาว", ["ปล่อยไว้", "สำรวจและควบคุม"], 1), field("ต้นปลูกใหม่", ["กล้าไม่ทราบที่มา", "กล้าปลอดโรค"], 1)],
      facts: ["<b>ไวรัส</b> อาจทำใบด่าง ยอดหงิก แยกจากเน่าเละหรือจุดสปอร์ด้วยการตรวจวินิจฉัย", "<b>ถอนต้นป่วย</b> นำออกกำจัดตามคำแนะนำ ลดแหล่งแพร่โรคในแปลง", "<b>ควบคุมแมลงพาหะ</b> และใช้กล้าปลอดโรค สารฆ่าเชื้อราไม่รักษาไวรัส"]
    },
    ch4_stage_8: {
      title: "จัดพืชร่วมแปลง", icon: "🌼", scene: "companion",
      fields: [field("แถวขอบแปลง", ["ดาวเรือง", "ผักชนิดเดิมล้วน"], 0, "พืชร่วมแปลงช่วยเสริมการจัดการ ต้องเลือกชนิดและเฝ้าสำรวจร่วมกัน"), field("แถวสมุนไพร", ["เว้นดินเปล่า", "โหระพา / ตะไคร้"], 1), field("เฝ้าระวัง", ["หยุดตรวจแปลง", "ตรวจศัตรูพืชต่อ"], 1)],
      facts: ["<b>พืชร่วมแปลง</b> เพิ่มความหลากหลายและอาจช่วยรบกวนการหาพืชอาหารของแมลง", "<b>ดาวเรือง</b> บางชนิดใช้ร่วมกับการหมุนเวียนเพื่อลดไส้เดือนฝอยบางชนิด", "<b>โหระพาและตะไคร้</b> เป็นตัวอย่างสมุนไพรกลิ่นแรง ผลขึ้นกับชนิดศัตรูพืช จึงยังต้องสำรวจ"]
    },
    ch4_stage_9: {
      title: "อ่านฉลากและวางแผน IPM", icon: "🛡️", scene: "phi",
      fields: [field("พิษสูงสุดในบทเรียน", ["แถบเขียว", "แถบแดง"], 1, "แถบเขียวยังมีความเสี่ยง ต้องใช้ตามฉลากและรอครบ PHI ก่อนเก็บ"), field("ระยะเว้นก่อนเก็บ (PHI) ตามฉลากตัวอย่าง", ["7 วัน (ตัวอย่าง)", "เก็บทันที"], 0), field("เริ่มเก็บหลังพ่น", ["1 วัน", "3 วัน", "7 วัน"], 2)],
      facts: ["<b>แถบสีความเป็นพิษ</b> ในบทเรียนเรียง แดง > เหลือง > น้ำเงิน > เขียว สีเขียวไม่ได้แปลว่าปลอดภัยไร้พิษ", "<b>PHI</b> คือช่วงเว้นจากพ่นครั้งสุดท้ายถึงเก็บเกี่ยว ต้องใช้ค่าจริงจากฉลากของพืชและผลิตภัณฑ์นั้น", "<b>การจัดการศัตรูพืชแบบผสมผสาน (IPM)</b> เริ่มจากป้องกัน สำรวจ ใช้เขตกรรม กลวิธี และชีววิธี ก่อนพิจารณาเคมีเมื่อจำเป็น"],
      bonus: field("ลำดับจัดการศัตรูพืชแบบผสมผสาน (IPM)", ["พ่นเคมีเป็นกิจวัตร", "ป้องกัน → กล/ชีวะ → เคมี"], 1),
      source: "กรมส่งเสริมการเกษตร — PHI และการใช้สารตามฉลาก", url: "https://doaenews.doae.go.th/wp-content/uploads/2023/03/CP2566-3-3.pdf"
    }
  };

  function syncMinigameHiDPI(canvas, logicalW, logicalH) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.max(1, Math.min(3, global.devicePixelRatio || 1));
    const scale = Math.max(1, Math.min(4, (rect.width || logicalW) / logicalW * dpr));
    const width = Math.round(logicalW * scale);
    const height = Math.round(logicalH * scale);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    return { x: width / logicalW, y: height / logicalH };
  }

  function fieldsFor(spec) { return spec.bonus ? spec.fields.concat(spec.bonus) : spec.fields; }
  function initialState(spec) {
    const fields = fieldsFor(spec);
    const values = fields.map(f => Math.floor(Math.random() * f.values.length));
    // Some settings can already be right. Always leave a problem to solve.
    const i = Math.floor(Math.random() * fields.length);
    values[i] = (fields[i].target + 1) % fields[i].values.length;
    return { lab: global.HFFieldLabs.create(spec.scene), mistakes: 0, feedback: "", values,
      checked: null, ticks: 0 };
  }
  function evaluate(spec, state) {
    if (state.lab) {
      const hint = global.HFFieldLabs.check(state.lab);
      return { ok: !hint, hint };
    }
    const fields = fieldsFor(spec);
    const wrong = fields.findIndex((f, i) => state.values[i] !== f.target);
    return { ok: wrong === -1, hint: wrong === -1 ? "ระบบสมดุลแล้ว" : fields[wrong].label + " · " + (fields[wrong].hint || fields[0].hint) };
  }

  function patch(Engine) {
    if (global.__HF_CH34_APPLIED__) return;
    const proto = Engine.prototype;
    const trials = {};
    const questionSets = { 3: Engine.CH3_BOSS_QUESTIONS, 4: Engine.CH4_BOSS_QUESTIONS };
    Object.entries(STAGES).forEach(([id, spec]) => {
      const parts = id.match(/^ch(\d)_stage_(\d+)$/);
      spec.chapter = Number(parts[1]);
      spec.stage = Number(parts[2]);
      spec.key = `ch${spec.chapter}_${spec.stage}`;
      spec.roomId = id;
      spec.kc = {
        icon: spec.icon, title: `${spec.chapter}-${spec.stage} ${spec.title}`,
        category: spec.chapter === 3 ? "ภูมิอากาศและการจัดการน้ำ" : "สุขภาพพืชและการจัดการศัตรูพืช",
        facts: spec.facts,
        source: spec.source || "กรมส่งเสริมการเกษตร — คลังความรู้การเกษตร (แหล่งค้นคว้าเพิ่มเติม)",
        url: spec.url || "https://esc.doae.go.th/"
      };
    });
    for (const chapter of [3, 4]) {
      questionSets[chapter].forEach((question, i) => {
        const id = `ch${chapter}_stage_${i + 1}`;
        trials[id] = { title: STAGES[id] ? STAGES[id].title : chapter === 3 ? "ช่วงแสงและการออกดอก" : "หลัก IPM ยั่งยืน", topic: `บท ${chapter} ทบทวนข้อ ${i + 1}`, questions: [{ ...question, options: question.options.slice() }] };
      });
    }

    function install(engine) {
      const db = typeof MASTER_DATABASE !== "undefined" ? MASTER_DATABASE : global.MASTER_DATABASE;
      if (db) Object.assign(db.roomTrials || (db.roomTrials = {}), trials);
      engine.minigamesCompleted = engine.minigamesCompleted || {};
      Object.entries(STAGES).forEach(([id, spec]) => {
        if (engine.minigamesCompleted[spec.key] === undefined) engine.minigamesCompleted[spec.key] = false;
        const room = engine.WORLD_MAP && engine.WORLD_MAP[id];
        if (!room) return;
        room.entities = room.entities || [];
        room.shortNameTh = `${spec.chapter}-${spec.stage} ${spec.title}`;
        const npc = room.entities.find((e) => e.type === "npc");
        if (npc) {
          npc.dialogue = [`ด่าน ${spec.chapter}-${spec.stage}: ${spec.title}`, spec.facts[0].replace(/<[^>]*>/g, ""), "กด [E] ที่โต๊ะวิจัยเพื่ออ่านความรู้และทดลอง แล้วทบทวนที่แท่นบูชา"];
        }
        if (!room.entities.some((e) => e.id === `mg_${spec.key}`)) room.entities.push({ type: `minigame_${spec.key}`, id: `mg_${spec.key}`, x: 720, y: 394, width: 48, height: 46, icon: spec.icon, name: `โต๊ะวิจัย ${spec.chapter}-${spec.stage}: ${spec.title}` });
        if (!room.entities.some((e) => e.type === "altar")) room.entities.push({ type: "altar", id: `altar_${spec.key}`, x: 1100, y: 380, width: 44, height: 60, icon: "📖", name: `แท่นทบทวน ${spec.chapter}-${spec.stage}` });
        room.entities.forEach((e) => { if (e.type === "portal" && e.targetRoom === room.nextStageId) e.reqMinigame = spec.key; });
      });
    }

    const defineWorldMap = proto.defineWorldMap;
    proto.defineWorldMap = function () {
      const result = defineWorldMap.apply(this, arguments);
      install(this);
      return result;
    };

    proto.showCh34KnowledgeCard = function (roomId) {
      const spec = STAGES[roomId];
      if (!spec) return;
      this.keys = {};
      this.showKnowledgeCard({ ...spec.kc, facts: spec.kc.facts.concat(`<a href="${spec.kc.url}" target="_blank" rel="noopener noreferrer">📚 ${spec.kc.source}</a>`), onStart: () => this.openCh34Minigame(spec.chapter, spec.stage) });
    };

    const handleInteraction = proto.handleInteraction;
    proto.handleInteraction = function () {
      if (this.gameState === "PLAYING" && this.player) {
        for (const e of this.entities || []) {
          if (/^minigame_ch[34]_\d+$/.test(e.type) && Math.abs(this.player.x + this.player.width / 2 - e.x - e.width / 2) < 65) {
            this.showCh34KnowledgeCard(this.currentRoomId);
            return;
          }
        }
      }
      return handleInteraction.apply(this, arguments);
    };

    proto.ensureCh34Modal = function () {
      if (this._ch34Modal) return;
      const modal = document.createElement("div");
      modal.id = "modal-ch34-minigame";
      modal.className = "modal-backdrop hidden";
      modal.style.cssText = "position:fixed;inset:0;z-index:1600;display:none;align-items:center;justify-content:center;background:#020617ed;pointer-events:auto;padding:12px;";
      modal.innerHTML = '<section role="dialog" aria-modal="true" aria-labelledby="ch34-title" style="width:min(850px,96vw);max-height:94vh;overflow:auto;background:#0f172a;color:#f8fafc;border:2px solid #38bdf8;border-radius:12px;padding:16px;pointer-events:auto"><h2 id="ch34-title" style="margin:0 0 8px"></h2><p id="ch34-help">ปรับค่าแล้วกดทดลอง</p><canvas id="ch34-canvas" width="640" height="260" tabindex="0" aria-label="แปลงทดลอง ปรับอุปกรณ์ด้วยปุ่มด้านล่างได้" style="display:block;width:100%;height:auto;aspect-ratio:640/260;touch-action:manipulation"></canvas><div id="ch34-controls" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"></div><p id="ch34-status" role="status" aria-live="polite"></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" data-action="test">ตรวจผล ✓</button><button type="button" data-guide-open>วิธีเล่น [H]</button><button type="button" data-action="reset">เริ่มทดลองใหม่</button><button type="button" data-action="expand">ขยาย / ย่อ [F]</button><button type="button" data-action="close">กลับแปลง [Esc]</button></div></section>';
      (document.getElementById("ui-layer") || document.body).appendChild(modal);
      this._ch34Modal = modal;
      const style = document.createElement("style");
      style.textContent = `
        #modal-ch34-minigame section { font-family: Kanit, sans-serif; background: #102938 !important; border-color: #438685 !important; }
        #modal-ch34-minigame h2 { color:#ffdb89; font-size:21px; }
        #modal-ch34-minigame p { margin:7px 0; font-size:15px; line-height:1.45; }
        #modal-ch34-minigame canvas { border-radius:6px; cursor:pointer; }
        #modal-ch34-minigame button { font:inherit; font-size:14px; line-height:1.3; border:1px solid #659896; border-radius:6px; background:#1d414e; color:#f0fdf4; padding:7px 11px; cursor:pointer; }
        #modal-ch34-minigame button:hover, #modal-ch34-minigame button:focus-visible { outline:2px solid #fde68a; }
        #modal-ch34-minigame button[aria-pressed=true] { background:#805923; border-color:#ffda80; }
        #modal-ch34-minigame button[data-action=test] { background:#92f0ba; color:#092c26; font-weight:bold; flex:1; }
        #modal-ch34-minigame #ch34-status { color:#ffdb89; }
        #ch34-controls button { flex:1 0 auto; }
      `;
      modal.appendChild(style);
      this._ch34Click = (event) => {
        const button = event.target.closest("button");
        if (!button || !modal.contains(button)) return;
        if (button.dataset.field !== undefined) this.changeCh34Field(Number(button.dataset.field));
        else if (button.dataset.action === "test") this.testCh34Experiment();
        else if (button.dataset.action === "close") this.closeCh34Minigame();
        else if (button.dataset.action === "expand") this.setMinigameExpanded(!this._mgExpanded);
        else if (button.dataset.action === "reset" && this.ch34Mg) {
          this.ch34Mg.state = initialState(this.ch34Mg.spec);
          this.drawCh34Minigame();
        }
      };
      this._ch34Pointer = (event) => {
        if (!this.ch34Mg || !this.ch34Mg.active) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = (event.clientX - rect.left) * W / rect.width;
        const y = (event.clientY - rect.top) * H / rect.height;
        const hit = this.ch34Mg.hitboxes.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
        if (hit) this.changeCh34Field(hit.index);
      };
      this._ch34Key = (event) => {
        if (!this.ch34Mg || !this.ch34Mg.active || event.ctrlKey || event.altKey || event.metaKey) return;
        if (event.code === "Escape" || event.code === "KeyF") {
          event.preventDefault();
          event.stopImmediatePropagation();
          if (event.code === "Escape") this.closeCh34Minigame();
          else this.setMinigameExpanded(!this._mgExpanded);
        }
      };
      modal.addEventListener("click", this._ch34Click);
      modal.querySelector("canvas").addEventListener("pointerdown", this._ch34Pointer);
      global.addEventListener("keydown", this._ch34Key, true);
    };

    proto.openCh34Minigame = function (chapter, stage) {
      const spec = STAGES[`ch${chapter}_stage_${stage}`];
      if (!spec || typeof document === "undefined") return;
      this.closeCh34Minigame(false);
      this.ensureCh34Modal();
      this.gameState = "MINIGAME";
      this.keys = {};
      this.ch34Mg = { active: true, spec, state: initialState(spec), frame: null, last: null, accumulator: 0, hitboxes: [], roomId: this.currentRoomId };
      const modal = this._ch34Modal;
      modal.querySelector("h2").textContent = `${spec.icon} ${spec.chapter}-${spec.stage} ${spec.title}`;
      const controls = modal.querySelector("#ch34-controls");
      controls.replaceChildren();
      const lab = this.ch34Mg.state.lab;
      modal.querySelector("#ch34-help").textContent = lab?.help || "แตะค่าในภาพหรือปุ่มด้านล่างเพื่อปรับแปลง แล้วกดตรวจผล";
      this.drawCh34Minigame();
      this.ch34Mg.hitboxes.forEach((box, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.dataset.field = String(i);
        button.textContent = box.name || "";
        controls.appendChild(button);
      });
      modal.classList.remove("hidden");
      modal.style.display = "flex";
      this.setMinigameExpanded(!!this._mgExpanded);
      modal.querySelector("canvas").focus();
      this.drawCh34Minigame();
      const loop = (now) => {
        const mg = this.ch34Mg;
        if (!mg || !mg.active) return;
        if (this.gameState !== "MINIGAME" || modal.classList.contains("hidden") || this.currentRoomId !== mg.roomId) { this.closeCh34Minigame(false); return; }
        if (document.hidden || this._learningGuide) { mg.last = null; mg.accumulator = 0; }
        else {
          if (mg.last !== null) mg.accumulator += Math.max(0, Math.min(100, now - mg.last));
          mg.last = now;
          while (mg.accumulator + 0.00001 >= STEP) {
            mg.accumulator -= STEP;
            this.tickCh34Minigame();
          }
          // Static boards redraw on interaction or resize. Animate water and insects at 30 Hz.
          const animated = !mg.state.lab || ["land", "tank", "predators", "drain"].includes(mg.spec.scene);
          const frame = Math.floor(mg.state.ticks / 2);
          const resized = mg.width !== global.innerWidth || mg.height !== global.innerHeight || mg.dpr !== global.devicePixelRatio;
          if (resized || (animated && frame !== mg.lastFrame)) {
            mg.width = global.innerWidth;
            mg.height = global.innerHeight;
            mg.dpr = global.devicePixelRatio;
            mg.lastFrame = frame;
            this.drawCh34Minigame();
          }
          if (!mg.active) return;
        }
        mg.frame = global.requestAnimationFrame(loop);
      };
      this.ch34Mg.frame = global.requestAnimationFrame(loop);
    };

    proto.changeCh34Field = function (index) {
      const mg = this.ch34Mg;
      if (!mg || !mg.active) return;
      mg.state.feedback = "";
      if (mg.state.lab) {
        if (!mg.hitboxes[index]) return;
        if (!global.HFFieldLabs.act(mg.state.lab, index)) mg.state.mistakes++;
        mg.state.feedback = mg.state.lab.message;
        this.drawCh34Minigame();
        return;
      }
      const f = fieldsFor(mg.spec)[index];
      if (!f) return;
      mg.state.values[index] = (mg.state.values[index] + 1) % f.values.length;
      // Keep verified settings, but never reveal the next answer just by cycling options.
      if (mg.state.checked) mg.state.checked[index] = null;
      this.drawCh34Minigame();
    };

    proto.tickCh34Minigame = function () {
      const mg = this.ch34Mg;
      mg.state.ticks++;
    };

    proto.testCh34Experiment = function () {
      const mg = this.ch34Mg;
      if (!mg?.active) return;
      const result = evaluate(mg.spec, mg.state);
      if (result.ok) {
        this.finishCh34Minigame();
        return;
      }
      if (!mg.state.lab) {
        mg.state.checked = fieldsFor(mg.spec).map((f, i) => mg.state.values[i] === f.target);
      }
      mg.state.mistakes++;
      mg.state.feedback = result.hint;
      this.drawCh34Minigame();
    };

    proto.drawCh34Minigame = function () {
      const mg = this.ch34Mg;
      if (!mg || !mg.active || !this._ch34Modal) return;
      const canvas = this._ch34Modal.querySelector("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const scale = syncMinigameHiDPI(canvas, W, H);
      const { spec, state } = mg;
      const statusEl = this._ch34Modal.querySelector("#ch34-status");
      const stars = "★".repeat(Math.max(1, 3 - state.mistakes));
      const status = stars + "  ·  " + (state.feedback || "กดตรวจผลเมื่อพร้อม ผิดแต่ละครั้งลด 1 ดาว เหลืออย่างน้อย 1 ดาว");
      if (statusEl.textContent !== status) statusEl.textContent = status;
      if (state.lab) {
        ctx.save();
        ctx.setTransform(scale.x, 0, 0, scale.y, 0, 0);
        ctx.imageSmoothingEnabled = false;
        const ticks = this.settings?.particles === false ? 0 : state.ticks;
        mg.hitboxes = global.HFFieldLabs.render(ctx, state.lab, ticks);
        ctx.restore();
        const buttons = this._ch34Modal.querySelector("#ch34-controls").children;
        mg.hitboxes.forEach((box, i) => {
          const button = buttons[i];
          if (!button) return;
          if (button.textContent !== box.name) button.textContent = box.name;
          const pressed = String(Boolean(box.active));
          if (button.getAttribute("aria-pressed") !== pressed) button.setAttribute("aria-pressed", pressed);
        });
        return;
      }
      const fields = fieldsFor(spec);
      const good = fields.map((f, i) => state.values[i] === f.target);
      const verified = state.checked?.filter(Boolean).length || 0;
      ctx.save();
      ctx.setTransform(scale.x, 0, 0, scale.y, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#071828"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#173d38"; ctx.fillRect(0, 155, 310, 105);
      ctx.fillStyle = "#87634a"; ctx.fillRect(12, 194, 286, 48);
      ctx.font = "14px sans-serif"; ctx.fillStyle = "#f8fafc";
      ctx.fillText(`${spec.icon} แปลงจำลอง`, 12, 23);
      const plant = (x, y, color) => {
        ctx.fillStyle = "#306d3c"; ctx.fillRect(x, y - 30, 6, 34);
        ctx.fillStyle = color; ctx.fillRect(x - 14, y - 27, 17, 9); ctx.fillRect(x + 3, y - 38, 18, 10);
      };
      for (let i = 0; i < 5; i++) plant(42 + i * 49, 204, spec.scene === "nutrients" ? "#fde047" : "#a3a169");
      const time = state.ticks / 60;
      const line = (x, y, dx, dy, color) => { ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke(); };
      if (["shade", "frost"].includes(spec.scene)) {
        ctx.fillStyle = good[0] ? "#4d7c8b" : "#ef4444"; ctx.fillRect(22, 85, good[0] ? 272 : 20, 9);
        if (good[0]) { line(24, 90, 0, 100, "#cbd5e1"); line(292, 90, 0, 100, "#cbd5e1"); }
      }
      if (["airflow", "wind"].includes(spec.scene)) {
        for (let i = 0; i < 5; i++) line((time * 45 + i * 60) % 280, 55 + i * 20, good[1] ? 25 : 6, 0, "#a5f3fc");
        if (spec.scene === "wind") for (let i = 0; i < 4; i++) plant(good[0] ? 20 : 285, 195 - i * 24, good[1] ? "#22c55e" : "#475569");
      }
      if (["drought", "neem"].includes(spec.scene)) {
        ctx.fillStyle = "#fbbf24"; ctx.fillRect(245, 34, 28, 28);
        if (good[1]) { ctx.fillStyle = "#c99b54"; for (let i = 0; i < 15; i++) ctx.fillRect(18 + i * 18, 211, 14, 3); }
        if (good[2]) for (let i = 0; i < 5; i++) line(43 + i * 49, 217, 0, 12, "#38bdf8");
      }
      if (["companion", "virus"].includes(spec.scene)) {
        const count = Math.round((1 - verified / fields.length) * 9);
        for (let i = 0; i < count; i++) {
          ctx.fillStyle = "#f97316"; ctx.fillRect(25 + ((time * 12 + i * 31) % 255), 120 + (i % 3) * 16, 6, 5);
        }
        if (spec.scene === "virus") {
          ctx.fillStyle = good[0] ? "#1e293b" : "#eab308"; ctx.fillRect(132, 161, 23, 34);
        } else if (spec.scene === "companion") for (let i = 0; i < 4; i++) { ctx.fillStyle = good[i % 2] ? "#fbbf24" : "#334155"; ctx.fillRect(23 + i * 75, 143, 12, 12); }
      }
      if (spec.scene === "roots") for (let i = 0; i < 9; i++) line(35 + i * 28, 208, (i % 2 ? 1 : -1) * 10, 24, good[0] && good[1] ? "#6ee7b7" : "#f87171");
      if (spec.scene === "phi") {
        ["#ef4444", "#fde047", "#60a5fa", "#4ade80"].forEach((color, i) => { ctx.fillStyle = color; ctx.fillRect(25 + i * 65, 54, 45, 20); });
        ctx.fillStyle = "#fff"; ctx.fillText("ฉลากสมมติ PHI 7 วัน", 25, 104);
        ctx.fillText(`เก็บวันที่ ${[1, 3, 7][state.values[2]]} หลังพ่น`, 25, 130);
      }
      mg.hitboxes = [];
      const rowH = Math.min(52, 218 / fields.length);
      fields.forEach((f, i) => {
        const y = 10 + i * rowH;
        const box = { index: i, x: 320, y, w: 310, h: rowH - 4 };
        mg.hitboxes.push(box);
        const check = state.checked?.[i];
        const mark = check == null ? "" : check ? "✓ " : "↺ ";
        ctx.fillStyle = check == null ? "#1e293b" : check ? "#14532d" : "#653730"; ctx.fillRect(box.x, box.y, box.w, box.h);
        ctx.fillStyle = "#bae6fd"; ctx.font = "12px sans-serif"; ctx.fillText(mark + f.label, 330, y + 15);
        ctx.fillStyle = "#fff"; ctx.font = "13px sans-serif"; ctx.fillText(`${f.values[state.values[i]]}  ↻`, 330, y + 33, 287);
        const button = this._ch34Modal.querySelector(`[data-field="${i}"]`);
        const text = `${mark}${f.label}: ${f.values[state.values[i]]}`;
        if (button && button.textContent !== text) button.textContent = text;
      });
      ctx.fillStyle = "#bae6fd";
      ctx.fillText(state.checked ? `ตรวจผ่านแล้ว ${verified} / ${fields.length} จุด` : "กดตรวจผลเพื่อดูจุดที่ต้องปรับ", 320, 247);
      ctx.restore();

    };

    proto.closeCh34Minigame = function (resume = true) {
      const mg = this.ch34Mg;
      if (mg) {
        mg.active = false;
        if (mg.frame !== null) global.cancelAnimationFrame(mg.frame);
        mg.frame = null;
      }
      if (this._ch34Modal) { this._ch34Modal.classList.add("hidden"); this._ch34Modal.style.display = "none"; }
      if (resume && this.gameState === "MINIGAME") this.gameState = "PLAYING";
      this.keys = {};
    };

    proto.finishCh34Minigame = function () {
      const mg = this.ch34Mg;
      if (!mg || !mg.active || !evaluate(mg.spec, mg.state).ok) return;
      const spec = mg.spec;
      this.closeCh34Minigame(false);
      this.minigamesCompleted = this.minigamesCompleted || {};
      this.awardChapterPoints(spec.key, 120);
      this.minigamesCompleted[spec.key] = true;
      this.saveCurrentSlot();
      this.showMinigameResult({ title: `⭐ ผ่านด่าน ${spec.chapter}-${spec.stage}`, subtitle: spec.title, stars: Math.max(1, 3 - mg.state.mistakes), knowledgeText: spec.facts.map((f) => f.replace(/<[^>]*>/g, "")).join("\n"), onContinue: () => { this.gameState = "PLAYING"; this.keys = {}; } });
    };

    const expand = proto.setMinigameExpanded;
    proto.setMinigameExpanded = function (expanded) {
      const result = expand ? expand.apply(this, arguments) : undefined;
      this._mgExpanded = !!expanded;
      if (this._ch34Modal) this._ch34Modal.querySelector("section").style.width = expanded ? "min(1400px,98vw)" : "min(850px,96vw)";
      if (this.ch34Mg && this.ch34Mg.active) this.drawCh34Minigame();
      return result;
    };

    const loadRoom = proto.loadRoom;
    proto.loadRoom = function (roomId, spawnX, options) {
      const practiceJump = options?.practiceJump && this.isPracticeSession();
      const spec = STAGES[this.currentRoomId];
      const room = this.WORLD_MAP && this.WORLD_MAP[this.currentRoomId];
      if (!practiceJump && this.gameState === "PLAYING" && spec && room && roomId === room.nextStageId && !this.minigamesCompleted[spec.key]) {
        if (this.player) { this.player.x = Math.min(this.player.x, this.worldWidth - this.player.width - 80); this.player.vx = 0; }
        this.keys = {};
        if (this.showToastFeedback) this.showToastFeedback(`🔒 ทดลอง ${spec.chapter}-${spec.stage} ที่โต๊ะวิจัยก่อนเปิดทาง`, "danger");
        return;
      }
      this.closeCh34Minigame(false);
      return loadRoom.apply(this, arguments);
    };

    const startAltar = proto.startAltarQuiz;
    proto.startAltarQuiz = function () {
      install(this);
      return startAltar.apply(this, arguments);
    };
    const reset = proto.resetGameProgressState;
    proto.resetGameProgressState = function () {
      this.closeCh34Minigame(false);
      const result = reset.apply(this, arguments);
      this.minigamesCompleted = this.minigamesCompleted || {};
      Object.values(STAGES).forEach((spec) => { this.minigamesCompleted[spec.key] = false; });
      this.ch34Mg = null;
      return result;
    };
    const continueSlot = proto.continueGameInSlot;
    proto.continueGameInSlot = function (slotId) {
      this.closeCh34Minigame(false);
      const saved = this.getSlotData(slotId);
      const result = continueSlot.apply(this, arguments);
      this.minigamesCompleted = this.minigamesCompleted || {};
      Object.values(STAGES).forEach((spec) => { this.minigamesCompleted[spec.key] = !!(saved && saved.minigamesCompleted && saved.minigamesCompleted[spec.key] === true); });
      if (saved) this.saveCurrentSlot();
      return result;
    };
    const returnToMenu = proto.returnToMainMenu;
    proto.returnToMainMenu = function () { this.closeCh34Minigame(false); return returnToMenu.apply(this, arguments); };
    const destroy = proto.destroy;
    proto.destroy = function () {
      this.closeCh34Minigame(false);
      if (this._ch34Modal) {
        this._ch34Modal.removeEventListener("click", this._ch34Click);
        this._ch34Modal.querySelector("canvas").removeEventListener("pointerdown", this._ch34Pointer);
        global.removeEventListener("keydown", this._ch34Key, true);
        this._ch34Modal.remove();
        this._ch34Modal = null;
      }
      return destroy.apply(this, arguments);
    };

    Engine.CH34_STAGE_META = STAGES;
    Engine.CH34_ROOM_TRIALS = trials;
    Engine.CH34_MINIGAME_RULES = { initialState, evaluate, fieldsFor, stepMs: STEP };
    if (global.gameEngine instanceof Engine) {
      install(global.gameEngine);
      const current = global.gameEngine.WORLD_MAP[global.gameEngine.currentRoomId];
      if (current && STAGES[current.id]) global.gameEngine.entities = current.entities.map((e) => ({ ...e }));
    }
    global.__HF_CH34_APPLIED__ = true;
  }

  (function waitForDependencies() {
    const Engine = global.TerraQuestSuperEngine;
    if (Engine && global.HFFieldLabs && global.__HF_GRAPHICS_UPGRADE_APPLIED__ && global.__HF_CHAPTER2_APPLIED__ && global.__HF_PROLOGUE_PACK_APPLIED__ && Engine.CH3_BOSS_QUESTIONS && Engine.CH4_BOSS_QUESTIONS) patch(Engine);
    else global.setTimeout(waitForDependencies, 25);
  })();
})(typeof window !== "undefined" ? window : globalThis);
