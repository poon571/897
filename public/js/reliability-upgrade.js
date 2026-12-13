/* ==============================================================================
   HARVEST FRONTIER — PHASE 5: INPUT, MODAL, QUIZ DEADLINE & CLEANUP (v2.7.5)
   - Dynamic wall-clock boss quiz timer (20s normal / 5s rematch) + race guard
   - Universal no-escape chapter reset on boss defeat + black-fade retreat sequence
   - KeyE rapid-input debounce, held-key reset, & visibilitychange recovery
   ============================================================================== */
(function (global) {
  "use strict";
  if (global.__HF_RELIABILITY_APPLIED__) return;

  function applyReliabilityUpgrade(Engine) {
    if (global.__HF_RELIABILITY_APPLIED__) return;
    const proto = Engine.prototype;

    const origLoadQuestion = proto.loadQuestion;
    const origSubmitAnswer = proto.submitAnswer;
    const origFinishQuizSession = proto.finishQuizSession;
    const origHandleInteraction = proto.handleInteraction;
    const origRenderStoryJournal = proto.renderStoryJournal;
    const origReturnToMainMenu = proto.returnToMainMenu;
    const origLoadRoom = proto.loadRoom;
    const origShowGameOverScreen = proto.showGameOverScreen;
    const origStartBossConfrontation = proto.startBossConfrontation;
    const origStartCh2BossConfrontation = proto.startCh2BossConfrontation;
    const origDestroy = proto.destroy;

    const BOSS_REMATCH_PROFILES = {
      1: {
        chapter: 1,
        chapterLabel: "บทที่ 1 (เกาะการเกษตร)",
        name: "ปีศาจแห่งความไม่รู้ (The Demon of Ignorance)",
        icon: "👹",
        bossRoomId: "boss_ruins",
        bossSpawnX: 580,
        bossCamX: 350,
        bossEntity: { type: "boss", id: "boss_demon", x: 1050, y: 150, width: 220, height: 270, name: "ปีศาจแห่งความไม่รู้" },
        battleMethod: "startBossBattle",
        startRoomId: "holy_chapel",
        startStageLabel: "ด่าน 1-1 : เรือนเพาะชำปฐพี",
        stagePrefix: "ch1_",
        round1Taunt: (score) => [
          `ฮ่าๆๆ! ตอบถูกเพียง ${score} จาก 10 ข้อเนี่ยนะหรือ 'ผู้กล้า' ที่เดินผ่านมาถึงแดนล่มสลาย?!`,
          "เดินเก็บความรู้มาตั้ง 10 ด่าน แต่พอเจอคำถามจริงกลับลังเล ล้มไม่เป็นท่า... น่าผิดหวังเสียจริง!",
          "เอาสิ... ข้าจะไม่รีบปิดฉากเจ้าตอนนี้หรอก แต่ถ้าอยากแก้ตัว ข้ามีข้อเสนอที่เดิมพันด้วยเวลาเพียงเสี้ยวเดียว!"
        ],
        rematchChallenge: (score) =>
          `ตอบถูกแค่ ${score}/10 ข้อในเวลาตั้ง 20 วินาทีต่อข้อ ยังกล้าอ้างว่าตัวเองเข้าใจผืนดินอีกหรือ?! ข้าจะให้โอกาสแก้ตัวอีกเพียงครั้งเดียว — แต่รอบนี้เวลาคิดจะถูกบีบเหลือข้อละ 5 วินาทีเท่านั้น! ชนะก็ผ่านไปได้ แต่ถ้ายังแพ้หรือถอยหนี ข้าจะส่งเจ้ากลับไปเริ่มต้นบทที่ 1 ใหม่ตั้งแต่ด่าน 1-1 ทันที... กล้ารับคำท้าไหม?!`,
        retreatHeadline: "“อ่อนหัด...”",
        retreatSubline: "แค่คำท้า 5 วินาทียังไม่กล้าเผชิญหน้า... ผืนดินแห่งนี้คงฝากความหวังไว้กับเจ้าไม่ได้หรอก",
        round2Lecture: (score) => [
          `หยุดดิ้นรนได้แล้ว... แม้แต่โอกาสแก้ตัวครั้งสุดท้าย เจ้าก็ยังทำได้เพียง ${score} จาก 10 ข้อ`,
          "ลองหยุดแล้วถามใจตัวเองให้ดีเถิด... ที่ผ่านมาเจ้าเดินผ่านด่าน 1-1 ถึง 1-10 มาได้เพราะ 'เข้าใจมันจริงๆ' หรือแค่กดผ่านไปทีเพื่อให้จบๆ ไปกันแน่?",
          "ชาวบ้านบนเกาะแห่งนี้ฝากความหวังไว้กับดินแห้งแล้งและเมล็ดพันธุ์ที่กำลังจะตาย พวกเขาต้องการคนที่รู้จริงไม่ใช่คนที่หวังพึ่งโชคช่วยในนาทีคับขัน",
          "เมล็ดพันธุ์ที่ถูกหว่านลงบนดินที่ยังไม่พร้อม ต่อให้มีแสงแดดและน้ำมากแค่ไหน มันก็เน่าเปื่อยไปอย่างเงียบงันไม่ต่างอะไรกับความพยายามที่ไม่ใส่ใจ",
          "คำตอบที่ผิดซ้ำแล้วซ้ำเล่า ไม่ใช่เพราะเวลา 5 วินาทีมันสั้นเกินไปหรอก... แต่เป็นเพราะในหัวใจของเจ้ายังไม่เคยปลูกความรู้เหล่านั้นให้หยั่งรากลงไปเลยต่างหาก",
          "ความมั่นใจที่ปราศจากพื้นฐาน ก็เหมือนปราสาททรายที่ดูสวยงามในวันฟ้าใส แต่พอลมแห่งบททดสอบพัดผ่านแม้เพียงแผ่วเบา ทุกอย่างก็พังทลายลงไม่เหลือชิ้นดี",
          "น่าเสียดาย... ข้าเคยคิดว่าเจ้าจะต่างจากคนก่อนๆ ที่ผ่านมาแล้วก็ถอดใจไป แต่ดูท่าเจ้าเองก็ยังไม่พร้อมจะแบกรับชื่อผู้กอบกู้ผืนดินแห่งนี้",
          "กลับไปเริ่มต้นบทที่ 1 ใหม่ตั้งแต่ด่าน 1-1 เสียเถิด วางความรีบร้อนลง อ่านและทำความเข้าใจมันด้วยใจจริงสักครั้ง... เมื่อใดที่รากฐานของเจ้ามั่นคงพอ ค่อยกลับมายืนต่อหน้าข้าใหม่"
        ]
      },
      2: {
        chapter: 2,
        chapterLabel: "บทที่ 2 (เกาะพืชพรรณ)",
        name: "🥀 อสูรพฤกษาต้องสาป : ราชันย์เถาวัลย์ทมิฬ",
        icon: "🥀",
        bossRoomId: "ch2_stage_10",
        bossSpawnX: 760,
        bossCamX: 620,
        bossEntity: { type: "boss", id: "boss_ch2_flora", x: 1250, y: 150, width: 220, height: 270, name: "ราชันย์เถาวัลย์ทมิฬ" },
        battleMethod: "startCh2BossBattle",
        startRoomId: "ch2_stage_1",
        startStageLabel: "ด่าน 2-1 : ผาเมล็ดพันธุ์ปริร้าว",
        stagePrefix: "ch2_",
        round1Taunt: (score) => [
          `กึกก้อง...! แค่ ${score} จาก 10 ข้อเองหรือ?! ความรู้พฤกษศาสตร์ของเจ้าเปราะบางยิ่งกว่ากิ่งไม้แห้งเสียอีก!`,
          "ทั้งที่เพิ่งกู้ชีพมหาพฤกษามาถึงด่าน 2-10 แท้ๆ แต่พอเจอกับดักท่อลำเลียงและปากใบเข้าหน่อย ก็หลงกลเสียหลักหมดรูป!",
          "น่าขันนัก... ถ้ายังคิดว่าตัวเองแค่ 'พลาดนิดหน่อย' ล่ะก็ จงฟังคำท้าทายรอบแก้ตัวของข้าดูสิ!"
        ],
        rematchChallenge: (score) =>
          `ทำได้แค่ ${score}/10 ข้อในรอบแรก ทั้งที่ความรู้อยู่ตรงหน้าเจ้าทั้ง 10 ด่านแล้วแท้ๆ! อยากพิสูจน์ว่าไม่ได้ฟลุ๊คผ่านมาหรือเปล่า? รับคำท้าสู้รอบสองกับข้าด้วยเวลาคิดเพียงข้อละ 5 วินาทีสิ! ชนะก็ผ่านไปได้ แต่ถ้าแพ้หรือถอย ข้าจะส่งเจ้ากลับไปเริ่มต้นบทที่ 2 ใหม่ตั้งแต่ด่าน 2-1 ทันที!`,
        retreatHeadline: "“อ่อนหัด... เปราะบางยิ่งกว่าใบไม้แห้ง”",
        retreatSubline: "ยังไม่ได้ลองสู้ซ้ำก็หันหลังถอยเสียแล้ว... กลับไปเริ่มปลูกความเข้าใจตั้งแต่เมล็ดแรกใหม่เถอะ",
        round2Lecture: (score) => [
          `เงียบงันไปเลยใช่ไหมล่ะ... รอบแก้ตัวเจ้าก็ยังได้เพียง ${score} จาก 10 ข้ออยู่ดี`,
          "ต้นไม้ที่มัวแต่เร่งผลิใบอวดกิ่งก้านขึ้นสูง ทั้งที่รากแก้วยังไม่ได้หยั่งลึกลงไปในดิน... เมื่อพายุลูกแรกพัดมา มันก็โค่นล้มทั้งยืนเป็นธรรมดา",
          "เจ้าเองก็เหมือนกัน อุตส่าห์เดินทางผ่านด่าน 2-1 จนถึงด่าน 2-10 มาได้ แต่กลับไม่เคยปล่อยให้ความเข้าใจเรื่องท่อน้ำ ปากใบ และการขยายพันธุ์ซึมลึกเข้าไปในความคิดเลย",
          "ดูซิ... แค่เปลี่ยนรายละเอียดเพียงนิดเดียว เจ้าก็สับสนจนแยกไม่ออกว่าสิ่งไหนหล่อเลี้ยงชีวิตและสิ่งไหนกำลังทำลายพืชผลที่ดูแลอยู่",
          "การรู้แค่ผิวเผินแล้วคิดว่า 'คงพอใช้ได้แล้ว' คือจุดเริ่มต้นของความพ่ายแพ้ที่น่าเศร้าที่สุด เพราะธรรมชาติไม่เคยปรานีให้กับคนที่เกือบจะรู้จริง",
          "ดอกไม้ที่บานก่อนเวลาอันควรโดยไม่มีแมลงหรือมือที่ใส่ใจช่วยผสมเกสร สุดท้ายก็ร่วงโรยลงสู่พื้นดินอย่างไร้ผล ไม่ต่างอะไรกับความพยายามครึ่งๆ กลางๆ ของเจ้าในตอนนี้",
          "ความผิดหวังในอกที่เจ้ากำลังรู้สึกอยู่นี้ จงจำมันไว้ให้ดี... มันไม่ได้เกิดจากความโหดร้ายของข้า แต่มันเกิดจากการที่ตัวเจ้าเองยังไม่ซื่อสัตย์ต่อการเรียนรู้มากพอ",
          "กลับไปเริ่มต้นใหม่ที่ด่าน 2-1 เสียเถิด ตั้งแต่เมล็ดพันธุ์เม็ดแรก ค่อยๆ ปลูกฝังความเข้าใจทีละราก ทีละใบ... แล้วกลับมาท้าทายข้าอีกครั้งในวันที่เจ้าพร้อมจะยืนหยัดได้จริงๆ"
        ]
      },
      3: {
        chapter: 3,
        chapterLabel: "บทที่ 3 (เกาะฤดูกาล)",
        name: "🌪️ อสูรวัฏจักรวิปริต : ราชันย์พายุสามฤดู",
        icon: "🌪️",
        bossRoomId: "ch3_stage_10",
        bossSpawnX: 760,
        bossCamX: 620,
        bossEntity: { type: "boss", id: "boss_ch3_seasons", x: 1250, y: 150, width: 220, height: 270, name: "ราชันย์พายุสามฤดู" },
        battleMethod: "startCh3BossPreview",
        startRoomId: "ch3_stage_1",
        startStageLabel: "ด่าน 3-1 : เกาะฤดูกาล",
        stagePrefix: "ch3_",
        round1Taunt: (score) => [
          `เปรี้ยง...! เพียง ${score} จาก 10 ข้อ ยังคิดจะอ่านลมฟ้าอากาศและวัฏจักรฤดูกาลออกอีกหรือ?!`,
          "แค่ความผันผวนของฤดูร้อน ฝน หนาวเพียงเล็กน้อย เจ้าก็ปรับตัวไม่ทันเสียแล้ว!",
          "เอาล่ะ... ข้าจะเปิดพายุเวลาเหลือข้อละ 5 วินาทีให้เจ้าลองแก้ตัวดูสักตั้ง กล้ารับคำท้าไหม?!"
        ],
        rematchChallenge: (score) =>
          `รอบแรก ${score}/10 ข้อไม่ผ่านเกณฑ์! หากกล้าสู้ต่อในรอบแก้ตัว เวลาคิดจะเหลือเพียงข้อละ 5 วินาทีเท่านั้น ชนะก็ผ่าน แต่ถ้าแพ้หรือถอย ข้าจะพัดเจ้ากลับไปเริ่มต้นบทที่ 3 ใหม่ตั้งแต่ด่านแรกทันที!`,
        retreatHeadline: "“อ่อนหัด... แค่ลมเปลี่ยนทิศก็ถอดใจแล้วหรือ?”",
        retreatSubline: "คนที่ไม่กล้ายืนหยัดท่ามกลางพายุ ไม่มีวันอ่านวัฏจักรของฤดูกาลออกหรอก",
        round2Lecture: (score) => [
          `แม้แต่พายุ 5 วินาที เจ้าก็ยังต้านทานไม่ได้... ทำได้เพียง ${score} จาก 10 ข้อเท่านั้น`,
          "ฤดูกาลไม่เคยรอคอยคนที่ไม่วางแผนล่วงหน้า และดินฟ้าอากาศก็ไม่เคยเมตตาต่อผู้ที่อ่านสัญญาณเตือนของธรรมชาติไม่ออก",
          "เจ้าเดินมาจนถึงใจกลางพายุ แต่กลับไม่มีเข็มทิศทางปัญญาติดตัวมาเลยแม้แต่น้อย ความลังเลในเสี้ยววินาทีจึงเผยให้เห็นความว่างเปล่าทั้งหมด",
          "การหว่านพืชผิดฤดูเพียงก้าวเดียว อาจทำให้แรงกายตลอดทั้งปีสูญเปล่า เช่นเดียวกับการรีบเดินข้ามด่านโดยไม่เก็บเกี่ยวบทเรียนไว้เลย",
          "จงยอมรับความพ่ายแพ้นี้อย่างสงบ และฟังเสียงหัวใจตัวเองดูว่าความเร่งรีบให้อะไรกับเจ้าบ้างนอกจากความเสียดาย",
          "ไม่มีสายลมใดพัดเข้าข้างคนที่ยังไม่รู้จักทิศทางของเมฆฝนและดวงตะวัน",
          "กลับไปเริ่มต้นใหม่ตั้งแต่ด่านแรกของเกาะฤดูกาลเถิด เฝ้าสังเกตและจดจำวัฏจักรให้ถ่องแท้ แล้วค่อยมาพบข้าใหม่เมื่อเจ้าพร้อม"
        ]
      },
      4: {
        chapter: 4,
        chapterLabel: "บทที่ 4 (เกาะแห่งศัตรูพืช)",
        name: "👹 จอมมารแห่งความไม่รู้ : ราชันย์ศัตรูพืชล้างผลาญ",
        icon: "👹",
        bossRoomId: "ch4_stage_10",
        bossSpawnX: 760,
        bossCamX: 620,
        bossEntity: { type: "boss", id: "boss_ch4_overlord", x: 1280, y: 140, width: 230, height: 280, name: "ราชันย์ศัตรูพืชล้างผลาญ" },
        battleMethod: "startCh4BossPreview",
        startRoomId: "ch4_stage_1",
        startStageLabel: "ด่าน 4-1 : เกาะแห่งศัตรูพืช",
        stagePrefix: "ch4_",
        round1Taunt: (score) => [
          `ฮ่าๆๆๆ! คะแนน ${score} จาก 10 ข้อเนี่ยนะหรือ จะมาจัดการศัตรูพืชทั้งสี่เกาะ?!`,
          "เจ้าแยกความต่างระหว่างมิตรกับศัตรูในแปลงยังไม่ขาดเลยด้วยซ้ำ แล้วจะปกป้องผืนดินสุดท้ายนี้ได้อย่างไร!",
          "แต่ข้ายังไม่อยากให้ความสนุกจบลงไว... ลองรับคำท้ารอบสอง 5 วินาทีต่อข้อดูหน่อยเป็นไร?!"
        ],
        rematchChallenge: (score) =>
          `รอบแรก ${score}/10 ข้อยังไม่คู่ควรจะเป็นคู่ต่อสู้สุดท้ายของข้าเลย! ถ้ารับคำท้าสู้รอบแก้ตัว เวลาคิดจะเหลือเพียงข้อละ 5 วินาทีเท่านั้น ชนะก็จบศึก แต่หากแพ้หรือถอย ข้าจะส่งเจ้ากลับไปเริ่มต้นบทที่ 4 ใหม่ตั้งแต่ด่านแรกทันที!`,
        retreatHeadline: "“อ่อนหัด... ช่างน่าผิดหวังเกินคำบรรยาย”",
        retreatSubline: "เดินทางมาถึงเกาะสุดท้ายแต่กลับยอมจำนนก่อนศึกจบ... จงกลับไปตั้งหลักเริ่มต้นใหม่เสีย",
        round2Lecture: (score) => [
          `จบลงแล้ว... แม้จะสู้จนถึงบทสุดท้าย แต่ผลลัพธ์กลับยังอยู่ที่ ${score} จาก 10 ข้อ`,
          "ในสนามจริง เมื่อโรคพืชและศัตรูพืชระบาดในแปลง ไม่มีเวลาให้เจ้ามานั่งลังเลหรือลองผิดลองถูกอย่างไร้ทิศทาง",
          "การตัดสินใจที่ผิดพลาดเพียงครั้งเดียว ไม่ใช่แค่คะแนนที่หายไป... แต่มันหมายถึงผลผลิตที่เฝ้าฟูมฟักมาหลายเดือนต้องพังทลายลงต่อหน้าต่อตา",
          "ความน่าเศร้าของความพ่ายแพ้ครั้งนี้ ไม่ใช่เพราะข้าแข็งแกร่งเกินไป แต่เป็นเพราะเจ้าประเมินคุณค่าของความรู้ไว้ต่ำเกินไปเอง",
          "เจ้าอุตส่าห์เดินทางข้ามน้ำข้ามทะเลมาถึงเกาะสุดท้าย แต่กลับพ่ายแพ้ให้แก่ความประมาทของตัวเองในก้าวสุดท้าย",
          "อย่าปล่อยให้ความเสียดายวันนี้กลายเป็นเพียงข้อแก้ตัวพรุ่งนี้ จงทบทวนทุกสิ่งที่ผ่านมาอย่างซื่อสัตย์ต่อตัวเองที่สุด",
          "กลับไปเริ่มต้นบทที่ 4 ใหม่ตั้งแต่ด่านแรกเสียเถิด เรียนรู้สมดุลของธรรมชาติและวิธีรับมืออย่างแท้จริง แล้วกลับมาพิสูจน์ศักดิ์ศรีต่อหน้าข้าใหม่อีกครั้ง"
        ]
      }
    };

    function _clearRetreatTimers(engine) {
      if (Array.isArray(engine._retreatTimers)) {
        engine._retreatTimers.forEach((id) => clearTimeout(id));
      }
      engine._retreatTimers = [];
    }

    function clearQuizTimers(engine) {
      if (engine.quizInterval) {
        clearInterval(engine.quizInterval);
        engine.quizInterval = null;
      }
      if (engine._quizNextTimeout) {
        clearTimeout(engine._quizNextTimeout);
        engine._quizNextTimeout = null;
      }
      engine._quizQuestionToken = (engine._quizQuestionToken || 0) + 1;
    }

    proto.clearHeldInputs = function () {
      if (this.keys) {
        Object.keys(this.keys).forEach((k) => {
          this.keys[k] = false;
        });
      }
      if (this.player) {
        this.player.vx = 0;
        this.player.dx = 0;
      }
    };

    // The menu explicitly marks practice sessions. Guests can still play timed games.
    proto.isPracticeSession = function () {
      return typeof document !== "undefined" &&
        document.getElementById("ui-layer")?.getAttribute?.("data-practice") != null;
    };

    // 1. Dynamic Wall-Clock Quiz Timer (20s Normal / 5s Rematch) + Stale-Question Guard
    proto.loadQuestion = function () {
      if (this.isDestroyed || (this.gameState !== "BOSS_QUIZ" && !this._allowLoadQuestionOutsideQuiz)) {
        clearQuizTimers(this);
        return;
      }
      clearQuizTimers(this);
      this.clearHeldInputs();
      const myToken = this._quizQuestionToken;
      const res = typeof origLoadQuestion === "function" ? origLoadQuestion.apply(this, arguments) : undefined;
      if (this.gameState !== "BOSS_QUIZ") return res;

      const questions = this.activeQuizQuestions || (typeof MASTER_DATABASE !== "undefined" ? MASTER_DATABASE.bossQuestions : null);
      if (!questions || !questions[this.currentQuestionIdx]) return res;

      // The base renderer installs its own timer while creating the answer buttons.
      clearInterval(this.quizInterval);
      this.quizInterval = null;
      const untimed = this.isBossBattleMode && this.isPracticeSession();
      const bar = typeof document !== "undefined" && document.getElementById("boss-quiz-timer-fill")?.closest?.(".boss-quiz-timer-bar-wrap");
      if (bar) bar.style.display = untimed ? "none" : "";
      if (untimed) {
        this._quizDeadlineMs = this.quizTimeRemainingMs = this.quizTimer = null;
        const counter = document.getElementById("quiz-timer-counter");
        if (counter) counter.innerText = "∞ ไม่จำกัดเวลา";
        return res;
      }

      const durationSec = (this.isBossBattleMode && Number(this.quizQuestionDurationSec) > 0)
        ? Number(this.quizQuestionDurationSec)
        : 20;
      const durationMs = durationSec * 1000;
      const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
      this._quizDeadlineMs = nowMs + durationMs;
      this.quizTimeRemainingMs = durationMs;
      this.quizTimer = durationSec;

      if (typeof document !== "undefined") {
        const tcInit = document.getElementById("quiz-timer-counter");
        if (tcInit) tcInit.innerText = `⏳ ${this.quizTimer} วินาที`;
        const tfInit = document.getElementById("boss-quiz-timer-fill");
        if (tfInit) {
          tfInit.style.width = "100%";
          if (tfInit.classList && typeof tfInit.classList.remove === "function") {
            tfInit.classList.remove("timer-warning", "timer-danger");
          }
        }
      }

      this.quizInterval = setInterval(() => {
        if (this.isDestroyed || this._quizQuestionToken !== myToken || this.gameState !== "BOSS_QUIZ") {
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

      return res;
    };

    proto.submitAnswer = function (choiceIdx) {
      if (this.isSubmittingQuizAnswer || this.gameState !== "BOSS_QUIZ") return;
      const activeToken = this._quizQuestionToken;
      if (choiceIdx === -1) {
        this.bossCastTimer = 26;
      }
      const prevScore = this.bossQuizScore || 0;
      const res = typeof origSubmitAnswer === "function" ? origSubmitAnswer.apply(this, arguments) : undefined;
      if (this.isBossBattleMode && (this.bossQuizScore || 0) === prevScore && this.isSubmittingQuizAnswer) {
        this.bossCastTimer = 26;
      }
      if (this._quizQuestionToken !== activeToken) return res;
      return res;
    };

    // 2. Unified All-Boss Defeat Flow: Round 1 Taunt -> 5s Rematch Modal -> Round 2 Clean Lecture & Chapter Reset
    proto.showBossRematchOffer = function (chapterNum, score) {
      const prof = BOSS_REMATCH_PROFILES[Number(chapterNum)] || BOSS_REMATCH_PROFILES[1];
      this._pendingRematchChapter = prof.chapter;
      this._pendingRematchScore = score || 0;
      this.gameState = "BOSS_REMATCH_OFFER";
      this.clearHeldInputs();

      if (typeof document !== "undefined") {
        const iconEl = document.getElementById("boss-rematch-icon");
        if (iconEl) iconEl.innerText = prof.icon;
        const spkEl = document.getElementById("boss-rematch-speaker");
        if (spkEl) spkEl.innerText = prof.name;
        const badgeEl = document.getElementById("boss-rematch-score-badge");
        if (badgeEl) badgeEl.innerText = `คะแนนรอบแรก: ${score || 0} / 10 ข้อ — ไม่ผ่านเกณฑ์ (ต้องการ ≥ 6/10)`;
        const qEl = document.getElementById("boss-rematch-question");
        if (qEl) qEl.innerText = this.isPracticeSession()
          ? `เจ้าตอบถูก ${score || 0}/10 ข้อ ข้าให้แก้ตัวอีกครั้งโดยไม่จับเวลา ตอบถูกอย่างน้อย 6 ข้อจึงจะผ่าน หากแพ้หรือถอย เจ้าต้องกลับไปเริ่ม${prof.chapterLabel}ใหม่!`
          : prof.rematchChallenge(score || 0);
        if (qEl) this.playCharacterLine?.(qEl.innerText, prof.name);
        const modal = document.getElementById("modal-boss-rematch");
        if (modal && modal.classList) modal.classList.remove("hidden");
      }
    };

    proto.acceptBossRematch = function (chapterNum) {
      const ch = Number(chapterNum || this._pendingRematchChapter || this.activeBossChapter || 1);
      const prof = BOSS_REMATCH_PROFILES[ch] || BOSS_REMATCH_PROFILES[1];
      this.clearHeldInputs();
      clearQuizTimers(this);
      this.isSubmittingQuizAnswer = false;
      this.onDialogueEnd = null;
      this.dialogueLines = [];
      this.dialogueIndex = 0;

      if (typeof document !== "undefined") {
        ["modal-boss-rematch", "game-over-overlay", "dialogue-box"].forEach((id) => {
          const el = document.getElementById(id);
          if (el && el.classList) el.classList.add("hidden");
        });
      }

      this.bossRetryAttempt = 1;
      this.quizQuestionDurationSec = 5;
      this.bossDefeatAnim = 0;
      this.bossCastTimer = 0;
      this.bossHitTimer = 0;
      this.bossConfronted = false;
      this._ch2BossRetryRedirect = false;

      if (typeof this.loadRoom === "function" && prof.bossRoomId) {
        this.loadRoom(prof.bossRoomId, prof.bossSpawnX);
      }
      if (!this.entities) this.entities = [];
      if (prof.bossEntity && !this.entities.some((e) => e.id === prof.bossEntity.id)) {
        this.entities.push({ ...prof.bossEntity });
      }
      if (this.player) {
        this.player.facingRight = true;
        this.player.vx = 0;
        this.player.dx = 0;
      }
      this.cameraX = prof.bossCamX;
      this.gameState = "PLAYING";

      if (typeof this.showNotification === "function") {
        this.showNotification(this.isPracticeSession() ? "⚡ รอบแก้ตัวครั้งสุดท้าย • ไม่จำกัดเวลา" : "⚡ รอบแก้ตัวครั้งสุดท้าย! เวลาคิดเหลือเพียง 5 วินาทีต่อข้อ!", "#fb7185");
      }
      if (typeof this[prof.battleMethod] === "function") {
        this[prof.battleMethod]();
      }
      if (typeof document !== "undefined") {
        const lbl = document.getElementById("boss-name-label");
        if (lbl && !String(lbl.innerText || "").includes("รอบแก้ตัว")) {
          lbl.innerText += this.isPracticeSession() ? " ⚡ [รอบแก้ตัว]" : " ⚡ [รอบแก้ตัว! 5 วิ/ข้อ]";
        }
      }
    };

    proto._showRetreatRestartButton = function () {
      this._retreatStage = "ready";
      if (typeof document === "undefined") return;
      const quoteStage = document.getElementById("boss-retreat-quote-stage");
      const actionStage = document.getElementById("boss-retreat-action-stage");
      if (quoteStage && quoteStage.classList) {
        quoteStage.classList.remove("is-visible");
        quoteStage.classList.add("hidden");
      }
      if (actionStage && actionStage.classList) {
        actionStage.classList.remove("hidden");
        actionStage.classList.add("is-visible");
      }
    };

    proto.playBossRetreatSequence = function (chapterNum) {
      const prof = BOSS_REMATCH_PROFILES[Number(chapterNum || this._pendingRematchChapter || this.activeBossChapter || 1)] || BOSS_REMATCH_PROFILES[1];
      clearQuizTimers(this);
      _clearRetreatTimers(this);
      this.clearHeldInputs();
      this.bossRetryAttempt = 0;
      this.quizQuestionDurationSec = 20;
      this.isBossBattleMode = false;
      this.isSubmittingQuizAnswer = false;
      this.onDialogueEnd = null;
      this.dialogueLines = [];
      this.dialogueIndex = 0;

      this.gameState = "BOSS_RETREAT_CUTSCENE";
      this._retreatTargetChapter = prof.chapter;
      this._retreatStage = "fading_black";

      if (typeof document !== "undefined") {
        ["modal-boss-rematch", "modal-boss-quiz", "game-over-overlay", "dialogue-box", "modal-boss-test"].forEach((id) => {
          const el = document.getElementById(id);
          if (el && el.classList) el.classList.add("hidden");
        });

        const spkEl = document.getElementById("boss-retreat-speaker");
        if (spkEl) spkEl.innerText = `${prof.icon} ${prof.name}`;
        const headEl = document.getElementById("boss-retreat-headline");
        if (headEl) headEl.innerText = prof.retreatHeadline || "“อ่อนหัด...”";
        const subEl = document.getElementById("boss-retreat-subline");
        if (subEl) subEl.innerText = this.isPracticeSession() ? "กลับไปทบทวนบทเรียน แล้วมาท้าข้าใหม่" : prof.retreatSubline || "";
        const destEl = document.getElementById("boss-retreat-dest");
        if (destEl) destEl.innerText = `เริ่มต้นใหม่ที่ ${prof.chapterLabel} — ${prof.startStageLabel}`;

        const overlay = document.getElementById("boss-retreat-fade-overlay");
        const quoteStage = document.getElementById("boss-retreat-quote-stage");
        const actionStage = document.getElementById("boss-retreat-action-stage");
        if (overlay && overlay.classList) {
          overlay.classList.remove("hidden");
          overlay.classList.remove("is-black");
        }
        if (quoteStage && quoteStage.classList) {
          quoteStage.classList.remove("hidden");
          quoteStage.classList.remove("is-visible");
        }
        if (actionStage && actionStage.classList) {
          actionStage.classList.add("hidden");
          actionStage.classList.remove("is-visible");
        }
      }

      const scheduleRetreat = (ms, fn) => {
        if (typeof setTimeout !== "function") {
          fn();
          return;
        }
        const tid = setTimeout(fn, ms);
        this._retreatTimers.push(tid);
      };

      scheduleRetreat(30, () => {
        const overlay = typeof document !== "undefined" ? document.getElementById("boss-retreat-fade-overlay") : null;
        if (overlay && overlay.classList) overlay.classList.add("is-black");
      });

      scheduleRetreat(800, () => {
        if (this.gameState !== "BOSS_RETREAT_CUTSCENE") return;
        this._retreatStage = "quote";
        this.playCharacterLine?.(prof.retreatHeadline, prof.name);
        if (this.sound && typeof this.sound.playWrong === "function") this.sound.playWrong();
        const quoteStage = typeof document !== "undefined" ? document.getElementById("boss-retreat-quote-stage") : null;
        if (quoteStage && quoteStage.classList) quoteStage.classList.add("is-visible");
      });

      scheduleRetreat(3300, () => {
        if (this.gameState !== "BOSS_RETREAT_CUTSCENE") return;
        this._retreatStage = "quote_fading";
        const quoteStage = typeof document !== "undefined" ? document.getElementById("boss-retreat-quote-stage") : null;
        if (quoteStage && quoteStage.classList) quoteStage.classList.remove("is-visible");
      });

      scheduleRetreat(4100, () => {
        if (this.gameState !== "BOSS_RETREAT_CUTSCENE") return;
        this._showRetreatRestartButton();
      });
    };

    proto.advanceBossRetreatSequence = function () {
      if (this.gameState !== "BOSS_RETREAT_CUTSCENE") return;
      if (this._retreatStage === "fading_black" || this._retreatStage === "quote") {
        _clearRetreatTimers(this);
        this.stopCharacterVoice?.();
        this._retreatStage = "quote_fading";
        if (typeof document !== "undefined") {
          const overlay = document.getElementById("boss-retreat-fade-overlay");
          if (overlay && overlay.classList) overlay.classList.add("is-black");
          const quoteStage = document.getElementById("boss-retreat-quote-stage");
          if (quoteStage && quoteStage.classList) quoteStage.classList.remove("is-visible");
        }
        if (typeof setTimeout === "function") {
          const tid = setTimeout(() => {
            if (this.gameState === "BOSS_RETREAT_CUTSCENE") this._showRetreatRestartButton();
          }, 420);
          this._retreatTimers.push(tid);
        } else {
          this._showRetreatRestartButton();
        }
      }
    };

    proto.confirmBossRetreatRestart = function () {
      const ch = this._retreatTargetChapter || this._pendingRematchChapter || this.activeBossChapter || 1;
      _clearRetreatTimers(this);
      this._retreatStage = "idle";
      if (typeof document !== "undefined") {
        const overlay = document.getElementById("boss-retreat-fade-overlay");
        if (overlay && overlay.classList) {
          overlay.classList.remove("is-black");
          overlay.classList.add("hidden");
        }
      }
      this.resetChapterToStart(ch);
    };

    proto.declineBossRematch = function (chapterNum) {
      this.playBossRetreatSequence(chapterNum || this._pendingRematchChapter || this.activeBossChapter || 1);
    };

    proto.resetChapterToStart = function (chapterNum) {
      const prof = BOSS_REMATCH_PROFILES[Number(chapterNum)] || BOSS_REMATCH_PROFILES[1];
      clearQuizTimers(this);
      _clearRetreatTimers(this);
      this._retreatStage = "idle";
      this.clearHeldInputs();
      this.bossRetryAttempt = 0;
      this.quizQuestionDurationSec = 20;
      this.bossConfronted = false;
      this.isBossBattleMode = false;
      this.isSubmittingQuizAnswer = false;
      this._ch2BossRetryRedirect = false;
      this.onDialogueEnd = null;
      this.dialogueLines = [];
      this.dialogueIndex = 0;

      if (typeof document !== "undefined") {
        ["modal-boss-quiz", "modal-boss-rematch", "boss-retreat-fade-overlay", "game-over-overlay", "dialogue-box"].forEach((id) => {
          const el = document.getElementById(id);
          if (el && el.classList) {
            el.classList.remove("is-black");
            el.classList.add("hidden");
          }
        });
      }

      if (!this.minigamesCompleted) this.minigamesCompleted = {};
      for (let i = 1; i <= 10; i++) {
        this.minigamesCompleted[`${prof.stagePrefix}${i}`] = false;
      }
      this.minigamesCompleted[`${prof.stagePrefix}boss`] = false;
      if (prof.chapter < 4) this[`chapter${prof.chapter + 1}Unlocked`] = false;
      this.clearChapterPoints?.(prof.chapter);
      if (this.chapterRecords) this.chapterRecords[prof.chapter] = null;
      const stats = this.assessmentStats?.chapters?.[prof.chapter];
      if (stats) {
        stats.skippedByMastery = false;
        stats.retrying = true;
      }
      this.bossResetPending = null;
      this._pendingRematchChapter = null;
      this.isProloguePreTest = false;
      this._prologueState = null;
      this.bossHp = 100;
      this.bossQuizScore = 0;

      if (typeof this.loadRoom === "function") {
        this.loadRoom(prof.startRoomId, 150);
      }
      this.gameState = "PLAYING";

      if (prof.chapter === 1 && typeof this.updateCh1HudQuest === "function") {
        this.updateCh1HudQuest();
      } else if (prof.chapter === 2 && typeof this.updateCh2HudQuest === "function") {
        this.updateCh2HudQuest();
      }
      if (typeof this.saveCurrentSlot === "function") {
        this.saveCurrentSlot();
      }
      if (this.sound && typeof this.sound.playWrong === "function") {
        this.sound.playWrong();
      }
      if (typeof this.showNotification === "function") {
        this.showNotification(`💔 พ่ายแพ้รอบแก้ตัว! ${prof.chapterLabel}ถูกรีเซ็ต — เริ่มต้นใหม่ที่ ${prof.startStageLabel}`, "#fb7185");
      }
    };

    proto.handleBossDefeatFlow = function (chapterNum, score) {
      const prof = BOSS_REMATCH_PROFILES[Number(chapterNum)] || BOSS_REMATCH_PROFILES[1];
      // Closing the tab during the offer, retreat or lecture cannot grant a fresh fight.
      this.bossResetPending = prof.chapter;
      this.saveCurrentSlot?.();
      if (this.sound && typeof this.sound.playWrong === "function") this.sound.playWrong();
      this.bossCastTimer = 36;
      if (typeof this.spawnParticles === "function" && this.player) {
        this.spawnParticles(this.player.x - (this.cameraX || 0) + 16, this.player.y + 16, "#e11d48");
      }

      if ((this.bossRetryAttempt || 0) < 1) {
        this.screenShake = 28;
        if (typeof this.openDialogue === "function") {
          const lines = prof.round1Taunt(score);
          if (this.isPracticeSession()) lines[lines.length - 1] = "ข้าจะให้เจ้าแก้ตัวอีกครั้ง คิดให้ดีก่อนตอบล่ะ!";
          this.openDialogue(prof.name, lines, prof.icon);
        }
        this.onDialogueEnd = () => {
          this.showBossRematchOffer(prof.chapter, score);
        };
      } else {
        this.screenShake = 34;
        if (typeof this.openDialogue === "function") {
          const lines = prof.round2Lecture(score);
          this.openDialogue(prof.name, this.isPracticeSession()
            ? lines.map(line => line.includes("5 วินาที") ? `แม้จะมีเวลาคิดเต็มที่ เจ้าก็ตอบถูกเพียง ${score}/10 ข้อ ลองกลับไปทำความเข้าใจสิ่งที่ยังพลาดเถอะ` : line)
            : lines, prof.icon);
        }
        this.onDialogueEnd = () => {
          this.resetChapterToStart(prof.chapter);
        };
      }
    };

    proto.finishQuizSession = function () {
      clearQuizTimers(this);
      this.clearHeldInputs();
      if (this.isBossBattleMode && (this.bossQuizScore || 0) <= 5) {
        if (typeof document !== "undefined") {
          const modal = document.getElementById("modal-boss-quiz");
          if (modal && modal.classList) modal.classList.add("hidden");
        }
        this.handleBossDefeatFlow(this.activeBossChapter || 1, this.bossQuizScore || 0);
        return;
      }
      this.bossRetryAttempt = 0;
      this.quizQuestionDurationSec = 20;
      return typeof origFinishQuizSession === "function" ? origFinishQuizSession.apply(this, arguments) : undefined;
    };

    proto.startBossConfrontation = function () {
      this.bossRetryAttempt = 0;
      this.quizQuestionDurationSec = 20;
      if (typeof origStartBossConfrontation === "function") return origStartBossConfrontation.apply(this, arguments);
    };

    proto.startCh2BossConfrontation = function () {
      this.bossRetryAttempt = 0;
      this.quizQuestionDurationSec = 20;
      if (typeof origStartCh2BossConfrontation === "function") return origStartCh2BossConfrontation.apply(this, arguments);
    };

    // 3. Rapid-Tap Debounce on Interact + Safe Modal / Cutscene Keyboard Handling
    proto.handleInteraction = function () {
      if (this.gameState !== "PLAYING") return;
      const now = typeof performance !== "undefined" ? performance.now() : Date.now();
      if (this._lastInteractAt && now - this._lastInteractAt < 160) return;
      this._lastInteractAt = now;
      if (typeof origHandleInteraction === "function") return origHandleInteraction.apply(this, arguments);
    };

    proto.toggleBossTestModal = function (forceShow) {
      if (typeof document === "undefined" || (!this.isPracticeSession() && forceShow !== false)) return;
      const modal = document.getElementById("modal-boss-test");
      if (!modal || !modal.classList) return;
      const show = typeof forceShow === "boolean" ? forceShow : modal.classList.contains("hidden");
      if (show) {
        this.clearHeldInputs();
        modal.classList.remove("hidden");
        if (this.sound && typeof this.sound.playCoin === "function") this.sound.playCoin();
      } else {
        modal.classList.add("hidden");
        if (this.sound && typeof this.sound.playShoot === "function") this.sound.playShoot();
      }
    };

    proto.testFightBoss = function (chapterNum) {
      if (!this.isPracticeSession()) return;
      const prof = BOSS_REMATCH_PROFILES[Number(chapterNum)];
      if (!prof) return;
      const labelMap = {
        1: "🔥 วาร์ปเข้าสู้บอสบทที่ 1 : ปีศาจแห่งความไม่รู้",
        2: "🥀 วาร์ปเข้าสู้บอสบทที่ 2 : ราชันย์เถาวัลย์ทมิฬ",
        3: "🌪️ วาร์ปพบบอสบทที่ 3 : ราชันย์พายุสามฤดู (พรีวิว)",
        4: "👹 วาร์ปพบบอสบทที่ 4 : ราชันย์ศัตรูพืชล้างผลาญ (พรีวิว)"
      };

      if (typeof this.cancelActiveCutscene === "function") this.cancelActiveCutscene();
      if (typeof this.stopCh2MinigameLoop === "function") this.stopCh2MinigameLoop();
      if (this.minigameInterval) {
        clearInterval(this.minigameInterval);
        this.minigameInterval = null;
      }
      this.minigameActive = false;

      clearQuizTimers(this);
      _clearRetreatTimers(this);
      this._retreatStage = "idle";
      this.clearHeldInputs();
      this.isSubmittingQuizAnswer = false;
      this.onDialogueEnd = null;
      this.dialogueLines = [];
      this.dialogueIndex = 0;
      this.bossRetryAttempt = 0;
      this.quizQuestionDurationSec = 20;

      if (typeof document !== "undefined") {
        [
          "modal-boss-test", "modal-boss-rematch", "boss-retreat-fade-overlay", "modal-story-journal", "modal-codex", "modal-settings",
          "modal-world-map", "modal-ch1-minigame", "modal-ch2-minigame",
          "modal-minigame-result", "modal-altar-trial", "modal-knowledge-card",
          "modal-boss-quiz", "game-over-overlay", "dialogue-box", "main-menu-overlay",
          "chapter-transition-overlay", "modal-character-naming", "modal-customizer",
          "end-credits-overlay"
        ].forEach((id) => {
          const el = document.getElementById(id);
          if (el && el.classList) {
            el.classList.remove("is-black");
            el.classList.add("hidden");
          }
        });
        ["hud-top", "hud-bottom-right"].forEach((id) => {
          const el = document.getElementById(id);
          if (el && el.classList) el.classList.remove("hidden");
        });
      }

      this.bossDefeatAnim = 0;
      this.bossCastTimer = 0;
      this.bossHitTimer = 0;
      this.bossConfronted = false;
      this._ch2BossRetryRedirect = false;

      this.loadRoom(prof.bossRoomId, prof.bossSpawnX, { practiceJump: true });
      if (!this.entities) this.entities = [];
      if (prof.bossEntity && !this.entities.some((e) => e.id === prof.bossEntity.id)) {
        this.entities.push({ ...prof.bossEntity });
      }
      if (this.player) {
        this.player.facingRight = true;
        this.player.vx = 0;
        this.player.dx = 0;
      }
      this.cameraX = prof.bossCamX;
      this.gameState = "PLAYING";

      if (typeof this.showNotification === "function") {
        this.showNotification(labelMap[prof.chapter] || prof.name, "#ffd166");
      }
      if (typeof this[prof.battleMethod] === "function") {
        this[prof.battleMethod]();
      }
    };

    proto.renderStoryJournal = function () {
      const res = typeof origRenderStoryJournal === "function" ? origRenderStoryJournal.apply(this, arguments) : undefined;
      if (typeof document === "undefined") return res;
      const container = document.getElementById("story-journal-content");
      if (!this.isPracticeSession() || !container || document.getElementById("sj-quick-boss-test-card")) return res;

      const bossCard = document.createElement("div");
      bossCard.id = "sj-quick-boss-test-card";
      bossCard.style.cssText = "background: rgba(69, 10, 10, 0.78); border: 1px solid #f87171; border-radius: 10px; padding: 12px 16px;";
      bossCard.innerHTML =
        `<div style="font-weight: 800; color: #fecaca; font-size: 14.5px; margin-bottom: 8px;">⚔️ ทดสอบต่อสู้บอสทันที (Quick Boss Fight Test)</div>` +
        `<div style="display: flex; gap: 8px; flex-wrap: wrap;">` +
        `  <button type="button" class="retro-btn-sm" data-test-boss="1" style="background: linear-gradient(180deg, #b91c1c, #7f1d1d); border-color: #fca5a5; color: #fff; padding: 7px 12px;">🔥 สู้บอสบทที่ 1 : ปีศาจแห่งความไม่รู้</button>` +
        `  <button type="button" class="retro-btn-sm" data-test-boss="2" style="background: linear-gradient(180deg, #7e22ce, #581c87); border-color: #d8b4fe; color: #fff; padding: 7px 12px;">🥀 สู้บอสบทที่ 2 : ราชันย์เถาวัลย์ทมิฬ</button>` +
        `  <button type="button" class="retro-btn-sm" data-test-boss="3" style="background: linear-gradient(180deg, #d97706, #92400e); border-color: #fde68a; color: #fff; padding: 7px 12px;">🌪️ บอสบทที่ 3 : ราชันย์พายุสามฤดู (พรีวิว)</button>` +
        `  <button type="button" class="retro-btn-sm" data-test-boss="4" style="background: linear-gradient(180deg, #be123c, #881337); border-color: #fda4af; color: #fff; padding: 7px 12px;">👹 บอสบทที่ 4 : ราชันย์ศัตรูพืช (พรีวิว)</button>` +
        `</div>`;
      container.insertBefore(bossCard, container.firstChild);

      bossCard.querySelectorAll("[data-test-boss]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const ch = parseInt(btn.getAttribute("data-test-boss"), 10);
          this.testFightBoss(ch);
        });
      });
      return res;
    };

    proto._bindBossTestUi = function () {
      if (this._bossTestUiBound || typeof document === "undefined") return;
      const openBtn = document.getElementById("btn-open-boss-test");
      const rematchAccept = document.getElementById("btn-boss-rematch-accept");
      const retreatRestart = document.getElementById("btn-retreat-restart-chapter");
      const gameoverRetry = document.getElementById("btn-gameover-retry");
      if (!openBtn && !rematchAccept && !retreatRestart && !gameoverRetry) return;

      this._bossTestUiBound = true;
      this._bossTestListeners = [];
      const addListener = (el, ev, fn, capture = false) => {
        if (!el || typeof el.addEventListener !== "function") return;
        el.addEventListener(ev, fn, capture);
        this._bossTestListeners.push({ el, ev, fn, capture: Boolean(capture) });
      };

      if (openBtn) addListener(openBtn, "click", () => this.toggleBossTestModal(true));
      addListener(document.getElementById("btn-close-boss-test"), "click", () => this.toggleBossTestModal(false));
      addListener(document.getElementById("btn-close-boss-test-bottom"), "click", () => this.toggleBossTestModal(false));

      addListener(rematchAccept, "click", () => this.acceptBossRematch());
      addListener(document.getElementById("btn-boss-rematch-retreat"), "click", () => this.declineBossRematch());

      addListener(retreatRestart, "click", () => this.confirmBossRetreatRestart());
      const retreatOverlay = document.getElementById("boss-retreat-fade-overlay");
      if (retreatOverlay) {
        addListener(retreatOverlay, "click", () => {
          if (this._retreatStage === "quote" || this._retreatStage === "fading_black") {
            this.advanceBossRetreatSequence();
          }
        });
      }

      if (gameoverRetry) {
        addListener(gameoverRetry, "click", (e) => {
          if (e && typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
          const goOverlay = document.getElementById("game-over-overlay");
          if (goOverlay && goOverlay.classList) goOverlay.classList.add("hidden");
          this.resetChapterToStart(this.activeBossChapter || 1);
        }, true);
      }

      const bossModal = document.getElementById("modal-boss-test");
      if (bossModal) {
        addListener(bossModal, "click", (e) => {
          if (e && e.target === bossModal) this.toggleBossTestModal(false);
        });
        bossModal.querySelectorAll("[data-boss-test-fight]").forEach((btn) => {
          addListener(btn, "click", () => {
            const ch = parseInt(btn.getAttribute("data-boss-test-fight"), 10);
            this.testFightBoss(ch);
          });
        });
      }

      [1, 2, 3, 4].forEach((ch) => {
        const adminBtn = document.getElementById(`btn-admin-fight-boss${ch}`);
        addListener(adminBtn, "click", () => this.testFightBoss(ch));
      });
    };

    proto.initReliabilityHandlers = function () {
      this._bindBossTestUi();
      if (this._reliabilityBound) return;
      this._reliabilityBound = true;

      if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
        this._onReliabilityKeydown = (e) => {
          if (!e) return;

          if (this.gameState === "BOSS_RETREAT_CUTSCENE") {
            if (["KeyB", "KeyM", "KeyJ", "KeyO", "F2", "Escape"].includes(e.code)) {
              if (typeof e.preventDefault === "function") e.preventDefault();
              if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
              return;
            }
            if (e.code === "Enter" || e.code === "Space") {
              if (typeof e.preventDefault === "function") e.preventDefault();
              if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
              if (this._retreatStage === "quote" || this._retreatStage === "fading_black") {
                this.advanceBossRetreatSequence();
              } else if (this._retreatStage === "ready") {
                this.confirmBossRetreatRestart();
              }
            }
            return;
          }

          if (this.gameState === "BOSS_REMATCH_OFFER") {
            if (["KeyB", "KeyM", "KeyJ", "KeyO", "F2", "Escape"].includes(e.code)) {
              if (typeof e.preventDefault === "function") e.preventDefault();
              if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
            }
            return;
          }

          if (e.code === "Escape" && typeof document !== "undefined") {
            const btModal = document.getElementById("modal-boss-test");
            if (btModal && btModal.classList && !btModal.classList.contains("hidden")) {
              if (typeof e.preventDefault === "function") e.preventDefault();
              if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
              this.toggleBossTestModal(false);
              return;
            }
          }

          const csPlaying = Boolean(
            this.gameState === "CUTSCENE" ||
            (this.cutsceneDirector && (this.cutsceneDirector.status === "playing" || this.cutsceneDirector.status === "preparing"))
          );

          if (csPlaying) {
            if (e.code === "Escape") {
              if (typeof e.preventDefault === "function") e.preventDefault();
              if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
              if (typeof this.skipActiveCutscene === "function") this.skipActiveCutscene();
              return;
            }
            if (e.code === "KeyE" || e.code === "Enter" || e.code === "Space") {
              const box = typeof document !== "undefined" ? document.getElementById("dialogue-box") : null;
              if (box && box.classList && !box.classList.contains("hidden") && typeof this.closeDialogue === "function") {
                if (typeof e.preventDefault === "function") e.preventDefault();
                if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
                this.closeDialogue();
                return;
              }
            }
            if (["KeyB", "KeyM", "KeyJ", "KeyO", "F2"].includes(e.code)) {
              if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
              return;
            }
          } else if (this.gameState === "DIALOGUE") {
            if (e.code === "Enter" || e.code === "Space") {
              const box = typeof document !== "undefined" ? document.getElementById("dialogue-box") : null;
              if (box && box.classList && !box.classList.contains("hidden") && typeof this.closeDialogue === "function") {
                if (typeof e.preventDefault === "function") e.preventDefault();
                if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
                this.closeDialogue();
                return;
              }
            }
            if (["KeyB", "KeyM", "KeyJ", "KeyO", "F2"].includes(e.code)) {
              if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
              return;
            }
          }

          if (e.code === "Escape" && typeof document !== "undefined") {
            const mrModal = document.getElementById("modal-minigame-result");
            if (mrModal && mrModal.classList && !mrModal.classList.contains("hidden")) {
              if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
              const btn = document.getElementById("btn-mr-continue");
              if (btn && typeof btn.click === "function") btn.click();
              return;
            }
            const ch2Modal = document.getElementById("modal-ch2-minigame");
            if (ch2Modal && ch2Modal.classList && !ch2Modal.classList.contains("hidden")) {
              if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
              if (typeof this.closeCh2Minigame === "function") this.closeCh2Minigame();
              return;
            }
          }

          if (
            ["BOSS_QUIZ", "MINIGAME", "CUSTOMIZING", "CHAR_NAMING"].includes(this.gameState) &&
            ["KeyB", "KeyM", "KeyJ", "KeyO", "F2"].includes(e.code)
          ) {
            if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
          }
        };
        window.addEventListener("keydown", this._onReliabilityKeydown, true);
      }

      if (typeof document !== "undefined" && typeof document.addEventListener === "function") {
        this._onVisibilityChange = () => {
          if (document.hidden) {
            this.clearHeldInputs();
          } else {
            this._lastFrameTime = typeof performance !== "undefined" ? performance.now() : Date.now();
          }
        };
        document.addEventListener("visibilitychange", this._onVisibilityChange);
      }
    };

    proto.showGameOverScreen = function (score) {
      this._gameOverResetChapter = this.activeBossChapter || 1;
      const res = typeof origShowGameOverScreen === "function" ? origShowGameOverScreen.apply(this, arguments) : undefined;
      return res;
    };

    proto.loadRoom = function (roomId) {
      if (this._gameOverResetChapter && roomId === "boss_ruins" && !this._insideChapterStartReset) {
        const ch = this._gameOverResetChapter;
        this._gameOverResetChapter = 0;
        this._insideChapterStartReset = true;
        try {
          return this.resetChapterToStart(ch);
        } finally {
          this._insideChapterStartReset = false;
        }
      }
      this._gameOverResetChapter = 0;
      this.initReliabilityHandlers();
      this.clearHeldInputs();
      return typeof origLoadRoom === "function" ? origLoadRoom.apply(this, arguments) : undefined;
    };

    proto.returnToMainMenu = function () {
      clearQuizTimers(this);
      _clearRetreatTimers(this);
      this._retreatStage = "idle";
      this.clearHeldInputs();
      this.bossRetryAttempt = 0;
      this.quizQuestionDurationSec = 20;
      if (typeof document !== "undefined") {
        document.getElementById("ui-layer")?.removeAttribute?.("data-practice");
        ["modal-boss-rematch", "boss-retreat-fade-overlay"].forEach((id) => {
          const modal = document.getElementById(id);
          if (modal && modal.classList) {
            modal.classList.remove("is-black");
            modal.classList.add("hidden");
          }
        });
      }
      return typeof origReturnToMainMenu === "function" ? origReturnToMainMenu.apply(this, arguments) : undefined;
    };

    proto.destroy = function () {
      clearQuizTimers(this);
      _clearRetreatTimers(this);
      this._retreatStage = "idle";
      this.clearHeldInputs();
      if (Array.isArray(this._bossTestListeners)) {
        this._bossTestListeners.forEach(({ el, ev, fn, capture }) => {
          if (el && typeof el.removeEventListener === "function") el.removeEventListener(ev, fn, Boolean(capture));
        });
        this._bossTestListeners = [];
      }
      this._bossTestUiBound = false;
      if (this._onReliabilityKeydown && typeof window !== "undefined" && typeof window.removeEventListener === "function") {
        window.removeEventListener("keydown", this._onReliabilityKeydown, true);
        this._onReliabilityKeydown = null;
      }
      if (this._onVisibilityChange && typeof document !== "undefined" && typeof document.removeEventListener === "function") {
        document.removeEventListener("visibilitychange", this._onVisibilityChange);
        this._onVisibilityChange = null;
      }
      this._reliabilityBound = false;
      if (typeof origDestroy === "function") return origDestroy.apply(this, arguments);
    };

    Engine.BOSS_REMATCH_PROFILES = BOSS_REMATCH_PROFILES;

    if (global.gameEngine && global.gameEngine instanceof Engine) {
      global.gameEngine.initReliabilityHandlers();
    }
    global.__HF_RELIABILITY_APPLIED__ = true;
  }

  (function wait() {
    if (global.TerraQuestSuperEngine && global.TerraQuestSuperEngine.prototype && global.__HF_CUTSCENE_ENGINE_APPLIED__) {
      applyReliabilityUpgrade(global.TerraQuestSuperEngine);
    } else if (typeof setTimeout === "function") {
      setTimeout(wait, 20);
    }
  })();
})(typeof window !== "undefined" ? window : globalThis);
