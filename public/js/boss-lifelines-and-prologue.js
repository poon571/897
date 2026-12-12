/* ==============================================================================
   HARVEST FRONTIER — PACK 1 (BOSS LIFELINES & COMBAT JUICE) +
                      PACK 4 (JRPG PROLOGUE PRE-TEST, SKILL CUTSCENE, ZOOM WAKE-UP & ASSESSMENT)
   Version: v2.8.7
   - Horizontal Boss Lifelines Bar Directly Below Answer Choices (Zero Boss Obstruction)
   - 3-Level [L] Player-Tracking Camera Zoom Toggle (Normal 1.0x -> Slight 1.28x -> Close 1.62x)
   - 3-Mode [P] Peripheral GUI Hide & Cinematic Letterbox Toggle (Normal -> Hide GUI -> Cinema Bars)
   - Enlarge Right-side Lifeline Skill Dock & Center/Bottom Hint Explanation Box
   - Fix lifeline pointer-events & defensive listener binding during Prologue / Boss Quiz
   - Normalize portrait icons to strictly 1 single non-ZWJ emoji so portrait never overflows frame
   - Live World Time & Weather across non-menu states (BOSS_QUIZ, DIALOGUE, CUTSCENE, etc.)
   - Right-side Lifeline Skill Dock, Center-Pause-Glide Hint Choreography, 2-Streak Recharge
   - Lifelines: 50/50 & sage hint only (2 lifelines per boss battle)
   - Balanced 10-question Boss Quizzes for Chapter 3 & Chapter 4
   - Ch1-Ch4 Pre-Test Boss Encounter, Boss Ultimate Skill, Camera Zoom Wake-up, Mastery Skip
   ============================================================================== */
(function (global) {
  "use strict";
  if (global.__HF_PROLOGUE_PACK_APPLIED__) return;

  function applyPack1AndPack4(Engine) {
    if (global.__HF_PROLOGUE_PACK_APPLIED__) return;
    const proto = Engine.prototype;

    const origLoadQuestion = proto.loadQuestion;
    const origSubmitAnswer = proto.submitAnswer;
    const origFinishQuizSession = proto.finishQuizSession;
    const origShowBossRematchOffer = proto.showBossRematchOffer;
    const origFinishCustom = proto.finishCustomizationAndPlay;
    const origStartChapterTransition = proto.startChapterTransition;
    const origStartBossBattle = proto.startBossBattle;
    const origStartCh2BossBattle = proto.startCh2BossBattle;
    const origStartCh3BossPreview = proto.startCh3BossPreview;
    const origStartCh4BossPreview = proto.startCh4BossPreview;
    const origTestFightBoss = proto.testFightBoss;
    const origUpdate = proto.update;
    const origDraw = proto.draw;
    const origResetProgress = proto.resetGameProgressState;
    const origSaveSlot = proto.saveCurrentSlot;
    const origContinueSlot = proto.continueGameInSlot;
    const origReturnToMenu = proto.returnToMainMenu;
    const origDestroy = proto.destroy;
    const origInitReliability = proto.initReliabilityHandlers;
    const origOpenDialogue = proto.openDialogue;

    const USER_CAMERA_ZOOM_LEVELS = [1.0, 1.28, 1.62];

    function normalizeSinglePortraitIcon(rawIcon) {
      const s = String(rawIcon || "").trim();
      if (!s) return "🧑";
      if (s.startsWith("[")) return s;
      // Strip ZWJ compound tails so every portrait displays strictly 1 single emoji
      const head = s.split("\u200d")[0].trim();
      if (!head) return "🧑";
      if (typeof Intl !== "undefined" && typeof Intl.Segmenter === "function") {
        const seg = new Intl.Segmenter("th", { granularity: "grapheme" });
        for (const item of seg.segment(head)) {
          if (item.segment && item.segment.trim()) return item.segment;
        }
      }
      return Array.from(head)[0] || "🧑";
    }

    proto.openDialogue = function (speaker, text, icon) {
      const cleanSpeaker = speaker ? String(speaker).replace(/\u200d./gu, "").trim() : speaker;
      const cleanIcon = normalizeSinglePortraitIcon(icon);
      const res = typeof origOpenDialogue === "function"
        ? origOpenDialogue.call(this, cleanSpeaker, text, cleanIcon)
        : undefined;
      if (typeof document !== "undefined") {
        const iconEl = document.getElementById("dialogue-portrait-icon");
        if (iconEl) iconEl.innerText = cleanIcon;
      }
      return res;
    };

    /* ------------------------------------------------------------------ *
     * 1. BALANCED 10-QUESTION BOSS DATASETS FOR CHAPTERS 3 & 4
     * ------------------------------------------------------------------ */
    const CH3_BOSS_QUESTIONS = [
      {
        topic: "ฤดูกาล",
        q: "พืชในเกมที่เหมาะกับฤดูร้อน ฝน หนาว ตามลำดับคือชุดใด?",
        options: ["กะหล่ำ / ข้าว / แตงโม","แตงโม / ข้าว / กะหล่ำ","แตงโม / กะหล่ำ / ข้าว","ข้าว / แตงโม / ผักบุ้ง"],
        correct: 1,
        exp: "แตงโมชอบแดดจัดเมื่อมีน้ำพอ ข้าวในนาเหมาะกับช่วงน้ำมาก กะหล่ำชอบอากาศเย็น"
      },
      {
        topic: "ยกร่อง",
        q: "ก่อนฝนหนัก ควรจัดแปลงอย่างไรให้รากพ้นน้ำขัง?",
        options: ["ยกแปลงแต่ปิดทางออกของร่อง","ทำแปลงต่ำและขุดร่องรอบต้น","ทำแปลงราบและกั้นขอบร่องน้ำ","ยกแปลงและเชื่อมร่องออกนอกแปลง"],
        correct: 3,
        exp: "การยกแปลงช่วยให้รากอยู่สูงขึ้น ร่องที่ต่อถึงทางออกช่วยระบายน้ำและให้อากาศกลับสู่ดิน"
      },
      {
        topic: "คลื่นร้อน",
        q: "ผักใบเหี่ยวช่วงแดดจัด ควรลดความร้อนอย่างไร?",
        options: ["พรางแสงบางส่วนและใช้ฟางคลุม","พรางแสงบางส่วนแต่เปิดหน้าดิน","คลุมฟางและบังแสงทึบทั้งวัน","เปิดหน้าดินและให้น้ำตอนเที่ยง"],
        correct: 0,
        exp: "สแลนช่วยลดแดดช่วงร้อนจัด ฟางช่วยรักษาความชื้นของดิน ไม่ควรบังแสงจนทึบตลอดวัน"
      },
      {
        topic: "ใบเปียก",
        q: "หมอกลงจัดทุกเช้า ทำอย่างไรให้ใบแห้งไวและลดโรค?",
        options: ["เว้นระยะแต่รดใบช่วงหัวค่ำ","ปลูกชิดแล้วตัดยอดช่วงเช้า","เว้นระยะและตัดแต่งพุ่มให้โปร่ง","บังลมและรดน้ำหลังแดดหมด"],
        correct: 2,
        exp: "ความชื้นที่ค้างบนใบเอื้อต่อโรคบางชนิด ลมผ่านได้ดีช่วยลดระยะเวลาที่ใบเปียก"
      },
      {
        topic: "ผังที่ดิน",
        q: "ผังทฤษฎีใหม่ในเกมแบ่ง สระ นา พืชผสม ที่อยู่ กี่เปอร์เซ็นต์ตามลำดับ?",
        options: ["30 / 30 / 10 / 30","30 / 30 / 30 / 10","40 / 20 / 30 / 10","30 / 20 / 30 / 20"],
        correct: 1,
        exp: "ผังตัวอย่างแบ่งพื้นที่ 10 ช่อง ให้สระ นา และพืชผสมอย่างละ 3 ช่อง อีก 1 ช่องสำหรับที่อยู่และทางเดิน"
      },
      {
        topic: "ถังรองฝน",
        q: "วิธีใดช่วยกันทั้งฝุ่นจากฝนแรกและยุงในถัง?",
        options: ["แยกฝนแรก กรองและปิดฝาถัง","เก็บฝนแรก กรองและปิดถัง","แยกฝนแรก กรองแต่เปิดฝาถัง","เก็บฝนแรก เปิดฝาระบายอากาศ"],
        correct: 0,
        exp: "น้ำชุดแรกอาจพาฝุ่นจากหลังคา ควรแยกออก ตะแกรงดักเศษใบไม้และฝาถังช่วยกันยุง"
      },
      {
        topic: "แม่คะนิ้ง",
        q: "คืนนี้เสี่ยงน้ำค้างแข็ง ควรคลุมกล้าผักเมื่อไร?",
        options: ["หลังเห็นเกล็ดน้ำแข็งตอนเช้า","ก่อนเที่ยง เปิดทันทีที่ค่ำ","ก่อนค่ำ ปิดต่อจนพ้นฤดูหนาว","ก่อนค่ำ เปิดเมื่ออุ่นขึ้น"],
        correct: 3,
        exp: "แม่คะนิ้งคือน้ำค้างแข็ง คลุมป้องกันก่อนอุณหภูมิลดลง เมื่ออุ่นขึ้นจึงเปิดให้ได้รับแสงและอากาศ"
      },
      {
        topic: "แนวกันลม",
        q: "ลมพัดจากซ้ายไปขวา ควรวางแนวไม้กันลมอย่างไร?",
        options: ["ด้านขวามือ ขวางลมและโปร่งพอดี","ด้านซ้าย ขนานลม โปร่งพอดี","ด้านซ้าย ขวางลมและโปร่งพอดี","ด้านซ้าย ขวางลมและทึบสนิท"],
        correct: 2,
        exp: "ต้นลมคือด้านที่ลมพัดเข้าหาแปลง แนวไม้โปร่งพอดีที่ขวางลมช่วยลดแรงลมโดยไม่เกิดการปั่นป่วนมาก"
      },
      {
        topic: "ภัยแล้ง",
        q: "น้ำสำรองน้อย แผนใดช่วยประหยัดทั้งการปลูกและการให้น้ำ?",
        options: ["ปลูกถั่วเขียว เปิดดิน ให้น้ำขัง","ปลูกถั่วเขียว คลุมฟาง ใช้น้ำหยด","ทำนาปรังเต็มพื้นที่แล้วใช้ฟางคลุมดิน","ปลูกข้าวเต็มแปลงและขังน้ำตื้น"],
        correct: 1,
        exp: "เลือกพืชอายุสั้นใช้น้ำน้อย ปรับพื้นที่ตามน้ำที่มี คลุมดินและให้น้ำใกล้รากเมื่อจำเป็น"
      },
      {
        topic: "พืชวันสั้น",
        q: "อะไรช่วยให้พืชวันสั้นอย่างเบญจมาศออกดอก?",
        options: ["ช่วงมืดยาวแต่เปิดไฟคั่น","ช่วงสว่างต่อเนื่องนานพอ","ช่วงมืดสั้นลงทุกคืน","ช่วงมืดต่อเนื่องนานพอ"],
        correct: 3,
        exp: "พืชวันสั้นตอบสนองต่อช่วงมืดที่ยาวพอและไม่ถูกรบกวน การเปิดไฟกลางคืนอาจรบกวนการออกดอก"
      }
    ];

    const CH4_BOSS_QUESTIONS = [
      {
        topic: "ใบเหลือง",
        q: "ถ้าตรวจแล้วว่าขาดธาตุ อาการขาด N กับ Fe มักเริ่มที่ใบใดตามลำดับ?",
        options: ["ใบอ่อนก่อน / ใบแก่ก่อน","ใบแก่ก่อน / ใบอ่อนก่อน","ใบแก่ก่อน / ใบแก่ก่อน","ใบอ่อนก่อน / ใบอ่อนก่อน"],
        correct: 1,
        exp: "ไนโตรเจน (N) ย้ายไปเลี้ยงยอดได้ จึงมักเหลืองที่ใบแก่ก่อน เหล็ก (Fe) เคลื่อนย้ายยากจึงมักเห็นที่ยอดอ่อน"
      },
      {
        topic: "รอยแมลง",
        q: "ยอดหงิก มีหยดเหนียวและราดำ แต่ใบไม่แหว่ง ควรสำรวจอะไรเป็นอันดับแรก?",
        options: ["แมลงปากกัด เช่น หนอนกระทู้ผัก","ตัวห้ำ เช่น ด้วงเต่าลาย","แมลงกัดใบ เช่น ตั๊กแตน","แมลงปากดูด เช่น เพลี้ยอ่อน"],
        correct: 3,
        exp: "เพลี้ยอ่อนดูดน้ำเลี้ยงและทิ้งมูลน้ำหวานที่ทำให้เกิดราดำ ส่วนปากกัดมักทำให้เนื้อใบหาย"
      },
      {
        topic: "ตัวห้ำ",
        q: "พบด้วงเต่าลายกำลังกินเพลี้ยบนผัก ควรทำอย่างไร?",
        options: ["เก็บด้วงไว้และติดตามเพลี้ย","ย้ายด้วงออกก่อนนับเพลี้ย","เก็บตัวห้ำไว้แล้วหยุดสำรวจ","กำจัดด้วงพร้อมเพลี้ยทั้งแปลง"],
        correct: 0,
        exp: "ตัวห้ำคือสัตว์ที่กินศัตรูพืชเป็นอาหาร เช่น ด้วงเต่าลายที่กินเพลี้ย ควรอนุรักษ์และติดตามผล"
      },
      {
        topic: "แผ่นกาว",
        q: "ในแปลงตัวอย่างใช้แผ่นกาวสีใดกับหวี่ขาวและเพลี้ยไฟตามลำดับ?",
        options: ["สีฟ้า / สีเหลือง","สีเหลือง / สีเหลือง","สีเหลือง / สีฟ้า","สีฟ้า / สีฟ้า"],
        correct: 2,
        exp: "ในเกมใช้เหลืองติดตามหวี่ขาวและเพลี้ยอ่อนมีปีก ใช้ฟ้าติดตามเพลี้ยไฟ แขวนเหนือยอดเล็กน้อย"
      },
      {
        topic: "แสงแดด",
        q: "ตามโจทย์ในเกม เหตุใดจึงเลือกใช้สารสกัดสะเดาตอนแดดร่ม?",
        options: ["แสงน้อยช่วยเพิ่มความเข้มข้น","แสงน้อยช่วยชะลอการสลายตัว","แสงน้อยทำให้ใบคายน้ำมากขึ้น","แสงน้อยทำให้แมลงหยุดเคลื่อนที่"],
        correct: 1,
        exp: "แสงจัดอาจทำให้สารออกฤทธิ์สลายเร็วขึ้น ต้องตรวจคำแนะนำบนฉลากก่อนใช้เสมอ"
      },
      {
        topic: "สุขภาพราก",
        q: "เหตุใดต้องตรวจสาเหตุรากเสียก่อนเลือกชีววิธี?",
        options: ["วิธีดูแลขึ้นกับสาเหตุของอาการ","อาการเหี่ยวชี้โรคได้จากสีใบ","อาการเหี่ยวเกิดจากขาดน้ำเสมอ","รากที่เปลี่ยนสีขาดธาตุเสมอ"],
        correct: 0,
        exp: "อาการคล้ายกันอาจมาจากน้ำขัง โรค หรือปัญหาอื่น จึงควรพิจารณาทั้งรากและสภาพดินก่อนตัดสินใจ"
      },
      {
        topic: "แมลงพาหะ",
        q: "พบต้นเป็นโรคไวรัสและมีแมลงพาหะ สิ่งใดควรเฝ้าระวังควบคู่กัน?",
        options: ["สีใบและปริมาณปุ๋ยเพียงอย่างเดียว","แมลงพาหะโดยไม่สำรวจต้นข้างเคียง","ต้นที่มีอาการโดยไม่ตรวจแมลง","ต้นที่มีอาการและแมลงพาหะ"],
        correct: 3,
        exp: "แมลงพาหะอาจนำโรคไปยังต้นอื่น จึงต้องดูทั้งต้นที่มีอาการและพาหะ รวมถึงตรวจสุขภาพต้นกล้าใหม่"
      },
      {
        topic: "พืชร่วมแปลง",
        q: "เมื่อปลูกดาวเรืองและสมุนไพรร่วมกับผัก ควรทำอะไรต่อ?",
        options: ["รอตรวจเมื่อผักใกล้เก็บ","หยุดตรวจจนดอกโรยหมด","สำรวจศัตรูพืชต่อเนื่อง","เปลี่ยนมาตรวจสมุนไพรเท่านั้น"],
        correct: 2,
        exp: "พืชร่วมแปลงอาจช่วยรบกวนแมลงบางชนิด แต่ไม่ทดแทนการสำรวจศัตรูพืชในแปลง"
      },
      {
        topic: "ระยะเว้นก่อนเก็บ",
        q: "คำว่า PHI บนฉลากกำหนดช่วงเวลาใด?",
        options: ["จากพ่นครั้งแรกถึงเก็บเกี่ยว","จากพ่นครั้งสุดท้ายถึงเก็บเกี่ยว","จากพ่นครั้งหนึ่งถึงการพ่นครั้งถัดไป","จากเก็บเกี่ยวถึงนำออกจำหน่าย"],
        correct: 1,
        exp: "PHI คือระยะเว้นก่อนเก็บเกี่ยว นับจากการใช้ครั้งสุดท้าย ยึดตามฉลากของพืชและผลิตภัณฑ์นั้น"
      },
      {
        topic: "การจัดการแบบผสมผสาน",
        q: "หลัก IPM ให้เริ่มจัดการศัตรูพืชอย่างไร?",
        options: ["ใช้กับดักชนิดเดียวตลอดฤดู","พ่นตามปฏิทินแล้วค่อยสำรวจ","รอจนเสียหายแล้วใช้วิธีเดียว","ป้องกันและสำรวจก่อนเลือกวิธี"],
        correct: 3,
        exp: "IPM คือการจัดการศัตรูพืชแบบผสมผสาน เริ่มจากป้องกันและสำรวจ ใช้หลายวิธีให้เหมาะกับปัญหา"
      }
    ];

    const QUESTION_HINTS = {
      1: [
        "โครงสร้างดินร่วนแบ่งครึ่งระหว่าง 'ของแข็ง 50%' กับ 'ช่องว่างน้ำ+อากาศ 50% เท่ากัน'",
        "จำลำดับ: เก็บกวาดหญ้าก่อน → พลิกตากแดดฆ่าเชื้อ → ตีดินละเอียด → เติมปุ๋ย → ยกร่อง",
        "ธาตุอาหารละลายดีที่สุดแถวๆ เกือบเป็นกลาง (6–7) และปูนขาวเป็นด่างไว้แก้ดินเปรี้ยวจัด",
        "ในแบบจำลองนี้ให้มองหาเมล็ดจม และคิดถึงน้ำ อากาศ และอุณหภูมิขณะงอก",
        "รดน้ำตอนแดดกำลังจะขึ้นลดเชื้อรา และส่งน้ำหยดตรงโคนลดการระเหยได้ดีที่สุด",
        "สูตรหมักต้องมีทั้ง C (แห้ง) + N (สด/มูลสัตว์) ส่วนไมคอร์ไรซาเด่นเรื่อง 'ฟอสฟอรัส'",
        "ท่องหลัก N-P-K: N=ใบเขียว, P=ราก-ดอก, K=ผล-เมล็ดหวานเต่ง (อย่าสลับ P กับ K!)",
        "ฟางช่วยบังแดดรักษาความชื้นบนดิน ส่วนหญ้าแฝกมีรากแนวดิ่งลึกมากเหมือนกำแพงใต้ดิน",
        "แบคทีเรียไรโซเบียมในปมรากถั่วขึ้นชื่อเรื่องตรึงก๊าซที่ช่วยบำรุงใบ (N) จากอากาศ",
        "เก็บผลผลิตตอนอากาศยังไม่ร้อน และจำศีลเมล็ดพันธุ์ระยะยาวต้องเย็นจัด+แห้งมาก (-18°C)"
      ],
      2: [
        "นึกถึงหน้าที่เฉพาะ: ใต้ดินดูดน้ำ+ยึดต้น / แกนกลางชูใบ+ลำเลียง / ส่วนใบคือห้องครัว",
        "จำตัวอย่าง: คะน้า (ใบ), มะเขือเทศ (ผล), แครอท (หัว) และการเว้นที่ว่างช่วยเรื่องลมกับแดด",
        "พืชที่มีดอกมีผล (พริก/มะเขือเทศ) ต้องการแดดจัด ส่วนสแลนเอาไว้ลดความร้อนช่วงเที่ยงให้ไม้รำไร",
        "Xylem ขึ้นทางเดียว (น้ำ-แร่) ส่วน Phloem ส่งอาหารจากใบไปเลี้ยงได้ทั้งยอดและราก (2 ทิศ)",
        "สังเคราะห์แสงรับ CO₂ แล้วปล่อย O₂ โดยปากใบจะ 'ปิด' เพื่อรักษาชีวิตเมื่อแห้งแล้งหรือมืด",
        "ไม้เถาอ่อนต้องไต่ขึ้นที่สูงเพื่อหนีความชื้นบนดินและรับแสงแดดเต็มแผ่นใบ",
        "ต้องนำเรณูจากฝ่ายผลิต (ตัวผู้) มาแตะยอดรับ (ตัวเมีย) ตอนดอกสดเช้าอากาศโปร่ง",
        "ตัดเฉพาะกิ่งเสีย-ไขว้-แย่งอาหารตรงกลางพุ่ม และเด็ดยอดอ่อนเพื่อเปลี่ยนมาสร้างตาดอก",
        "กิ่งอ่อน (โหระพา)=ปักชำ, ไม้พุ่มกิ่งกลาง (มะนาว)=ตอนกิ่ง 4 ขั้น, ไม้ผลยืนต้น=ทาบกิ่ง/ติดตา",
        "คิดแยกเป็นสองเรื่อง เถาต้องพ้นดินชื้น และดอกต้องมีผู้ช่วยแทนผึ้ง"
      ],
      3: [
        "พืชเมืองหนาวชอบอากาศเย็น ส่วนแตงโม-เมลอนชอบแดดหน้าร้อน และผักบุ้ง/ข้าวชอบน้ำฝนมาก",
        "ช่วงฝนชุกปัญหาใหญ่ที่สุดคือ 'รากขาดอากาศจมน้ำ' ต้องหาทางระบายน้ำส่วนเกินออกนอกแปลง",
        "คลื่นความร้อนต้องลดแดด (สแลน) + เก็บน้ำในดิน (ฟาง) + รดน้ำช่วงเวลาปลอดภัย (เช้าตรู่)",
        "น้ำค้างและความอับชื้นเช้ามืดคือสวรรค์ของ 'ราน้ำค้าง-ราสนิม' ต้องทำให้ทรงพุ่มแห้งไวและโปร่ง",
        "หลัก 30:30:30:10 เริ่มจากน้ำ(30) - ข้าว(30) - พืชผสม(30) - บ้านเรือน(10)",
        "ภาชนะเก็บน้ำต้องสะอาด ปลอดเศษใบไม้ ปลอดแสงแดด (กันตะไคร่) และปิดมิดกันลูกน้ำยุง",
        "น้ำค้างแข็งเกิดเพราะความร้อนจากดินหนีขึ้นฟ้าตอนกลางคืน ต้องหาผ้า/ฟางคลุมกักความอุ่นไว้",
        "แนวกันลมต้องวางฝั่งลมเข้า (ต้นลม) และต้องโปร่งนิดๆ 30-40% เพื่อชะลอลมไม่ให้ม้วนตกลงแปลง",
        "ปีเอลนีโญน้ำมีจำกัด ให้ลดพืชใช้น้ำเยอะแล้วหันไปหาพืชไร่อายุสั้นทนแล้ง + ระบบน้ำหยด",
        "ตัวกระตุ้นการออกดอกของพืชวันสั้นคือ 'ช่วงกลางคืน (ความมืด)' ที่ยาวนานต่อเนื่องถึงเกณฑ์"
      ],
      4: [
        "ธาตุที่ย้ายที่เก่ง (เช่น N) พืชดึงจากใบแก่ล่างขึ้นไปก่อน ส่วนธาตุที่ย้ายไม่ได้ (Fe) อาการโผล่ที่ยอดอ่อน",
        "เพลี้ยและแมลงหวี่ขาวมีปากเข็มเจาะดูด ทำให้ใบหงิกงอ ถ่ายมูลหวานเกิดราดำ และพาไวรัสติดต้น",
        "ด้วงเต่าลายและแมลงช้างปีกใสคือ 'บอดี้การ์ด' ที่ช่วยกินเพลี้ยอ่อน ไม่ใช่ศัตรูพืช",
        "จำสี: แผ่นเหลืองดึงดูดแมลงหวี่ขาว/เพลี้ยอ่อน ส่วนสีฟ้าดึงดูดเพลี้ยไฟ ชูไว้ระดับยอด",
        "สารธรรมชาติจากสะเดาสลายไวเมื่อเจอแดดจัด จึงต้องฉีดตอนแดดร่มช่วงเย็นและพ่นให้ถึงใต้ใบ",
        "อาการคล้ายกันอาจเกิดได้หลายสาเหตุ ลองนึกถึงทั้งสภาพดินและราก",
        "โรคไวรัสยังไม่มีทางรักษาตรงๆ ปล่อยไว้นานเพลี้ยจะดูดพาไปติดต้นอื่นทั้งแปลง ต้องรีบตัดวงจร",
        "กลิ่นของดอกดาวเรืองและสมุนไพรไทยช่วยสับสนแมลง และรากดาวเรืองช่วยลดไส้เดือนฝอย",
        "แถบสีแดงคือพิษสูงที่สุด เขียวต่ำสุด และหลังพ่นทุกชนิดต้องรอครบวันปลอดภัย (PHI) ก่อนเก็บกิน",
        "IPM เน้นวิธีธรรมชาติ-ป้องกัน-กับดัก-ชีววิธีก่อน ส่วนเคมีเป็นเพียงไพ่ใบสุดท้ายเมื่อจำเป็น"
      ]
    };

    function getBossHint(ch, idx, qObj) {
      const list = QUESTION_HINTS[Number(ch) || 1];
      if (list && list[idx]) return list[idx];
      if (qObj && qObj.exp) return String(qObj.exp).slice(0, 68) + "...";
      return "สังเกตหลักเหตุผลทางธรรมชาติและเงื่อนไขความปลอดภัยของพืชในด่านนั้น";
    }

    /* ------------------------------------------------------------------ *
     * 2. ASSESSMENT STATS (PRE-TEST / POST-TEST TRACKING)
     * ------------------------------------------------------------------ */
    function makeDefaultAssessment() {
      return {
        chapters: {
          1: { preTest: null, postTest: null, prologueDone: false, bestRank: null, skippedByMastery: false },
          2: { preTest: null, postTest: null, prologueDone: false, bestRank: null, skippedByMastery: false },
          3: { preTest: null, postTest: null, prologueDone: false, bestRank: null, skippedByMastery: false },
          4: { preTest: null, postTest: null, prologueDone: false, bestRank: null, skippedByMastery: false }
        }
      };
    }

    proto._ensureAssessmentStats = function () {
      if (!this.assessmentStats || !this.assessmentStats.chapters) {
        this.assessmentStats = makeDefaultAssessment();
      }
      for (let c = 1; c <= 4; c++) {
        if (!this.assessmentStats.chapters[c]) {
          this.assessmentStats.chapters[c] = { preTest: null, postTest: null, prologueDone: false, bestRank: null, skippedByMastery: false };
        }
      }
      // Older skips copied the pre-test into postTest. Only measured scores form a pair.
      for (const row of Object.values(this.assessmentStats.chapters)) {
        if (row?.skippedByMastery && !row.postMeasured) {
          row.postTest = null;
          row.bestRank = null;
        }
      }
      return this.assessmentStats;
    };

    function computeRank(score) {
      if (score >= 10) return "S+";
      if (score >= 9) return "S";
      if (score >= 8) return "A";
      if (score >= 6) return "B";
      return "C";
    }

    /* ------------------------------------------------------------------ *
     * 3. PACK 1: BOSS LIFELINES (NO SHIELD), COMBAT FX & MISTAKE REVIEW
     * ------------------------------------------------------------------ */
    proto._clearHintChoreography = function (alsoUnpause) {
      if (this._hintGlideTimer) {
        clearTimeout(this._hintGlideTimer);
        this._hintGlideTimer = null;
      }
      if (this._hintResumeTimer) {
        clearTimeout(this._hintResumeTimer);
        this._hintResumeTimer = null;
      }
      this._hintPhase = "idle";
      if (alsoUnpause) {
        this._quizTimerPaused = false;
        this._quizPausedRemMs = 0;
        this._quizPausedToken = undefined;
      }
      if (typeof document !== "undefined") {
        const spot = document.getElementById("boss-hint-spotlight");
        if (spot && spot.classList) spot.classList.add("hidden");
        const tf = document.getElementById("boss-quiz-timer-fill");
        if (tf && tf.classList && typeof tf.classList.remove === "function") {
          tf.classList.remove("timer-paused");
        }
      }
    };

    proto.pauseQuizTimer = function () {
      if (this.isPracticeSession() || this._quizTimerPaused || this.gameState !== "BOSS_QUIZ" || this.isSubmittingQuizAnswer) {
        return false;
      }
      const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
      const fallbackMs =
        Number(this.quizTimeRemainingMs) > 0
          ? Number(this.quizTimeRemainingMs)
          : (this.isBossBattleMode && Number(this.quizQuestionDurationSec) > 0
              ? Number(this.quizQuestionDurationSec)
              : 20) * 1000;
      const remMs = this._quizDeadlineMs ? Math.max(200, this._quizDeadlineMs - nowMs) : fallbackMs;

      this._quizTimerPaused = true;
      this._quizPausedRemMs = remMs;
      this._quizPausedToken = this._quizQuestionToken;
      this.quizTimeRemainingMs = remMs;
      this.quizTimer = Math.ceil(remMs / 1000);

      if (this.quizInterval) {
        clearInterval(this.quizInterval);
        this.quizInterval = null;
      }

      if (typeof document !== "undefined") {
        const tc = document.getElementById("quiz-timer-counter");
        if (tc) tc.innerText = `⏸️ หยุดเวลา (${this.quizTimer} วิ)`;
        const tf = document.getElementById("boss-quiz-timer-fill");
        if (tf && tf.classList && typeof tf.classList.add === "function") {
          tf.classList.add("timer-paused");
        }
      }
      return true;
    };

    proto.resumeQuizTimer = function () {
      if (!this._quizTimerPaused || this.isPracticeSession()) return false;
      this._quizTimerPaused = false;

      if (typeof document !== "undefined") {
        const tf = document.getElementById("boss-quiz-timer-fill");
        if (tf && tf.classList && typeof tf.classList.remove === "function") {
          tf.classList.remove("timer-paused");
        }
      }

      if (this.isDestroyed || this.gameState !== "BOSS_QUIZ" || this.isSubmittingQuizAnswer) {
        return false;
      }
      if (this._quizPausedToken !== undefined && this._quizQuestionToken !== this._quizPausedToken) {
        return false;
      }

      const myToken = this._quizQuestionToken;
      const durationSec =
        this.isBossBattleMode && Number(this.quizQuestionDurationSec) > 0
          ? Number(this.quizQuestionDurationSec)
          : 20;
      const durationMs = durationSec * 1000;
      const remMs = Math.max(200, Number(this._quizPausedRemMs) || durationMs);
      const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
      this._quizDeadlineMs = nowMs + remMs;
      this.quizTimeRemainingMs = remMs;
      this.quizTimer = Math.ceil(remMs / 1000);

      if (typeof document !== "undefined") {
        const tcInit = document.getElementById("quiz-timer-counter");
        if (tcInit) tcInit.innerText = `⏳ ${this.quizTimer} วินาที`;
        const tfInit = document.getElementById("boss-quiz-timer-fill");
        if (tfInit) {
          tfInit.style.width = `${((remMs / durationMs) * 100).toFixed(1)}%`;
        }
      }

      if (this.quizInterval) {
        clearInterval(this.quizInterval);
        this.quizInterval = null;
      }
      this.quizInterval = setInterval(() => {
        if (
          this.isDestroyed ||
          this._quizQuestionToken !== myToken ||
          this.gameState !== "BOSS_QUIZ" ||
          this._quizTimerPaused
        ) {
          clearInterval(this.quizInterval);
          this.quizInterval = null;
          return;
        }
        const curNow = typeof performance !== "undefined" ? performance.now() : Date.now();
        const rem = Math.max(0, (this._quizDeadlineMs || curNow) - curNow);
        this.quizTimeRemainingMs = rem;
        this.quizTimer = Math.ceil(rem / 1000);

        if (typeof document !== "undefined") {
          const tc = document.getElementById("quiz-timer-counter");
          if (tc) tc.innerText = `⏳ ${this.quizTimer} วินาที`;
          const tf = document.getElementById("boss-quiz-timer-fill");
          if (tf) {
            const pct = (rem / durationMs) * 100;
            tf.style.width = `${pct.toFixed(1)}%`;
            if (tf.classList && typeof tf.classList.toggle === "function") {
              tf.classList.toggle("timer-warning", rem <= durationMs * 0.5 && rem > durationMs * 0.25);
              tf.classList.toggle("timer-danger", rem <= durationMs * 0.25);
            }
          }
        }

        if (rem <= 0) {
          clearInterval(this.quizInterval);
          this.quizInterval = null;
          this.submitAnswer(-1);
        }
      }, 100);

      return true;
    };

    proto._startHintGlideToBottom = function () {
      if (this._hintGlideTimer) {
        clearTimeout(this._hintGlideTimer);
        this._hintGlideTimer = null;
      }
      if (this.gameState !== "BOSS_QUIZ" || this._hintPhase !== "center") return false;
      this._hintPhase = "gliding";

      if (typeof document !== "undefined") {
        const spot = document.getElementById("boss-hint-spotlight");
        if (spot && spot.classList) spot.classList.add("hidden");
        const hintBox = document.getElementById("boss-lifeline-hint-box");
        if (hintBox && hintBox.classList) {
          hintBox.classList.remove("hint-stage-center");
          hintBox.classList.add("hint-stage-docked-bottom");
          if (typeof hintBox.setAttribute === "function") {
            hintBox.setAttribute("data-hint-status", "⏬ กำลังย้ายคำใบ้ลงด้านล่าง...");
          }
        }
      }

      this._hintResumeTimer = setTimeout(() => this._finishHintDockAndResume(), 680);
      return true;
    };

    proto._finishHintDockAndResume = function () {
      if (this._hintGlideTimer) {
        clearTimeout(this._hintGlideTimer);
        this._hintGlideTimer = null;
      }
      if (this._hintResumeTimer) {
        clearTimeout(this._hintResumeTimer);
        this._hintResumeTimer = null;
      }
      if (this._hintPhase === "idle") return false;
      this._hintPhase = "docked";

      if (typeof document !== "undefined") {
        const spot = document.getElementById("boss-hint-spotlight");
        if (spot && spot.classList) spot.classList.add("hidden");
        const hintBox = document.getElementById("boss-lifeline-hint-box");
        if (hintBox && hintBox.classList) {
          hintBox.classList.remove("hint-stage-center");
          hintBox.classList.add("hint-stage-docked-bottom");
          if (typeof hintBox.setAttribute === "function") {
            hintBox.setAttribute("data-hint-status", this.isPracticeSession() ? "💡 คำใบ้ประจำข้อนี้ • ไม่จำกัดเวลา" : "💡 คำใบ้ปราชญ์ประจำข้อนี้ (เวลาตอบคำถามเดินต่อแล้ว)");
          }
        }
      }

      this.resumeQuizTimer();
      return true;
    };

    proto._resetBossCombatState = function () {
      this.bossLifelines = { fiftyUsed: false, hintUsed: false, fiftyStreak: 0, hintStreak: 0 };
      this._lifelineRechargeStreak = 0;
      this._justRechargedLifeline = false;
      this._combatCombo = 0;
      this._hitStopFrames = 0;
      this._bossCombatFx = [];
      this.currentBossMistakes = [];
      this._clearHintChoreography(true);
    };

    proto._syncLifelinesUi = function () {
      if (!this._pack14UiBound && typeof this.initReliabilityHandlers === "function") {
        this.initReliabilityHandlers();
      }
      if (typeof document === "undefined") return;
      const bar = document.getElementById("boss-lifelines-bar");
      const comboBadge = document.getElementById("boss-combo-badge");
      if (!this.isBossBattleMode || this.gameState !== "BOSS_QUIZ") {
        if (bar && bar.classList) {
          bar.classList.add("hidden");
          bar.classList.remove("is-recharged-flash");
        }
        if (comboBadge && comboBadge.classList) comboBadge.classList.add("hidden");
        return;
      }
      if (!this.bossLifelines) this._resetBossCombatState();
      if (bar && bar.classList) {
        bar.classList.remove("hidden");
        if (typeof bar.classList.toggle === "function") {
          bar.classList.toggle("is-recharged-flash", Boolean(this._justRechargedLifeline));
        }
      }

      const modal = document.getElementById("modal-boss-quiz");
      const hud = modal && typeof modal.querySelector === "function" ? modal.querySelector(".boss-arena-hud") : null;
      if (hud && hud.style) hud.style.marginTop = "9vh";

      const fiftyStreak = this.bossLifelines.fiftyStreak || 0;
      const hintStreak = this.bossLifelines.hintStreak || 0;

      const btn50 = document.getElementById("btn-lifeline-5050");
      if (btn50) {
        btn50.disabled = Boolean(this.bossLifelines.fiftyUsed || this.isSubmittingQuizAnswer);
        btn50.innerText = this.bossLifelines.fiftyUsed
          ? `✂️ 50/50 (รอรี ${fiftyStreak}/2)`
          : "✂️ ตัดช้อยส์ 50/50 (พร้อมใช้)";
      }
      const btnHint = document.getElementById("btn-lifeline-hint");
      if (btnHint) {
        btnHint.disabled = Boolean(this.bossLifelines.hintUsed || this.isSubmittingQuizAnswer);
        btnHint.innerText = this.bossLifelines.hintUsed
          ? `💡 คำใบ้ปราชญ์ (รอรี ${hintStreak}/2)`
          : "💡 คำใบ้ปราชญ์ (พร้อมใช้)";
      }

      const statusEl = document.getElementById("boss-lifeline-recharge-status");
      if (statusEl) {
        const anyUsed = Boolean(this.bossLifelines.fiftyUsed || this.bossLifelines.hintUsed);
        if (anyUsed) {
          const st = Math.max(
            this.bossLifelines.fiftyUsed ? fiftyStreak : 0,
            this.bossLifelines.hintUsed ? hintStreak : 0
          );
          statusEl.innerText = `⚡ ตอบถูกติดกัน ${st}/2 ข้อ เพื่อรีสกิล`;
          if (statusEl.classList) {
            statusEl.classList.add("is-charging");
            statusEl.classList.remove("is-recharged");
          }
        } else if (this._justRechargedLifeline) {
          statusEl.innerText = "🎉 รีสกิลสำเร็จ! ใช้ตัวช่วยได้อีกครั้ง!";
          if (statusEl.classList) {
            statusEl.classList.remove("is-charging");
            statusEl.classList.add("is-recharged");
          }
        } else {
          statusEl.innerText = "✨ พร้อมใช้งานครบทั้ง 2 สกิล";
          if (statusEl.classList) {
            statusEl.classList.remove("is-charging", "is-recharged");
          }
        }
      }

      if (comboBadge && comboBadge.classList) {
        if ((this._combatCombo || 0) >= 2) {
          comboBadge.classList.remove("hidden");
          comboBadge.innerText = `🔥 COMBO x${this._combatCombo}`;
        } else {
          comboBadge.classList.add("hidden");
        }
      }
    };

    proto.useBossLifeline5050 = function () {
      if (!this.isBossBattleMode || this.gameState !== "BOSS_QUIZ" || this.isSubmittingQuizAnswer) return false;
      if (!this.bossLifelines) this._resetBossCombatState();
      if (this.bossLifelines.fiftyUsed) return false;

      const questions = this.activeQuizQuestions || (typeof MASTER_DATABASE !== "undefined" ? MASTER_DATABASE.bossQuestions : null);
      const q = questions && questions[this.currentQuestionIdx];
      if (!q || !Array.isArray(this.currentQuizMapping)) return false;

      const wrongRendered = [];
      for (let i = 0; i < 4; i++) {
        if (this.currentQuizMapping[i] !== q.correct) wrongRendered.push(i);
      }
      if (wrongRendered.length < 2) return false;

      // Randomly slash 2 wrong rendered buttons
      for (let i = wrongRendered.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [wrongRendered[i], wrongRendered[j]] = [wrongRendered[j], wrongRendered[i]];
      }
      const toSlash = new Set(wrongRendered.slice(0, 2));

      if (typeof document !== "undefined") {
        const btns = document.querySelectorAll(".choice-btn");
        btns.forEach((btn, idx) => {
          const bIdx = btn.dataset && btn.dataset.index !== undefined ? parseInt(btn.dataset.index, 10) : idx;
          if (toSlash.has(bIdx)) {
            btn.disabled = true;
            if (btn.classList) btn.classList.add("choice-slashed");
          }
        });
      }

      this.bossLifelines.fiftyUsed = true;
      this.bossLifelines.fiftyStreak = 0;
      this._justRechargedLifeline = false;
      if (this.sound && typeof this.sound.playShoot === "function") this.sound.playShoot();
      this._bossCombatFx = this._bossCombatFx || [];
      this._bossCombatFx.push({ kind: "slash", x: 640, y: 240, life: 22, maxLife: 22, color: "#38bdf8" });
      this._syncLifelinesUi();
      return true;
    };

    proto.useBossLifelineHint = function () {
      if (!this.isBossBattleMode || this.gameState !== "BOSS_QUIZ" || this.isSubmittingQuizAnswer) return false;
      if (!this.bossLifelines) this._resetBossCombatState();
      if (this.bossLifelines.hintUsed) return false;

      const questions = this.activeQuizQuestions || (typeof MASTER_DATABASE !== "undefined" ? MASTER_DATABASE.bossQuestions : null);
      const q = questions && questions[this.currentQuestionIdx];
      if (!q) return false;

      this.bossLifelines.hintUsed = true;
      this.bossLifelines.hintStreak = 0;
      this._justRechargedLifeline = false;

      this._clearHintChoreography(false);
      this.pauseQuizTimer();
      this._hintPhase = "center";

      const hintText = getBossHint(this.activeBossChapter || 1, this.currentQuestionIdx, q);
      if (typeof document !== "undefined") {
        const spot = document.getElementById("boss-hint-spotlight");
        if (spot && spot.classList) spot.classList.remove("hidden");

        const hintBox = document.getElementById("boss-lifeline-hint-box");
        if (hintBox && hintBox.classList) {
          hintBox.classList.remove("hidden", "hint-stage-docked-bottom");
          hintBox.classList.add("hint-stage-center");
          hintBox.innerText = `🧙 คำใบ้ปราชญ์: ${hintText}`;
          if (typeof hintBox.setAttribute === "function") {
            hintBox.setAttribute(
              "data-hint-status",
              this.isPracticeSession() ? "∞ ไม่จำกัดเวลา • คลิกเพื่อย้ายคำใบ้ลงด้านล่าง" : "⏸️ หยุดเวลาตอบคำถามชั่วคราว — คลิกหรือรอสักครู่เพื่อย้ายคำใบ้ลงด้านล่าง"
            );
          }
        }
      }

      if (typeof setTimeout === "function") {
        this._hintGlideTimer = setTimeout(() => this._startHintGlideToBottom(), 1850);
      }
      if (this.sound && typeof this.sound.playCoin === "function") this.sound.playCoin();
      this._syncLifelinesUi();
      return true;
    };

    proto.loadQuestion = function () {
      if (!this._pack14UiBound && typeof this.initReliabilityHandlers === "function") {
        this.initReliabilityHandlers();
      }
      this._clearHintChoreography(true);
      if (typeof document !== "undefined") {
        document.querySelectorAll(".choice-btn").forEach((b) => {
          if (b.classList) b.classList.remove("choice-slashed");
        });
        const hintBox = document.getElementById("boss-lifeline-hint-box");
        if (hintBox && hintBox.classList) {
          hintBox.classList.add("hidden");
          hintBox.classList.remove("hint-stage-center", "hint-stage-docked-bottom");
          hintBox.innerText = "";
        }
      }
      const res = typeof origLoadQuestion === "function" ? origLoadQuestion.apply(this, arguments) : undefined;
      this._syncLifelinesUi();
      return res;
    };

    proto.submitAnswer = function (choiceIdx) {
      if (this.isSubmittingQuizAnswer || this.gameState !== "BOSS_QUIZ") {
        return typeof origSubmitAnswer === "function" ? origSubmitAnswer.apply(this, arguments) : undefined;
      }
      this._clearHintChoreography(true);
      const prevScore = this.bossQuizScore || 0;
      const qIdx = this.currentQuestionIdx;
      const questions = this.activeQuizQuestions || (typeof MASTER_DATABASE !== "undefined" ? MASTER_DATABASE.bossQuestions : null);
      const curQ = questions && questions[qIdx];

      const res = typeof origSubmitAnswer === "function" ? origSubmitAnswer.apply(this, arguments) : undefined;

      if (this.isBossBattleMode && curQ) {
        if (!this.bossLifelines) this._resetBossCombatState();
        const newScore = this.bossQuizScore || 0;
        if (newScore > prevScore) {
          this._combatCombo = (this._combatCombo || 0) + 1;
          this._hitStopFrames = 4;
          this.bossHitTimer = Math.max(this.bossHitTimer || 0, 26);
          this._bossCombatFx = this._bossCombatFx || [];
          const crit = this._combatCombo >= 3;
          this._bossCombatFx.push({
            kind: "slash",
            x: 640,
            y: 235,
            life: 24,
            maxLife: 24,
            color: crit ? "#fde047" : "#4ade80"
          });
          this._bossCombatFx.push({
            kind: "dmg",
            text: crit ? `⚡ CRIT -10 HP! (x${this._combatCombo})` : (this._combatCombo === 2 ? `🔥 -10 HP! (x2)` : "-10 HP!"),
            x: 640 + (Math.random() * 40 - 20),
            y: 175,
            vy: -1.35,
            life: 44,
            maxLife: 44,
            color: crit ? "#fde047" : "#86efac"
          });

          // 2-consecutive-correct skill recharge for spent lifelines
          let rechargedAny = false;
          if (this.bossLifelines.fiftyUsed) {
            this.bossLifelines.fiftyStreak = (this.bossLifelines.fiftyStreak || 0) + 1;
            if (this.bossLifelines.fiftyStreak >= 2) {
              this.bossLifelines.fiftyUsed = false;
              this.bossLifelines.fiftyStreak = 0;
              rechargedAny = true;
            }
          }
          if (this.bossLifelines.hintUsed) {
            this.bossLifelines.hintStreak = (this.bossLifelines.hintStreak || 0) + 1;
            if (this.bossLifelines.hintStreak >= 2) {
              this.bossLifelines.hintUsed = false;
              this.bossLifelines.hintStreak = 0;
              rechargedAny = true;
            }
          }
          this._justRechargedLifeline = rechargedAny;
          if (rechargedAny) {
            if (this.sound && typeof this.sound.playCoin === "function") this.sound.playCoin();
            this._bossCombatFx.push({
              kind: "dmg",
              text: "⚡ รีสกิลตัวช่วยพร้อมใช้!",
              x: 780,
              y: 215,
              vy: -1.1,
              life: 48,
              maxLife: 48,
              color: "#38bdf8"
            });
          }
        } else {
          this._combatCombo = 0;
          this.bossLifelines.fiftyStreak = 0;
          this.bossLifelines.hintStreak = 0;
          this._justRechargedLifeline = false;
          this.currentBossMistakes = this.currentBossMistakes || [];
          this.currentBossMistakes.push({
            qNum: qIdx + 1,
            qText: String(curQ.q || ""),
            exp: curQ.exp || ""
          });
        }
        this._lifelineRechargeStreak = Math.max(
          this.bossLifelines.fiftyUsed ? (this.bossLifelines.fiftyStreak || 0) : 0,
          this.bossLifelines.hintUsed ? (this.bossLifelines.hintStreak || 0) : 0
        );
        this._syncLifelinesUi();
      }
      return res;
    };

    proto.showBossRematchOffer = function (chapterNum, score) {
      const res = typeof origShowBossRematchOffer === "function" ? origShowBossRematchOffer.apply(this, arguments) : undefined;
      if (typeof document !== "undefined") {
        const mEl = document.getElementById("boss-rematch-mistakes");
        if (mEl && mEl.classList) {
          const list = this.lastBossMistakes || this.currentBossMistakes || [];
          if (list.length > 0) {
            mEl.classList.remove("hidden");
            const summary = list.slice(0, 4).map((m) => `• ข้อ ${m.qNum}: ${m.qText}`).join("<br/>");
            const more = list.length > 4 ? `<br/>• และอีก ${list.length - 4} ข้อ` : "";
            mEl.innerHTML = `<div style="font-weight:800;margin-bottom:4px;">📌 หัวข้อที่ตอบพลาดเมื่อครู่ (${list.length} ข้อ):</div>${summary}${more}`;
          } else {
            mEl.classList.add("hidden");
            mEl.innerHTML = "";
          }
        }
      }
      return res;
    };

    /* ------------------------------------------------------------------ *
     * 4. CHAPTER 3 & CHAPTER 4 BOSS BATTLES + CONFRONTATIONS
     * ------------------------------------------------------------------ */
    function initBossHud(engine, chapter, titleText, questions) {
      if(chapter===4)engine.prepareHomecoming?.();
      engine.gameState = "BOSS_QUIZ";
      engine.currentQuestionIdx = 0;
      engine.bossHp = 100;
      engine.bossQuizScore = 0;
      engine.bossCombo = 0;
      engine.isSubmittingQuizAnswer = false;
      engine.activeBossChapter = chapter;
      engine.activeQuizQuestions = questions;
      engine.isBossBattleMode = true;
      engine.cameraX = 620;
      engine._resetBossCombatState();

      if (typeof document !== "undefined") {
        const modal = document.getElementById("modal-boss-quiz");
        if (modal && modal.classList) {
          modal.classList.remove("hidden");
          const hud = modal.querySelector(".boss-arena-hud");
          if (hud) hud.style.marginTop = "9vh";
        }
        const nameLabel = document.getElementById("boss-name-label");
        if (nameLabel) nameLabel.innerText = titleText;
        const hpFill = document.getElementById("boss-hp-fill");
        if (hpFill) hpFill.style.width = "100%";
        const hpGhost = document.getElementById("boss-hp-ghost");
        if (hpGhost) hpGhost.style.width = "100%";
      }
      engine.loadQuestion();
    }

    proto.startBossBattle = function () {
      this._resetBossCombatState();
      return typeof origStartBossBattle === "function" ? origStartBossBattle.apply(this, arguments) : undefined;
    };

    proto.startCh2BossBattle = function () {
      this._resetBossCombatState();
      return typeof origStartCh2BossBattle === "function" ? origStartCh2BossBattle.apply(this, arguments) : undefined;
    };

    proto.testFightBoss = function () {
      if (!this.isPracticeSession()) return;
      this._prologueState = null;
      this._cameraZoom = 1;
      this.isProloguePreTest = false;
      this._resetBossCombatState();
      return typeof origTestFightBoss === "function" ? origTestFightBoss.apply(this, arguments) : undefined;
    };

    proto.startCh3BossBattle = function () {
      initBossHud(this, 3, "🌪️ บอสบทที่ 3 : อสูรวัฏจักรวิปริต (ราชันย์พายุสามฤดู)", CH3_BOSS_QUESTIONS);
    };

    proto.startCh4BossBattle = function () {
      initBossHud(this, 4, "👹 บอสสุดท้ายบทที่ 4 : จอมมารแห่งความไม่รู้ (ราชันย์ศัตรูพืชล้างผลาญ)", CH4_BOSS_QUESTIONS);
    };

    proto.startCh3BossConfrontation = function () {
      if (this.gameState === "BOSS_QUIZ" || this.gameState === "DIALOGUE") return;
      this.bossRetryAttempt = 0;
      this.quizQuestionDurationSec = 20;
      if (typeof origStartCh3BossPreview === "function") origStartCh3BossPreview.apply(this, arguments);
      this.onDialogueEnd = () => {
        this.startCh3BossBattle();
      };
    };

    proto.startCh4BossConfrontation = function () {
      if (this.gameState === "BOSS_QUIZ" || this.gameState === "DIALOGUE") return;
      this.bossRetryAttempt = 0;
      this.quizQuestionDurationSec = 20;
      if (typeof origStartCh4BossPreview === "function") origStartCh4BossPreview.apply(this, arguments);
      this.onDialogueEnd = () => {
        this.startCh4BossBattle();
      };
    };

    // Route Boss 3 & 4 confrontation triggers cleanly (preserving DIALOGUE first then entering 10-Q quiz)
    proto.startCh3BossPreview = function () {
      return this.startCh3BossConfrontation();
    };
    proto.startCh4BossPreview = function () {
      return this.startCh4BossConfrontation();
    };

    if (Engine.BOSS_REMATCH_PROFILES) {
      if (Engine.BOSS_REMATCH_PROFILES[3]) Engine.BOSS_REMATCH_PROFILES[3].battleMethod = "startCh3BossBattle";
      if (Engine.BOSS_REMATCH_PROFILES[4]) Engine.BOSS_REMATCH_PROFILES[4].battleMethod = "startCh4BossBattle";
    }

    // Both mastery and a regular win submit once. Credits consume the same result.
    function sendChapterScore(engine, score, trophy, island) {
      if (engine.isPracticeSession() || typeof fetch !== "function") return null;
      return fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          player_name: engine.player?.name || "ผู้กล้าแห่งพืชพันธุ์",
          appearance: { gender: engine.player?.gender, custom: engine.player?.custom },
          score: engine.totalScore || score * 100,
          trophy,
          island_completed: island,
          total_questions: 10,
          time_spent_seconds: Math.floor((Date.now() - (engine.gameStartTime || Date.now())) / 1000)
        })
      }).then(response => response.ok).catch(() => false);
    }

    proto.triggerCh3BossVictory = function (score, grade) {
      this.chapter4Unlocked = true;
      this.minigamesCompleted = this.minigamesCompleted || {};
      this.minigamesCompleted.ch3_boss = true;
      this.isSubmittingQuizAnswer = false;
      this.entities = (this.entities || []).filter((e) => e.id !== "boss_ch3_seasons");
      if (!this.entities.some((e) => e.id === "portal_chapter4")) {
        this.entities.push({
          type: "portal",
          id: "portal_chapter4",
          x: 1620,
          y: 340,
          width: 65,
          height: 100,
          name: "🌀 ประตูมิติสู่บทที่ 4 : เกาะแห่งศัตรูพืช (เกาะสุดท้าย)",
          icon: "🌀"
        });
      }
      if (typeof this.saveCurrentSlot === "function") this.saveCurrentSlot();
      sendChapterScore(this, score, `พิชิตบทที่ 3 (${score}/10 - เกรด ${grade})`, "island_3");
      if (this.sound && typeof this.sound.playVictory === "function") this.sound.playVictory();
      if (typeof this.showNotification === "function") {
        this.showNotification("🔓 ปราบราชันย์พายุสามฤดูสำเร็จ! ประตูสู่ บทที่ 4 : เกาะแห่งศัตรูพืช เปิดแล้ว!", "#fbbf24");
      }
      this.gameState = "PLAYING";
    };

    proto.triggerCh4BossVictory = function (score, grade) {
      this.minigamesCompleted = this.minigamesCompleted || {};
      this.minigamesCompleted.ch4_boss = true;
      this.isSubmittingQuizAnswer = false;
      this.entities = (this.entities || []).filter((e) => e.id !== "boss_ch4_overlord");
      if (typeof this.saveCurrentSlot === "function") this.saveCurrentSlot();
      const scoreSaved = sendChapterScore(this, score, `ผู้พิชิตเกาะสุดท้าย บทที่ 4 (${score}/10 - เกรด ${grade})`, "island_4");
      if (this.sound && typeof this.sound.playVictory === "function") this.sound.playVictory();
      if (typeof this.showEndCredits === "function") {
        this.showEndCredits(score, scoreSaved);
      } else {
        this.gameState = "PLAYING";
      }
    };

    /* ------------------------------------------------------------------ *
     * 5. PACK 4: STORY-DRIVEN PROLOGUE PRE-TEST, ULTIMATE SKILL CUTSCENE,
     *            CAMERA ZOOM WAKE-UP & MASTERY FAST-SKIP (CHAPTERS 1–4)
     * ------------------------------------------------------------------ */
    const PROLOGUE_META = {
      1: {
        chapter: 1,
        bossRoomId: "boss_ruins",
        startWalkX: 300,
        confrontX: 580,
        camX: 350,
        stage1Room: "holy_chapel",
        bossEntity: { type: "boss", id: "boss_demon", x: 1050, y: 150, width: 220, height: 270, name: "ปีศาจแห่งความไม่รู้" },
        bossName: "🔥 ปีศาจแห่งความไม่รู้ (The Demon of Ignorance)",
        bossIcon: "👹",
        battleMethod: "startBossBattle",
        skillColor: "#a855f7",
        skillAccent: "#e11d48",
        stagePrefix: "ch1_",
        islandId: "island_1",
        titleBadge: "CHAPTER I • บทที่ 1",
        titleMain: "บทที่ 1 : ปฐมบทแห่งปฐพี",
        titleSub: "🌾 เกาะแห่งการเกษตร (Soil & Cultivation Foundation)",
        titleDesc: "ฟื้นฟูผืนดินตั้งแต่โครงสร้างดิน การเตรียมแปลง ค่า pH จนถึงการเก็บเกี่ยวตลอด 10 ด่าน!",
        challengeTurns: (heroName) => [
          {
            speaker: heroName,
            icon: "🧑",
            lines: [
              "ที่นี่หรือ... 'แดนล่มสลาย' ที่ปกคลุมไปด้วยความมืดมิด! ข้าเดินทางมาไกลเพื่อท้าพิสูจน์ความรู้ต่อหน้าปีศาจแห่งความไม่รู้!",
              "ถ้าข้าสามารถสยบเจ้าได้ตั้งแต่วันนี้ หมู่เกาะเกษตรกรรมก็ไม่ต้องร่วงโรยไปมากกว่านี้!"
            ]
          },
          {
            speaker: "ปีศาจแห่งความไม่รู้",
            icon: "👹",
            lines: [
              "ฮ่าๆๆๆ! มนุษย์หน้าใหม่อย่างเจ้ากล้าบุกเข้ามาถึงห้องสุดท้ายตั้งแต่ก้าวแรกเลยงั้นรึ?! ช่างอาจหาญดีนัก!",
              "ก็ได้... หากคิดว่าตัวเองรู้เรื่องดิน น้ำ และปุ๋ยดีนัก จงรับบททดสอบ 10 คำถามของข้าเดี๋ยวนี้! ถ้าชนะ ข้าจะยอมเปิดทางไปบทต่อไป... แต่ถ้าแพ้ จงรับโทษทัณฑ์จากข้าไปซะ!"
            ]
          }
        ],
        skillCastLines: [
          "ฮ่าๆๆๆ! รู้เพียงผิวเผินแค่นี้ยังกล้ามาท้าทายข้า... จงลิ้มรส 'มหาพายุคำสาปความไม่รู้' ที่ทำลายรากฐานผืนดินจนพินาศไปเสียเถิด!!"
        ],
        wakeupHeroLines: [
          "กลับมาถึงด่านแรกแล้ว! เดินไปทางขวาด้วยปุ่มลูกศรหรือ D พอเข้าใกล้ครูฝึกให้กด E เพื่อคุย แล้วลองผสมดินที่โต๊ะถัดไป",
          "จริงอย่างที่มันว่า... แค่ความตั้งใจอย่างเดียวไม่พอ เราต้องค่อยๆ เรียนรู้และกู้ชีพผืนดินให้ครบทั้ง 10 ด่านแล้วกลับไปโค่นมันให้ได้!"
        ],
        masteryPraiseLines: (score, grade) => [
          `อะ... อะไรกัน?! ตอบถูกถึง ${score}/10 ข้อ (เกรด ${grade}) ตั้งแต่วันแรกที่เจอกันเลยงั้นรึ?!`,
          "ข้าประเมินเจ้าต่ำไปจริงๆ! เชิญก้าวข้ามประตูมิติไปเผชิญหน้ากับขุนพลของข้าในบทต่อไปได้เลย... ข้าจะถอยไปรอรับศึกใหญ่อีกครั้ง!"
        ]
      },
      2: {
        chapter: 2,
        bossRoomId: "ch2_stage_10",
        startWalkX: 460,
        confrontX: 760,
        camX: 620,
        stage1Room: "ch2_stage_1",
        bossEntity: { type: "boss", id: "boss_ch2_flora", x: 1250, y: 150, width: 220, height: 270, name: "ราชันย์เถาวัลย์ทมิฬ" },
        bossName: "🥀 ราชันย์เถาวัลย์ทมิฬ (Blighted Flora Archfiend)",
        bossIcon: "🥀",
        battleMethod: "startCh2BossBattle",
        skillColor: "#c026d3",
        skillAccent: "#84cc16",
        stagePrefix: "ch2_",
        islandId: "island_2",
        titleBadge: "CHAPTER II • บทที่ 2",
        titleMain: "บทที่ 2 : ธรรมชาติหยั่งแท้",
        titleSub: "🌿 เกาะแห่งพืชพรรณ (The Corrupted Island of Flora)",
        titleDesc: "เจาะลึกอวัยวะพืช แสงแดด ท่อลำเลียง ปากใบ ผสมเกสร ตัดแต่งกิ่ง และขยายพันธุ์ตลอด 10 ด่าน!",
        challengeTurns: (heroName) => [
          {
            speaker: heroName,
            icon: "🧑",
            lines: [
              "บรรยากาศมืดหม่นราวกับไม่มีใครเคยเข้ามาก่อน... เถาวัลย์สีดำพวกนั้นแผ่ขยายไปทั่วเกาะที่สอง!",
              "ข้าคือผู้พิชิตเกาะแรก และมาที่นี่เพื่อวัดฝีมือกับผู้ปกครองเกาะพืชพรรณโดยตรง!"
            ]
          },
          {
            speaker: "ราชันย์เถาวัลย์ทมิฬ",
            icon: "🥀",
            lines: [
              "หึ... กล้าก้าวเท้าเข้ามาในความมืดแห่งพงไพรต้องสาปเลยรึ? เกาะนี้ซับซ้อนกว่าพื้นดินที่เจ้าผ่านมาหลายเท่า!",
              "ถ้าคิดว่ารู้จักพืชพรรณดีพอแล้ว ก็จงลองประมือกับ 10 คำถามพฤกษศาสตร์ของข้าก่อนจะก้าวเข้าไปในเกาะนี้ดูสิ!"
            ]
          }
        ],
        skillCastLines: [
          "กึกก้อง...! แค่นี้ยังห่างชั้นที่จะเข้าใจชีวิตของพืชพรรณ! 'เถาวัลย์พิษมรณะ' จงพันรัดและส่งเจ้ากลับไปเริ่มเรียนรู้ใหม่ตั้งแต่รากแรก!!"
        ],
        wakeupHeroLines: [
          "แค่ก... หมอกกรดและเถาวัลย์ต้องสาปแข็งแกร่งกว่าบทที่ 1 มาก... เรายังขาดความเข้าใจเรื่องสรีรวิทยาและการดูแลพืชอีกเยอะ",
          "ต้องเริ่มจาก 'ผาเมล็ดพันธุ์ปริร้าว (ด่าน 2-1)' ไล่เก็บความรู้ทีละส่วนจนครบ 10 ด่าน แล้วค่อยไปสยบราชันย์เถาวัลย์ทมิฬ!"
        ],
        masteryPraiseLines: (score, grade) => [
          `เป็นไปไม่ได้... เจ้าตอบได้ถึง ${score}/10 ข้อ (เกรด ${grade}) โดยไม่ต้องผ่านด่านทบทวนเลยรึ?!`,
          "ความรู้พฤกษศาสตร์ของเจ้าหยั่งรากลึกเกินกว่าที่ข้าคาดไว้ ข้าขอยอมถอยเปิดทางให้เจ้าพุ่งตรงสู่บทที่ 3 ได้เลย!"
        ]
      },
      3: {
        chapter: 3,
        bossRoomId: "ch3_stage_10",
        startWalkX: 460,
        confrontX: 760,
        camX: 620,
        stage1Room: "ch3_stage_1",
        bossEntity: { type: "boss", id: "boss_ch3_seasons", x: 1250, y: 150, width: 220, height: 270, name: "ราชันย์พายุสามฤดู" },
        bossName: "🌪️ ราชันย์พายุสามฤดู (Tri-Season Cataclysm)",
        bossIcon: "🌪️",
        battleMethod: "startCh3BossBattle",
        skillColor: "#38bdf8",
        skillAccent: "#fb923c",
        stagePrefix: "ch3_",
        islandId: "island_3",
        titleBadge: "CHAPTER III • บทที่ 3",
        titleMain: "บทที่ 3 : วัฏจักรวิปริต",
        titleSub: "🍂 เกาะฤดูกาล (The Corrupted Seasons Island)",
        titleDesc: "รับมือแดดแล้ง มรสุมท่วม เหมันต์แม่คะนิ้ง และวางแผนน้ำเกษตรทฤษฎีใหม่ทั้ง 10 ด่าน!",
        challengeTurns: (heroName) => [
          {
            speaker: heroName,
            icon: "🧑",
            lines: [
              "ทั้งแดดเผา ฝนกระหน่ำ และเกล็ดน้ำแข็งผสมปนเปอยู่ในห้องมืดแห่งนี้... เจ้าคือจ้าวแห่งฤดูกาลวิปริตสินะ!",
              "มาทดสอบกันดูว่าความรู้รับมือดินฟ้าอากาศของข้าจะยืนหยัดต่อหน้าเจ้าได้หรือไม่!"
            ]
          },
          {
            speaker: "ราชันย์พายุสามฤดู",
            icon: "🌪️",
            lines: [
              "กล้าท้าทายพายุที่แม้แต่กาลเวลายังแปรปรวนงั้นรึ?! ดี... พิสูจน์ให้ข้าเห็นใน 10 คำถามนี้ว่าเจ้าอ่านวัฏจักรธรรมชาติออกจริง!"
            ]
          }
        ],
        skillCastLines: [
          "เปรี้ยงงง...! อ่านแค่เมฆฝนยังไม่ออกเลยนี่! จงรับ 'มหาพายุสามฤดูผันผวน' และลอยไปเริ่มต้นใหม่ ณ ขอบเกาะเสีย!!"
        ],
        wakeupHeroLines: [
          "อึก... แรงพายุสามฤดูพัดเราปลิวกลับมาที่ด่านแรกของเกาะฤดูกาล... ความรู้เรื่องฤดูกาลไทยและการจัดการน้ำสำคัญจริงๆ",
          "เราจะสำรวจทุกเขตฤดูกาลของเกาะนี้ให้เชี่ยวชาญ แล้วกลับไปท้าดวลมันใหม่!"
        ],
        masteryPraiseLines: (score, grade) => [
          `สุดยอด...! ทำคะแนนได้ถึง ${score}/10 ข้อ (เกรด ${grade}) ท่ามกลางพายุคลั่งของข้าเชียวรึ?!`,
          "ผู้ที่อ่านฤดูกาลขาดอย่างเจ้าคู่ควรจะตรงเข้าสู่บทสุดท้ายได้ทันที ข้าขอล่าถอยแต่เพียงเท่านี้!"
        ]
      },
      4: {
        chapter: 4,
        bossRoomId: "ch4_stage_10",
        startWalkX: 460,
        confrontX: 760,
        camX: 620,
        stage1Room: "ch4_stage_1",
        bossEntity: { type: "boss", id: "boss_ch4_overlord", x: 1280, y: 140, width: 230, height: 280, name: "ราชันย์ศัตรูพืชล้างผลาญ" },
        bossName: "👹 จอมมารแห่งความไม่รู้ : ราชันย์ศัตรูพืชล้างผลาญ",
        bossIcon: "👹",
        battleMethod: "startCh4BossBattle",
        skillColor: "#e11d48",
        skillAccent: "#a3e635",
        stagePrefix: "ch4_",
        islandId: "island_4",
        titleBadge: "CHAPTER IV • บทที่ 4 (FINAL ISLAND)",
        titleMain: "บทที่ 4 : รังอสูรล้างผลาญ",
        titleSub: "🐛 เกาะแห่งศัตรูพืช (The Pest & Pathogen Abyss)",
        titleDesc: "ด่านสุดท้าย! วินิจฉัยธาตุอาหาร แมลงตัวดี-ศัตรูพืช โรคพืช และกลยุทธ์ IPM ครบทั้ง 10 เขต!",
        challengeTurns: (heroName) => [
          {
            speaker: heroName,
            icon: "🧑",
            lines: [
              "ในที่สุดก็ก้าวเข้ามาถึงรังมืดที่สุดของเกาะสุดท้าย... เบื้องหน้านั้นคือร่างจริงของจอมมารแห่งความไม่รู้!",
              "ถ้าข้าพิชิตเจ้าได้ตรงนี้ หมู่เกาะเกษตรกรรมทั้งหมดจะรอดพ้นคำสาปทันที!"
            ]
          },
          {
            speaker: "จอมมารแห่งความไม่รู้",
            icon: "👹",
            lines: [
              "ฮ่าๆๆๆ! ช่างใจกล้านักที่คิดจะจบศึกตั้งแต่ยังไม่ทันฝึกฝนบนเกาะสุดท้าย! มาลองดวลปัญญา IPM 10 ข้อกับข้าดูซิว่าเจ้าพร้อมแค่ไหน!"
            ]
          }
        ],
        skillCastLines: [
          "ฮ่าๆๆ! แค่นี้คิดจะกอบกู้เกาะสุดท้ายรึ?! จงรับ 'คลื่นหายนะศัตรูพืช' แล้วกลับไปเริ่มนับหนึ่งบนชายหาดเสียเถิด!!"
        ],
        wakeupHeroLines: [
          "อึก... จอมมารในร่างสุดท้ายทรงพลังมาก... เราต้องเรียนรู้การแยกโรค แมลง และการใช้หลัก IPM ให้แม่นยำกว่านี้",
          "เริ่มต้นจากด่านแรกของบทที่ 4 สักวันเราต้องกลับมาปิดฉากตำนานนี้ให้สำเร็จ!"
        ],
        masteryPraiseLines: (score, grade) => [
          `เป็นไปได้อย่างไร... โค่นร่างจริงของข้าด้วยคะแนน ${score}/10 ข้อ (เกรด ${grade}) ตั้งแต่วินาทีแรก!!`,
          "ภูมิปัญญาเกษตรกรรมของเจ้าสมบูรณ์แบบไร้ที่ติแล้ว... หมู่เกาะทั้ง 4 ขอยกให้เจ้าเป็นผู้พิทักษ์ตลอดกาล!"
        ]
      }
    };

    proto.playMultiSpeakerDialogue = function (turns, onComplete) {
      const list = Array.isArray(turns) ? turns.slice() : [];
      const next = (idx) => {
        if (idx >= list.length) {
          this._endStoryTurns = null;
          this.onDialogueEnd = null;
          if (typeof onComplete === "function") onComplete();
          return;
        }
        const t = list[idx];
        if (typeof this.openDialogue === "function") {
          this.openDialogue(t.speaker || "ผู้กล้า", t.lines || [], t.icon || "🧑");
          this.onDialogueEnd = () => next(idx + 1);
        } else {
          next(idx + 1);
        }
      };
      this._endStoryTurns = () => next(list.length);
      next(0);
    };

    // Both the journal and the live chapters use the same letterbox and cast.
    proto.syncStoryFrame = function () {
      const ps=this._prologueState;
      const classic=this.cutsceneDirector?.status==="playing";
      const scene=classic || this.gameState==="PROLOGUE_CUTSCENE" ||
        (this.gameState==="DIALOGUE" && (ps?.active || this._storyBoss)) ||
        this.gameState==="CUTSCENE";
      const ch=ps?.active ? ps.chapter : this.WORLD_MAP?.[this.currentRoomId]?.chapter || 1;
      const live=scene && !classic;
      const key=scene ? [ch,this.gameState,classic,ps?.phase].join("|") : "";
      if(this._storyFrame===key)return;
      this._storyFrame=key;
      const ui=document.getElementById("ui-layer");
      ui?.classList.toggle("hf-story-frame",!!scene);
      const bar=document.getElementById("hf-story-bar");
      bar?.classList.toggle("hidden",!live);
      if(!live)return;
      const heading=document.getElementById("hf-story-tag");
      const chapter=PROLOGUE_META[ch] || PROLOGUE_META[1];
      const name=chapter.titleMain.split(" : ").at(-1);
      const beat=ps?.active && ["wakeup_zoom","monologue"].includes(ps.phase) ? "รุ่งเช้า" :
        ps?.phase==="boss_skill" && ps.active ? "คำสาป" : name;
      if(heading)heading.textContent="0"+ch+"   /   "+beat;
      const skip=document.getElementById("hf-story-skip");
      if(skip){
        skip.hidden=!this._endStoryTurns && this.gameState==="CUTSCENE";
        skip.onclick=()=>this.skipChapterShot();
      }
    };

    proto.skipChapterShot = function () {
      if(this.gameState==="CHAPTER_TRANSITION" && this._endChapterTitle) {
        this._endChapterTitle();return true;
      }
      const ps=this._prologueState;
      if(this.gameState==="PROLOGUE_CUTSCENE" && ps?.active){
        if(ps.phase==="enter"){
          ps.fadeAlpha=0;this.cameraX=PROLOGUE_META[ps.chapter].camX;
          if(this.player)this.player.x=ps.targetWalkX;
          this._launchPrologueChallengeDialogueAndQuiz();
        }else if(ps.phase==="boss_skill"){
          this._beginPrologueWakeupZoom(ps.chapter);
          this._prologueState.zoomTick=115;
          this._prologueState.fadeAlpha=0;
          this._finishPrologueWakeupMonologue();
        }else if(ps.phase==="wakeup_zoom"){
          ps.fadeAlpha=0;this._finishPrologueWakeupMonologue();
        }
        return true;
      }
      if(this.gameState!=="DIALOGUE" || this.cutsceneDirector?.status==="playing" ||
         !(ps?.active || this._storyBoss))return false;
      if(this._dialogueTypeState)this._dialogueTypeState.finished=true;
      if(this._endStoryTurns){
        this.dialogueLines=[]; this.dialogueIndex=0;
        document.getElementById("dialogue-box")?.classList.add("hidden");
        this._endStoryTurns();
      }else{
        this.dialogueIndex=Math.max(0,(this.dialogueLines?.length||1)-1);
        this.closeDialogue();
      }
      return true;
    };

    proto._showChapterTitleBanner = function(chapterNum,onDone) {
      const meta=PROLOGUE_META[chapterNum] || PROLOGUE_META[1];
      const overlay=typeof document!=="undefined" && document.getElementById("chapter-transition-overlay");
      if(!overlay){onDone?.();return;}
      this._endChapterTitle?.(true);
      const caption=(id,value)=>{const el=document.getElementById("chapter-transition-"+id);if(el)el.textContent=value;};
      caption("badge",meta.titleBadge);caption("title",meta.titleMain.split(" : ").at(-1));
      caption("subtitle",meta.titleSub.replace(/^[^ก-๙]*/,"").split(" (")[0]);caption("desc",meta.titleDesc);
      this.paintChapterTitle?.(chapterNum);
      this.gameState="CHAPTER_TRANSITION";
      overlay.classList.remove("hidden","fade-in","show-title");
      void overlay.offsetWidth;
      overlay.classList.add("fade-in");
      const skip=document.getElementById("hf-title-skip");
      const reveal=setTimeout(()=>{overlay.classList.add("show-title");this.sound?.playCorrect?.();},200);
      const timer=setTimeout(()=>finish(),3400);
      const finish=(cancel=false)=>{
        if(this._endChapterTitle!==finish)return;
        this._endChapterTitle=null;
        clearTimeout(reveal);clearTimeout(timer);
        if(skip)skip.onclick=null;
        overlay.classList.remove("show-title","fade-in");overlay.classList.add("hidden");
        if(!cancel)onDone?.();
      };
      this._endChapterTitle=finish;
      if(skip)skip.onclick=()=>finish();
    };

    proto.startChapterProloguePreTest = function (chapterNum) {
      const ch = Number(chapterNum) || 1;
      const meta = PROLOGUE_META[ch] || PROLOGUE_META[1];
      this._endChapterTitle?.(true);
      this._endStoryTurns=null;
      if(ch===4)this.prepareHomecoming?.();
      if (typeof this.cancelActiveCutscene === "function") this.cancelActiveCutscene();
      this.clearHeldInputs();
      this.isSubmittingQuizAnswer = false;
      this.isProloguePreTest = false;
      this.onDialogueEnd = null;
      this.dialogueLines = [];
      this.dialogueIndex = 0;

      if (typeof document !== "undefined") {
        [
          "hud-top", "hud-bottom-right", "admin-quick-bar", "modal-boss-test",
          "modal-boss-rematch", "boss-retreat-fade-overlay", "modal-story-journal",
          "modal-codex", "modal-settings", "modal-assessment-report", "chapter-transition-overlay",
          "customization-ui-overlay", "game-over-overlay", "dialogue-box", "modal-boss-quiz"
        ].forEach((id) => {
          const el = document.getElementById(id);
          if (el && el.classList) el.classList.add("hidden");
        });
      }

      this._prologueState = {
        active: true,
        chapter: ch,
        phase: "enter",
        fadeAlpha: 1,
        darkRoom: true,
        skillTimer: 0,
        skillMax: 130,
        zoomTick: 0,
        entryTick: 0,
        targetWalkX: meta.confrontX
      };
      this._cameraZoom = 1;
      this.bossDefeatAnim = 0;
      this.bossCastTimer = 0;
      this.bossHitTimer = 0;
      this.bossConfronted = false;

      this._closeMasteryChoice();
      if (typeof this.loadRoom === "function") {
        const visited = this.roomsDiscovered?.[meta.bossRoomId];
        this.loadRoom(meta.bossRoomId, meta.startWalkX);
        if (!visited && this.roomsDiscovered) delete this.roomsDiscovered[meta.bossRoomId];
      }
      if (!this.entities) this.entities = [];
      if (!this.entities.some((e) => e.id === meta.bossEntity.id)) {
        this.entities.push({ ...meta.bossEntity });
      }
      if (this.player) {
        this.player.facingRight = true;
        this.player.state = "walk";
      }
      this.cameraX = meta.camX;
      this.gameState = "PROLOGUE_CUTSCENE";
    };

    proto._launchPrologueChallengeDialogueAndQuiz = function () {
      const ps = this._prologueState;
      if (!ps) return;
      const meta = PROLOGUE_META[ps.chapter] || PROLOGUE_META[1];
      ps.phase = "dialogue";
      if (this.player) {
        this.player.state = "idle";
        this.player.vx = 0;
        this.player.dx = 0;
      }
      const heroName = this.player && this.player.name ? this.player.name : "ผู้กล้า";
      const intro = meta.challengeTurns(heroName);
      intro.push({
        speaker: "คู่มือผู้กล้า", icon: "📖",
        lines: ["นี่คือการวัดพื้นฐาน 10 ข้อ ลองตอบเท่าที่รู้ ตอบผิดก็เริ่มเรียนได้ตามปกติ ถ้าได้ 8 ข้อขึ้นไป เลือกเรียนให้ครบหรือข้ามบทได้"]
      });
      this.playMultiSpeakerDialogue(intro, () => {
        if (this.isDestroyed) return;
        ps.phase = "pretest_quiz";
        this.isProloguePreTest = true;
        this.prologueChapter = meta.chapter;
        this.bossRetryAttempt = 0;
        this.quizQuestionDurationSec = 20;
        if (typeof this[meta.battleMethod] === "function") {
          this[meta.battleMethod]();
        }
        if (typeof document !== "undefined") {
          const lbl = document.getElementById("boss-name-label");
          if (lbl) lbl.innerText = `⚔️ [Pre-Test ก่อนเริ่มบทที่ ${meta.chapter}] ${meta.bossName}`;
        }
      });
    };

    proto._beginPrologueWakeupZoom = function (chapterNum) {
      const meta = PROLOGUE_META[chapterNum] || PROLOGUE_META[1];
      const ps = this._prologueState || { active: true, chapter: chapterNum };
      this._prologueState = ps;
      ps.active = true;
      ps.phase = "wakeup_zoom";
      ps.darkRoom = false;
      ps.fadeAlpha = 1;
      ps.zoomTick = 0;
      this._cameraZoom = global.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? 1 : 1.85;
      this.bossCastTimer = 0;
      this.screenShake = 0;

      if (typeof this.loadRoom === "function") {
        this.loadRoom(meta.stage1Room, 180);
      }
      if (this.player) {
        this.player.facingRight = true;
        this.player.state = "idle";
        this.player.vx = 0;
        this.player.dx = 0;
      }
      this.gameState = "PROLOGUE_CUTSCENE";
    };

    proto._finishPrologueWakeupMonologue = function () {
      const ps = this._prologueState;
      if (!ps) return;
      const ch = ps.chapter;
      const meta = PROLOGUE_META[ch] || PROLOGUE_META[1];
      ps.phase = "monologue";
      this._cameraZoom = 1;

      const heroName = this.player && this.player.name ? this.player.name : "ผู้กล้า";
      this.playMultiSpeakerDialogue([{ speaker: heroName, icon: "🧑", lines: meta.wakeupHeroLines }], () => {
        if (this._prologueState) this._prologueState.active = false;
        this._cameraZoom = 1;
        this._showChapterTitleBanner(ch, () => {
          this.gameState = "PLAYING";
          if (typeof document !== "undefined") {
            ["hud-top", "hud-bottom-right"].forEach((id) => {
              const el = document.getElementById(id);
              if (el && el.classList) el.classList.remove("hidden");
            });
            const adminBar = document.getElementById("admin-quick-bar");
            if (adminBar && this.isPracticeSession()) adminBar.classList.remove("hidden");
          }
          if (ch === 1 && typeof this.updateCh1HudQuest === "function") this.updateCh1HudQuest();
          if (ch === 2 && typeof this.updateCh2HudQuest === "function") this.updateCh2HudQuest();
          if (typeof this.saveCurrentSlot === "function") this.saveCurrentSlot();
        });
      });
    };

    proto._closeMasteryChoice = function () {
      const modal = document.getElementById("modal-mastery");
      if (modal) {
        modal.classList.add("hidden");
        modal.onkeydown = null;
        for (const btn of modal.querySelectorAll("button")) btn.onclick = null;
      }
      this._masteryChoice = null;
    };

    proto.chooseMastery = function (skip) {
      const pending = this._masteryChoice;
      if (!pending) return;
      this._closeMasteryChoice();
      this._resolvePreTest(pending.ch, pending.score, skip === true);
    };

    proto._handleProloguePreTestResult = function (score) {
      const ch = Number(this.prologueChapter || (this._prologueState && this._prologueState.chapter) || 1);
      this.isProloguePreTest = false;
      this.isSubmittingQuizAnswer = false;

      if (typeof document !== "undefined") {
        const modal = document.getElementById("modal-boss-quiz");
        if (modal && modal.classList) modal.classList.add("hidden");
      }

      const stats = this._ensureAssessmentStats();
      stats.chapters[ch].preTest = score;
      stats.chapters[ch].prologueDone = true;
      this.isBossBattleMode = false;
      this.clearHeldInputs();
      const modal = document.getElementById("modal-mastery");
      if (score < 8 || !modal) return this._resolvePreTest(ch, score, false);

      this._masteryChoice = { ch, score };
      this.gameState = "MASTERY_CHOICE";
      const play = document.getElementById("mastery-play");
      const skip = document.getElementById("mastery-skip");
      document.getElementById("mastery-points").textContent = `บทที่ ${ch} · ${score}/10 คะแนน`;
      play.onclick = () => this.chooseMastery(false);
      skip.onclick = () => this.chooseMastery(true);
      modal.onkeydown = event => {
        event.stopPropagation();
        if (event.key === "Escape") this.chooseMastery(false);
        if (event.key === "Tab") {
          event.preventDefault();
          (event.target === play ? skip : play).focus();
        }
      };
      modal.classList.remove("hidden");
      play.focus();
    };

    proto._resolvePreTest = function (ch, score, skip) {
      const meta = PROLOGUE_META[ch];
      const stats = this._ensureAssessmentStats();
      if (!skip || score < 8) {
        stats.chapters[ch].skippedByMastery = false;
        if (typeof this.saveCurrentSlot === "function") this.saveCurrentSlot();
        if (score >= 8) {
          this._beginPrologueWakeupZoom(ch);
          return;
        }
        if (this.sound && typeof this.sound.playWrong === "function") this.sound.playWrong();
        if (this._prologueState) {
          this._prologueState.active = true;
          this._prologueState.phase = "dialogue";
        }
        this.playMultiSpeakerDialogue(
          [{ speaker: meta.bossName, icon: meta.bossIcon, lines: meta.skillCastLines }],
          () => {
            if (!this._prologueState) this._prologueState = { active: true, chapter: ch };
            this._prologueState.active = true;
            this._prologueState.phase = "boss_skill";
            this._prologueState.skillTimer = 130;
            this._prologueState.skillMax = 130;
            this._prologueState.fadeAlpha = 0;
            this.bossCastTimer = 130;
            this.screenShake = 28;
            this.gameState = "PROLOGUE_CUTSCENE";
            if (this.sound && typeof this.sound.playWrong === "function") this.sound.playWrong();
          }
        );
        return;
      }

      // Mastery is an explicit chapter clear, never a second measurement.
      const grade = score === 10 ? "S (สมบูรณ์แบบ)" : score >= 8 ? "A (ยอดเยี่ยม)" : "B (ผ่านเกณฑ์)";
      stats.chapters[ch].skippedByMastery = true;
      stats.chapters[ch].retrying = false;
      this.recordMasteryClear(ch, score, grade);

      this.minigamesCompleted = this.minigamesCompleted || {};
      for (let i = 1; i <= 10; i++) this.minigamesCompleted[`${meta.stagePrefix}${i}`] = true;
      if (ch === 1) {
        this.chapter2Unlocked = true;
      } else {
        this.minigamesCompleted[`${meta.stagePrefix}boss`] = true;
        if (ch === 2) this.chapter3Unlocked = true;
        if (ch === 3) this.chapter4Unlocked = true;
      }
      if (typeof this.saveCurrentSlot === "function") this.saveCurrentSlot();

      const scoreSaved = sendChapterScore(this, score, `โค่นบอสบทที่ ${ch} ตั้งแต่เปิดบท (${score}/10 - เกรด ${grade})`, meta.islandId);

      if (this.sound && typeof this.sound.playVictory === "function") this.sound.playVictory();
      this.bossDefeatAnim = 36;
      if (this._prologueState) {
        this._prologueState.active = true;
        this._prologueState.phase = "dialogue";
      }

      this.playMultiSpeakerDialogue(
        [{ speaker: meta.bossName, icon: meta.bossIcon, lines: meta.masteryPraiseLines(score, grade) }],
        () => {
          this.entities = (this.entities || []).filter((e) => e.id !== meta.bossEntity.id);
          if (this._prologueState) this._prologueState.active = false;
          if (ch < 4) {
            if (typeof this.showNotification === "function") {
              this.showNotification(`⚡ พิชิตบทที่ ${ch} ได้ตั้งแต่แรก! พุ่งเข้าสู่บทที่ ${ch + 1} ทันที!`, "#00f5d4");
            }
            this.startChapterProloguePreTest(ch + 1);
          } else {
            if (typeof document !== "undefined") {
              ["hud-top", "hud-bottom-right"].forEach((id) => {
                const el = document.getElementById(id);
                if (el && el.classList) el.classList.add("hidden");
              });
            }
            const credits=()=>{if (this.showEndCredits)this.showEndCredits(score,scoreSaved);else this.gameState="PLAYING";};
            if(this.startIslandRestoration)this.startIslandRestoration(4,credits);
            else credits();
          }
        }
      );
    };

    proto.finishQuizSession = function () {
      this._clearHintChoreography(true);
      const score = this.bossQuizScore || 0;
      this.lastBossMistakes = Array.isArray(this.currentBossMistakes) ? this.currentBossMistakes.slice() : [];
      if (typeof document !== "undefined") {
        const bar = document.getElementById("boss-lifelines-bar");
        if (bar && bar.classList) bar.classList.add("hidden");
        const hintBox = document.getElementById("boss-lifeline-hint-box");
        if (hintBox && hintBox.classList) {
          hintBox.classList.add("hidden");
          hintBox.classList.remove("hint-stage-center", "hint-stage-docked-bottom");
        }
        const comboBadge = document.getElementById("boss-combo-badge");
        if (comboBadge && comboBadge.classList) comboBadge.classList.add("hidden");
      }

      if (this.isBossBattleMode && this.isProloguePreTest) {
        this._handleProloguePreTestResult(score);
        return;
      }

      const ch = Number(this.activeBossChapter || 1);
      if (this.isBossBattleMode) {
        const row = this._ensureAssessmentStats().chapters[ch];
        row.postTest = Math.max(row.postTest ?? 0, score);
        row.postMeasured = true;
        row.bestRank = computeRank(row.postTest);
        row.skippedByMastery = false;
        if (score < 6) return origFinishQuizSession.apply(this, arguments);
        this.bossResetPending = null;
        row.retrying = false;
        this.saveCurrentSlot?.();
        if (Number.isFinite(row.preTest) && this.showNotification) {
          const gain = (row.postTest - row.preTest) * 10;
          this.showNotification(`📊 บท ${ch} ก่อนเรียน ${row.preTest}/10 → หลังเรียนสูงสุด ${row.postTest}/10 (${gain >= 0 ? "+" : ""}${gain} จุดเปอร์เซ็นต์)`, "#2dd4bf");
        }
        if (ch === 3 || ch === 4) {
          if (typeof document !== "undefined") {
            const modal = document.getElementById("modal-boss-quiz");
            if (modal && modal.classList) modal.classList.add("hidden");
          }
          const grade = score === 10 ? "S (สมบูรณ์แบบ)" : score >= 8 ? "A (ยอดเยี่ยม)" : "B (ผ่านเกณฑ์)";
          if (this.sound && typeof this.sound.playVictory === "function") this.sound.playVictory();
          const bossName = ch === 3 ? "🌪️ อสูรวัฏจักรวิปริต : ราชันย์พายุสามฤดู" : "👹 จอมมารแห่งความไม่รู้ : ราชันย์ศัตรูพืชล้างผลาญ";
          const bossIcon = ch === 3 ? "🌪️" : "👹";
          const winLines = ch === 3
            ? [
                `เจ้าตอบถูก ${score}/10 ข้อ ได้เกรด ${grade} แม้แต่พายุของข้าก็พรากน้ำที่เจ้ากักไว้ไปไม่ได้`,
                "ฟังสิ ระฆังหอคอยดังอีกครั้งแล้ว ทางไปเกาะศัตรูพืชเปิดอยู่… ไปเถอะ"
              ]
            : [
                `ตอบถูก ${score}/10 ข้อ ได้เกรด ${grade}… เจ้ามองเห็นแม้แต่แมลงตัวเล็ก ๆ ที่คอยช่วยสวนไว้`,
                "ข้าเคยคิดว่าเมื่อเสียงพายุเงียบลง ที่นี่จะไม่เหลือใคร",
                "แต่เจ้าลองฟังดูสิ… นั่นเสียงคนกำลังเรียกกันกลับบ้าน"
              ];
          if (typeof this.openDialogue === "function") {
            this.openDialogue(bossName, winLines, bossIcon);
          }
          this.onDialogueEnd = () => {
            if (ch === 3) this.triggerCh3BossVictory(score, grade);
            else this.triggerCh4BossVictory(score, grade);
          };
          this.bossRetryAttempt = 0;
          this.quizQuestionDurationSec = 20;
          return;
        }
      }

      return typeof origFinishQuizSession === "function" ? origFinishQuizSession.apply(this, arguments) : undefined;
    };

    proto.finishCustomizationAndPlay = function () {
      const res = typeof origFinishCustom === "function" ? origFinishCustom.apply(this, arguments) : undefined;
      this.cutscenesSeen = this.cutscenesSeen || {};
      this.cutscenesSeen.ch1_intro = true;
      const stats = this._ensureAssessmentStats();
      if (!stats.chapters[1].prologueDone) {
        this.startChapterProloguePreTest(1);
      }
      return res;
    };

    proto.startChapterTransition = function (chapterNum, targetStageId) {
      const ch = Number(chapterNum) || 2;
      if (this.currentSaveSlot && !this._judgeDemo && ch >= 2 && ch <= 4 && !this[`chapter${ch}Unlocked`]) {
        this.clearHeldInputs();
        if (this.player) {
          this.player.x = Math.min(this.player.x, (this.worldWidth || 1920) - (this.player.width || 36) - 90);
          this.player.vx = 0;
        }
        this.showNotification?.(`🔒 พิชิตบอสบทที่ ${ch - 1} ก่อนเดินทางต่อ`, "#fcd34d");
        return;
      }
      const stage1Map = { 2: "ch2_stage_1", 3: "ch3_stage_1", 4: "ch4_stage_1" };
      const stats = this._ensureAssessmentStats();
      if (
        !this._bypassPrologueIntercept &&
        ch >= 2 &&
        ch <= 4 &&
        (!targetStageId || targetStageId === stage1Map[ch]) &&
        !stats.chapters[ch].prologueDone
      ) {
        this.startChapterProloguePreTest(ch);
        return;
      }
      if(this.gameState==="CHAPTER_TRANSITION")return;
      if (stage1Map[ch] && document.getElementById("chapter-transition-overlay")) {
        document.getElementById("modal-story-journal")?.classList.add("hidden");
        document.getElementById("game-over-overlay")?.classList.add("hidden");
        this._showChapterTitleBanner(ch,()=>{
          this.gameState="PLAYING";this.loadRoom(targetStageId||stage1Map[ch],80);this.saveCurrentSlot?.();
        });
        return;
      }
      return typeof origStartChapterTransition === "function" ? origStartChapterTransition.apply(this, arguments) : undefined;
    };

    /* ------------------------------------------------------------------ *
     * 6. GAME LOOP HOOKS (PROLOGUE WALK, BOSS SKILL, CAMERA ZOOM, COMBAT FX)
     * ------------------------------------------------------------------ */
    proto._tickBossCombatFx = function () {
      if ((this._hitStopFrames || 0) > 0) this._hitStopFrames--;
      if (!Array.isArray(this._bossCombatFx) || this._bossCombatFx.length === 0) return;
      this._bossCombatFx = this._bossCombatFx.filter((fx) => {
        fx.life--;
        if (fx.kind === "dmg") fx.y += fx.vy || -1.2;
        return fx.life > 0;
      });
    };

    proto._tickPrologueDirector = function () {
      const ps = this._prologueState;
      if (!ps || !ps.active) return false;
      const meta = PROLOGUE_META[ps.chapter] || PROLOGUE_META[1];
      if (this.keys) Object.keys(this.keys).forEach((k) => { this.keys[k] = false; });

      if (ps.phase === "enter") {
        const reduced=global.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
        const t=Math.min(1,++ps.entryTick/95);
        this.cameraX=meta.camX-(reduced?0:Math.round(155*(1-t)**3));
        ps.fadeAlpha = reduced?0:Math.max(0,1-ps.entryTick/31);
        if(this.player && reduced)this.player.x=ps.targetWalkX;
        if (this.player) {
          if (this.player.x < ps.targetWalkX) {
            this.player.state = "walk";
            this.player.facingRight = true;
            this.player.x = Math.min(ps.targetWalkX, this.player.x + 3.2);
            this.player.frameCount = (this.player.frameCount || 0) + 1;
          } else {
            this.player.state = "idle";
          }
          if ((reduced || t===1) && ps.fadeAlpha <= 0 && this.player.x >= ps.targetWalkX) {
            this._launchPrologueChallengeDialogueAndQuiz();
          }
        }
        return true;
      }

      if (ps.phase === "boss_skill") {
        ps.skillTimer = Math.max(0, ps.skillTimer - 1);
        this.bossCastTimer = Math.max(2, ps.skillTimer);
        this.screenShake = global.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? 0 : ps.skillTimer > 35 ? 4 : 1;
        if (this.player) {
          if (ps.skillTimer === 85) {
            this.player.x = Math.max(80, this.player.x - 42);
            if (typeof this.spawnParticles === "function") {
              this.spawnParticles(this.player.x - (this.cameraX || 0) + 16, this.player.y + 18, meta.skillColor);
              this.spawnParticles(this.player.x - (this.cameraX || 0) + 16, this.player.y + 28, meta.skillAccent);
            }
          }
          this.player.state = "hit";
          this.player.frameCount = (this.player.frameCount || 0) + 1;
        }
        if (ps.skillTimer <= 35) {
          ps.fadeAlpha = Math.min(1, (35 - ps.skillTimer) / 35);
        }
        if (ps.skillTimer <= 0) {
          this._beginPrologueWakeupZoom(ps.chapter);
        }
        return true;
      }

      if (ps.phase === "wakeup_zoom") {
        ps.zoomTick = (ps.zoomTick || 0) + 1;
        if (ps.zoomTick <= 45) {
          ps.fadeAlpha = Math.max(0, 1 - ps.zoomTick / 45);
          this._cameraZoom = global.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? 1 : 1.85;
        } else {
          ps.fadeAlpha = 0;
          const zoomProgress = Math.min(1, (ps.zoomTick - 45) / 70);
          const eased = 1 - Math.pow(1 - zoomProgress, 3);
          this._cameraZoom = global.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? 1 : 1.85 - 0.85 * eased;
          if (zoomProgress >= 1) {
            this._cameraZoom = 1;
            this._finishPrologueWakeupMonologue();
          }
        }
        if (this.player) {
          this.player.state = "idle";
          this.player.frameCount = (this.player.frameCount || 0) + 1;
        }
        return true;
      }

      return false;
    };

    proto._tickAmbientWorld = function (opts) {
      if (this.gameState === "MAIN_MENU" || this.gameState === "CHAR_CUSTOMIZE") return;
      if (opts && opts.tickBaseLoop) {
        this.mapAnimTimer = (this.mapAnimTimer || 0) + 0.05;
        if ((this.notificationTimer || 0) > 0) {
          this.notificationTimer--;
          if (this.notificationTimer <= 0) this.notification = null;
        }
        if (Array.isArray(this.particles)) {
          for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life--;
            if (p.life <= 0) this.particles.splice(i, 1);
          }
        }
      }
      if (opts && opts.tickWeather) {
        if (typeof this.updateWeatherSystem === "function") this.updateWeatherSystem();
        if ((this.bossHitTimer || 0) > 0) this.bossHitTimer--;
        const isCutsceneSkill =
          (this.cutsceneDirector && this.cutsceneDirector.status === "playing") ||
          (this._prologueState && this._prologueState.active && this._prologueState.phase === "boss_skill");
        if ((this.bossCastTimer || 0) > 0 && !isCutsceneSkill) {
          this.bossCastTimer--;
        }
        if ((this.screenShake || 0) > 0) this.screenShake--;
      }
      if (opts && opts.tickIdleFrame && this.player) {
        this.player.frameCount = (this.player.frameCount || 0) + 1;
      }
    };

    proto.update = function () {
      if (!this._pack14UiBound && typeof this.initReliabilityHandlers === "function") {
        this.initReliabilityHandlers();
      }
      this._tickBossCombatFx();
      const inWorld = this.gameState !== "MAIN_MENU" && this.gameState !== "CHAR_CUSTOMIZE";

      if ((this._hitStopFrames || 0) > 0 && this.gameState === "BOSS_QUIZ") {
        if (inWorld) this._tickAmbientWorld({ tickBaseLoop: true, tickWeather: true, tickIdleFrame: true });
        return;
      }
      if (this._prologueState && this._prologueState.active && this.gameState === "PROLOGUE_CUTSCENE") {
        const prevFC = this.player ? (this.player.frameCount || 0) : 0;
        this._tickPrologueDirector();
        const fcMoved = this.player ? (this.player.frameCount || 0) !== prevFC : true;
        this._tickAmbientWorld({ tickBaseLoop: true, tickWeather: true, tickIdleFrame: !fcMoved });
        return;
      }

      const prevMapAnim = this.mapAnimTimer || 0;
      const prevFC = this.player ? (this.player.frameCount || 0) : 0;
      const firstParticle =
        Array.isArray(this.weatherParticles) && this.weatherParticles.length > 0
          ? this.weatherParticles[0]
          : null;
      const prevP0X = firstParticle ? firstParticle.x : null;
      const prevP0Y = firstParticle ? firstParticle.y : null;
      const prevP0Ph = firstParticle ? firstParticle.phase : null;

      const res = typeof origUpdate === "function" ? origUpdate.apply(this, arguments) : undefined;

      if (this.gameState !== "MAIN_MENU" && this.gameState !== "CHAR_CUSTOMIZE") {
        const mainTopRan = Math.abs((this.mapAnimTimer || 0) - prevMapAnim) > 1e-6;
        const curP0 =
          Array.isArray(this.weatherParticles) && this.weatherParticles.length > 0
            ? this.weatherParticles[0]
            : null;
        const weatherMoved = firstParticle && curP0
          ? curP0.x !== prevP0X || curP0.y !== prevP0Y || curP0.phase !== prevP0Ph
          : this.gameState === "PLAYING" && mainTopRan;
        const fcMoved = this.player ? (this.player.frameCount || 0) !== prevFC : false;

        this._tickAmbientWorld({
          tickBaseLoop: !mainTopRan,
          tickWeather: !weatherMoved,
          tickIdleFrame: !fcMoved
        });
      }
      return res;
    };

    proto._getEffectiveCameraTransform = function () {
      const prolZoom = Number(this._cameraZoom || 1);
      const blockedForUserZoom = ["MAIN_MENU", "CHAR_NAMING", "CHAR_CUSTOMIZE", "CUSTOMIZING", "MAP", "BOSS_QUIZ"].includes(this.gameState);
      const userTarget = blockedForUserZoom ? 1.0 : Number(this._userCameraZoomTarget || 1.0);
      let cur = this._userCameraZoomCurrent !== undefined ? Number(this._userCameraZoomCurrent) : userTarget;
      cur += (userTarget - cur) * 0.18;
      if (Math.abs(userTarget - cur) < 0.004) cur = userTarget;
      this._userCameraZoomCurrent = cur;

      const zoom = Math.max(prolZoom, cur || 1.0);
      if (zoom <= 1.004 || !this.player) {
        return { active: false, zoom: 1, focusX: 480, focusY: 270 };
      }

      const rawX = (this.player.x || 0) - (this.cameraX || 0) + (this.player.width || 32) / 2;
      const rawY = (this.player.y || 392) + (this.player.height || 48) * 0.35;
      const halfW = 480 / zoom;
      const halfH = 270 / zoom;
      const focusX = Math.max(halfW, Math.min(960 - halfW, rawX));
      const focusY = Math.max(halfH, Math.min(540 - halfH, rawY));
      return { active: true, zoom, focusX, focusY };
    };

    // Keep a small pool of visible labels. Project in logical coordinates once,
    // including camera zoom, instead of reparsing the whole tag container per frame.
    proto.updateFloatingTags = function () {
      const root = document.getElementById("floating-tags-container");
      if (!root) return;
      const visible = this.gameState === "PLAYING";
      if (root.hidden === visible) root.hidden = !visible;
      if (!visible) return;

      const cam = this._lastCamTransform;
      const zoom = cam?.active ? cam.zoom : 1;
      const ox = cam?.active ? 480 - cam.focusX * zoom : 0;
      const oy = cam?.active ? 270 - cam.focusY * zoom : 0;
      const pool = this._floatingLabels || (this._floatingLabels = []);
      let used = 0;
      const label = (kind, text, x, y, complete = false) => {
        let row = pool[used++];
        if (!row) {
          const el = document.createElement("div");
          row = { el };
          pool.push(row);
          root.appendChild(el);
        }
        const el = row.el;
        if (el.hidden) el.hidden = false;
        if (row.kind !== kind) {
          row.kind = kind;
          el.className = "floating-nametag tag-" + kind;
        }
        if (row.text !== text || row.complete !== complete) {
          row.text = text;
          row.complete = complete;
          el.textContent = text;
          if (complete) {
            const badge = document.createElement("span");
            badge.style.cssText = "color:#52b788;font-weight:bold";
            badge.textContent = " ✅ ผ่านแล้ว";
            el.appendChild(badge);
          }
        }
        const left = Math.round((ox + x * zoom) * 10000 / 960);
        const top = Math.round((oy + y * zoom) * 10000 / 540);
        if (left !== row.left) { row.left = left; el.style.left = left / 100 + "%"; }
        if (top !== row.top) { row.top = top; el.style.top = top / 100 + "%"; }
      };

      const cameraX = this.cameraX || 0;
      const heroX = this.player.x + this.player.width / 2 - cameraX;
      label("hero", "👑 " + (this.player.name || "ผู้กล้า"), heroX, this.player.y - 12);
      const done = this.minigamesCompleted || {};
      for (const ent of this.entities || []) {
        const rx = ent.x - cameraX;
        if (rx < -80 || rx > 1040) continue;
        const x = rx + ent.width / 2;
        if (ent.type === "npc") label("npc", ent.name, x, ent.y - 20);
        else if (ent.type === "altar") label("altar", (ent.icon || "🌱") + " " + ent.name, x, ent.y - 40);
        else if (ent.type === "portal") {
          const boss = ent.id === "portal_boss";
          let lock = "";
          if (ent.reqMinigame && !done[ent.reqMinigame]) lock = " 🔒 [ต้องผ่านมินิเกม]";
          else if (boss) {
            let missing = 0;
            for (let i = 1; i <= 10; i++) if (!done["ch1_" + i]) missing++;
            if (missing) lock = ` 🔒 [บอสสะกด: ขาดอีก ${missing} ด่าน]`;
          }
          label(lock ? "portal-locked" : boss ? "boss-portal" : "portal", ent.name + lock, x, ent.y - 40);
        } else if (ent.type?.startsWith("minigame")) {
          const complete = !!done[ent.type.slice(9)];
          label("minigame", (ent.icon || "🌱") + " " + ent.name, x, ent.y - (complete ? 75 : 40), complete);
        }
        if (Math.abs(heroX - x) < 65) label("prompt", "💬 กด [E]", x, ent.y - 48);
      }
      for (; used < pool.length; used++) {
        if (!pool[used].el.hidden) pool[used].el.hidden = true;
      }
    };

    proto.draw = function () {
      const ctx = this.ctx;
      const ps = this._prologueState;
      this.syncStoryFrame();
      const cam = this._getEffectiveCameraTransform();
      this._lastCamTransform = cam;
      // Raise the playing field while the dialogue occupies the bottom third.
      const talking = this.gameState === "DIALOGUE" && this._storyFrame;
      const steady = global.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      const aim=talking ? 72 : 0;
      this._storyLift=(!this._storyFrame||steady) ? aim :
        (this._storyLift||0)+(aim-(this._storyLift||0))*.18;
      const lift=Math.round(this._storyLift);
      if(ctx && lift){
        ctx.save();ctx.fillStyle="#0c1226";ctx.fillRect(0,540-lift,960,lift);
        ctx.translate(0,-lift);
      }

      if (ctx && cam.active && this.player) {
        ctx.clearRect(0, 0, 960, 540);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(480, 270);
        ctx.scale(cam.zoom, cam.zoom);
        ctx.translate(-cam.focusX, -cam.focusY);
        origDraw.apply(this, arguments);
        ctx.restore();
      } else if (typeof origDraw === "function") {
        origDraw.apply(this, arguments);
      }

      if (!ctx) return;
      if(lift)ctx.restore();

      // Dark atmospheric tint inside Prologue Challenge Boss Room
      if (ps && ps.active && ps.darkRoom && ps.phase !== "wakeup_zoom") {
        ctx.save();
        ctx.fillStyle = "rgba(3, 5, 14, 0.19)";
        ctx.fillRect(0, 0, 960, 540);
        ctx.restore();
      }

      // Boss Ultimate Skill Cutscene VFX
      if (ps && ps.active && ps.phase === "boss_skill") {
        const meta = PROLOGUE_META[ps.chapter] || PROLOGUE_META[1];
        const p = 1 - (ps.skillTimer || 0) / (ps.skillMax || 130);
        const hx = this.player ? this.player.x - (this.cameraX || 0) + 16 : 260;
        const hy = this.player ? this.player.y + 24 : 400;
        ctx.save();
        const calm=global.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
        const hue=meta.skillAccent;
        const square=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);};
        const source=this.entities?.find(n=>n.id===meta.bossEntity.id) || meta.bossEntity;
        const bx=source.x-this.cameraX+source.width/2, by=source.y+source.height*.48;
        const reach=calm?1:Math.min(1,p*3);
        for(let i=0;i<60;i++){
          const u=i/59, angle=u*Math.PI*5+(calm?0:p*15);
          const x=bx+(hx-bx)*u*reach;
          const y=by+(hy-by)*u*reach-100*Math.sin(u*reach*Math.PI);
          const r=15+u*14;
          if(ps.chapter===1){
            if(i%5===0){
              square(x,y,13,16,hue);square(x+2,y+2,9,12,"#ffe0a8");
              square(x+4,y+5,5,2,meta.skillColor);square(x+4,y+9,4,2,meta.skillColor);
            }
          }else if(ps.chapter===2){
            square(x,y+Math.sin(angle)*r,14,10,"#32775e");
            if(i%4===0)square(x,y+Math.sin(angle)*r-6,7,15,hue);
          }else if(ps.chapter===3){
            for(const side of [-1,1])square(x,y+side*Math.sin(angle)*r,10,6,side<0?"#b6f7ff":"#ffb958");
          }else if(i%2===0){
            const v=y+Math.sin(angle)*r;
            square(x,v,9,11,"#291631");square(x-4,v-3,6,7,hue);square(x+7,v-3,6,7,hue);
          }
        }
        if(!calm)for(let j=0;j<24;j++){
          const angle=j*Math.PI/12+2*p;
          const r=18+Math.max(0,p-.32)*220;
          square(hx+Math.cos(angle)*r,hy+Math.sin(angle)*r,5,5,j%2?hue:"#fff2ab");
        }
        ctx.restore();
      }

      // Black Fade Curtain (unzoomed screen coordinates)
      if (ps && ps.active && (ps.fadeAlpha || 0) > 0.01) {
        ctx.save();
        ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(1, Math.max(0, ps.fadeAlpha))})`;
        ctx.fillRect(0, 0, 960, 540);
        ctx.restore();
      }

      // Pack 1 Combat Juice FX (Slash + Floating Damage Numbers)
      if (Array.isArray(this._bossCombatFx) && this._bossCombatFx.length > 0) {
        ctx.save();
        this._bossCombatFx.forEach((fx) => {
          const alpha = Math.max(0, fx.life / (fx.maxLife || 24));
          ctx.globalAlpha = alpha;
          if (fx.kind === "slash") {
            ctx.strokeStyle = fx.color || "#fde047";
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.moveTo(fx.x - 65, fx.y + 55);
            ctx.lineTo(fx.x + 65, fx.y - 55);
            ctx.stroke();
          } else if (fx.kind === "dmg") {
            ctx.font = "bold 20px 'Prompt', sans-serif";
            ctx.fillStyle = fx.color || "#4ade80";
            ctx.textAlign = "center";
            ctx.fillText(fx.text, fx.x, fx.y);
          }
        });
        ctx.restore();
      }
    };

    /* ------------------------------------------------------------------ *
     * 7. ASSESSMENT REPORT MODAL, PROLOGUE TEST BUTTONS, [P] VIEW & [L] ZOOM
     * ------------------------------------------------------------------ */
    proto._showQuickModeToast = function (text) {
      if (this._hudViewToastTimer) {
        clearTimeout(this._hudViewToastTimer);
        this._hudViewToastTimer = null;
      }
      if (typeof document === "undefined") return;
      const toast = document.getElementById("hud-view-mode-toast");
      if (!toast) return;
      toast.innerText = text;
      if (toast.classList) {
        toast.classList.remove("hidden");
        toast.classList.add("is-visible");
      }
      if (typeof setTimeout === "function") {
        this._hudViewToastTimer = setTimeout(() => {
          this._hudViewToastTimer = null;
          if (toast.classList) {
            toast.classList.remove("is-visible");
            toast.classList.add("hidden");
          }
        }, 1450);
      }
    };

    proto.setHudViewMode = function (mode, opts) {
      const next = ((Number(mode) || 0) % 3 + 3) % 3;
      this.hudViewMode = next;
      if (this._hudViewToastTimer) {
        clearTimeout(this._hudViewToastTimer);
        this._hudViewToastTimer = null;
      }
      if (typeof document !== "undefined") {
        const body = document.body;
        if (body && body.classList && typeof body.classList.toggle === "function") {
          body.classList.toggle("hud-view-hidden", next === 1);
          body.classList.toggle("hud-view-cinematic", next === 2);
        }
        const toast = document.getElementById("hud-view-mode-toast");
        if (opts && opts.silent) {
          if (toast && toast.classList) {
            toast.classList.remove("is-visible");
            toast.classList.add("hidden");
          }
        } else {
          const labels = [
            "🖥️ มุมมองปกติ: แสดงเมนูรอบจอ [กด P เพื่อซ่อน]",
            "👁️ ซ่อนเมนูรอบจอแล้ว [กด P อีกครั้ง → โหมดภาพยนตร์]",
            "🎬 โหมดภาพยนตร์ (ขอบดำบน-ล่าง) [กด P อีกครั้ง → ปกติ]"
          ];
          this._showQuickModeToast(labels[next] || labels[0]);
        }
      }
      return next;
    };

    proto.cycleHudViewMode = function () {
      const next = ((this.hudViewMode || 0) + 1) % 3;
      if (this.sound && typeof this.sound.playShoot === "function") this.sound.playShoot();
      return this.setHudViewMode(next, { silent: false });
    };

    proto.setCameraZoomMode = function (modeIdx, opts) {
      const next = ((Number(modeIdx) || 0) % 3 + 3) % 3;
      this.userCameraZoomMode = next;
      const target = USER_CAMERA_ZOOM_LEVELS[next] || 1.0;
      this._userCameraZoomTarget = target;
      if ((opts && opts.instant) || this._userCameraZoomCurrent === undefined) {
        this._userCameraZoomCurrent = target;
      }
      if (typeof document !== "undefined") {
        const btn = document.getElementById("btn-toggle-camera-zoom");
        if (btn) {
          const btnLabels = ["🔍 กล้อง [L]", "🔍 กล้อง 1.3x [L]", "🎥 กล้อง 1.6x [L]"];
          btn.innerText = btnLabels[next] || btnLabels[0];
        }
        if (!(opts && opts.silent)) {
          const labels = [
            "🖼️ มุมกล้องปกติ (1.0x) [กด L เพื่อซูมจับตัวละคร]",
            "🔍 ซูมเข้าเล็กน้อย (1.3x) — จับตัวละคร [กด L อีกครั้ง → ซูมใกล้]",
            "🎥 ซูมใกล้ตัวละคร (1.6x) [กด L อีกครั้ง → มุมกล้องปกติ]"
          ];
          this._showQuickModeToast(labels[next] || labels[0]);
        }
      }
      return next;
    };

    proto.cycleCameraZoomMode = function () {
      const next = ((this.userCameraZoomMode || 0) + 1) % 3;
      if (this.sound && typeof this.sound.playShoot === "function") this.sound.playShoot();
      return this.setCameraZoomMode(next, { silent: false });
    };
    proto.renderAssessmentReport = function () {
      if (typeof document === "undefined") return;
      const body = document.getElementById("assessment-report-body");
      if (!body) return;
      const stats = this._ensureAssessmentStats();
      const chNames = {
        1: "บทที่ 1 : เกาะการเกษตร",
        2: "บทที่ 2 : เกาะพืชพรรณ",
        3: "บทที่ 3 : เกาะฤดูกาล",
        4: "บทที่ 4 : เกาะแห่งศัตรูพืช"
      };
      const rows = [1, 2, 3, 4].map((c) => {
        const s = stats.chapters[c];
        const preTxt = s.preTest !== null ? `${s.preTest}/10 (${s.preTest * 10}%)` : "ยังไม่ทดสอบ";
        const postTxt = s.postTest !== null ? `${s.postTest}/10 (${s.postTest * 10}%)` : (s.skippedByMastery ? "ข้ามบท" : "ยังไม่ได้ทดสอบ");
        let gainTxt = "-";
        if (s.preTest !== null && s.postTest !== null) {
          const g = (s.postTest - s.preTest) * 10;
          gainTxt = `<span class="${g >= 0 ? "assessment-gain-pos" : ""}">${g >= 0 ? "+" : ""}${g} จุดเปอร์เซ็นต์</span>`;
        }
        const statusTxt = s.skippedByMastery ? "⚡ ผ่านตั้งแต่ Pre-Test" : (s.bestRank ? `🏆 แรงก์ ${s.bestRank}` : "กำลังผจญภัย");
        return `<tr><td>${chNames[c]}</td><td>${preTxt}</td><td>${postTxt}</td><td>${gainTxt}</td><td>${statusTxt}</td></tr>`;
      }).join("");

      body.innerHTML =
        `<p style="margin:0 0 10px 0;font-size:13.5px;color:#cbd5e1;">เปรียบเทียบคะแนน <b>Pre-Test (ท้าบอสก่อนเริ่มบท)</b> กับ <b>Post-Test (คะแนนบอสหลังเรียนสูงสุด)</b> เพื่อวัดผลสัมฤทธิ์ทางการเรียนจริง:</p>` +
        `<table class="assessment-table"><thead><tr><th>บทเรียน</th><th>ก่อนเรียน (Pre-Test)</th><th>หลังเรียน (Post-Test)</th><th>พัฒนาการ</th><th>สถานะ</th></tr></thead><tbody>${rows}</tbody></table>`;
    };

    proto.toggleAssessmentModal = function (forceShow) {
      if (typeof document === "undefined") return;
      const modal = document.getElementById("modal-assessment-report");
      if (!modal || !modal.classList) return;
      const show = typeof forceShow === "boolean" ? forceShow : modal.classList.contains("hidden");
      if (show) {
        this.clearHeldInputs();
        this.renderAssessmentReport();
        modal.classList.remove("hidden");
        if (this.sound && typeof this.sound.playCoin === "function") this.sound.playCoin();
      } else {
        modal.classList.add("hidden");
        if (this.sound && typeof this.sound.playShoot === "function") this.sound.playShoot();
      }
    };

    proto.initReliabilityHandlers = function () {
      if (typeof origInitReliability === "function") origInitReliability.apply(this, arguments);
      if (this._pack14UiBound || typeof document === "undefined") return;
      this._pack14UiBound = true;
      this._pack14Listeners = [];
      const addL = (el, ev, fn) => {
        if (!el || typeof el.addEventListener !== "function") return;
        el.addEventListener(ev, fn);
        this._pack14Listeners.push({ el, ev, fn });
      };

      addL(document.getElementById("btn-lifeline-5050"), "click", () => this.useBossLifeline5050());
      addL(document.getElementById("btn-lifeline-hint"), "click", () => this.useBossLifelineHint());
      const advanceHintEarly = () => {
        if (this._hintPhase === "center") this._startHintGlideToBottom();
        else if (this._hintPhase === "gliding") this._finishHintDockAndResume();
      };
      addL(document.getElementById("boss-lifeline-hint-box"), "click", advanceHintEarly);
      addL(document.getElementById("boss-hint-spotlight"), "click", advanceHintEarly);
      addL(document.getElementById("btn-open-assessment"), "click", () => this.toggleAssessmentModal(true));
      addL(document.getElementById("btn-close-assessment"), "click", () => this.toggleAssessmentModal(false));
      addL(document.getElementById("btn-close-assessment-bottom"), "click", () => this.toggleAssessmentModal(false));
      addL(document.getElementById("btn-toggle-view-mode"), "click", () => this.cycleHudViewMode());
      addL(document.getElementById("btn-toggle-camera-zoom"), "click", () => this.cycleCameraZoomMode());

      const bossModal = document.getElementById("modal-boss-test");
      if (bossModal && typeof bossModal.querySelectorAll === "function") {
        bossModal.querySelectorAll("[data-prologue-test]").forEach((btn) => {
          addL(btn, "click", () => {
            const ch = parseInt(btn.getAttribute("data-prologue-test"), 10);
            this.startChapterProloguePreTest(ch);
          });
        });
      }

      if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
        this._onPack14Keydown = (e) => {
          if (!e) return;
          if (e.code === "KeyP" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
            const ae = typeof document !== "undefined" ? document.activeElement : null;
            const tag = ae && ae.tagName ? String(ae.tagName).toUpperCase() : "";
            const isEditable = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || Boolean(ae && ae.isContentEditable);
            const blockedState = ["MAIN_MENU", "CHAR_NAMING", "CHAR_CUSTOMIZE", "CUSTOMIZING"].includes(this.gameState);
            if (!isEditable && !blockedState) {
              if (typeof e.preventDefault === "function") e.preventDefault();
              this.cycleHudViewMode();
              return;
            }
          }
          if (e.code === "KeyL" && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
            const ae = typeof document !== "undefined" ? document.activeElement : null;
            const tag = ae && ae.tagName ? String(ae.tagName).toUpperCase() : "";
            const isEditable = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || Boolean(ae && ae.isContentEditable);
            const blockedState = ["MAIN_MENU", "CHAR_NAMING", "CHAR_CUSTOMIZE", "CUSTOMIZING"].includes(this.gameState);
            if (!isEditable && !blockedState) {
              if (typeof e.preventDefault === "function") e.preventDefault();
              this.cycleCameraZoomMode();
              return;
            }
          }
          if (e.code === "Escape" && !e.repeat && this.skipChapterShot()) {
            e.preventDefault(); e.stopImmediatePropagation(); return;
          }
          if (e.code === "Escape") {
            const am = document.getElementById("modal-assessment-report");
            if (am && am.classList && !am.classList.contains("hidden")) {
              if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
              this.toggleAssessmentModal(false);
            }
          }
          if (this.gameState === "PROLOGUE_CUTSCENE" && ["KeyB", "KeyM", "KeyJ", "KeyO", "F2", "Escape"].includes(e.code)) {
            if (typeof e.preventDefault === "function") e.preventDefault();
            if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
          }
        };
        window.addEventListener("keydown", this._onPack14Keydown, true);
      }
    };

    /* ------------------------------------------------------------------ *
     * 8. SAVE / LOAD / RESET / CLEANUP COMPATIBILITY
     * ------------------------------------------------------------------ */
    proto.resetGameProgressState = function () {
      const res = typeof origResetProgress === "function" ? origResetProgress.apply(this, arguments) : undefined;
      this.assessmentStats = makeDefaultAssessment();
      this._prologueState = null;
      this._cameraZoom = 1;
      this.setCameraZoomMode(0, { silent: true, instant: true });
      this.isProloguePreTest = false;
      this.chapter4Unlocked = false;
      if (this.minigamesCompleted) this.minigamesCompleted.ch3_boss = false;
      this._resetBossCombatState();
      return res;
    };

    proto.saveCurrentSlot = function () {
      const res = typeof origSaveSlot === "function" ? origSaveSlot.apply(this, arguments) : undefined;
      if (this.currentSaveSlot && typeof localStorage !== "undefined") {
        try {
          const key = this.getSaveSlotKey(this.currentSaveSlot);
          const raw = localStorage.getItem(key);
          if (raw) {
            const parsed = JSON.parse(raw);
            parsed.assessmentStats = this._ensureAssessmentStats();
            parsed.chapter4Unlocked = Boolean(this.chapter4Unlocked);
            localStorage.setItem(key, JSON.stringify(parsed));
          }
        } catch (e) {}
      }
      return res;
    };

    proto.continueGameInSlot = function (slotId) {
      const preData = typeof this.getSlotData === "function" ? this.getSlotData(slotId) : null;
      const res = typeof origContinueSlot === "function" ? origContinueSlot.apply(this, arguments) : undefined;
      this.bossResetPending = preData?.bossResetPending || null;
      if (preData && preData.assessmentStats && preData.assessmentStats.chapters) {
        this.assessmentStats = preData.assessmentStats;
        this._ensureAssessmentStats();
      } else {
        this.assessmentStats = makeDefaultAssessment();
      }
      this.chapter4Unlocked = Boolean(preData && preData.chapter4Unlocked);
      if (preData && preData.minigamesCompleted && preData.minigamesCompleted.ch3_boss === true) {
        this.minigamesCompleted = this.minigamesCompleted || {};
        this.minigamesCompleted.ch3_boss = true;
      }
      return res;
    };

    proto.returnToMainMenu = function () {
      this._prologueState = null;
      this._cameraZoom = 1;
      this.isProloguePreTest = false;
      this._resetBossCombatState();
      this.setHudViewMode(0, { silent: true });
      this.setCameraZoomMode(0, { silent: true, instant: true });
      if (typeof document !== "undefined") {
        const am = document.getElementById("modal-assessment-report");
        if (am && am.classList) am.classList.add("hidden");
      }
      return typeof origReturnToMenu === "function" ? origReturnToMenu.apply(this, arguments) : undefined;
    };

    proto.destroy = function () {
      for (const row of this._floatingLabels || []) row.el.remove();
      this._floatingLabels = null;
      this._clearHintChoreography(true);
      this.setHudViewMode(0, { silent: true });
      this.setCameraZoomMode(0, { silent: true, instant: true });
      this._prologueState = null;
      this._cameraZoom = 1;
      this._bossCombatFx = [];
      if (Array.isArray(this._pack14Listeners)) {
        this._pack14Listeners.forEach(({ el, ev, fn }) => {
          if (el && typeof el.removeEventListener === "function") el.removeEventListener(ev, fn);
        });
        this._pack14Listeners = [];
      }
      this._pack14UiBound = false;
      if (this._onPack14Keydown && typeof window !== "undefined" && typeof window.removeEventListener === "function") {
        window.removeEventListener("keydown", this._onPack14Keydown, true);
        this._onPack14Keydown = null;
      }
      if (typeof origDestroy === "function") return origDestroy.apply(this, arguments);
    };

    Engine.CH3_BOSS_QUESTIONS = CH3_BOSS_QUESTIONS;
    Engine.CH4_BOSS_QUESTIONS = CH4_BOSS_QUESTIONS;
    Engine.PROLOGUE_META = PROLOGUE_META;

    if (global.gameEngine && global.gameEngine instanceof Engine) {
      global.gameEngine._ensureAssessmentStats();
      global.gameEngine.initReliabilityHandlers();
    }
    global.__HF_PROLOGUE_PACK_APPLIED__ = true;
  }

  (function wait() {
    if (global.TerraQuestSuperEngine && global.TerraQuestSuperEngine.prototype && global.__HF_RELIABILITY_APPLIED__) {
      applyPack1AndPack4(global.TerraQuestSuperEngine);
    } else if (typeof setTimeout === "function") {
      setTimeout(wait, 20);
    }
  })();
})(typeof window !== "undefined" ? window : globalThis);
