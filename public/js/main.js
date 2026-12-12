/* ==============================================================================
   AUDIO SYNTHESIZER ENGINE (8-BIT SFX & BGM CHIPTUNE SYNTH)
   ============================================================================== */
class RetroSoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.sfxGain = null;
    this.bgmGain = null;
    this.masterVol = 1.0;
    this.sfxVol = 0.8;
    this.bgmVol = 0.6;
    this.bgmInterval = null;
    this.bgmPlaying = false;
  }
  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.masterVol, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.sfxVol, this.ctx.currentTime);
      this.sfxGain.connect(this.masterGain);

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.setValueAtTime(this.bgmVol, this.ctx.currentTime);
      this.bgmGain.connect(this.masterGain);
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  setVolumes(master, bgm, sfx) {
    this.masterVol = Math.max(0, Math.min(1, master));
    this.bgmVol = Math.max(0, Math.min(1, bgm));
    this.sfxVol = Math.max(0, Math.min(1, sfx));
    if (this.ctx) {
      const now = this.ctx.currentTime;
      if (this.masterGain) this.masterGain.gain.setValueAtTime(this.masterVol, now);
      if (this.bgmGain) this.bgmGain.gain.setValueAtTime(this.bgmVol, now);
      if (this.sfxGain) this.sfxGain.gain.setValueAtTime(this.sfxVol, now);
    }
  }

  setMasterVolume(vol) {
    this.masterVol = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setValueAtTime(this.masterVol, this.ctx.currentTime);
    }
  }

  setBgmVolume(vol) {
    this.bgmVol = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.bgmGain) {
      this.bgmGain.gain.setValueAtTime(this.bgmVol, this.ctx.currentTime);
    }
  }

  setSfxVolume(vol) {
    this.sfxVol = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.sfxGain) {
      this.sfxGain.gain.setValueAtTime(this.sfxVol, this.ctx.currentTime);
    }
  }

  playJump() {
    this.init();
    if (this.sfxVol <= 0 || this.masterVol <= 0) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(450, now + 0.15);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(now + 0.15);
  }

  playCorrect() {
    this.init();
    if (this.sfxVol <= 0 || this.masterVol <= 0) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.setValueAtTime(660, now + 0.1);
    osc.frequency.setValueAtTime(880, now + 0.2);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.35);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(now + 0.35);
  }

  playWrong() {
    this.init();
    if (this.sfxVol <= 0 || this.masterVol <= 0) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.setValueAtTime(120, now + 0.15);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.3);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(now + 0.3);
  }

  playShoot() {
    this.init();
    if (this.sfxVol <= 0 || this.masterVol <= 0) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.1);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(now + 0.1);
  }

  playCoin() {
    this.init();
    if (this.sfxVol <= 0 || this.masterVol <= 0) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(988, now);
    osc.frequency.setValueAtTime(1318.5, now + 0.1);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.linearRampToValueAtTime(0.01, now + 0.3);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start();
    osc.stop(now + 0.3);
  }

  playVictory() {
    this.init();
    if (this.sfxVol <= 0 || this.masterVol <= 0) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6 (Triumphant victory fanfare)
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.1);
      gain.gain.setValueAtTime(0.18, now + idx * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.35);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + idx * 0.1);
      osc.stop(now + idx * 0.1 + 0.36);
    });
  }

  startBGM() {
    if (this.bgmPlaying) return;
    this.init();
    this.bgmPlaying = true;

    const melody = [
      261.63, 329.63, 392.00, 523.25,
      392.00, 329.63, 392.00, 440.00,
      349.23, 440.00, 523.25, 659.25,
      523.25, 440.00, 392.00, 329.63,
      293.66, 349.23, 440.00, 523.25,
      440.00, 349.23, 329.63, 293.66,
      261.63, 329.63, 392.00, 440.00,
      392.00, 329.63, 293.66, 261.63
    ];

    const bass = [
      130.81, 130.81, 130.81, 130.81,
      130.81, 130.81, 130.81, 130.81,
      174.61, 174.61, 174.61, 174.61,
      174.61, 174.61, 174.61, 174.61,
      146.83, 146.83, 146.83, 146.83,
      146.83, 146.83, 146.83, 146.83,
      196.00, 196.00, 196.00, 196.00,
      130.81, 130.81, 130.81, 130.81
    ];

    let noteIdx = 0;
    this.bgmInterval = setInterval(() => {
      if (!this.bgmPlaying || !this.ctx || this.bgmVol <= 0 || this.masterVol <= 0) {
        noteIdx = (noteIdx + 1) % melody.length;
        return;
      }
      const now = this.ctx.currentTime;

      // Melody note
      const mFreq = melody[noteIdx];
      const mOsc = this.ctx.createOscillator();
      const mGain = this.ctx.createGain();
      mOsc.type = "triangle";
      mOsc.frequency.setValueAtTime(mFreq, now);
      mGain.gain.setValueAtTime(0.04, now);
      mGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      mOsc.connect(mGain);
      mGain.connect(this.bgmGain);
      mOsc.start(now);
      mOsc.stop(now + 0.24);

      // Bass note
      if (noteIdx % 2 === 0) {
        const bFreq = bass[noteIdx];
        const bOsc = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bOsc.type = "sine";
        bOsc.frequency.setValueAtTime(bFreq, now);
        bGain.gain.setValueAtTime(0.05, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
        bOsc.connect(bGain);
        bGain.connect(this.bgmGain);
        bOsc.start(now);
        bOsc.stop(now + 0.46);
      }

      noteIdx = (noteIdx + 1) % melody.length;
    }, 260);
  }

  stopBGM() {
    this.bgmPlaying = false;
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }
}

/* ==============================================================================
       DATABASE: CHAPTER 1 LINEAR FUNDAMENTAL AGRICULTURE KNOWLEDGE & BOSS QUIZ
       ============================================================================== */
const MASTER_DATABASE = {
  // Stage-Specific Knowledge Trials (Altars aligned 1:1 with Chapter 1 Stages 1-1 to 1-10)
  roomTrials: {
    "holy_chapel": {
      title: "แท่นศิลาปฐพีสมบูรณ์ (Soil Composition Altar)",
      topic: "ด่าน 1-1 : องค์ประกอบของดินร่วนอุดมคติ",
      desc: "บันทึกหลักปฐพีวิทยาพื้นฐานว่าด้วยสัดส่วนดินอุดมคติทั้ง 4 ส่วน: แร่ธาตุ 45%, น้ำ 25%, อากาศ 25% และอินทรียวัตถุ 5%",
      questions: [
        {
          q: "ดินร่วนอุดมคติที่เหมาะสมกับการปลูกพืช ควรมีสัดส่วนของแร่ธาตุ : น้ำ : อากาศ : อินทรียวัตถุ กี่เปอร์เซ็นต์?",
          options: [
            "A) แร่ธาตุ 80% : น้ำ 10% : อากาศ 10% : อินทรียวัตถุ 0%",
            "B) แร่ธาตุ 45% : น้ำ 25% : อากาศ 25% : อินทรียวัตถุ 5%",
            "C) แร่ธาตุ 25% : น้ำ 50% : อากาศ 5% : อินทรียวัตถุ 20%",
            "D) แร่ธาตุ 10% : น้ำ 45% : อากาศ 45% : อินทรียวัตถุ 0%"
          ],
          correct: 1,
          exp: "ดินอุดมคติประกอบด้วย แร่ธาตุ 45%, น้ำในช่องว่างดิน 25%, อากาศในช่องว่างดิน 25% และอินทรียวัตถุ (ฮิวมัส) 5%"
        }
      ]
    },
    "drawbridge": {
      title: "แท่นไถพรวนเตรียมแปลง (Land Prep Altar)",
      topic: "ด่าน 1-2 : ขั้นตอนการเตรียมแปลงปลูก 5 ขั้นตอน",
      desc: "บันทึกขั้นตอนมาตรฐานก่อนเพาะปลูกเพื่อลดวัชพืช ฆ่าเชื้อโรคในดิน และทำให้ดินร่วนซุยระบายน้ำดี",
      questions: [
        {
          q: "เหตุใดในการเตรียมแปลงปลูกจึงต้องไถดะพลิกหน้าดินตากแดดทิ้งไว้ 7–14 วัน?",
          options: [
            "A) เพื่อให้ความร้อนและแสงแดดฆ่าเชื้อรา ไข่แมลง และเมล็ดวัชพืชในดิน",
            "B) เพื่อให้ดินแข็งเป็นหิน",
            "C) เพื่อไล่ไส้เดือนดินให้ออกไปทั้งหมด",
            "D) เพื่อลดอินทรียวัตถุในดินให้เป็นศูนย์"
          ],
          correct: 0,
          exp: "การไถดะตากแดด 7–14 วัน ช่วยให้รังสี UV และความร้อนทำลายเชื้อราก่อโรคและไข่แมลงศัตรูพืชในดิน"
        }
      ]
    },
    "abandoned_village": {
      title: "แท่นสมดุลกรด-ด่าง (Soil pH Altar)",
      topic: "ด่าน 1-3 : ค่าความเป็นกรด-ด่าง (pH) ของดิน",
      desc: "บันทึกการตรวจวัดค่า pH ดิน และการเลือกใช้วัสดุปรับปรุงดินเปรี้ยวหรือดินด่างให้กลับสู่ช่วง 6.0–7.0",
      questions: [
        {
          q: "ดินที่เหมาะสมกับการดูดซึมธาตุอาหารของพืชทั่วไปควรมีค่า pH อยู่ในช่วงใด?",
          options: [
            "A) pH 3.0 – 4.0",
            "B) pH 6.0 – 7.0",
            "C) pH 8.5 – 9.5",
            "D) pH 1.5 – 2.5"
          ],
          correct: 1,
          exp: "ช่วง pH 6.0 – 7.0 (กรดอ่อนถึงกลาง) ธาตุอาหารหลักและรองในดินจะละลายให้พืชดูดซึมได้ดีที่สุด"
        }
      ]
    },
    "rodenia_chapel": {
      title: "แท่นคัดเมล็ดและเรือนกล้า (Seed & Nursery Altar)",
      topic: "ด่าน 1-4 : การคัดเมล็ดพันธุ์และการเพาะต้นกล้า",
      desc: "บันทึกวิธีคัดเมล็ดด้วยน้ำ ปัจจัยการงอก 3 ประการ และความสำคัญของแสงสว่างในระยะต้นกล้า",
      questions: [
        {
          q: "การทดสอบเมล็ดพันธุ์ด้วยวิธีลอยน้ำ ควรเลือกเมล็ดแบบใดไปเพาะปลูก?",
          options: [
            "A) เมล็ดที่จมลงก้นภาชนะ เพราะมีเนื้อเมล็ดเต่งสมบูรณ์และสะสมอาหารเต็มที่",
            "B) เมล็ดที่ลอยเหนือผิวน้ำ",
            "C) เมล็ดที่มีรูมอดเจาะ",
            "D) เมล็ดที่แตกหักครึ่งซีก"
          ],
          correct: 0,
          exp: "เมล็ดที่จมน้ำมีความหนาแน่นสูงและเต่งสมบูรณ์ อัตราการงอกดี ส่วนเมล็ดลอยน้ำมักลีบหรือถูกแมลงเจาะ"
        }
      ]
    },
    "sewers": {
      title: "แท่นชลประทานเวหา (Irrigation Altar)",
      topic: "ด่าน 1-5 : ช่วงเวลาและระบบการให้น้ำพืช",
      desc: "บันทึกหลักการให้น้ำพืชอย่างประหยัด ถูกเวลา และสอดคล้องกับลักษณะของพืชแต่ละชนิด",
      questions: [
        {
          q: "ช่วงเวลาใดเหมาะสมที่สุดในการรดน้ำพืชเพื่อลดการระเหยและป้องกันโรคเชื้อรา?",
          options: [
            "A) เที่ยงตรงแดดจัด",
            "B) ช่วงเช้าตรู่ (06:00 – 08:00 น.)",
            "C) กลางดึกหลังเที่ยงคืน",
            "D) บ่ายสองโมง"
          ],
          correct: 1,
          exp: "รดน้ำเช้าตรู่พืชจะดูดน้ำไปสังเคราะห์แสงได้ทันที และหยดน้ำบนใบจะแห้งไวไม่สะสมความชื้นให้เชื้อราเจริญ"
        }
      ]
    },
    "buried_church": {
      title: "แท่นปุ๋ยหมักและจุลินทรีย์ดิน (Compost & Microbe Altar)",
      topic: "ด่าน 1-6 : ปุ๋ยหมักชีวภาพ ไส้เดือนดิน และราไมคอร์ไรซา",
      desc: "บันทึกบทบาทของอินทรียวัตถุและสิ่งมีชีวิตที่มีประโยชน์ใต้ดินที่ช่วยฟื้นฟูระบบรากพืช",
      questions: [
        {
          q: "เชื้อราดี 'ไมคอร์ไรซา (Mycorrhizae)' ที่อาศัยร่วมกับรากพืชมีหน้าที่หลักอย่างไร?",
          options: [
            "A) ช่วยขยายเครือข่ายเส้นใยให้รากพืชดูดซึมฟอสฟอรัสและน้ำได้ดีขึ้น",
            "B) ทำให้รากพืชเน่าตาย",
            "C) กัดกินใบพืช",
            "D) ปล่อยเกลือใส่ดิน"
          ],
          correct: 0,
          exp: "ไมคอร์ไรซาช่วยเพิ่มพื้นที่ผิวรากในการดูดซึมน้ำและธาตุฟอสฟอรัส โดยอาศัยอยู่ร่วมกับพืชแบบพึ่งพาอาศัยกัน"
        }
      ]
    },
    "white_cathedral": {
      title: "แท่นโภชนาการ N-P-K (Macronutrients Altar)",
      topic: "ด่าน 1-7 : หน้าที่ของธาตุอาหารหลัก N-P-K",
      desc: "บันทึกบทบาทเฉพาะของไนโตรเจน (N), ฟอสฟอรัส (P) และโพแทสเซียม (K) ตามระยะการเติบโตของพืช",
      questions: [
        {
          q: "หากต้องการบำรุงระยะติดดอกและพัฒนารากพืชให้แข็งแรง ควรเน้นธาตุอาหารหลักใด?",
          options: [
            "A) ฟอสฟอรัส (P)",
            "B) โซเดียม (Na)",
            "C) ตะกั่ว (Pb)",
            "D) คลอรีน (Cl)"
          ],
          correct: 0,
          exp: "ไนโตรเจน (N) บำรุงใบเขียว, ฟอสฟอรัส (P) บำรุงรากและดอก, และโพแทสเซียม (K) บำรุงผลและเมล็ด"
        }
      ]
    },
    "canyon": {
      title: "แท่นอนุรักษ์ดินและน้ำ (Soil Conservation Altar)",
      topic: "ด่าน 1-8 : การคลุมดิน หญ้าแฝก และฝายชะลอน้ำ",
      desc: "บันทึกภูมิปัญญาป้องกันหน้าดินพังทลายและการรักษาความชื้นในแปลงเกษตรอย่างยั่งยืน",
      questions: [
        {
          q: "การคลุมดินด้วยฟางข้าว (Mulching) ให้ผลดีต่อแปลงปลูกอย่างไร?",
          options: [
            "A) รักษาความชื้น ลดการระเหยของน้ำ และช่วยคลุมป้องกันวัชพืช",
            "B) ทำให้ดินแห้งเร็วขึ้น",
            "C) เร่งให้หน้าดินถูกน้ำพัดพัง",
            "D) ทำให้รากพืชขาดอากาศ"
          ],
          correct: 0,
          exp: "วัสดุคลุมดินอย่างฟางข้าวช่วยลดการระเหยน้ำได้ถึง 50% รักษาอุณหภูมิดิน และย่อยสลายเป็นปุ๋ยอินทรีย์ได้"
        }
      ]
    },
    "pilgrimage": {
      title: "แท่นพืชหมุนเวียนและปุ๋ยพืชสด (Rotation Altar)",
      topic: "ด่าน 1-9 : การปลูกพืชหมุนเวียนและปุ๋ยพืชสดตระกูลถั่ว",
      desc: "บันทึกการสลับชนิดพืชเพื่อตัดวงจรโรคแมลง และการใช้แบคทีเรียไรโซเบียมในปมรากถั่วเติมไนโตรเจนให้ดิน",
      questions: [
        {
          q: "พืชตระกูลถั่ว เช่น ปอเทือง หรือถั่วพร้า เมื่อปลูกแล้วไถกลบเป็นปุ๋ยพืชสดจะช่วยเติมธาตุใดให้ดินมากที่สุด?",
          options: [
            "A) ธาตุไนโตรเจน (N) จากไรโซเบียมในปมราก",
            "B) สารปรอท",
            "C) ก๊าซคาร์บอนมอนอกไซด์",
            "D) เกลือแกง"
          ],
          correct: 0,
          exp: "ปมรากพืชตระกูลถั่วมีแบคทีเรียไรโซเบียมที่ตรึงก๊าซไนโตรเจนจากอากาศมาเป็นอาหารพืชได้"
        }
      ]
    },
    "lunar_gallery": {
      title: "แท่นหลังการเก็บเกี่ยวและคลังเมล็ด (Post-Harvest Altar)",
      topic: "ด่าน 1-10 : การเก็บเกี่ยว คัดเกรด และเก็บรักษาเมล็ดพันธุ์",
      desc: "บันทึกช่วงเวลาเก็บเกี่ยว การลดความสูญเสียหลังการเก็บเกี่ยว และการเก็บรักษาเมล็ดพันธุ์ระยะยาว",
      questions: [
        {
          q: "การเก็บรักษาเมล็ดพันธุ์ระยะยาวในคลังเมล็ดพันธุ์มาตรฐาน ควรคุมอุณหภูมิและความชื้นสัมพัทธ์เมล็ดที่เท่าใด?",
          options: [
            "A) -18°C และความชื้นเมล็ด 4% – 6%",
            "B) +40°C และความชื้นเมล็ด 80%",
            "C) +15°C และแช่ในน้ำสะอาด",
            "D) ตากแดดกลางแจ้งตลอดเวลา"
          ],
          correct: 0,
          exp: "อุณหภูมิ -18°C และความชื้นต่ำ 4%–6% ช่วยชะลอเมตาบอลิซึมและป้องกันน้ำแข็งแทงเซลล์เมล็ดเสียหาย"
        }
      ]
    }
  },

  // 10 Comprehensive Master Questions for the Chapter 1 Boss Battle (1:1 Aligned with Stages 1-1 to 1-10)
  bossQuestions: [
    {
      q: "1. (ด่าน 1-1 องค์ประกอบดิน) ดินร่วนอุดมคติที่เหมาะสมแก่การปลูกพืช ควรมีสัดส่วนแร่ธาตุ : น้ำ : อากาศ : อินทรียวัตถุ อยู่ที่เท่าใด?",
      options: [
        "A) แร่ธาตุ 75% : น้ำ 10% : อากาศ 10% : อินทรียวัตถุ 5%",
        "B) แร่ธาตุ 45% : น้ำ 25% : อากาศ 25% : อินทรียวัตถุ 5%",
        "C) แร่ธาตุ 30% : น้ำ 40% : อากาศ 10% : อินทรียวัตถุ 20%",
        "D) แร่ธาตุ 50% : น้ำ 45% : อากาศ 5% : อินทรียวัตถุ 0%"
      ],
      correct: 1,
      exp: "ดินร่วนอุดมคติประกอบด้วยของแข็ง 50% (แร่ธาตุ 45% + อินทรียวัตถุ 5%) และช่องว่าง 50% (น้ำ 25% + อากาศ 25%)"
    },
    {
      q: "2. (ด่าน 1-2 การเตรียมแปลงปลูก) ลำดับขั้นตอนการเตรียมแปลงปลูก 5 ขั้นตอนที่ถูกต้องที่สุดคือข้อใด?",
      options: [
        "A) ยกร่องแปลง -> หว่านปุ๋ยคอก -> กำจัดวัชพืช -> ไถแปร -> ไถดะ",
        "B) กำจัดวัชพืช -> ไถดะตากดิน 7-14 วัน -> ไถแปรย่อยดิน -> ใส่ปุ๋ยคอก -> ยกร่องระบายน้ำ",
        "C) ไถแปรย่อยดิน -> รดน้ำท่วม -> ยกร่อง -> ไถดะตากดิน -> กำจัดวัชพืช",
        "D) ใส่ปุ๋ยคอก -> ยกร่อง -> หว่านเมล็ด -> ไถดะกลบทับ -> กำจัดวัชพืช"
      ],
      correct: 1,
      exp: "ต้องกำจัดวัชพืชก่อน แล้วไถดะตากดิน 7-14 วันฆ่าเชื้อโรคและไข่แมลง จากนั้นไถแปรย่อยดิน คลุกปุ๋ยคอก และยกร่องระบายน้ำ"
    },
    {
      q: "3. (ด่าน 1-3 การปรับค่า pH ดิน) พืชทั่วไปดูดซึมธาตุอาหารได้ดีที่สุดที่ค่า pH ใด และหากดินเป็นกรดจัด (pH < 5.5) ควรแก้อย่างไร?",
      options: [
        "A) ค่าเหมาะสมคือ pH 3.5 – 4.5 และแก้ดินกรดด้วยการเติมผงกำมะถัน",
        "B) ค่าเหมาะสมคือ pH 6.0 – 7.0 และแก้ดินกรดจัดด้วยการใส่ปูนขาวหรือโดโลไมท์",
        "C) ค่าเหมาะสมคือ pH 8.5 – 9.5 และแก้ดินกรดด้วยการรดน้ำส้มสายชู",
        "D) ค่าเหมาะสมคือ pH 1.0 – 2.0 และแก้ดินกรดด้วยการโรยเกลือแกง"
      ],
      correct: 1,
      exp: "ค่า pH 6.0 – 7.0 เหมาะสมที่สุด ดินกรดจัดแก้ด้วยปูนขาวหรือโดโลไมท์ (ส่วนดินด่างจัดแก้ด้วยกำมะถันหรือปุ๋ยหมัก)"
    },
    {
      q: "4. (ด่าน 1-4 คัดเมล็ดและเพาะกล้า) หลักการคัดเมล็ดพันธุ์ด้วยน้ำ ปัจจัยการงอก 3 ประการ และการดูแลต้นกล้าที่ถูกต้องคือข้อใด?",
      options: [
        "A) เลือกเมล็ดลอยน้ำ, ใช้ปุ๋ยเคมีเข้มข้น, และคลุมมืดสนิทตลอดเวลา",
        "B) เลือกเมล็ดจมน้ำที่เต่งสมบูรณ์, ใช้ความชื้น-อุณหภูมิ 25-30°C-ออกซิเจน, และให้แสงเพียงพอป้องกันต้นกล้ายืด (Etiolation)",
        "C) เลือกเมล็ดแตกหัก, แช่น้ำขังมิดเมล็ดตลอด 1 เดือน, และเก็บในตู้แช่แข็ง -18°C",
        "D) เลือกเมล็ดลีบเบา, ใช้ความร้อน 55°C, และรดน้ำเฉพาะตอนเที่ยงแดดจัด"
      ],
      correct: 1,
      exp: "เมล็ดจมน้ำคือเมล็ดเต่งสมบูรณ์ ต้องการความชื้น อุณหภูมิพอเหมาะ และออกซิเจนเพื่องอก จากนั้นต้องรับแสงพอดีไม่ให้ต้นยืดผอม"
    },
    {
      q: "5. (ด่าน 1-5 ระบบให้น้ำพืช) ช่วงเวลาใดเหมาะสมที่สุดในการรดน้ำพืช และระบบใดประหยัดน้ำส่งตรงโคนรากไม้ผลได้ดีที่สุด?",
      options: [
        "A) เที่ยงตรงแดดจัด และสาดน้ำท่วมทั้งแปลง",
        "B) ช่วงเช้าตรู่ (06:00–08:00 น.) และใช้ระบบน้ำหยด (Drip Irrigation)",
        "C) กลางดึก 24:00 น. และใช้สายยางฉีดแรงๆ บนใบทุกวัน",
        "D) บ่ายสองโมง และปล่อยน้ำขังลึกท่วมยอดต้นไม้"
      ],
      correct: 1,
      exp: "รดน้ำเช้าตรู่พืชดูดน้ำไปสังเคราะห์แสงทันที ใบแห้งไวไม่เกิดรา และระบบน้ำหยดช่วยส่งน้ำตรงสู่ราก ลดการระเหยได้ดีที่สุด"
    },
    {
      q: "6. (ด่าน 1-6 ปุ๋ยหมักและจุลินทรีย์ดิน) การหมักปุ๋ยอินทรีย์ที่ดีและบทบาทของสิ่งมีชีวิตดีในดิน (ไส้เดือนดิน & ราไมคอร์ไรซา) ข้อใดถูกต้อง?",
      options: [
        "A) ใช้เศษใบไม้แห้ง+เศษพืชสด+มูลสัตว์, ไส้เดือนช่วยพรวนดินสร้างโพรงอากาศ, และราไมคอร์ไรซาช่วยรากดูดฟอสฟอรัสและน้ำ",
        "B) ใส่ถุงพลาสติกและน้ำยาฟอกขาวลงถังหมัก, ไส้เดือนกัดรากตาย, และไมคอร์ไรซาทำให้ใบไหม้",
        "C) เผาเศษใบไม้ให้หมดทุกครั้งเพราะจุลินทรีย์ดินทำให้ดินแข็ง",
        "D) ใส่ปุ๋ยเคมีอย่างเดียวตลอดปีเพื่อกำจัดไส้เดือนและเชื้อราทั้งหมดในดิน"
      ],
      correct: 0,
      exp: "ปุ๋ยหมักใช้อินทรียวัตถุจากใบไม้แห้ง (C) สลับพืชสด/มูลสัตว์ (N) โดยมีไส้เดือนดินพรวนอากาศ และไมคอร์ไรซาช่วยดูดซึมฟอสฟอรัส"
    },
    {
      q: "7. (ด่าน 1-7 ธาตุอาหารหลัก N-P-K) หน้าที่หลักของไนโตรเจน (N), ฟอสฟอรัส (P) และโพแทสเซียม (K) ตรงกับข้อใด?",
      options: [
        "A) N บำรุงดอก, P บำรุงลำต้น, K ฆ่าแมลง",
        "B) N บำรุงใบและลำต้นเขียว, P บำรุงรากและกระตุ้นการออกดอก, K บำรุงผลและเมล็ดเต่งสะสมแป้งน้ำตาล",
        "C) N ทำให้ใบเหลือง, P ทำให้รากเน่า, K ลดความหวานผลไม้",
        "D) ทั้ง N-P-K มีหน้าที่เดียวคือใช้ปรับค่า pH ของน้ำเท่านั้น"
      ],
      correct: 1,
      exp: "หลักจำง่าย: N = ใบ (โตไวเขียว), P = รากและดอก (แข็งแรงติดดอก), K = ผลและเมล็ด (สร้างแป้ง น้ำตาล รสชาติและน้ำหนักดี)"
    },
    {
      q: "8. (ด่าน 1-8 คลุมดินและอนุรักษ์ดิน) ข้อใดกล่าวถูกต้องเกี่ยวกับการคลุมดินด้วยฟางข้าว (Mulching) และการใช้หญ้าแฝกอนุรักษ์ดิน?",
      options: [
        "A) ฟางข้าวช่วยเก็บความชื้นลดการระเหยน้ำได้ 50% และรากหญ้าแฝกหยั่งลึก 3–5 เมตรสานเป็นกำแพงใต้ดินยึดหน้าดิน",
        "B) การเผาฟางข้าวบนแปลงและการไถขึ้นลงตามความชันจะช่วยรักษาหน้าดินได้ดีที่สุด",
        "C) หญ้าแฝกเป็นวัชพืชที่รากตื้นมาก ควรขุดทิ้งให้หมดจากคันดิน",
        "D) ฝายชะลอน้ำและนาขั้นบันไดทำให้น้ำไหลแรงขึ้นเพื่อพัดดินลงแม่น้ำ"
      ],
      correct: 0,
      exp: "คลุมฟางช่วยรักษาความชื้นและคุมวัชพืช ส่วนหญ้าแฝกมีรากแนวดิ่งลึก 3–5 ม. ช่วยยึดหน้าดินร่วมกับนาขั้นบันไดและฝายชะลอน้ำ"
    },
    {
      q: "9. (ด่าน 1-9 พืชหมุนเวียนและปุ๋ยพืชสด) ประโยชน์ของการปลูกพืชหมุนเวียนและการปลูกปอเทือง/พืชตระกูลถั่วไถกลบเป็นปุ๋ยพืชสดคืออะไร?",
      options: [
        "A) ตัดวงจรโรคแมลงศัตรูพืช และแบคทีเรียไรโซเบียมในปมรากถั่วช่วยตรึงไนโตรเจนจากอากาศเพิ่มความอุดมสมบูรณ์ให้ดิน",
        "B) ทำให้ศัตรูพืชชนิดเดิมเพิ่มจำนวนขึ้นทุกปีอย่างต่อเนื่อง",
        "C) ดูดธาตุไนโตรเจนออกจากดินจนหมดสิ้นภายใน 1 สัปดาห์",
        "D) ทำให้ดินกลายเป็นหินแข็งไม่สามารถปลูกพืชต่อได้"
      ],
      correct: 0,
      exp: "ปลูกพืชสลับตระกูล (ใบ -> ผล/ธัญพืช -> ถั่ว -> หัว) ช่วยตัดวงจรโรคแมลง และปมรากถั่วมีไรโซเบียมตรึงไนโตรเจนสู่ดินเมื่อไถกลบ"
    },
    {
      q: "10. (ด่าน 1-10 การเก็บเกี่ยวและหลังการเก็บเกี่ยว) หลักปฏิบัติในการเก็บเกี่ยวผลผลิตและเก็บรักษาเมล็ดพันธุ์ระยะยาวข้อใดถูกต้องที่สุด?",
      options: [
        "A) เก็บเกี่ยวตอนบ่ายแดดจัด กองรวมผลเน่าไว้ด้วยกัน และเก็บเมล็ดที่ +35°C ความชื้น 40%",
        "B) เก็บเกี่ยวช่วงเช้าอากาศเย็น คัดผลเน่าเสียและมีแผลออกทันที และเก็บเมล็ดพันธุ์ที่อุณหภูมิ -18°C ความชื้น 4%–6%",
        "C) เก็บเกี่ยวผลอ่อนดิบทุกชนิด รดน้ำพรมผลผลิตก่อนเก็บ และใส่ถุงปิดทึบตากแดด",
        "D) เก็บเมล็ดพันธุ์ไว้ในน้ำอุ่นเพื่อให้เมล็ดงอกตลอดเวลาในคลัง"
      ],
      correct: 1,
      exp: "เก็บเกี่ยวช่วงเช้าลดความร้อนสะสม คัดผลเสียออกป้องกันโรคและก๊าซเอทิลีนลาม และจำศีลเมล็ดพันธุ์ระยะยาวที่ -18°C ความชื้น 4%–6%"
    }
  ]
};


/* ==============================================================================
       SUPER MEGA ENGINE CONTROLLER (STATE, MINIGAMES & RENDERING)
       ============================================================================== */
class TerraQuestSuperEngine {
  constructor() {
    this.canvas = document.getElementById("gameCanvas");
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = 960 * dpr;
    this.canvas.height = 540 * dpr;
    this.ctx = this.canvas.getContext("2d");
    this.ctx.scale(dpr, dpr);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = "high";

    this.sound = new RetroSoundEngine();

    this.bgImage = new window.Image();
    this.bgImage.src = "/images/village_bg.jpg";

    this.player = {
      name: "ผู้กล้า",
      gender: "farmer_m",
      x: 150,
      y: 392,
      vx: 0,
      vy: 0,
      dx: 0,
      dy: 0,
      width: 32,
      height: 48,
      speed: 4.5,
      jumpPower: 12,
      isGrounded: true,
      facingRight: true,
      state: 'idle',
      frameCount: 0,
      custom: {
        hat: "none",
        hairStyle: "short",
        hairColor: "#e17055",
        shirt: "overalls",
        shirtColor: "#2a5298",
        pants: "jeans",
        pantsColor: "#1a252c",
        costume: "none"
      }
    };

    this.tempName = "";
    this.namingLang = "TH"; // "TH" or "EN"
    this.namingStage = "TYPING"; // "TYPING" or "CONFIRMING"
    this.gridRow = 0;
    this.gridCol = 0;

    this.gravity = 0.65;
    this.groundY = 440;
    this.currentIslandIndex = 0;
    this.gameState = "MAIN_MENU";
    this.currentSaveSlot = 1;
    this.cameraX = 0;
    this.worldWidth = 2400;
    this.currentRoomId = "holy_chapel";
    this.roomsDiscovered = { "holy_chapel": true };
    this.selectedMapRoomId = "holy_chapel";
    this.showMapSidebar = false; // Toggleable side inspection card
    this.mapPanX = 0;
    this.mapPanY = 0;
    this.isDraggingMap = false;
    this.mapDragStartX = 0;
    this.mapDragStartY = 0;
    this.lastMapClickTime = 0;
    this.lastMapClickNode = null;
    this.inventory = [];
    this.npcAppearances = {};
    this.notification = null;
    this.mapAnimTimer = 0;
    this.dialogueLines = [];
    this.dialogueIndex = 0;
    this.isDestroyed = false;

    this.currentQuestionIdx = 0;
    this.quizTimer = 20;
    this.quizInterval = null;
    this.isSubmittingQuizAnswer = false;
    this.bossQuizScore = 0;
    this.totalScore = 0;
    this.bossHp = 100;
    this.minigamesCompleted = {
      ch1_1: false,
      ch1_2: false,
      ch1_3: false,
      ch1_4: false,
      ch1_5: false,
      ch1_6: false,
      ch1_7: false,
      ch1_8: false,
      ch1_9: false,
      ch1_10: false
    };

    this.particles = [];
    this.selectedCrops = [];
    this.cutsceneQueue = [];
    this.currentCutsceneStep = null;
    this.cutsceneTimer = 0;
    this.resumeState = "PLAYING";

    // Unified Chapter 1 Interactive Minigame Suite State (Stages 1-1 to 1-10)
    this.ch1Mg = {
      active: false,
      stageNum: 1,
      animFrame: null,
      state: {}
    };

    // Boss combo system
    this.bossCombo = 0;

    // Minigame result callback
    this.minigameResultCallback = null;

    // Main Menu chase animation state
    this.menuChase = {
      heroX: 200,
      heroY: 392,
      demonX: 50,
      demonY: 360,
      direction: 1,
      heroSpeed: 3.2,
      demonSpeed: 2.6,
      frameCount: 0,
      panicTimer: 0,
      dustParticles: [],
      stars: []
    };
    // Pre-generate menu stars
    for (let i = 0; i < 50; i++) {
      this.menuChase.stars.push({
        x: Math.random() * 960,
        y: Math.random() * 300,
        size: Math.random() * 2 + 1,
        twinkleSpeed: 0.02 + Math.random() * 0.04
      });
    }

    this.defineWorldMap();
    this.loadRoom(this.currentRoomId);

    // Settings state & persistence
    this.settings = {
      masterVol: 100,
      bgmVol: 60,
      sfxVol: 80,
      scanlines: true,
      particles: true,
      vignette: true,
      fontScale: "normal"
    };
    this.loadSettings();
    this.applySettings();

    this.currentUser = null;
    this.initUserSession();

    this.keys = {};
    this.initEvents();
    this.gameLoop();
  }

  /* ===== USER ACCOUNT & SAVE SCOPING ===== */
  async initUserSession() {
    try {
      const res = await fetch("/api/me");
      if (res.ok) {
        const data = await res.json();
        this.currentUser = data.user || null;
      }
    } catch (e) {
      console.warn("Could not fetch user session:", e);
      this.currentUser = null;
    }
    this.updateSaveSlotsAccountBadge();
  }

  updateSaveSlotsAccountBadge() {
    const badgeEl = document.getElementById("save-slots-account-badge");
    if (!badgeEl) return;
    if (this.currentUser) {
      const uName = this.currentUser.username || this.currentUser.name || "ผู้ใช้";
      badgeEl.innerHTML = `👤 บัญชีผู้เล่น: <b style="color: var(--gold-highlight); font-weight: 700;">${uName}</b> <span style="color: #64748b;">(ID: ${this.currentUser.id})</span> — บันทึกแยกเฉพาะบัญชีนี้ 🔒`;
    } else {
      badgeEl.innerHTML = `👤 โหมดผู้เล่นทั่วไป (Guest) — <span style="color: #fbbf24;">บันทึกแยกเฉพาะเครื่องนี้ (แนะนำเข้าสู่ระบบเพื่อความปลอดภัย)</span>`;
    }
  }

  getSaveSlotKey(slotId) {
    const userPart = this.currentUser ? `u_${this.currentUser.id}_` : "guest_";
    return `harvest_frontier_${userPart}save_slot_${slotId}`;
  }

  getSlotData(slotId) {
    try {
      const key = this.getSaveSlotKey(slotId);
      let raw = localStorage.getItem(key);
      if (!raw && this.currentUser) {
        // Legacy migration: check un-prefixed key from earlier versions
        const legacyKey = "harvest_frontier_save_slot_" + slotId;
        const legacyRaw = localStorage.getItem(legacyKey);
        if (legacyRaw) {
          localStorage.setItem(key, legacyRaw);
          localStorage.removeItem(legacyKey);
          raw = legacyRaw;
        }
      }
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.warn("Could not read slot data", e);
    }
    return null;
  }

  resetGameProgressState() {
    this.totalScore = 0;
    this.inventory = [];
    this.roomsDiscovered = { holy_chapel: true };
    this.minigamesCompleted = {
      ch1_1: false,
      ch1_2: false,
      ch1_3: false,
      ch1_4: false,
      ch1_5: false,
      ch1_6: false,
      ch1_7: false,
      ch1_8: false,
      ch1_9: false,
      ch1_10: false
    };
    this.ch1Mg = { active: false, stageNum: 1, animFrame: null, state: {} };
    this.npcAppearances = {};
    this.player.name = "ผู้กล้า";
    this.player.gender = "farmer_m";
    this.player.x = 150;
    this.player.y = 392;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.dx = 0;
    this.player.dy = 0;
    this.player.custom = {
      hat: "none",
      hairStyle: "short",
      hairColor: "#e17055",
      shirt: "overalls",
      shirtColor: "#2a5298",
      pants: "jeans",
      pantsColor: "#1a252c",
      costume: "none"
    };
    this.cameraX = 0;
  }

  /* ===== SETTINGS: Load, Save, Apply ===== */
  loadSettings() {
    try {
      const saved = localStorage.getItem("harvest_frontier_settings");
      if (saved) {
        this.settings = { ...this.settings, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.warn("Could not load settings from localStorage", e);
    }
  }

  saveSettings() {
    try {
      localStorage.setItem("harvest_frontier_settings", JSON.stringify(this.settings));
      this.showNotification("💾 บันทึกการตั้งค่าเรียบร้อยแล้ว!", "#00f5d4");
    } catch (e) {
      console.warn("Could not save settings to localStorage", e);
    }
  }

  applySettings() {
    this.sound.setVolumes(
      this.settings.masterVol / 100,
      this.settings.bgmVol / 100,
      this.settings.sfxVol / 100
    );

    if (this.settings.bgmVol > 0 && this.settings.masterVol > 0) {
      this.sound.startBGM();
    } else {
      this.sound.stopBGM();
    }

    const scanlineEl = document.getElementById("scanline-overlay");
    if (scanlineEl) {
      scanlineEl.style.display = this.settings.scanlines ? "block" : "none";
    }

    // Font Scale Application
    const fontScale = this.settings.fontScale || "normal";
    if (document.body) {
      document.body.classList.remove("font-scale-normal", "font-scale-large", "font-scale-xlarge");
      document.body.classList.add(`font-scale-${fontScale}`);
    }

    const groupFontScale = document.getElementById("group-font-scale");
    if (groupFontScale) {
      const btns = groupFontScale.querySelectorAll(".settings-btn-choice");
      btns.forEach((btn) => {
        btn.classList.toggle("active", btn.getAttribute("data-scale") === fontScale);
      });
    }

    const sMaster = document.getElementById("slider-vol-master");
    const vMaster = document.getElementById("val-vol-master");
    if (sMaster && vMaster) {
      sMaster.value = this.settings.masterVol;
      vMaster.innerText = this.settings.masterVol + "%";
    }

    const sBgm = document.getElementById("slider-vol-bgm");
    const vBgm = document.getElementById("val-vol-bgm");
    if (sBgm && vBgm) {
      sBgm.value = this.settings.bgmVol;
      vBgm.innerText = this.settings.bgmVol + "%";
    }

    const sSfx = document.getElementById("slider-vol-sfx");
    const vSfx = document.getElementById("val-vol-sfx");
    if (sSfx && vSfx) {
      sSfx.value = this.settings.sfxVol;
      vSfx.innerText = this.settings.sfxVol + "%";
    }

    const tScan = document.getElementById("toggle-scanlines");
    if (tScan) tScan.checked = !!this.settings.scanlines;

    const tPart = document.getElementById("toggle-particles");
    if (tPart) tPart.checked = !!this.settings.particles;

    const tVig = document.getElementById("toggle-vignette");
    if (tVig) tVig.checked = !!this.settings.vignette;
  }

  toggleSettings() {
    const modal = document.getElementById("modal-settings");
    if (modal) {
      const isOpening = modal.classList.contains("hidden");
      if (isOpening) {
        this.sound.playCoin();
        this.applySettings();
        modal.classList.remove("hidden");
      } else {
        this.sound.playShoot();
        modal.classList.add("hidden");
      }
    }
  }

  defineWorldMap() {
    this.WORLD_MAP = {
      /* ============================================================================
         CHAPTER 1 : เกาะการเกษตร (พื้นฐานการเกษตร — เรียงเส้นตรง 10 ด่าน + แดนล่มสลาย)
         1-1 -> 1-2 -> 1-3 -> 1-4 -> 1-5 -> 1-6 -> 1-7 -> 1-8 -> 1-9 -> 1-10 -> Boss
         ============================================================================ */
      "holy_chapel": {
        id: "holy_chapel",
        chapter: 1,
        stageNum: 1,
        prevStageId: null,
        nextStageId: "drawbridge",
        name: "Soil Composition Lab (Stage 1/10)",
        nameTh: "บทที่ 1 ด่านที่ 1 : ศูนย์วิเคราะห์เนื้อดินและองค์ประกอบดิน",
        shortNameTh: "1-1 องค์ประกอบดิน",
        shortNameEn: "Ch1-1 Soil Ratio",
        icon: "🪨",
        subtitle: "Ideal Loam Composition: 45% Mineral, 25% Water, 25% Air, 5% Humus",
        theme: "sanctum",
        color: "#52b788",
        width: 1850,
        mapX: 75, mapY: 185,
        altars: ["แท่นศิลาปฐพีสมบูรณ์ (ด่าน 1-1)"],
        npcs: ["ครูฝึกปฐพีวิทยา เวนเดตต้า"],
        poi: ["เครื่องวิเคราะห์สัดส่วนดินร่วนอุดมคติ"],
        equipment: ["จอบวัดชั้นดิน"],
        spells: ["ปรับสมดุลโครงสร้างดินร่วน"],
        items: [],
        boss: "-",
        connections: ["drawbridge"],
        entities: [
          {
            type: "npc", id: "vendetta", x: 350, y: 392, width: 32, height: 48,
            name: "ครูฝึกปฐพี เวนเดตต้า", icon: "👩‍🌾", gender: "farmer_f",
            dialogue: [
              "ยินดีต้อนรับสู่ 'เกาะการเกษตร (บทที่ 1)' ด่านที่ 1 : ศูนย์วิเคราะห์เนื้อดินและองค์ประกอบดิน!",
              "ก่อนจะปลูกพืชใดๆ เกษตรกรต้องรู้จักหัวใจของดินก่อน: ดินร่วนอุดมคติที่เหมาะแก่พืช 100% แบ่งเป็นของแข็ง 50% และช่องว่าง 50%!",
              "จำสัดส่วนทองคำนี้ให้แม่น: แร่ธาตุ 45% + น้ำ 25% + อากาศ 25% + อินทรียวัตถุ (ฮิวมัส) 5%!",
              "แวะกด [E] ที่เครื่องวิเคราะห์ดินทางขวา เพื่อผสมสัดส่วนดินให้สมบูรณ์แบบ แล้วเปิดประตูสู่ด่านที่ 2 : ลานเตรียมแปลงปลูก!"
            ]
          },
          {
            type: "minigame_ch1_1", id: "mg_ch1_1", x: 640, y: 400, width: 52, height: 40,
            name: "🪨 เครื่องผสมสัดส่วนดินร่วนอุดมคติ", icon: "🪨"
          },
          {
            type: "altar", id: "altar_holy", x: 1050, y: 380, width: 44, height: 60,
            name: "แท่นศิลาปฐพีสมบูรณ์ (ด่าน 1-1)", icon: "🪨"
          },
          {
            type: "portal", id: "portal_to_drawbridge", targetRoom: "drawbridge", spawnX: 90,
            x: 1680, y: 350, width: 52, height: 90, name: "🚪 สู่ ด่าน 1-2 : เตรียมแปลงปลูก", icon: "🚪",
            reqMinigame: "ch1_1"
          }
        ]
      },

      "drawbridge": {
        id: "drawbridge",
        chapter: 1,
        stageNum: 2,
        prevStageId: "holy_chapel",
        nextStageId: "abandoned_village",
        name: "Land Preparation Field (Stage 2/10)",
        nameTh: "บทที่ 1 ด่านที่ 2 : ลานเตรียมแปลงปลูกและไถตากดิน",
        shortNameTh: "1-2 เตรียมแปลงปลูก",
        shortNameEn: "Ch1-2 Land Prep",
        icon: "🚜",
        subtitle: "5-Step Land Prep: Weed, Plow & Solarize, Harrow, Manure, Raised Beds",
        theme: "ruins",
        color: "#84cc16",
        width: 1950,
        mapX: 155, mapY: 345,
        altars: ["แท่นไถพรวนเตรียมแปลง (ด่าน 1-2)"],
        npcs: ["ปราชญ์เตรียมแปลง ลุงมั่น"],
        poi: ["ลานจำลองเตรียมแปลงปลูก 5 ขั้นตอน"],
        equipment: ["ไถผานและคราดพรวนดิน"],
        spells: ["รังสีสุริยะฆ่าเชื้อในดิน"],
        items: [],
        boss: "-",
        connections: ["holy_chapel", "abandoned_village"],
        entities: [
          {
            type: "portal", id: "portal_back_1", targetRoom: "holy_chapel", spawnX: 1560,
            x: 40, y: 350, width: 50, height: 90, name: "🚪 กลับ ด่าน 1-1 : องค์ประกอบดิน", icon: "🚪"
          },
          {
            type: "npc", id: "watchman", x: 400, y: 392, width: 32, height: 48,
            name: "ปราชญ์เตรียมแปลง ลุงมั่น", icon: "👨‍🌾",
            dialogue: [
              "มาถึงด่านที่ 2 แล้ว! เมื่อรู้จักเนื้อดินแล้ว ขั้นต่อไปคือ 'การเตรียมแปลงปลูก' ทั้ง 5 ขั้นตอนอย่างถูกวิธี!",
              "ขั้นที่ 1: กำจัดวัชพืชก่อน • ขั้นที่ 2: ไถดะพลิกหน้าดินตากแดด 7–14 วัน ให้แดดฆ่าเชื้อราและไข่แมลงในดิน!",
              "ขั้นที่ 3: ไถแปรย่อยดินให้ร่วนซุย • ขั้นที่ 4: คลุกปุ๋ยคอกอินทรียวัตถุ • ขั้นที่ 5: ยกร่องแปลงปลูกเพื่อระบายน้ำดี รากจะได้ไม่เน่า!",
              "ไปที่ลานเตรียมแปลงด้านขวาแล้วเรียงลำดับทั้ง 5 ขั้นให้ถูกต้อง เพื่อเปิดประตูไปสู่ด่านที่ 3 : ปรับสมดุลค่า pH ดิน!"
            ]
          },
          {
            type: "minigame_ch1_2", id: "mg_ch1_2", x: 740, y: 400, width: 52, height: 40,
            name: "🚜 ลานจำลองเตรียมแปลงปลูก 5 ขั้นตอน", icon: "🚜"
          },
          {
            type: "altar", id: "altar_bridge", x: 1180, y: 380, width: 44, height: 60,
            name: "แท่นไถพรวนเตรียมแปลง (ด่าน 1-2)", icon: "🚜"
          },
          {
            type: "portal", id: "portal_to_village", targetRoom: "abandoned_village", spawnX: 90,
            x: 1780, y: 350, width: 52, height: 90, name: "🚪 สู่ ด่าน 1-3 : ปรับค่า pH ดิน", icon: "🚪",
            reqMinigame: "ch1_2"
          }
        ]
      },

      "abandoned_village": {
        id: "abandoned_village",
        chapter: 1,
        stageNum: 3,
        prevStageId: "drawbridge",
        nextStageId: "rodenia_chapel",
        name: "Soil pH Calibration Lab (Stage 3/10)",
        nameTh: "บทที่ 1 ด่านที่ 3 : สถานีวัดและปรับสมดุลกรด-ด่างของดิน (pH)",
        shortNameTh: "1-3 ปรับค่า pH ดิน",
        shortNameEn: "Ch1-3 Soil pH",
        icon: "🧪",
        subtitle: "Optimal Soil pH 6.0 - 7.0 using Lime, Dolomite & Sulfur",
        theme: "lab",
        color: "#2ec4b6",
        width: 1950,
        mapX: 235, mapY: 185,
        altars: ["แท่นสมดุลกรด-ด่าง (ด่าน 1-3)"],
        npcs: ["นักเคมีดิน ดร.มีนา"],
        poi: ["ห้องปฏิบัติการปรับสมดุล pH ดิน 3 แปลง"],
        equipment: ["เครื่องวัด pH มิเตอร์"],
        spells: ["สลายดินเปรี้ยวดินด่าง"],
        items: [],
        boss: "-",
        connections: ["drawbridge", "rodenia_chapel"],
        entities: [
          {
            type: "portal", id: "portal_back_2", targetRoom: "drawbridge", spawnX: 1640,
            x: 40, y: 350, width: 50, height: 90, name: "🚪 กลับ ด่าน 1-2 : เตรียมแปลงปลูก", icon: "🚪"
          },
          {
            type: "npc", id: "villager", x: 400, y: 392, width: 32, height: 48,
            name: "นักเคมีดิน ดร.มีนา", icon: "🧪", gender: "farmer_f",
            dialogue: [
              "ยินดีต้อนรับสู่ด่านที่ 3 : สถานีวัดและปรับสมดุลกรด-ด่าง (pH) ของดิน! เตรียมแปลงดีแค่ไหน ถ้าดินเป็นกรดหรือด่างจัด พืชก็ดูดซึมปุ๋ยไม่ได้!",
              "ค่า pH ที่เหมาะสมที่สุดกับพืชส่วนใหญ่คือ '6.0 – 7.0' (กรดอ่อนถึงเป็นกลาง)!",
              "วิธีจำง่ายๆ: ถ้า 'ดินเป็นกรดจัด (pH ต่ำกว่า 5.5)' ให้เติม ปูนขาว หรือ โดโลไมท์ เพื่อเพิ่มค่า pH... แต่ถ้า 'ดินเป็นด่างจัด (pH สูงกว่า 7.5)' ให้เติม ผงกำมะถัน หรือปุ๋ยหมัก!",
              "จงช่วยปรับสมดุล pH ดินทั้ง 3 แปลงในห้องทดลองด้านขวาให้อยู่ในช่วง 6.0 – 7.0 เพื่อเปิดทางสู่ด่านที่ 4 : คัดเมล็ดและเพาะต้นกล้า!"
            ]
          },
          {
            type: "minigame_ch1_3", id: "mg_ch1_3", x: 740, y: 400, width: 52, height: 40,
            name: "🧪 ห้องทดลองปรับสมดุล pH ดิน 3 แปลง", icon: "🧪"
          },
          {
            type: "altar", id: "altar_village", x: 1180, y: 380, width: 44, height: 60,
            name: "แท่นสมดุลกรด-ด่าง (ด่าน 1-3)", icon: "🧪"
          },
          {
            type: "portal", id: "portal_to_rodenia", targetRoom: "rodenia_chapel", spawnX: 90,
            x: 1780, y: 350, width: 52, height: 90, name: "🚪 สู่ ด่าน 1-4 : คัดเมล็ดและเพาะกล้า", icon: "🚪",
            reqMinigame: "ch1_3"
          }
        ]
      },

      "rodenia_chapel": {
        id: "rodenia_chapel",
        chapter: 1,
        stageNum: 4,
        prevStageId: "abandoned_village",
        nextStageId: "sewers",
        name: "Seed Selection & Nursery (Stage 4/10)",
        nameTh: "บทที่ 1 ด่านที่ 4 : เรือนคัดเมล็ดพันธุ์และเพาะต้นกล้า",
        shortNameTh: "1-4 คัดเมล็ด-เพาะกล้า",
        shortNameEn: "Ch1-4 Seeds",
        icon: "🌱",
        subtitle: "Seed Sink Test, 3 Germination Factors & Preventing Etiolation",
        theme: "chapel",
        color: "#a855f7",
        width: 1950,
        mapX: 315, mapY: 345,
        altars: ["แท่นคัดเมล็ดและเรือนกล้า (ด่าน 1-4)"],
        npcs: ["นักเพาะพันธุ์ ซิสเตอร์บีทริซ"],
        poi: ["อ่างลอยน้ำคัดเมล็ด & ตู้เพาะต้นกล้า"],
        equipment: ["ตะแกรงคัดเมล็ดสมบูรณ์"],
        spells: ["พลังแห่งการงอกงาม"],
        items: [],
        boss: "-",
        connections: ["abandoned_village", "sewers"],
        entities: [
          {
            type: "portal", id: "portal_back_3", targetRoom: "abandoned_village", spawnX: 1640,
            x: 40, y: 350, width: 50, height: 90, name: "🚪 กลับ ด่าน 1-3 : ปรับค่า pH ดิน", icon: "🚪"
          },
          {
            type: "npc", id: "sister_beatrice", x: 400, y: 392, width: 32, height: 48,
            name: "ซิสเตอร์ บีทริซ", icon: "🌱", gender: "farmer_f",
            dialogue: [
              "ด่านที่ 4 : ดินพร้อมแล้ว ก็ได้เวลา 'คัดเลือกเมล็ดพันธุ์และเพาะต้นกล้า'! เมล็ดดีมีชัยไปกว่าครึ่ง!",
              "เวลาคัดเมล็ดด้วยวิธีแช่น้ำ: จงเลือกเฉพาะ 'เมล็ดที่จมน้ำ' เพราะเต่งสมบูรณ์มีอาหารเต็ม ส่วนเมล็ดที่ลอยน้ำคือเมล็ดลีบให้คัดทิ้ง!",
              "ปัจจัยสำคัญ 3 อย่างในการงอกของเมล็ดคือ: ความชื้น (น้ำพอดี) + อุณหภูมิพอเหมาะ (25–30°C) + ออกซิเจน... และเมื่อต้นกล้างอกต้องให้แสงเพียงพอ เพื่อไม่ให้ต้นยืดตัวผอมสูงอ่อนแอ (Etiolation)!",
              "ทดลองคัดเมล็ดจมน้ำและตั้งค่าตู้เพาะกล้าทางขวามือ เพื่อเปิดประตูไปสู่ด่านที่ 5 : ระบบให้น้ำพืช!"
            ]
          },
          {
            type: "minigame_ch1_4", id: "mg_ch1_4", x: 740, y: 400, width: 52, height: 40,
            name: "🌱 โต๊ะคัดเมล็ดจมน้ำ & ตู้เพาะต้นกล้า", icon: "🌱"
          },
          {
            type: "altar", id: "altar_rodenia", x: 1180, y: 380, width: 44, height: 60,
            name: "แท่นคัดเมล็ดและเรือนกล้า (ด่าน 1-4)", icon: "🌱"
          },
          {
            type: "portal", id: "portal_to_sewers", targetRoom: "sewers", spawnX: 90,
            x: 1780, y: 350, width: 52, height: 90, name: "🚪 สู่ ด่าน 1-5 : ระบบให้น้ำพืช", icon: "🚪",
            reqMinigame: "ch1_4"
          }
        ]
      },

      "sewers": {
        id: "sewers",
        chapter: 1,
        stageNum: 5,
        prevStageId: "rodenia_chapel",
        nextStageId: "buried_church",
        name: "Irrigation & Watering Systems (Stage 5/10)",
        nameTh: "บทที่ 1 ด่านที่ 5 : เขตชลประทานและหลักการให้น้ำพืช",
        shortNameTh: "1-5 ระบบให้น้ำพืช",
        shortNameEn: "Ch1-5 Watering",
        icon: "💧",
        subtitle: "Morning Watering (06:00-08:00), Drip Irrigation, Sprinklers & Basins",
        theme: "sewer",
        color: "#00f5d4",
        width: 1950,
        mapX: 395, mapY: 185,
        altars: ["แท่นชลประทานเวหา (ด่าน 1-5)"],
        npcs: ["วิศวกรชลประทาน สายชล"],
        poi: ["ศูนย์ตั้งเวลาและจ่ายน้ำชลประทาน 3 แปลง"],
        equipment: ["หัวจ่ายน้ำหยดแม่นยำ"],
        spells: ["สายน้ำแห่งชีวิต"],
        items: [],
        boss: "-",
        connections: ["rodenia_chapel", "buried_church"],
        entities: [
          {
            type: "portal", id: "portal_back_4", targetRoom: "rodenia_chapel", spawnX: 1640,
            x: 40, y: 350, width: 50, height: 90, name: "🚪 กลับ ด่าน 1-4 : คัดเมล็ด-เพาะกล้า", icon: "🚪"
          },
          {
            type: "npc", id: "ratkin", x: 400, y: 392, width: 32, height: 48,
            name: "วิศวกรชลประทาน สายชล", icon: "💧",
            dialogue: [
              "ด่านที่ 5 : เมื่อลงกล้าปลูกแล้ว สิ่งสำคัญที่สุดคือ 'การให้น้ำที่ถูกเวลาและถูกระบบ'!",
              "เวลาที่ดีที่สุดในการรดน้ำต้นไม้คือ 'ช่วงเช้าตรู่ (06:00–08:00 น.)' เพราะพืชจะดูดน้ำไปสังเคราะห์แสงได้ทันที และหยดน้ำบนใบจะแห้งไวไม่เกิดโรคเชื้อรา!",
              "ส่วนการเลือกระบบน้ำ: ไม้ผลและมะเขือเทศใช้ 'ระบบน้ำหยด' เพื่อประหยัดน้ำส่งตรงราก • ผักใบกว้างพุ่มเตี้ยใช้ 'มินิสปริงเกลอร์' • และนาข้าวใช้ 'ระบบร่องและคันนาขังน้ำตื้น'!",
              "จงวางแผนตั้งเวลารดน้ำและเลือกท่อจ่ายน้ำทั้ง 3 แปลงทางขวา เพื่อเปิดทางสู่ด่านที่ 6 : ปุ๋ยหมักและจุลินทรีย์ดิน!"
            ]
          },
          {
            type: "minigame_ch1_5", id: "mg_ch1_5", x: 740, y: 400, width: 52, height: 40,
            name: "💧 ศูนย์ตั้งเวลาและจ่ายน้ำชลประทาน", icon: "💧"
          },
          {
            type: "altar", id: "altar_sewers", x: 1180, y: 380, width: 44, height: 60,
            name: "แท่นชลประทานเวหา (ด่าน 1-5)", icon: "💧"
          },
          {
            type: "portal", id: "portal_to_buried", targetRoom: "buried_church", spawnX: 90,
            x: 1780, y: 350, width: 52, height: 90, name: "🚪 สู่ ด่าน 1-6 : ปุ๋ยหมัก-จุลินทรีย์", icon: "🚪",
            reqMinigame: "ch1_5"
          }
        ]
      },

      "buried_church": {
        id: "buried_church",
        chapter: 1,
        stageNum: 6,
        prevStageId: "sewers",
        nextStageId: "white_cathedral",
        name: "Organic Compost & Soil Life (Stage 6/10)",
        nameTh: "บทที่ 1 ด่านที่ 6 : อุโมงค์ปุ๋ยหมักอินทรีย์และสิ่งมีชีวิตในดิน",
        shortNameTh: "1-6 ปุ๋ยหมัก-จุลินทรีย์",
        shortNameEn: "Ch1-6 Compost",
        icon: "🪱",
        subtitle: "Bio-Composting, Earthworm Aeration & Mycorrhizae Symbiosis",
        theme: "catacombs",
        color: "#c084fc",
        width: 1950,
        mapX: 475, mapY: 345,
        altars: ["แท่นปุ๋ยหมักและจุลินทรีย์ดิน (ด่าน 1-6)"],
        npcs: ["นักจุลชีววิทยาดิน ดร.รากแก้ว"],
        poi: ["ถังหมักปุ๋ยอินทรีย์ & อุโมงค์ไส้เดือนดิน"],
        equipment: ["หัวเชื้อจุลินทรีย์ดี"],
        spells: ["เครือข่ายไมคอร์ไรซา"],
        items: [],
        boss: "-",
        connections: ["sewers", "white_cathedral"],
        entities: [
          {
            type: "portal", id: "portal_back_5", targetRoom: "sewers", spawnX: 1640,
            x: 40, y: 350, width: 50, height: 90, name: "🚪 กลับ ด่าน 1-5 : ระบบให้น้ำพืช", icon: "🚪"
          },
          {
            type: "npc", id: "captured_witch", x: 400, y: 392, width: 32, height: 48,
            name: "ดร.รากแก้ว นักจุลชีวฯ", icon: "🪱", gender: "farmer_f",
            dialogue: [
              "ด่านที่ 6 : ดินที่มีชีวิตต้องเต็มไปด้วย 'อินทรียวัตถุจากปุ๋ยหมัก' และ 'ผู้ช่วยใต้ดิน'!",
              "การทำปุ๋ยหมักอินทรีย์ที่ดีต้องผสม ใบไม้แห้ง (ให้คาร์บอน C), เศษผัก/หญ้าสด (ให้ไนโตรเจน N), มูลสัตว์ และน้ำหมักจุลินทรีย์ — ห้ามใส่พลาสติกหรือสารเคมีเด็ดขาด!",
              "ในดินยังมีฮีโร่ 2 ชนิดคือ 'ไส้เดือนดิน' ที่ช่วยพรวนดินสร้างโพรงอากาศ และ 'เชื้อราไมคอร์ไรซา (Mycorrhizae)' ที่ช่วยรากดูดซึมฟอสฟอรัสและน้ำ!",
              "ปรุงปุ๋ยหมักชีวภาพและจับคู่หน้าที่สิ่งมีชีวิตดีในดินทางขวามือ เพื่อเปิดประตูสู่ด่านที่ 7 : ธาตุอาหารหลักพืช N-P-K!"
            ]
          },
          {
            type: "minigame_ch1_6", id: "mg_ch1_6", x: 740, y: 400, width: 52, height: 40,
            name: "🪱 ถังหมักปุ๋ยอินทรีย์ & นิเวศไส้เดือนดิน", icon: "🪱"
          },
          {
            type: "altar", id: "altar_buried", x: 1180, y: 380, width: 44, height: 60,
            name: "แท่นปุ๋ยหมักและจุลินทรีย์ดิน (ด่าน 1-6)", icon: "🪱"
          },
          {
            type: "portal", id: "portal_to_cathedral", targetRoom: "white_cathedral", spawnX: 90,
            x: 1780, y: 350, width: 52, height: 90, name: "🚪 สู่ ด่าน 1-7 : ธาตุอาหารหลัก N-P-K", icon: "🚪",
            reqMinigame: "ch1_6"
          }
        ]
      },

      "white_cathedral": {
        id: "white_cathedral",
        chapter: 1,
        stageNum: 7,
        prevStageId: "buried_church",
        nextStageId: "canyon",
        name: "Plant Nutrition & N-P-K Clinic (Stage 7/10)",
        nameTh: "บทที่ 1 ด่านที่ 7 : ศาลาโภชนาการพืชและธาตุอาหารหลัก N-P-K",
        shortNameTh: "1-7 ธาตุอาหาร N-P-K",
        shortNameEn: "Ch1-7 NPK",
        icon: "🌾",
        subtitle: "Nitrogen (Leaves), Phosphorus (Roots/Flowers), Potassium (Fruit/Grain)",
        theme: "cathedral",
        color: "#ffd166",
        width: 1950,
        mapX: 555, mapY: 185,
        altars: ["แท่นโภชนาการ N-P-K (ด่าน 1-7)"],
        npcs: ["ผู้พิทักษ์โภชนาการพืช ไอยรา"],
        poi: ["คลินิกวินิจฉัยและจ่ายปุ๋ย N-P-K ตามระยะพืช"],
        equipment: ["ชุดตรวจวิเคราะห์ธาตุอาหาร"],
        spells: ["ออร่าธาตุอาหารหลักครบสูตร"],
        items: [],
        boss: "-",
        connections: ["buried_church", "canyon"],
        entities: [
          {
            type: "portal", id: "portal_back_6", targetRoom: "buried_church", spawnX: 1640,
            x: 40, y: 350, width: 50, height: 90, name: "🚪 กลับ ด่าน 1-6 : ปุ๋ยหมัก-จุลินทรีย์", icon: "🚪"
          },
          {
            type: "npc", id: "priestess", x: 400, y: 392, width: 32, height: 48,
            name: "ผู้พิทักษ์โภชนาการ ไอยรา", icon: "🌾", gender: "farmer_f",
            dialogue: [
              "ด่านที่ 7 : มาเรียนรู้สูตรทองของอาหารพืชทั้ง 3 ชนิด — 'N - P - K' ตามระยะการเติบโต!",
              "• ไนโตรเจน (N) : บำรุงใบและลำต้นให้เขียวโตไว (ใช้ในระยะต้นอ่อน-สร้างใบ)\n• ฟอสฟอรัส (P) : บำรุงรากแข็งแรงและกระตุ้นการออกดอก (ใช้ในระยะเร่งราก-ติดดอก)",
              "• โพแทสเซียม (K) : ช่วยสังเคราะห์แป้งและน้ำตาล บำรุงผลให้หวาน เมล็ดเต่ง น้ำหนักดี (ใช้ในระยะลงหัว-ติดผล-ออกรวง)!",
              "เข้าไปตรวจอาการและจ่ายปุ๋ย N-P-K ให้พืชทั้ง 3 ระยะที่คลินิกทางขวา เพื่อเปิดทางสู่ด่านที่ 8 : การคลุมดินและอนุรักษ์ดิน!"
            ]
          },
          {
            type: "minigame_ch1_7", id: "mg_ch1_7", x: 740, y: 400, width: 52, height: 40,
            name: "🌾 คลินิกวินิจฉัยและจ่ายปุ๋ย N-P-K ตามระยะพืช", icon: "🌾"
          },
          {
            type: "altar", id: "altar_cathedral", x: 1180, y: 380, width: 44, height: 60,
            name: "แท่นโภชนาการ N-P-K (ด่าน 1-7)", icon: "🌾"
          },
          {
            type: "portal", id: "portal_to_canyon", targetRoom: "canyon", spawnX: 90,
            x: 1780, y: 350, width: 52, height: 90, name: "🚪 สู่ ด่าน 1-8 : คลุมดิน-อนุรักษ์ดิน", icon: "🚪",
            reqMinigame: "ch1_7"
          }
        ]
      },

      "canyon": {
        id: "canyon",
        chapter: 1,
        stageNum: 8,
        prevStageId: "white_cathedral",
        nextStageId: "pilgrimage",
        name: "Mulching & Soil Conservation (Stage 8/10)",
        nameTh: "บทที่ 1 ด่านที่ 8 : เนินอนุรักษ์ดิน การคลุมดิน และหญ้าแฝก",
        shortNameTh: "1-8 อนุรักษ์ดิน-น้ำ",
        shortNameEn: "Ch1-8 Conserve",
        icon: "🛡️",
        subtitle: "Straw Mulching (50% Moisture Saved), Vetiver Walls (3-5m), Check Dams",
        theme: "canyon",
        color: "#fb5607",
        width: 1950,
        mapX: 635, mapY: 345,
        altars: ["แท่นอนุรักษ์ดินและน้ำ (ด่าน 1-8)"],
        npcs: ["ปราชญ์อนุรักษ์ดิน พนา"],
        poi: ["ลานจำลองคลุมดิน ฝายชะลอน้ำ และกำแพงหญ้าแฝก"],
        equipment: ["ฟางคลุมดินและกล้าหญ้าแฝก"],
        spells: ["กำแพงรากหญ้าแฝกยึดพสุธา"],
        items: [],
        boss: "-",
        connections: ["white_cathedral", "pilgrimage"],
        entities: [
          {
            type: "portal", id: "portal_back_7", targetRoom: "white_cathedral", spawnX: 1640,
            x: 40, y: 350, width: 50, height: 90, name: "🚪 กลับ ด่าน 1-7 : ธาตุอาหาร N-P-K", icon: "🚪"
          },
          {
            type: "npc", id: "hermit", x: 400, y: 392, width: 32, height: 48,
            name: "ปราชญ์อนุรักษ์ดิน พนา", icon: "🛡️",
            dialogue: [
              "ด่านที่ 8 : แม้ดินจะมีปุ๋ยดี แต่ถ้าเจอแดดเผาหรือฝนชะล้าง หน้าดินที่อุดมสมบูรณ์จะพังทลายหายไปหมด!",
              "1) การคลุมดินด้วยฟางข้าว (Mulching) ช่วยรักษาความชื้นและลดการระเหยน้ำได้ถึง 50% แถมคุมวัชพืชได้ด้วย!",
              "2) การปลูก 'หญ้าแฝก' ตามแนวระดับ — รากแฝกจะหยั่งลึกแนวดิ่ง 3–5 เมตร สานเป็นกำแพงใต้ดินยึดหน้าดินไว้! ร่วมกับทำนาขั้นบันไดและฝายชะลอน้ำ (Check Dam)!",
              "รีบไปติดตั้งระบบอนุรักษ์ดินทั้ง 3 อย่างทางขวา เพื่อหยุดการชะล้างหน้าดิน และเปิดทางสู่ด่านที่ 9 : พืชหมุนเวียนและปุ๋ยพืชสด!"
            ]
          },
          {
            type: "minigame_ch1_8", id: "mg_ch1_8", x: 740, y: 400, width: 52, height: 40,
            name: "🛡️ ปฏิบัติการคลุมดิน ฝายชะลอน้ำ & หญ้าแฝก", icon: "🛡️"
          },
          {
            type: "altar", id: "altar_canyon", x: 1180, y: 380, width: 44, height: 60,
            name: "แท่นอนุรักษ์ดินและน้ำ (ด่าน 1-8)", icon: "🛡️"
          },
          {
            type: "portal", id: "portal_to_pilgrimage", targetRoom: "pilgrimage", spawnX: 90,
            x: 1780, y: 350, width: 52, height: 90, name: "🚪 สู่ ด่าน 1-9 : พืชหมุนเวียน-ปุ๋ยพืชสด", icon: "🚪",
            reqMinigame: "ch1_8"
          }
        ]
      },

      "pilgrimage": {
        id: "pilgrimage",
        chapter: 1,
        stageNum: 9,
        prevStageId: "canyon",
        nextStageId: "lunar_gallery",
        name: "Crop Rotation & Green Manure (Stage 9/10)",
        nameTh: "บทที่ 1 ด่านที่ 9 : ทุ่งเกษตรหมุนเวียนและปุ๋ยพืชสดตระกูลถั่ว",
        shortNameTh: "1-9 พืชหมุนเวียน",
        shortNameEn: "Ch1-9 Rotation",
        icon: "🔄",
        subtitle: "4-Season Crop Rotation & Rhizobium Nitrogen Fixation",
        theme: "skywalk",
        color: "#38bdf8",
        width: 1950,
        mapX: 715, mapY: 185,
        altars: ["แท่นพืชหมุนเวียนและปุ๋ยพืชสด (ด่าน 1-9)"],
        npcs: ["อัศวินเกษตรหมุนเวียน นที"],
        poi: ["วงล้อวางแผนปลูกพืชหมุนเวียน 4 ฤดู"],
        equipment: ["เมล็ดปอเทืองปุ๋ยพืชสด"],
        spells: ["วงล้อไรโซเบียมตรึงไนโตรเจน"],
        items: [],
        boss: "-",
        connections: ["canyon", "lunar_gallery"],
        entities: [
          {
            type: "portal", id: "portal_back_8", targetRoom: "canyon", spawnX: 1640,
            x: 40, y: 350, width: 50, height: 90, name: "🚪 กลับ ด่าน 1-8 : อนุรักษ์ดิน-น้ำ", icon: "🚪"
          },
          {
            type: "npc", id: "paladin", x: 400, y: 392, width: 32, height: 48,
            name: "อัศวินเกษตร นที", icon: "🔄",
            dialogue: [
              "ด่านที่ 9 : ถ้าปลูกพืชชนิดเดิมซ้ำๆ ทั้งปี ดินจะจืดและโรคแมลงจะระบาดหนัก! ทางแก้คือ 'การปลูกพืชหมุนเวียน (Crop Rotation)'!",
              "เรียงลำดับสลับตระกูลอย่างชาญฉลาด: 1) พืชกินใบ -> 2) พืชผล/ธัญพืช -> 3) พืชตระกูลถั่ว/ปอเทือง -> 4) พืชหัวลงดิน!",
              "ความลับอยู่ที่ 'พืชตระกูลถั่วและปอเทือง' — ที่ปมรากมีแบคทีเรีย 'ไรโซเบียม' ช่วยตรึงไนโตรเจน (N) จากอากาศ เมื่อไถกลบช่วงออกดอกเป็น 'ปุ๋ยพืชสด' ดินจะกลับมามีพลังทันที!",
              "จงจัดวงล้อพืชหมุนเวียน 4 ฤดูและไถกลบปุ๋ยพืชสดทางขวา เพื่อเปิดประตูสู่ด่านที่ 10 : การเก็บเกี่ยวและคลังเมล็ด!"
            ]
          },
          {
            type: "minigame_ch1_9", id: "mg_ch1_9", x: 740, y: 400, width: 52, height: 40,
            name: "🔄 วงล้อพืชหมุนเวียน 4 ฤดู & ปุ๋ยพืชสด", icon: "🔄"
          },
          {
            type: "altar", id: "altar_pilgrim", x: 1180, y: 380, width: 44, height: 60,
            name: "แท่นพืชหมุนเวียนและปุ๋ยพืชสด (ด่าน 1-9)", icon: "🔄"
          },
          {
            type: "portal", id: "portal_to_lunar", targetRoom: "lunar_gallery", spawnX: 90,
            x: 1780, y: 350, width: 52, height: 90, name: "🚪 สู่ ด่าน 1-10 : เก็บเกี่ยว-คลังเมล็ด", icon: "🚪",
            reqMinigame: "ch1_9"
          }
        ]
      },

      "lunar_gallery": {
        id: "lunar_gallery",
        chapter: 1,
        stageNum: 10,
        prevStageId: "pilgrimage",
        nextStageId: "boss_ruins",
        name: "Harvest & Post-Harvest Sanctuary (Stage 10/10)",
        nameTh: "บทที่ 1 ด่านที่ 10 : วิหารการเก็บเกี่ยวและวิทยาการหลังการเก็บเกี่ยว",
        shortNameTh: "1-10 เก็บเกี่ยว-เก็บรักษา",
        shortNameEn: "Ch1-10 Harvest",
        icon: "🧺",
        subtitle: "Morning Harvest, Defect Sorting & Long-Term Seed Storage (-18°C, 4-6% RH)",
        theme: "lunar",
        color: "#c77dff",
        width: 2100,
        mapX: 795, mapY: 345,
        altars: ["แท่นหลังการเก็บเกี่ยวและคลังเมล็ด (ด่าน 1-10)"],
        npcs: ["ปราชญ์แห่งการเก็บเกี่ยว จันทรา"],
        poi: ["สถานีคัดเกรดผลผลิตและตู้เก็บรักษาเมล็ดพันธุ์", "ประตูมหาศึกประชันปัญญาบอส"],
        equipment: ["ตะกร้าเก็บเกี่ยวบุนวม", "ตู้อนุรักษ์เมล็ดพันธุ์"],
        spells: ["ผนึกความสดและพันธุกรรม"],
        items: [],
        boss: "ปีศาจแห่งความไม่รู้ (The Demon of Ignorance)",
        connections: ["pilgrimage", "boss_ruins"],
        entities: [
          {
            type: "portal", id: "portal_back_9", targetRoom: "pilgrimage", spawnX: 1640,
            x: 40, y: 350, width: 50, height: 90, name: "🚪 กลับ ด่าน 1-9 : พืชหมุนเวียน", icon: "🚪"
          },
          {
            type: "npc", id: "moon_witch", x: 400, y: 392, width: 32, height: 48,
            name: "ปราชญ์ จันทรา", icon: "🧺", gender: "farmer_f",
            dialogue: [
              "ยินดีต้อนรับสู่ด่านสุดท้ายของบทที่ 1 — ด่านที่ 10 : การเก็บเกี่ยวและวิทยาการหลังการเก็บเกี่ยว!",
              "1) ช่วงเวลาเก็บเกี่ยวที่ดีที่สุดคือ 'ช่วงเช้าอากาศเย็น' เพื่อลดความร้อนสะสมและการสูญเสียน้ำของผลผลิต!",
              "2) หลังเก็บเกี่ยวต้อง 'คัดแยกผลเน่าเสียและมีแผลแมลงเจาะออกทันที' ไม่ให้น้ำเชื้อมันลามไปผลดี!",
              "3) การเก็บรักษาเมล็ดพันธุ์ระยะยาวในคลังเมล็ด ต้องลดความชื้นเมล็ดให้อยู่ที่ '4% – 6%' และแช่เย็นที่ '-18°C'!\nผ่านภารกิจนี้แล้วก้าวเข้าประตูมิติด้านขวาเพื่อปะทะ 'ปีศาจแห่งความไม่รู้' กันได้เลย!"
            ]
          },
          {
            type: "minigame_ch1_10", id: "mg_ch1_10", x: 780, y: 400, width: 52, height: 40,
            name: "🧺 สถานีคัดเกรดผลผลิต & คลังเมล็ดพันธุ์", icon: "🧺"
          },
          {
            type: "altar", id: "altar_lunar", x: 1260, y: 380, width: 44, height: 60,
            name: "แท่นหลังการเก็บเกี่ยวและคลังเมล็ด (ด่าน 1-10)", icon: "🧺"
          },
          {
            type: "portal", id: "portal_boss", x: 1920, y: 350, width: 60, height: 90,
            name: "🌀 สู่ แดนล่มสลาย (เผชิญหน้าบอสบทที่ 1)", icon: "🌀"
          }
        ]
      },

      "boss_ruins": {
        id: "boss_ruins",
        chapter: 1,
        stageNum: 11,
        prevStageId: "lunar_gallery",
        nextStageId: null,
        name: "Cataclysmic Void of Ignorance",
        nameTh: "แดนล่มสลาย : มิติปีศาจแห่งความไม่รู้",
        shortNameTh: "แดนล่มสลาย",
        shortNameEn: "Ruined Void",
        icon: "🌋",
        subtitle: "Cataclysmic Wasteland & Domain of the Demon of Ignorance",
        theme: "cataclysm",
        color: "#d90429",
        width: 1800,
        mapX: 885, mapY: 265,
        altars: ["แท่นผนึกอสูรโบราณ"],
        npcs: ["ปีศาจแห่งความไม่รู้ (The Demon of Ignorance)"],
        poi: ["ซากปรักหักพังแห่งอารยธรรมเกษตร", "แท่นประชันปัญญาบรรพกาล"],
        equipment: ["ศิลาแห่งปัญญาศักดิ์สิทธิ์"],
        spells: ["แสงแห่งปัญญาชำระล้างความมืด"],
        items: [],
        boss: "จอมอสูรบรรพกาล : ปีศาจแห่งความไม่รู้ (The Demon of Ignorance)",
        connections: ["lunar_gallery"],
        entities: [
          {
            type: "portal", id: "portal_to_lunar", targetRoom: "lunar_gallery", spawnX: 1760,
            x: 50, y: 350, width: 50, height: 90, name: "🚪 กลับสู่ ด่าน 1-10 : เก็บเกี่ยว-คลังเมล็ด", icon: "🚪"
          },
          {
            type: "boss", id: "boss_demon", x: 1050, y: 150, width: 220, height: 270,
            name: "🔥 ปีศาจแห่งความไม่รู้ (The Demon of Ignorance)", icon: "👹"
          }
        ]
      },

      /* ============================================================================
         CHAPTER 2 : ธรรมชาติหยั่งแท้ — เกาะพืชพรรณ (Botanical Island : 10 ด่าน กัดกร่อนจากปีศาจ)
         คนละเกาะกับบทที่ 1 (เกาะการเกษตร) เน้นโครงสร้างและสรีรวิทยาของพืชพรรณล้วนๆ
         ============================================================================ */
      "ch2_stage_1": {
        id: "ch2_stage_1",
        chapter: 2,
        stageNum: 1,
        corruptionLevel: 1,
        weatherType: "toxic_mist",
        weatherNameTh: "🌫️ หมอกกรดกัดกร่อนเปลือกเมล็ด",
        prevStageId: null,
        nextStageId: "ch2_stage_2",
        name: "Cracked Cotyledon Bluff (Stage 1/10)",
        nameTh: "บทที่ 2 ด่านที่ 1 : ผาเมล็ดพันธุ์ปริร้าว",
        shortNameTh: "2-1 ผาเมล็ดร้าว",
        shortNameEn: "Ch2-1 Seed Bluff",
        icon: "🌰",
        subtitle: "Corroded Seed Coats & Dormant Embryos",
        theme: "ch2_corrupted",
        subTheme: "seed_bluff",
        color: "#a855f7",
        width: 1800,
        mapX: 95, mapY: 185,
        altars: ["แท่นศิลาใบเลี้ยงร้าว"],
        npcs: ["นักพฤกษศาสตร์เมล็ดพันธุ์"],
        poi: ["สุสานเมล็ดพันธุ์ยักษ์ปริแตก", "ร่องรอยเปลือกหุ้มเมล็ดที่ถูกกัดกร่อน"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch2_stage_2"],
        entities: [
          {
            type: "npc", id: "ch2_npc_1", x: 420, y: 392, width: 32, height: 48,
            name: "นักพฤกษศาสตร์เมล็ดพันธุ์", icon: "🌰",
            dialogue: [
              "ยินดีต้อนรับสู่ 'เกาะพืชพรรณ' (บทที่ 2)... เกาะแห่งนี้คือคนละเกาะกับเกาะการเกษตรในบทที่ 1 ที่เจ้าเพิ่งผ่านมา!",
              "ที่นี่คือแหล่งกำเนิดสรีรวิทยาของพืชพรรณทั้งปวง แต่บัดนี้เปลือกหุ้มเมล็ด (Seed Coat) และใบเลี้ยง (Cotyledon) ยักษ์กำลังถูกหมอกกรดกัดกร่อนจนปริแตก!",
              "ที่ด่านสุดท้าย (ด่าน 10) มี 'อสูรพฤกษาต้องสาป' บอสประจำเกาะพืชพรรณเฝ้าอยู่... เดินชิดขอบขวาของจอเพื่อมุ่งหน้าสู่ด่านที่ 2 ได้เลย!"
            ]
          },
          {
            type: "altar", id: "altar_ch2_1", x: 950, y: 380, width: 44, height: 60,
            name: "แท่นศิลาใบเลี้ยงร้าว (ด่าน 1)", icon: "🌰"
          }
        ]
      },

      "ch2_stage_2": {
        id: "ch2_stage_2",
        chapter: 2,
        stageNum: 2,
        corruptionLevel: 2,
        weatherType: "spore_wind",
        weatherNameTh: "🍃 ลมละอองสปอร์มืดพัดรากแก้ว",
        prevStageId: "ch2_stage_1",
        nextStageId: "ch2_stage_3",
        name: "Blood-Taproot Abyss (Stage 2/10)",
        nameTh: "บทที่ 2 ด่านที่ 2 : หุบเหวรากแก้วสูบโลหิต",
        shortNameTh: "2-2 เหวรากแก้ว",
        shortNameEn: "Ch2-2 Taproot",
        icon: "🫚",
        subtitle: "Corrupted Taproots & Withered Root Hairs",
        theme: "ch2_corrupted",
        subTheme: "taproot_abyss",
        color: "#9333ea",
        width: 1800,
        mapX: 180, mapY: 345,
        altars: [],
        npcs: ["ผู้พิทักษ์ระบบรากพืช"],
        poi: ["เสารากแก้วยักษ์อาบพิษ", "โครงข่ายขนรากที่เหี่ยวแห้ง"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch2_stage_1", "ch2_stage_3"],
        entities: [
          {
            type: "npc", id: "ch2_npc_2", x: 520, y: 392, width: 32, height: 48,
            name: "ผู้พิทักษ์ระบบรากพืช", icon: "🫚", gender: "farmer_f",
            dialogue: [
              "ดูรากแก้ว (Taproot) และรากฝอยยักษ์พวกนี้สิ... หมวกคลุมราก (Root Cap) และขนรากถูกพิษปีศาจย้อมจนกลายเป็นสีม่วงคล้ำ!",
              "เมื่อขนรากถูกทำลาย พืชบนเกาะนี้จึงดูดซับน้ำไม่ได้อีก... เดินชิดขอบขวาเพื่อสำรวจด่านที่ 3 ป่าท่อลำเลียงที่ฉีกขาดเถิด!"
            ]
          }
        ]
      },

      "ch2_stage_3": {
        id: "ch2_stage_3",
        chapter: 2,
        stageNum: 3,
        corruptionLevel: 3,
        weatherType: "acid_drizzle",
        weatherNameTh: "🌧️ ฝนกรดพิษกัดเซาะท่อลำเลียง",
        prevStageId: "ch2_stage_2",
        nextStageId: "ch2_stage_4",
        name: "Ruptured Xylem & Phloem Woods (Stage 3/10)",
        nameTh: "บทที่ 2 ด่านที่ 3 : ป่าท่อลำเลียงที่ฉีกขาด",
        shortNameTh: "2-3 ป่าท่อลำเลียง",
        shortNameEn: "Ch2-3 Xylem",
        icon: "🩸",
        subtitle: "Torn Vascular Bundles & Leaking Toxic Sap",
        theme: "ch2_corrupted",
        subTheme: "xylem_woods",
        color: "#7e22ce",
        width: 1800,
        mapX: 265, mapY: 185,
        altars: ["แท่นศิลาท่อลำเลียงร้าว"],
        npcs: ["นักสรีรวิทยาเนื้อเยื่อพืช"],
        poi: ["ลำต้นยักษ์ท่อไซเล็มฉีกขาด", "แอ่งน้ำเลี้ยงโฟลเอ็มปนเปื้อนพิษ"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch2_stage_2", "ch2_stage_4"],
        entities: [
          {
            type: "npc", id: "ch2_npc_3", x: 560, y: 392, width: 32, height: 48,
            name: "นักสรีรวิทยาเนื้อเยื่อพืช", icon: "🔬",
            dialogue: [
              "ฝนกรดเริ่มตกลงมาแล้ว! ลำต้นพืชมหึมาพวกนี้ถูกฉีกกระชากจนท่อลำเลียงน้ำ (Xylem) และท่อลำเลียงอาหาร (Phloem) แตกออก!",
              "น้ำเลี้ยงสีม่วงกำลังไหลทะลักออกจากมัดท่อลำเลียง... เดินชิดขวาต่อไปยังด่านที่ 4 โดมใบคลอโรฟิลล์มืดบอดได้เลย!"
            ]
          },
          {
            type: "altar", id: "altar_ch2_3", x: 1050, y: 380, width: 44, height: 60,
            name: "แท่นศิลาท่อลำเลียงร้าว (ด่าน 3)", icon: "🩸"
          }
        ]
      },

      "ch2_stage_4": {
        id: "ch2_stage_4",
        chapter: 2,
        stageNum: 4,
        corruptionLevel: 4,
        weatherType: "eclipsed_smog",
        weatherNameTh: "🌑 พายุเขม่ามืดบดบังคลอโรฟิลล์",
        prevStageId: "ch2_stage_3",
        nextStageId: "ch2_stage_5",
        name: "Eclipsed Chlorophyll Canopy (Stage 4/10)",
        nameTh: "บทที่ 2 ด่านที่ 4 : โดมใบคลอโรฟิลล์มืดบอด",
        shortNameTh: "2-4 ใบคลอโรฟิลล์มืด",
        shortNameEn: "Ch2-4 Canopy",
        icon: "🍃",
        subtitle: "Choked Stomata & Darkened Chloroplasts",
        theme: "ch2_corrupted",
        subTheme: "chlorophyll_canopy",
        color: "#6b21a8",
        width: 1800,
        mapX: 350, mapY: 345,
        altars: [],
        npcs: ["ผู้เฝ้ามองการสังเคราะห์แสง"],
        poi: ["แผ่นใบไม้ยักษ์เส้นใบดำเกรียม", "ปากใบ (Stomata) ที่ถูกเขม่าอุดตัน"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch2_stage_3", "ch2_stage_5"],
        entities: [
          {
            type: "npc", id: "ch2_npc_4", x: 540, y: 392, width: 32, height: 48,
            name: "ผู้เฝ้ามองการสังเคราะห์แสง", icon: "🍃", gender: "farmer_f",
            dialogue: [
              "พายุเขม่ามืดได้บดบังแสงอาทิตย์และอุดตันปากใบ (Stomata) จนเซลล์คุม (Guard Cells) เป็นอัมพาต!",
              "คลอโรฟิลล์ในใบไม้ยักษ์เสื่อมสลายจนสังเคราะห์ด้วยแสงไม่ได้... ข้างหน้าคือด่านที่ 5 โพรงมอสส์และเฟิร์นกลายพันธุ์!"
            ]
          }
        ]
      },

      "ch2_stage_5": {
        id: "ch2_stage_5",
        chapter: 2,
        stageNum: 5,
        corruptionLevel: 5,
        weatherType: "mutated_spores",
        weatherNameTh: "🍄 พายุละอองสปอร์กลายพันธุ์",
        prevStageId: "ch2_stage_4",
        nextStageId: "ch2_stage_6",
        name: "Mutated Bryophyte & Fern Hollow (Stage 5/10)",
        nameTh: "บทที่ 2 ด่านที่ 5 : โพรงมอสส์และเฟิร์นกลายพันธุ์",
        shortNameTh: "2-5 โพรงเฟิร์นพิษ",
        shortNameEn: "Ch2-5 Fern Bog",
        icon: "🌿",
        subtitle: "Giant Fiddlehead Ferns & Toxic Sporangia",
        theme: "ch2_corrupted",
        subTheme: "fern_hollow",
        color: "#581c87",
        width: 1800,
        mapX: 435, mapY: 185,
        altars: ["แท่นศิลาสปอร์โบราณ"],
        npcs: ["นักสำรวจพืชไร้เมล็ด"],
        poi: ["ยอดเฟิร์นม้วนงอยักษ์สีม่วง", "กลุ่มอับสปอร์ (Sori) พ่นละอองพิษ"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch2_stage_4", "ch2_stage_6"],
        entities: [
          {
            type: "npc", id: "ch2_npc_5", x: 500, y: 392, width: 32, height: 48,
            name: "นักสำรวจพืชไร้เมล็ด", icon: "🌿",
            dialogue: [
              "ถึงครึ่งทางของเกาะพืชพรรณแล้ว! เขตนี้คือถิ่นของพืชไร้ดอกและพืชไร้ท่อลำเลียงอย่างมอสส์และเฟิร์นโบราณ",
              "แต่อับสปอร์ (Sporangium) ใต้ใบเฟิร์นยักษ์ถูกคำสาปบิดเบือนจนพ่นพายุสปอร์เรืองแสงออกมาไม่หยุด... มุ่งหน้าไปทางขวาสู่ด่านที่ 6 ได้เลย!"
            ]
          },
          {
            type: "altar", id: "altar_ch2_5", x: 1000, y: 380, width: 44, height: 60,
            name: "แท่นศิลาสปอร์โบราณ (ด่าน 5)", icon: "🌿"
          }
        ]
      },

      "ch2_stage_6": {
        id: "ch2_stage_6",
        chapter: 2,
        stageNum: 6,
        corruptionLevel: 6,
        weatherType: "cursed_pollen",
        weatherNameTh: "🌺 พายุละอองเรณูต้องสาป",
        prevStageId: "ch2_stage_5",
        nextStageId: "ch2_stage_7",
        name: "Withered Corolla & Pollen Vale (Stage 6/10)",
        nameTh: "บทที่ 2 ด่านที่ 6 : หุบเขาบุปผาวิปริตและเกสรต้องสาป",
        shortNameTh: "2-6 หุบเขาบุปผา",
        shortNameEn: "Ch2-6 Corolla",
        icon: "🌺",
        subtitle: "Corrupted Stamens, Pistils & Venomous Pollen",
        theme: "ch2_corrupted",
        subTheme: "corolla_vale",
        color: "#be185d",
        width: 1800,
        mapX: 520, mapY: 345,
        altars: [],
        npcs: ["ผู้ดูแลวงกลีบดอกไม้"],
        poi: ["ดอกไม้ยักษ์กลีบดอกฉีกขาด", "อับเรณูพ่นละอองเกสรสีเลือด"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch2_stage_5", "ch2_stage_7"],
        entities: [
          {
            type: "npc", id: "ch2_npc_6", x: 550, y: 392, width: 32, height: 48,
            name: "ผู้ดูแลวงกลีบดอกไม้", icon: "🌺", gender: "farmer_f",
            dialogue: [
              "ดอกไม้สมบูรณ์เพศในหุบเขานี้ถูกกัดกร่อนจนวงกลีบดอก (Corolla) เกสรเพศผู้ (Stamen) และเกสรเพศเมีย (Pistil) บิดเบี้ยวไปหมด!",
              "พายุละอองเรณูต้องสาปกำลังพัดกระหน่ำ... เดินชิดขวาเพื่อไปด่านที่ 7 ดงพฤกษากินแมลงคลุ้มคลั่งได้เลย!"
            ]
          }
        ]
      },

      "ch2_stage_7": {
        id: "ch2_stage_7",
        chapter: 2,
        stageNum: 7,
        corruptionLevel: 7,
        weatherType: "acid_downpour",
        weatherNameTh: "⛈️ พายุฝนกรดพิษรุนแรง",
        prevStageId: "ch2_stage_6",
        nextStageId: "ch2_stage_8",
        name: "Frenzied Carnivorous Thicket (Stage 7/10)",
        nameTh: "บทที่ 2 ด่านที่ 7 : ดงพฤกษากินแมลงคลุ้มคลั่ง",
        shortNameTh: "2-7 ดงพืชกินแมลง",
        shortNameEn: "Ch2-7 Carnivore",
        icon: "🥀",
        subtitle: "Giant Venus Flytraps, Pitcher Plants & Dark Tendrils",
        theme: "ch2_corrupted",
        subTheme: "carnivore_thicket",
        color: "#9d174d",
        width: 1800,
        mapX: 605, mapY: 185,
        altars: ["แท่นศิลาเถาวัลย์หนาม"],
        npcs: ["นักวิจัยการตอบสนองของพืช"],
        poi: ["กาบหอยแครงยักษ์อ้าเขี้ยว", "หม้อข้าวหม้อแกงลิงหลั่งน้ำย่อยกรด"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch2_stage_6", "ch2_stage_8"],
        entities: [
          {
            type: "npc", id: "ch2_npc_7", x: 520, y: 392, width: 32, height: 48,
            name: "นักวิจัยการตอบสนองของพืช", icon: "🥀",
            dialogue: [
              "ระวัง! พืชกินแมลงทั้งกาบหอยแครงและหม้อข้าวหม้อแกงลิงยักษ์ที่นี่สูญเสียการควบคุมการเคลื่อนไหวตอบสนองต่อสิ่งเร้า (Nastic Movement)!",
              "น้ำย่อยของพวกมันระเหยขึ้นฟ้ากลายเป็นพายุฝนกรดรุนแรง... รีบมุ่งหน้าไปทางขวาสู่ด่านที่ 8 เนินผลไม้เน่าเปื่อยเถิด!"
            ]
          },
          {
            type: "altar", id: "altar_ch2_7", x: 1020, y: 380, width: 44, height: 60,
            name: "แท่นศิลาเถาวัลย์หนาม (ด่าน 7)", icon: "🥀"
          }
        ]
      },

      "ch2_stage_8": {
        id: "ch2_stage_8",
        chapter: 2,
        stageNum: 8,
        corruptionLevel: 8,
        weatherType: "putrid_ash",
        weatherNameTh: "☄️ พายุเถ้าเน่าเปื่อยและฟ้าผ่ามืด",
        prevStageId: "ch2_stage_7",
        nextStageId: "ch2_stage_9",
        name: "Putrid Pericarp Cliffs (Stage 8/10)",
        nameTh: "บทที่ 2 ด่านที่ 8 : เนินผลไม้เน่าเปื่อยและเปลือกผลร้าว",
        shortNameTh: "2-8 เนินผลเน่า",
        shortNameEn: "Ch2-8 Pericarp",
        icon: "🍇",
        subtitle: "Rotting Pericarps, Bursting Fruits & Crimson Lightning",
        theme: "ch2_corrupted",
        subTheme: "pericarp_cliff",
        color: "#e11d48",
        width: 1800,
        mapX: 690, mapY: 345,
        altars: [],
        npcs: ["นักสัณฐานวิทยาผลไม้"],
        poi: ["ซากผลไม้ยักษ์ผนังผล (Pericarp) ฉีกขาด", "ร่องรอยการกระจายเมล็ดที่ปนเปื้อนพิษ"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch2_stage_7", "ch2_stage_9"],
        entities: [
          {
            type: "npc", id: "ch2_npc_8", x: 540, y: 392, width: 32, height: 48,
            name: "นักสัณฐานวิทยาผลไม้", icon: "🍇",
            dialogue: [
              "ผลไม้ยักษ์ที่เจริญมาจากรังไข่ (Ovary) บนหน้าผานี้ ถูกกัดกร่อนจนผนังผลทั้งชั้นนอก ชั้นกลาง และชั้นใน (Pericarp) เน่าเปื่อยพังทลาย!",
              "สายฟ้ามืดและพายุเถ้าถ่านเริ่มถี่ขึ้นเพราะเข้าใกล้รังของบอสประจำเกาะแล้ว... เดินชิดขวาเข้าสู่ด่านที่ 9 โถงวงปีร้าวได้เลย!"
            ]
          }
        ]
      },

      "ch2_stage_9": {
        id: "ch2_stage_9",
        chapter: 2,
        stageNum: 9,
        corruptionLevel: 9,
        weatherType: "void_tempest",
        weatherNameTh: "⚡ พายุหมอกทมิฬผ่าวงปี",
        prevStageId: "ch2_stage_8",
        nextStageId: "ch2_stage_10",
        name: "Shattered Cambium Sanctum (Stage 9/10)",
        nameTh: "บทที่ 2 ด่านที่ 9 : โถงวงปีและเนื้อเยื่อเจริญที่แหลกสลาย",
        shortNameTh: "2-9 โถงวงปีร้าว",
        shortNameEn: "Ch2-9 Cambium",
        icon: "🪵",
        subtitle: "Cracked Annual Rings & Corrupted Meristem",
        theme: "ch2_corrupted",
        subTheme: "cambium_sanctum",
        color: "#be123c",
        width: 1800,
        mapX: 775, mapY: 185,
        altars: ["แท่นศิลาวงปีโบราณ"],
        npcs: ["ปราชญ์แห่งเนื้อเยื่อเจริญ"],
        poi: ["ตอไม้บรรพกาลวงปีแตกร้าว", "ชั้นเนื้อเยื่อแคมเบียมที่ถูกความมืดกลืนกิน"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch2_stage_8", "ch2_stage_10"],
        entities: [
          {
            type: "npc", id: "ch2_npc_9", x: 520, y: 392, width: 32, height: 48,
            name: "ปราชญ์แห่งเนื้อเยื่อเจริญ", icon: "🪵",
            dialogue: [
              "ตอไม้บรรพกาลพวกนี้มีอายุหลายพันปี ดูจากวงปี (Annual Rings) ที่เกิดจากเนื้อเยื่อเจริญแคมเบียม (Vascular Cambium) ได้เลย...",
              "แต่บัดนี้แก่นไม้ (Heartwood) และกระพี้ไม้ (Sapwood) แตกร้าวเป็นเสี่ยงๆ... เบื้องหน้าทางขวาคือด่านที่ 10 ที่ 'บอสประจำเกาะพืชพรรณ' รออยู่!"
            ]
          },
          {
            type: "altar", id: "altar_ch2_9", x: 1050, y: 380, width: 44, height: 60,
            name: "แท่นศิลาวงปีโบราณ (ด่าน 9)", icon: "🪵"
          }
        ]
      },

      "ch2_stage_10": {
        id: "ch2_stage_10",
        chapter: 2,
        stageNum: 10,
        corruptionLevel: 10,
        weatherType: "abyssal_flora_storm",
        weatherNameTh: "🩸 มหาพายุฝนกรดเลือดและสายฟ้าอสูรพฤกษา",
        prevStageId: "ch2_stage_9",
        nextStageId: null,
        name: "Throne of the Blighted World-Tree (Stage 10/10)",
        nameTh: "บทที่ 2 ด่านที่ 10 : บัลลังก์มหาพฤกษาต้องสาป",
        shortNameTh: "2-10 มหาพฤกษาทมิฬ",
        shortNameEn: "Ch2-10 Boss",
        icon: "💀",
        subtitle: "Lair of the Island 2 Boss: Blighted Flora Archfiend",
        theme: "ch2_corrupted",
        subTheme: "dark_heart",
        color: "#f43f5e",
        width: 1800,
        mapX: 865, mapY: 265,
        altars: ["แท่นแกนกลางมหาพฤกษา"],
        npcs: ["วิญญาณมหาพฤกษาต้นกำเนิด"],
        poi: ["มหาพฤกษาที่ถูกโซ่ความมืดพันธนาการ", "บัลลังก์บอสประจำเกาะพืชพรรณ"],
        equipment: [],
        spells: [],
        items: [],
        boss: "🥀 อสูรพฤกษาต้องสาป : ราชันย์เถาวัลย์ทมิฬ (บอสประจำเกาะพืชพรรณ)",
        connections: ["ch2_stage_9"],
        entities: [
          {
            type: "npc", id: "ch2_npc_10", x: 480, y: 392, width: 32, height: 48,
            name: "วิญญาณมหาพฤกษาต้นกำเนิด", icon: "🌳", gender: "farmer_f",
            dialogue: [
              "เจ้ามาถึงด่านที่ 10 'บัลลังก์มหาพฤกษาต้องสาป' แล้ว! เบื้องหน้าของเจ้าคือบอสประจำเกาะพืชพรรณ — 'อสูรพฤกษาต้องสาป : ราชันย์เถาวัลย์ทมิฬ'!",
              "มันคือขุนพลที่ปีศาจแห่งความไม่รู้สร้างขึ้นเพื่อสูบพลังจากราก ลำต้น ใบ ดอก และผลของเกาะพืชพรรณ ก่อนที่จอมมารตัวจริงจะหนีต่อไปยัง บทที่ 3 (เกาะฤดูกาล) และ บทที่ 4 (เกาะแห่งศัตรูพืช)!",
              "ลองเดินไปกด [E] ที่ร่างของบอสด้านขวาเพื่อดูบทสนทนาของมันได้เลย (ระบบคำถามบอสจะเปิดพร้อมมินิเกมติวก่อนสอบของบทที่ 2)!"
            ]
          },
          {
            type: "altar", id: "altar_ch2_10", x: 880, y: 380, width: 44, height: 60,
            name: "แท่นแกนกลางมหาพฤกษา (ด่าน 10)", icon: "💀"
          },
          {
            type: "boss", id: "boss_ch2_flora", x: 1250, y: 150, width: 220, height: 270,
            name: "🥀 อสูรพฤกษาต้องสาป : ราชันย์เถาวัลย์ทมิฬ (Blighted Flora Archfiend)", icon: "🥀"
          },
          {
            type: "portal", id: "portal_chapter3", x: 1620, y: 340, width: 65, height: 100,
            name: "🌀 ประตูมิติสู่บทที่ 3 : เกาะฤดูกาล (วัฏจักรวิปริต)", icon: "🌀"
          }
        ]
      },

      /* ============================================================================
         CHAPTER 3 : วัฏจักรวิปริต — เกาะฤดูกาล (Cataclysmic Seasons Island : 10 ด่าน)
         คนละเกาะกับบทที่ 1-2! แบ่งเป็น 3 โซนฤดูกาลมรณะ (เพลิงแล้ง 1-3, มรสุมพิษ 4-6, เหมันต์ทมิฬ 7-9) + บอสด่าน 10
         ============================================================================ */
      "ch3_stage_1": {
        id: "ch3_stage_1",
        chapter: 3,
        stageNum: 1,
        corruptionLevel: 11,
        seasonZone: "drought",
        weatherType: "solar_heatwave",
        weatherNameTh: "☀️ พายุไอร้อนสุริยะแผดเผา",
        prevStageId: null,
        nextStageId: "ch3_stage_2",
        name: "Scorched Solstice Shore (Stage 1/10)",
        nameTh: "บทที่ 3 ด่านที่ 1 : ชายฝั่งสุริยะแผดเผา",
        shortNameTh: "3-1 สุริยะแผดเผา",
        shortNameEn: "Ch3-1 Solstice",
        icon: "☀️",
        subtitle: "Extreme Drought Zone — Blistering Solar Radiation",
        theme: "ch3_seasons",
        subTheme: "solstice_shore",
        color: "#f97316",
        width: 1800,
        mapX: 95, mapY: 185,
        altars: ["แท่นศิลาสุริยะร้าว"],
        npcs: ["นักอุตุนิยมวิทยาผู้รอดชีวิต"],
        poi: ["เสาวัดรังสีดวงอาทิตย์หลอมละลาย", "ผืนดินแตกระแหงเป็นร่องไฟ"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch3_stage_2"],
        entities: [
          {
            type: "npc", id: "ch3_npc_1", x: 420, y: 392, width: 32, height: 48,
            name: "นักอุตุนิยมวิทยาผู้รอดชีวิต", icon: "☀️",
            dialogue: [
              "ที่นี่คือ 'เกาะฤดูกาล' (บทที่ 3)... เกาะที่เคยควบคุมสมดุลภูมิอากาศและฤดูกาลเพาะปลูก แต่บัดนี้ถูกปีศาจบิดเบือนจนพังพินาศหนักกว่าเกาะพืชพรรณเสียอีก!",
              "ด่านที่ 1 ถึง 3 คือ 'โซนคิมหันต์เพลิงแล้ง' ดวงอาทิตย์ทมิฬแผดเผาจนความชื้นสัมพัทธ์เป็นศูนย์และพืชคายน้ำจนแห้งกรอบ!",
              "เดินชิดขอบขวาของจอเพื่อมุ่งหน้าสู่ด่านที่ 2 แอ่งระเหยและคลองชลประทานมรณะได้เลย!"
            ]
          },
          {
            type: "altar", id: "altar_ch3_1", x: 950, y: 380, width: 44, height: 60,
            name: "แท่นศิลาสุริยะร้าว (ด่าน 3-1)", icon: "☀️"
          }
        ]
      },

      "ch3_stage_2": {
        id: "ch3_stage_2",
        chapter: 3,
        stageNum: 2,
        corruptionLevel: 12,
        seasonZone: "drought",
        weatherType: "ember_sandstorm",
        weatherNameTh: "🏜️ พายุฝุ่นทรายเพลิงสีเลือด",
        prevStageId: "ch3_stage_1",
        nextStageId: "ch3_stage_3",
        name: "Evaporated Canal Basin (Stage 2/10)",
        nameTh: "บทที่ 3 ด่านที่ 2 : แอ่งระเหยและคลองชลประทานมรณะ",
        shortNameTh: "3-2 แอ่งน้ำแห้งขอด",
        shortNameEn: "Ch3-2 Dry Basin",
        icon: "🏜️",
        subtitle: "Boiled Reservoirs & Blood-Sand Gales",
        theme: "ch3_seasons",
        subTheme: "evaporated_basin",
        color: "#ea580c",
        width: 1800,
        mapX: 180, mapY: 345,
        altars: [],
        npcs: ["ผู้ดูแลประตูน้ำแล้ง"],
        poi: ["ซากประตูระบายน้ำแห้งขอด", "พายุฝุ่นทรายเพลิงพัดถล่ม"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch3_stage_1", "ch3_stage_3"],
        entities: [
          {
            type: "npc", id: "ch3_npc_2", x: 520, y: 392, width: 32, height: 48,
            name: "ผู้ดูแลประตูน้ำแล้ง", icon: "🏜️", gender: "farmer_f",
            dialogue: [
              "อ่างเก็บน้ำของเกาะระเหยเหือดแห้งไปในพริบตาเดียว! เหลือเพียงเกลือพิษและพายุฝุ่นทรายเพลิงที่ฉีกทำลายใบพืช!",
              "ข้างหน้าคือด่านที่ 3 หุบเหวธรณีแตกระแหงและไฟป่าทมิฬ เดินชิดขอบขวาไปต่อได้เลย!"
            ]
          }
        ]
      },

      "ch3_stage_3": {
        id: "ch3_stage_3",
        chapter: 3,
        stageNum: 3,
        corruptionLevel: 13,
        seasonZone: "drought",
        weatherType: "wildfire_ash",
        weatherNameTh: "🔥 พายุลูกไฟและขี้เถ้าแล้งจัด",
        prevStageId: "ch3_stage_2",
        nextStageId: "ch3_stage_4",
        name: "Magma-Cracked Drought Ravine (Stage 3/10)",
        nameTh: "บทที่ 3 ด่านที่ 3 : หุบเหวธรณีแตกระแหงและไฟป่าทมิฬ",
        shortNameTh: "3-3 เหวไฟป่าทมิฬ",
        shortNameEn: "Ch3-3 Wildfire",
        icon: "🔥",
        subtitle: "Lava Fissures & Charred Forest Skeletons",
        theme: "ch3_seasons",
        subTheme: "drought_ravine",
        color: "#dc2626",
        width: 1800,
        mapX: 265, mapY: 185,
        altars: ["แท่นศิลาอัคคีแล้ง"],
        npcs: ["นักนิเวศวิทยาไฟป่า"],
        poi: ["ร่องแผ่นดินแยกปะทุเพลิง", "ซากป่าตอตะโก"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch3_stage_2", "ch3_stage_4"],
        entities: [
          {
            type: "npc", id: "ch3_npc_3", x: 550, y: 392, width: 32, height: 48,
            name: "นักนิเวศวิทยาไฟป่า", icon: "🔥",
            dialogue: [
              "ความแห้งแล้งรุนแรงทำให้อุณหภูมิใต้ดินปะทุเป็นเพลิงเผาผลาญอินทรียวัตถุในดินจนมอดไหม้!",
              "แต่ระวังตัวไว้... พ้นเขตด่านที่ 3 ไปทางขวา สภาพอากาศจะแปรปรวนสลับขั้วเข้าสู่ 'โซนวัสสานะมรสุมคลั่ง' (ด่านที่ 4) ทันที!"
            ]
          },
          {
            type: "altar", id: "altar_ch3_3", x: 1050, y: 380, width: 44, height: 60,
            name: "แท่นศิลาอัคคีแล้ง (ด่าน 3-3)", icon: "🔥"
          }
        ]
      },

      "ch3_stage_4": {
        id: "ch3_stage_4",
        chapter: 3,
        stageNum: 4,
        corruptionLevel: 14,
        seasonZone: "monsoon",
        weatherType: "monsoon_gale",
        weatherNameTh: "🌧️ พายุฝนฟ้าคะนองมรสุมทมิฬ",
        prevStageId: "ch3_stage_3",
        nextStageId: "ch3_stage_5",
        name: "Black Cumulonimbus Wall (Stage 4/10)",
        nameTh: "บทที่ 3 ด่านที่ 4 : กำแพงเมฆมรสุมพิษทมิฬ",
        shortNameTh: "3-4 กำแพงมรสุม",
        shortNameEn: "Ch3-4 Monsoon",
        icon: "🌧️",
        subtitle: "Raging Monsoon Zone — Violently Flooding Skies",
        theme: "ch3_seasons",
        subTheme: "monsoon_wall",
        color: "#2563eb",
        width: 1800,
        mapX: 350, mapY: 345,
        altars: [],
        npcs: ["นักพยากรณ์มรสุมเวหา"],
        poi: ["กังหันวัดแรงลมที่ฉีกขาด", "กำแพงเมฆพายุหมุนสีม่วงคราม"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch3_stage_3", "ch3_stage_5"],
        entities: [
          {
            type: "npc", id: "ch3_npc_4", x: 540, y: 392, width: 32, height: 48,
            name: "นักพยากรณ์มรสุมเวหา", icon: "🌧️", gender: "farmer_f",
            dialogue: [
              "จากแล้งสุดขั้วกลายเป็นพายุฝนคลั่งในพริบตา! ด่านที่ 4 ถึง 6 คือ 'โซนวัสสานะมรสุมพิษ' ที่เทกระหน่ำลงมาไม่ลืมหูลืมตา!",
              "ดินที่แตกระแหงรับน้ำไม่ทันจนเกิดน้ำท่วมขังและรากเน่าฉับพลัน... เดินชิดขวามุ่งหน้าสู่ด่านที่ 5 สันเขื่อนแตกได้เลย!"
            ]
          }
        ]
      },

      "ch3_stage_5": {
        id: "ch3_stage_5",
        chapter: 3,
        stageNum: 5,
        corruptionLevel: 15,
        seasonZone: "monsoon",
        weatherType: "typhoon_downpour",
        weatherNameTh: "🌊 มหาพายุไต้ฝุ่นและสายฟ้าฟาด",
        prevStageId: "ch3_stage_4",
        nextStageId: "ch3_stage_6",
        name: "Breached Dam & Flash-Flood Gorge (Stage 5/10)",
        nameTh: "บทที่ 3 ด่านที่ 5 : สันเขื่อนแตกและหุบเขาน้ำป่าทะลัก",
        shortNameTh: "3-5 เขื่อนแตกน้ำทะลัก",
        shortNameEn: "Ch3-5 Flood",
        icon: "🌊",
        subtitle: "Collapsed Floodgates & Drowning Root Zones",
        theme: "ch3_seasons",
        subTheme: "flood_gorge",
        color: "#4f46e5",
        width: 1800,
        mapX: 435, mapY: 185,
        altars: ["แท่นศิลาวารีคลั่ง"],
        npcs: ["วิศวกรเขื่อนชลประทาน"],
        poi: ["สันเขื่อนหินโบราณพังทลาย", "กระแสน้ำวนสีม่วงทมิฬ"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch3_stage_4", "ch3_stage_6"],
        entities: [
          {
            type: "npc", id: "ch3_npc_5", x: 500, y: 392, width: 32, height: 48,
            name: "วิศวกรเขื่อนชลประทาน", icon: "🌊",
            dialogue: [
              "เขื่อนกักเก็บน้ำประจำเกาะฤดูกาลพังทลายลงมาแล้ว! มวลน้ำพิษหลากเข้าท่วมขังจนออกซิเจนในดินถูกแทนที่ด้วยน้ำทั้งหมด!",
              "เดินชิดขวาเพื่อฝ่าพายุไต้ฝุ่นเข้าสู่ด่านที่ 6 เนินดินถล่มและหน้าดินชะล้างได้เลย!"
            ]
          },
          {
            type: "altar", id: "altar_ch3_5", x: 1000, y: 380, width: 44, height: 60,
            name: "แท่นศิลาวารีคลั่ง (ด่าน 3-5)", icon: "🌊"
          }
        ]
      },

      "ch3_stage_6": {
        id: "ch3_stage_6",
        chapter: 3,
        stageNum: 6,
        corruptionLevel: 16,
        seasonZone: "monsoon",
        weatherType: "acid_tempest",
        weatherNameTh: "⛈️ พายุฝนกรดชะล้างหน้าดิน",
        prevStageId: "ch3_stage_5",
        nextStageId: "ch3_stage_7",
        name: "Eroded Landslide Ridge (Stage 6/10)",
        nameTh: "บทที่ 3 ด่านที่ 6 : เนินดินถล่มและหน้าดินชะล้าง",
        shortNameTh: "3-6 เนินดินถล่ม",
        shortNameEn: "Ch3-6 Landslide",
        icon: "⛈️",
        subtitle: "Severe Soil Erosion & Lightning-Struck Slopes",
        theme: "ch3_seasons",
        subTheme: "landslide_ridge",
        color: "#7c3aed",
        width: 1800,
        mapX: 520, mapY: 345,
        altars: [],
        npcs: ["ผู้เฝ้าระวังดินถล่ม"],
        poi: ["ชั้นหน้าดินฮิวมัสที่ถูกชะล้าง", "หน้าผาหินทรุดตัวกลางพายุสายฟ้า"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch3_stage_5", "ch3_stage_7"],
        entities: [
          {
            type: "npc", id: "ch3_npc_6", x: 550, y: 392, width: 32, height: 48,
            name: "ผู้เฝ้าระวังดินถล่ม", icon: "⛈️",
            dialogue: [
              "น้ำฝนกรดที่ไหลบ่าอย่างรุนแรงได้ชะล้างหน้าดิน (Soil Erosion) และธาตุอาหารไหลลงเหวไปจนหมดสิ้น!",
              "ข้างหน้าคือด่านที่ 7 อุณหภูมิกำลังดิ่งลงติดลบอย่างฉับพลันเข้าสู่ 'โซนเหมันต์เยือกแข็งทมิฬ'!"
            ]
          }
        ]
      },

      "ch3_stage_7": {
        id: "ch3_stage_7",
        chapter: 3,
        stageNum: 7,
        corruptionLevel: 17,
        seasonZone: "frost",
        weatherType: "black_frost",
        weatherNameTh: "❄️ หมอกน้ำค้างแข็งทมิฬแช่แข็งเซลล์",
        prevStageId: "ch3_stage_6",
        nextStageId: "ch3_stage_8",
        name: "Crimson Hoarfrost Tundra (Stage 7/10)",
        nameTh: "บทที่ 3 ด่านที่ 7 : ทุ่งน้ำค้างแข็งสีเลือด (แม่คะนิ้งทมิฬ)",
        shortNameTh: "3-7 แม่คะนิ้งทมิฬ",
        shortNameEn: "Ch3-7 Hoarfrost",
        icon: "❄️",
        subtitle: "Abyssal Frost Zone — Cell-Shattering Black Ice",
        theme: "ch3_seasons",
        subTheme: "hoarfrost_tundra",
        color: "#06b6d4",
        width: 1800,
        mapX: 605, mapY: 185,
        altars: ["แท่นศิลาน้ำค้างแข็ง"],
        npcs: ["นักวิจัยพืชเขตหนาว"],
        poi: ["ผลึกแม่คะนิ้งสีม่วงแดง", "แปลงพืชที่ถูกแช่แข็งฉับพลัน"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch3_stage_6", "ch3_stage_8"],
        entities: [
          {
            type: "npc", id: "ch3_npc_7", x: 520, y: 392, width: 32, height: 48,
            name: "นักวิจัยพืชเขตหนาว", icon: "❄️", gender: "farmer_f",
            dialogue: [
              "หนาวเหน็บถึงขั้วหัวใจ...! ด่านที่ 7 ถึง 9 คือ 'โซนเหมันต์เยือกแข็งมรณะ' น้ำค้างแข็งทมิฬทำให้น้ำในเซลล์พืชจับตัวเป็นเกล็ดน้ำแข็งแหลมคมแทงทะลุผนังเซลล์!",
              "เดินชิดขวาเพื่อฝ่าความหนาวเข้าสู่ด่านที่ 8 ป่าผลึกน้ำแข็งปริแตกและพายุลูกเห็บเถิด!"
            ]
          },
          {
            type: "altar", id: "altar_ch3_7", x: 1020, y: 380, width: 44, height: 60,
            name: "แท่นศิลาน้ำค้างแข็ง (ด่าน 3-7)", icon: "❄️"
          }
        ]
      },

      "ch3_stage_8": {
        id: "ch3_stage_8",
        chapter: 3,
        stageNum: 8,
        corruptionLevel: 18,
        seasonZone: "frost",
        weatherType: "dark_hailstorm",
        weatherNameTh: "🌨️ พายุลูกเห็บทมิฬถล่มแปลง",
        prevStageId: "ch3_stage_7",
        nextStageId: "ch3_stage_9",
        name: "Shattered Icicle & Hail Woods (Stage 8/10)",
        nameTh: "บทที่ 3 ด่านที่ 8 : ป่าผลึกน้ำแข็งปริแตกและพายุลูกเห็บ",
        shortNameTh: "3-8 ป่าลูกเห็บทมิฬ",
        shortNameEn: "Ch3-8 Hailstorm",
        icon: "🌨️",
        subtitle: "Jagged Permafrost Spires & Pummeling Dark Hail",
        theme: "ch3_seasons",
        subTheme: "hail_woods",
        color: "#0284c7",
        width: 1800,
        mapX: 690, mapY: 345,
        altars: [],
        npcs: ["ผู้พิทักษ์เรือนอุ่นร้าง"],
        poi: ["เสาน้ำแข็งต้องสาปแทงทะลุดิน", "หลุมอุกกาบาตลูกเห็บยักษ์"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch3_stage_7", "ch3_stage_9"],
        entities: [
          {
            type: "npc", id: "ch3_npc_8", x: 540, y: 392, width: 32, height: 48,
            name: "ผู้พิทักษ์เรือนอุ่นร้าง", icon: "🌨️",
            dialogue: [
              "พายุลูกเห็บทมิฬตกลงมาเหมือนห่าธนูน้ำแข็ง ฉีกกระชากกิ่งก้านและตาดอกที่กำลังจำศีลจนแหลกละเอียด!",
              "เดินชิดขวาเข้าสู่ด่านที่ 9 วิหารสุริยคติและปฏิทินฤดูกาลร้าวได้เลย!"
            ]
          }
        ]
      },

      "ch3_stage_9": {
        id: "ch3_stage_9",
        chapter: 3,
        stageNum: 9,
        corruptionLevel: 19,
        seasonZone: "frost",
        weatherType: "blizzard_vortex",
        weatherNameTh: "🌀 พายุหิมะวิปริตและสายฟ้าเยือกแข็ง",
        prevStageId: "ch3_stage_8",
        nextStageId: "ch3_stage_10",
        name: "Broken Sundial & Equinox Sanctum (Stage 9/10)",
        nameTh: "บทที่ 3 ด่านที่ 9 : วิหารสุริยคติและปฏิทินฤดูกาลร้าว",
        shortNameTh: "3-9 วิหารปฏิทินร้าว",
        shortNameEn: "Ch3-9 Sundial",
        icon: "🧭",
        subtitle: "Shattered Agricultural Wheel of the Seasons",
        theme: "ch3_seasons",
        subTheme: "sundial_sanctum",
        color: "#6366f1",
        width: 1800,
        mapX: 775, mapY: 185,
        altars: ["แท่นศิลาวัฏจักรฤดู"],
        npcs: ["โหราจารย์ปฏิทินเพาะปลูก"],
        poi: ["วงล้อสุริยคติโบราณแตกหัก", "เสาวัดช่วงแสง (Photoperiod) ที่ร้าวสลาย"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch3_stage_8", "ch3_stage_10"],
        entities: [
          {
            type: "npc", id: "ch3_npc_9", x: 520, y: 392, width: 32, height: 48,
            name: "โหราจารย์ปฏิทินเพาะปลูก", icon: "🧭",
            dialogue: [
              "วงล้อสุริยคติที่ควบคุมช่วงแสง (Photoperiodism) และฤดูกาลเพาะปลูกของโลกแตกสลายอยู่ตรงหน้านี้แล้ว...",
              "ด้านขวาคือด่านที่ 10 'จุดศูนย์กลางพายุสามฤดูวิปริต' ที่บอสประจำเกาะฤดูกาลรออยู่!"
            ]
          },
          {
            type: "altar", id: "altar_ch3_9", x: 1050, y: 380, width: 44, height: 60,
            name: "แท่นศิลาวัฏจักรฤดู (ด่าน 3-9)", icon: "🧭"
          }
        ]
      },

      "ch3_stage_10": {
        id: "ch3_stage_10",
        chapter: 3,
        stageNum: 10,
        corruptionLevel: 20,
        seasonZone: "vortex",
        weatherType: "tri_season_cataclysm",
        weatherNameTh: "🌪️ มหาพายุวิปริต 3 ฤดูปะทะกัน (เพลิง-มรสุม-น้ำแข็ง)",
        prevStageId: "ch3_stage_9",
        nextStageId: null,
        name: "Eye of the Tri-Season Cataclysm (Stage 10/10)",
        nameTh: "บทที่ 3 ด่านที่ 10 : จุดศูนย์กลางพายุสามฤดูวิปริต",
        shortNameTh: "3-10 พายุสามฤดู",
        shortNameEn: "Ch3-10 Boss",
        icon: "🌪️",
        subtitle: "Lair of the Island 3 Boss: Tri-Season Tempest Archfiend",
        theme: "ch3_seasons",
        subTheme: "season_core",
        color: "#ec4899",
        width: 1800,
        mapX: 865, mapY: 265,
        altars: ["แท่นแกนกลางวัฏจักรฤดูกาล"],
        npcs: ["เทพีแห่งฤดูกาลผู้ถูกจองจำ"],
        poi: ["มหาพายุหมุนสามฤดู (ไฟ-ฝน-น้ำแข็ง)", "ประตูมิติสู่เกาะสุดท้าย (บทที่ 4)"],
        equipment: [],
        spells: [],
        items: [],
        boss: "🌪️ อสูรวัฏจักรวิปริต : ราชันย์พายุสามฤดู (บอสประจำเกาะฤดูกาล)",
        connections: ["ch3_stage_9"],
        entities: [
          {
            type: "npc", id: "ch3_npc_10", x: 480, y: 392, width: 32, height: 48,
            name: "เทพีแห่งฤดูกาลผู้ถูกจองจำ", icon: "🌪️", gender: "farmer_f",
            dialogue: [
              "เจ้าฝ่าทั้งไฟแล้ง พายุมรสุม และน้ำค้างแข็งมาถึงด่านที่ 10 ของเกาะฤดูกาลได้สำเร็จ!",
              "เบื้องหน้าคือบอสประจำเกาะฤดูกาล — 'อสูรวัฏจักรวิปริต : ราชันย์พายุสามฤดู' กด [E] ที่บอสเพื่อดูบทสนทนา หรือเดินเข้าประตูมิติทางขวาสุดเพื่อมุ่งหน้าสู่เกาะสุดท้าย 'บทที่ 4 : เกาะแห่งศัตรูพืช' ได้เลย!"
            ]
          },
          {
            type: "altar", id: "altar_ch3_10", x: 880, y: 380, width: 44, height: 60,
            name: "แท่นแกนกลางวัฏจักรฤดูกาล (ด่าน 3-10)", icon: "🌪️"
          },
          {
            type: "boss", id: "boss_ch3_seasons", x: 1250, y: 150, width: 220, height: 270,
            name: "🌪️ อสูรวัฏจักรวิปริต : ราชันย์พายุสามฤดู (Tri-Season Tempest Archfiend)", icon: "🌪️"
          },
          {
            type: "portal", id: "portal_chapter4", x: 1620, y: 340, width: 65, height: 100,
            name: "🌀 ประตูมิติสู่บทที่ 4 : เกาะแห่งศัตรูพืช (เกาะสุดท้าย)", icon: "🌀"
          }
        ]
      },

      /* ============================================================================
         CHAPTER 4 : รังอสูรล้างผลาญ — เกาะแห่งศัตรูพืช (Abyssal Pest Citadel : 10 ด่าน เกาะสุดท้าย)
         เกาะสุดท้ายที่พังพินาศหนักที่สุด! (แมลงปากกัด 1-3, แมลงปากดูด/ไวรัส 4-6, เชื้อรา/ไส้เดือนฝอย 7-9, จอมมารด่าน 10)
         ============================================================================ */
      "ch4_stage_1": {
        id: "ch4_stage_1",
        chapter: 4,
        stageNum: 1,
        corruptionLevel: 21,
        pestZone: "chewing",
        weatherType: "locust_swarm",
        weatherNameTh: "🦗 พายุฝูงตั๊กแตนอสูรและเขม่าทมิฬ",
        prevStageId: null,
        nextStageId: "ch4_stage_2",
        name: "Skeletonized Leaf & Mandible Coast (Stage 1/10)",
        nameTh: "บทที่ 4 ด่านที่ 1 : ชายฝั่งซากใบพรุนและกรามแมลงยักษ์",
        shortNameTh: "4-1 ชายฝั่งกรามแมลง",
        shortNameEn: "Ch4-1 Mandible",
        icon: "🦗",
        subtitle: "Final Island (Pest Realm) — Devoured Leaf Skeletons",
        theme: "ch4_pest_abyss",
        subTheme: "mandible_coast",
        color: "#e11d48",
        width: 1800,
        mapX: 95, mapY: 185,
        altars: ["แท่นศิลาเกราะแมลงร้าว"],
        npcs: ["อัศวินกีฏวิทยาผู้รอดชีวิต"],
        poi: ["ซากใบไม้ยักษ์ที่ถูกกัดเหลือแต่เส้นใบ", "ซุ้มเขี้ยวกรามตั๊กแตนอสูร"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch4_stage_2"],
        entities: [
          {
            type: "npc", id: "ch4_npc_1", x: 420, y: 392, width: 32, height: 48,
            name: "อัศวินกีฏวิทยาผู้รอดชีวิต", icon: "🦗",
            dialogue: [
              "ในที่สุดเจ้าก็มาถึงเกาะสุดท้าย... 'บทที่ 4 : เกาะแห่งศัตรูพืช'! ที่นี่คือรังใหญ่ของปีศาจแห่งความไม่รู้ แผ่นดินถูกกัดกินจนแทบไม่เหลือชิ้นดี!",
              "ด่านที่ 1 ถึง 3 คือเขตของ 'แมลงศัตรูพืชปากกัด (Chewing Insects)' ทั้งตั๊กแตนปาทังก้า หนอนกระทู้ และด้วงเจาะลำต้น!",
              "เดินชิดขอบขวาของจอเพื่อบุกเข้าสู่ด่านที่ 2 โพรงรังหนอนกระทู้และดักแด้ทมิฬได้เลย!"
            ]
          },
          {
            type: "altar", id: "altar_ch4_1", x: 950, y: 380, width: 44, height: 60,
            name: "แท่นศิลาเกราะแมลงร้าว (ด่าน 4-1)", icon: "🦗"
          }
        ]
      },

      "ch4_stage_2": {
        id: "ch4_stage_2",
        chapter: 4,
        stageNum: 2,
        corruptionLevel: 22,
        pestZone: "chewing",
        weatherType: "silk_ash",
        weatherNameTh: "🐛 พายุใยไหมพิษและละอองดักแด้",
        prevStageId: "ch4_stage_1",
        nextStageId: "ch4_stage_3",
        name: "Armyworm & Dark Chrysalis Nest (Stage 2/10)",
        nameTh: "บทที่ 4 ด่านที่ 2 : โพรงรังหนอนกระทู้และดักแด้ทมิฬ",
        shortNameTh: "4-2 รังดักแด้ทมิฬ",
        shortNameEn: "Ch4-2 Chrysalis",
        icon: "🐛",
        subtitle: "Hanging Venomous Cocoons & Voracious Larvae",
        theme: "ch4_pest_abyss",
        subTheme: "chrysalis_nest",
        color: "#be123c",
        width: 1800,
        mapX: 180, mapY: 345,
        altars: [],
        npcs: ["นักสำรวจวงจรชีวิตแมลง"],
        poi: ["รังดักแด้ทมิฬแขวนระย้า", "เสาใยไหมพิษพันธนาการซากพืช"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch4_stage_1", "ch4_stage_3"],
        entities: [
          {
            type: "npc", id: "ch4_npc_2", x: 520, y: 392, width: 32, height: 48,
            name: "นักสำรวจวงจรชีวิตแมลง", icon: "🐛", gender: "farmer_f",
            dialogue: [
              "ดักแด้ทมิฬพวกนี้กำลังฟักตัวเป็นกองทัพหนอนกระทู้และหนอนเจาะสมอฝ้ายที่กัดกินยอดอ่อนภายในคืนเดียว!",
              "รีบเดินชิดขวาไปสู่ด่านที่ 3 อุโมงค์ด้วงเจาะลำต้นและตอไม้กลวงก่อนที่พวกมันจะตื่นขึ้นเถิด!"
            ]
          }
        ]
      },

      "ch4_stage_3": {
        id: "ch4_stage_3",
        chapter: 4,
        stageNum: 3,
        corruptionLevel: 23,
        pestZone: "chewing",
        weatherType: "frass_storm",
        weatherNameTh: "🪲 พายุผงขี้เลื่อยพิษและเขม่ามืด",
        prevStageId: "ch4_stage_2",
        nextStageId: "ch4_stage_4",
        name: "Borer Beetle Hollows (Stage 3/10)",
        nameTh: "บทที่ 4 ด่านที่ 3 : อุโมงค์ด้วงเจาะลำต้นและตอไม้กลวง",
        shortNameTh: "4-3 อุโมงค์ด้วงเจาะ",
        shortNameEn: "Ch4-3 Borer",
        icon: "🪲",
        subtitle: "Hollowed Trunks & Giant Mandible Tunnels",
        theme: "ch4_pest_abyss",
        subTheme: "borer_hollow",
        color: "#9f1239",
        width: 1800,
        mapX: 265, mapY: 185,
        altars: ["แท่นศิลาไม้กลวง"],
        npcs: ["ผู้เชี่ยวชาญศัตรูไม้ยืนต้น"],
        poi: ["ลำต้นยักษ์ถูกด้วงเจาะเป็นโพรงพรุน", "ซากเขี้ยวด้วงหนวดยาวทมิฬ"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch4_stage_2", "ch4_stage_4"],
        entities: [
          {
            type: "npc", id: "ch4_npc_3", x: 550, y: 392, width: 32, height: 48,
            name: "ผู้เชี่ยวชาญศัตรูไม้ยืนต้น", icon: "🪲",
            dialogue: [
              "หนอนด้วงหนวดยาวและด้วงงวงได้เจาะไชเข้าไปทำลายเนื้อไม้ข้างในจนลำต้นกลวงโบ๋และหักโค่นลงมา!",
              "พ้นเขตนี้ไปทางขวาคือด่านที่ 4 เขตของ 'แมลงปากดูดและไวรัสพืช' ที่อันตรายยิ่งกว่า!"
            ]
          },
          {
            type: "altar", id: "altar_ch4_3", x: 1050, y: 380, width: 44, height: 60,
            name: "แท่นศิลาไม้กลวง (ด่าน 4-3)", icon: "🪲"
          }
        ]
      },

      "ch4_stage_4": {
        id: "ch4_stage_4",
        chapter: 4,
        stageNum: 4,
        corruptionLevel: 24,
        pestZone: "sucking",
        weatherType: "honeydew_rain",
        weatherNameTh: "🧪 ฝนน้ำหวานพิษและสปอร์ราดำ",
        prevStageId: "ch4_stage_3",
        nextStageId: "ch4_stage_5",
        name: "Toxic Honeydew & Sooty-Mold Mire (Stage 4/10)",
        nameTh: "บทที่ 4 ด่านที่ 4 : บึงน้ำหวานเพลี้ยพิษและราดำ",
        shortNameTh: "4-4 บึงเพลี้ยราดำ",
        shortNameEn: "Ch4-4 Aphid Mire",
        icon: "🐜",
        subtitle: "Piercing-Sucking Zone — Sticky Venom & Sooty Mold",
        theme: "ch4_pest_abyss",
        subTheme: "honeydew_mire",
        color: "#a21caf",
        width: 1800,
        mapX: 350, mapY: 345,
        altars: [],
        npcs: ["นักวิจัยเพลี้ยศัตรูพืช"],
        poi: ["แอ่งน้ำหวานเหนียวสีม่วงพิษ", "คราบเชื้อราดำ (Sooty Mold) ปกคลุมทั่วแผ่นดิน"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch4_stage_3", "ch4_stage_5"],
        entities: [
          {
            type: "npc", id: "ch4_npc_4", x: 540, y: 392, width: 32, height: 48,
            name: "นักวิจัยเพลี้ยศัตรูพืช", icon: "🐜", gender: "farmer_f",
            dialogue: [
              "ด่านที่ 4 ถึง 6 คือเขตของ 'แมลงปากดูด (Piercing-Sucking)'! เพลี้ยอ่อนและเพลี้ยแป้งใช้ปากเข็มเจาะดูดน้ำเลี้ยงแล้วขับถ่ายมูลน้ำหวานพิษออกมา!",
              "มูลน้ำหวานเหล่านั้นชักนำให้เกิด 'โรคราดำ' ปิดกั้นใบพืชจนมืดมิด... เดินชิดขวาไปด่านที่ 5 หุบเขาหมอกไวรัสพืชได้เลย!"
            ]
          }
        ]
      },

      "ch4_stage_5": {
        id: "ch4_stage_5",
        chapter: 4,
        stageNum: 5,
        corruptionLevel: 25,
        pestZone: "sucking",
        weatherType: "virus_miasma",
        weatherNameTh: "☣️ พายุหมอกไวรัสใบด่างและแมลงหวี่ขาว",
        prevStageId: "ch4_stage_4",
        nextStageId: "ch4_stage_6",
        name: "Mosaic Virus & Leaf-Curl Vale (Stage 5/10)",
        nameTh: "บทที่ 4 ด่านที่ 5 : หุบเขาใบหงิกเหลืองและหมอกไวรัสพืช",
        shortNameTh: "4-5 หุบเขาไวรัสพืช",
        shortNameEn: "Ch4-5 Virus Vale",
        icon: "☣️",
        subtitle: "Whitefly Vectors & Mutated Viral Foliage",
        theme: "ch4_pest_abyss",
        subTheme: "virus_vale",
        color: "#86198f",
        width: 1800,
        mapX: 435, mapY: 185,
        altars: ["แท่นศิลาต้านไวรัส"],
        npcs: ["นักไวรัสวิทยาพืช"],
        poi: ["ต้นไม้ยักษ์ใบหงิกม้วนงอเป็นเกลียว", "กลุ่มหมอกไวรัสใบด่างเรืองแสง"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch4_stage_4", "ch4_stage_6"],
        entities: [
          {
            type: "npc", id: "ch4_npc_5", x: 500, y: 392, width: 32, height: 48,
            name: "นักไวรัสวิทยาพืช", icon: "☣️",
            dialogue: [
              "แมลงหวี่ขาวและเพลี้ยกระโดดสีน้ำตาลคือพาหะนำโรคไวรัสใบหงิกเหลืองและโรคจู๋! เมื่อพืชติดไวรัสแล้วจะมียาเคมีใดรักษาไม่ได้เลย นอกจากต้องป้องกันพาหะและคัดพันธุ์ต้านทาน!",
              "เดินชิดขวาเพื่อเข้าสู่ด่านที่ 6 ป่าใยไรแดงและเข็มดูดน้ำเลี้ยงได้เลย!"
            ]
          },
          {
            type: "altar", id: "altar_ch4_5", x: 1000, y: 380, width: 44, height: 60,
            name: "แท่นศิลาต้านไวรัส (ด่าน 4-5)", icon: "☣️"
          }
        ]
      },

      "ch4_stage_6": {
        id: "ch4_stage_6",
        chapter: 4,
        stageNum: 6,
        corruptionLevel: 26,
        pestZone: "sucking",
        weatherType: "crimson_mites",
        weatherNameTh: "🕷️ พายุละอองไรแดงและสายฟ้าพิษ",
        prevStageId: "ch4_stage_5",
        nextStageId: "ch4_stage_7",
        name: "Spider-Mite Web & Stylet Spire (Stage 6/10)",
        nameTh: "บทที่ 4 ด่านที่ 6 : ป่าใยไรแดงและเข็มดูดน้ำเลี้ยง",
        shortNameTh: "4-6 ป่าใยไรแดง",
        shortNameEn: "Ch4-6 Mite Web",
        icon: "🕷️",
        subtitle: "Crimson Spider-Mite Webs & Piercing Stylets",
        theme: "ch4_pest_abyss",
        subTheme: "mite_spire",
        color: "#701a75",
        width: 1800,
        mapX: 520, mapY: 345,
        altars: [],
        npcs: ["ผู้รอดชีวิตจากดงไรแดง"],
        poi: ["โครงข่ายใยไรแดงสีเลือดขึงเต็มฟ้า", "เสาเข็มปากดูดยักษ์แทงทะลุพื้น"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch4_stage_5", "ch4_stage_7"],
        entities: [
          {
            type: "npc", id: "ch4_npc_6", x: 550, y: 392, width: 32, height: 48,
            name: "ผู้รอดชีวิตจากดงไรแดง", icon: "🕷️",
            dialogue: [
              "ศัตรูพืชที่ไม่ใช่แมลงอย่าง 'ไรแดง (Spider Mites)' ชักใยสีเลือดคลุมยอดไม้และดูดคลอโรฟิลล์จนใบกลายเป็นสีสำริดร่วงหล่นหมด!",
              "ข้างหน้าคือด่านที่ 7 เขตลึกสุดของเชื้อราโรคพืช แบคทีเรีย และไส้เดือนฝอย!"
            ]
          }
        ]
      },

      "ch4_stage_7": {
        id: "ch4_stage_7",
        chapter: 4,
        stageNum: 7,
        corruptionLevel: 27,
        pestZone: "pathogen",
        weatherType: "rust_spores",
        weatherNameTh: "🍄 พายุสปอร์ราสนิมสีเลือด",
        prevStageId: "ch4_stage_6",
        nextStageId: "ch4_stage_8",
        name: "Rust-Fungus & Blight Mycelium (Stage 7/10)",
        nameTh: "บทที่ 4 ด่านที่ 7 : ดงเส้นใยราสนิมและแผลใบไหม้",
        shortNameTh: "4-7 ดงเชื้อราสนิม",
        shortNameEn: "Ch4-7 Mycelium",
        icon: "🍄",
        subtitle: "Pathogen Zone — Giant Fungal Hyphae & Anthracnose",
        theme: "ch4_pest_abyss",
        subTheme: "mycelium_blight",
        color: "#991b1b",
        width: 1800,
        mapX: 605, mapY: 185,
        altars: ["แท่นศิลาไตรโคเดอร์มา"],
        npcs: ["นักโรคพืชวิทยาอาวุโส"],
        poi: ["โครงข่ายเส้นใยรา (Mycelium) ยักษ์สีดำแดง", "ดอกเห็ดราสนิมพ่นสปอร์มรณะ"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch4_stage_6", "ch4_stage_8"],
        entities: [
          {
            type: "npc", id: "ch4_npc_7", x: 520, y: 392, width: 32, height: 48,
            name: "นักโรคพืชวิทยาอาวุโส", icon: "🍄",
            dialogue: [
              "ด่านที่ 7 ถึง 9 คือเขต 'จุลินทรีย์ก่อโรคพืช (Plant Pathogens)'! เส้นใยของเชื้อราไฟทอปธอรา (โรครากเน่าโคนเน่า) และราสนิมกำลังกลืนกินเกาะนี้!",
              "มีเพียงความรู้เรื่องเชื้อราดีอย่างไตรโคเดอร์มาและการจัดการสุขอนามัยแปลงเท่านั้นที่จะต้านทานมันได้... เดินชิดขวาไปด่านที่ 8 เถิด!"
            ]
          },
          {
            type: "altar", id: "altar_ch4_7", x: 1020, y: 380, width: 44, height: 60,
            name: "แท่นศิลาไตรโคเดอร์มา (ด่าน 4-7)", icon: "🍄"
          }
        ]
      },

      "ch4_stage_8": {
        id: "ch4_stage_8",
        chapter: 4,
        stageNum: 8,
        corruptionLevel: 28,
        pestZone: "pathogen",
        weatherType: "necrotic_acid",
        weatherNameTh: "🤮 พายุฝนกรดเน่าเละและไอกรดมรณะ",
        prevStageId: "ch4_stage_7",
        nextStageId: "ch4_stage_9",
        name: "Root-Knot Nematode & Bacterial Ooze (Stage 8/10)",
        nameTh: "บทที่ 4 ด่านที่ 8 : เหวไส้เดือนฝอยรากปมและหนองแบคทีเรีย",
        shortNameTh: "4-8 เหวไส้เดือนฝอย",
        shortNameEn: "Ch4-8 Nematode",
        icon: "🪱",
        subtitle: "Swollen Root Galls & Bacterial Wilt Slime",
        theme: "ch4_pest_abyss",
        subTheme: "nematode_abyss",
        color: "#7f1d1d",
        width: 1800,
        mapX: 690, mapY: 345,
        altars: [],
        npcs: ["นักวิจัยศัตรูพืชใต้ดิน"],
        poi: ["รากปมบวมพองจากไส้เดือนฝอยยักษ์", "บ่อเมือกแบคทีเรียโรคเน่าเละ"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch4_stage_7", "ch4_stage_9"],
        entities: [
          {
            type: "npc", id: "ch4_npc_8", x: 540, y: 392, width: 32, height: 48,
            name: "นักวิจัยศัตรูพืชใต้ดิน", icon: "🪱", gender: "farmer_f",
            dialogue: [
              "ใต้พื้นดินที่แตกแยกนี้เต็มไปด้วย 'ไส้เดือนฝอยรากปม (Root-Knot Nematodes)' ที่เจาะรากจนบวมเป็นปมและเปิดแผลให้แบคทีเรียโรคเหี่ยวเขียวเข้าทำลาย!",
              "อีกเพียงก้าวเดียวก็จะถึงหน้าบัลลังก์จอมมารแล้ว... เดินชิดขวาเข้าสู่ด่านที่ 9 ป้อมปราการสารพิษตกค้างได้เลย!"
            ]
          }
        ]
      },

      "ch4_stage_9": {
        id: "ch4_stage_9",
        chapter: 4,
        stageNum: 9,
        corruptionLevel: 29,
        pestZone: "pathogen",
        weatherType: "apocalypse_swarm",
        weatherNameTh: "⚡ มหาพายุฝูงแมลงดื้อยาและฟ้าผ่าโลกันตร์",
        prevStageId: "ch4_stage_8",
        nextStageId: "ch4_stage_10",
        name: "Dead-Soil & Resistant-Pest Citadel (Stage 9/10)",
        nameTh: "บทที่ 4 ด่านที่ 9 : ป้อมปราการสารพิษตกค้างและดินตาย",
        shortNameTh: "4-9 ป้อมแมลงดื้อยา",
        shortNameEn: "Ch4-9 Citadel",
        icon: "☠️",
        subtitle: "Chemical-Scorched Earth & Super-Resistant Swarms",
        theme: "ch4_pest_abyss",
        subTheme: "pest_citadel",
        color: "#fb7185",
        width: 1800,
        mapX: 775, mapY: 185,
        altars: ["แท่นศิลาIPMบูรณาการ"],
        npcs: ["ปรมาจารย์การจัดการศัตรูพืช IPM"],
        poi: ["ถังสารเคมีพิษรั่วไหลจากความไม่รู้", "เสาหินป้อมปราการแมลงกลายพันธุ์ดื้อยา"],
        equipment: [],
        spells: [],
        items: [],
        boss: "-",
        connections: ["ch4_stage_8", "ch4_stage_10"],
        entities: [
          {
            type: "npc", id: "ch4_npc_9", x: 520, y: 392, width: 32, height: 48,
            name: "ปรมาจารย์การจัดการศัตรูพืช IPM", icon: "☠️",
            dialogue: [
              "ดูสิว่าความไม่รู้ในการสาดสารเคมีพิษเกินขนาดทำให้เกิดอะไรขึ้น... แมลงตัวดีและศัตรูธรรมชาติตายเรียบ ส่วนแมลงศัตรูพืชกลับกลายพันธุ์เป็น 'แมลงดื้อยา' ที่แข็งแกร่งกว่าเดิม!",
              "เบื้องหน้าทางขวาคือด่านสุดท้ายของเกม (ด่าน 4-10 : บัลลังก์จอมมารแห่งความไม่รู้) ก้าวเข้าไปเผชิญหน้ากับบอสใหญ่ตัวจริงได้เลย!"
            ]
          },
          {
            type: "altar", id: "altar_ch4_9", x: 1050, y: 380, width: 44, height: 60,
            name: "แท่นศิลา IPM บูรณาการ (ด่าน 4-9)", icon: "☠️"
          }
        ]
      },

      "ch4_stage_10": {
        id: "ch4_stage_10",
        chapter: 4,
        stageNum: 10,
        corruptionLevel: 30,
        pestZone: "overlord",
        weatherType: "overlord_cataclysm",
        weatherNameTh: "💀 มหาพายุวันสิ้นโลกแห่งความไม่รู้ (ฝนกรดเลือด + ฝูงอสูร + สายฟ้าจอมมาร)",
        prevStageId: "ch4_stage_9",
        nextStageId: null,
        name: "Abyssal Throne of the Ignorance Overlord (Stage 10/10)",
        nameTh: "บทที่ 4 ด่านที่ 10 : บัลลังก์จอมมารแห่งความไม่รู้ (ศึกตัดสินเกาะสุดท้าย)",
        shortNameTh: "4-10 บัลลังก์จอมมาร",
        shortNameEn: "Ch4-10 Overlord",
        icon: "👹",
        subtitle: "Final Island Boss Lair — The Demon of Ignorance (True Overlord Form)",
        theme: "ch4_pest_abyss",
        subTheme: "overlord_throne",
        color: "#ff0055",
        width: 1800,
        mapX: 865, mapY: 265,
        altars: ["มหาแท่นศิลาตัดสินชะตาโลกเกษตร"],
        npcs: ["มหาปราชญ์ผู้พิทักษ์ทั้งสี่เกาะ"],
        poi: ["บัลลังก์จอมมารศัตรูพืชแห่งความไม่รู้", "แกนกลางคำสาปทั้ง 4 เกาะ"],
        equipment: [],
        spells: [],
        items: [],
        boss: "👹 จอมมารแห่งความไม่รู้ : ราชันย์ศัตรูพืชล้างผลาญ (บอสใหญ่เกาะสุดท้าย)",
        connections: ["ch4_stage_9"],
        entities: [
          {
            type: "npc", id: "ch4_npc_10", x: 480, y: 392, width: 32, height: 48,
            name: "มหาปราชญ์ผู้พิทักษ์ทั้งสี่เกาะ", icon: "👑",
            dialogue: [
              "ในที่สุดเจ้าก็เดินทางข้ามผ่านทั้ง 4 เกาะ — บทที่ 1 เกาะการเกษตร, บทที่ 2 เกาะพืชพรรณ, บทที่ 3 เกาะฤดูกาล และมาถึงจุดสิ้นสุดของ บทที่ 4 เกาะแห่งศัตรูพืช!",
              "เบื้องหน้าของเจ้าคือร่างสมบูรณ์ของ 'ปีศาจแห่งความไม่รู้ : ราชันย์ศัตรูพืชล้างผลาญ' ที่หลอมรวมคำสาปศัตรูพืชและโรคพืชทั้งปวงเข้าไว้ด้วยกัน!",
              "กด [E] ที่ร่างของจอมมารด้านขวาเพื่อฟังคำท้าทายของมันได้เลย (ศึกคำถามตัดสินชะตาครั้งสุดท้ายจะเปิดพร้อมมินิเกมติวก่อนสอบของบทที่ 4)!"
            ]
          },
          {
            type: "altar", id: "altar_ch4_10", x: 880, y: 380, width: 44, height: 60,
            name: "มหาแท่นศิลาตัดสินชะตา (ด่าน 4-10)", icon: "👑"
          },
          {
            type: "boss", id: "boss_ch4_overlord", x: 1280, y: 140, width: 230, height: 280,
            name: "👹 จอมมารแห่งความไม่รู้ : ราชันย์ศัตรูพืชล้างผลาญ (Final Overlord)", icon: "👹"
          }
        ]
      }
    };
  }

  loadRoom(roomId, spawnX = 150) {
    if (!this.WORLD_MAP[roomId]) roomId = "holy_chapel";
    this.currentRoomId = roomId;
    this.roomsDiscovered[roomId] = true;
    this.selectedMapRoomId = roomId;

    const room = this.WORLD_MAP[roomId];
    this.worldWidth = room.width;
    this.entities = room.entities.filter(e => e.type !== "item");

    if (roomId === "boss_ruins" && this.chapter2Unlocked) {
      this.entities = this.entities.filter(e => e.id !== "boss_demon");
      if (!this.entities.some(e => e.id === "portal_chapter2")) {
        this.entities.push({
          type: "portal",
          id: "portal_chapter2",
          x: 1580,
          y: 340,
          width: 65,
          height: 100,
          name: "🌀 ประตูมิติสู่บทที่ 2 : เกาะแห่งพืชพรรณ (ธรรมชาติหยั่งแท้)",
          icon: "🌀"
        });
      }
    }

    this.applyNpcAppearances();
    this.player.x = spawnX;
    this.player.y = this.groundY - this.player.height;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.dx = 0;
    this.player.dy = 0;
    this.player.isGrounded = true;
    this.cameraX = Math.max(0, Math.min(this.player.x - 480, this.worldWidth - 960));
    this.edgeTransitionCooldown = 30;
    this.initRoomWeather(room);

    // Update HUD labels
    const hudIsland = document.getElementById("hud-island-name");
    if (hudIsland) hudIsland.innerText = `${room.name} (${room.nameTh})`;

    const hudQuest = document.getElementById("hud-quest-text");
    if (hudQuest) {
      if (room.chapter === 2) {
        hudQuest.innerText = `บทที่ 2 (เกาะพืชพรรณ) : ด่านที่ ${room.stageNum}/10 — ${room.shortNameTh || room.nameTh}`;
      } else if (room.chapter === 3) {
        hudQuest.innerText = `บทที่ 3 (เกาะฤดูกาล) : ด่านที่ ${room.stageNum}/10 — ${room.shortNameTh || room.nameTh}`;
      } else if (room.chapter === 4) {
        hudQuest.innerText = `บทที่ 4 (เกาะแห่งศัตรูพืช) : ด่านที่ ${room.stageNum}/10 — ${room.shortNameTh || room.nameTh}`;
      } else {
        this.updateCh1HudQuest();
      }
    }

    // Only show HUD when actually playing (not on menu or naming screen)
    if (this.gameState === "PLAYING") {
      const hudTop = document.getElementById("hud-top");
      if (hudTop) hudTop.classList.remove("hidden");
      const hudBottom = document.getElementById("hud-bottom-right");
      if (hudBottom) hudBottom.classList.remove("hidden");
      const adminBar = document.getElementById("admin-quick-bar");
      if (adminBar) adminBar.classList[this.isPracticeSession?.() ? "remove" : "add"]("hidden");
      const modalChar = document.getElementById("modal-char-creation");
      if (modalChar) modalChar.classList.add("hidden");
      const notifColor = room.chapter === 4 ? "#fb7185" : (room.chapter === 3 ? "#fbbf24" : (room.chapter === 2 ? "#c084fc" : "#4facfe"));
      this.showNotification(`📍 เข้าสู่: ${room.name} - ${room.nameTh}`, notifColor);
    }
  }

  showNotification(text, color = "#00f5d4") {
    this.notification = { text, color };
    this.notificationTimer = 180;

    const banner = document.getElementById("hud-notification-banner");
    const bannerText = document.getElementById("hud-notification-text");
    if (banner && bannerText) {
      bannerText.textContent = text;
      banner.style.borderColor = color;
      bannerText.style.color = color;
      banner.style.boxShadow = `0 4px 20px rgba(0, 0, 0, 0.9), 0 0 16px ${color}55`;
      banner.classList.remove("hidden");

      if (this.notifHtmlTimer) clearTimeout(this.notifHtmlTimer);
      this.notifHtmlTimer = setTimeout(() => {
        banner.classList.add("hidden");
      }, 2000);
    }
  }

  initEvents() {
    window.addEventListener("keydown", (e) => {
      this.keys[e.code] = true;

      if (this.gameState === "MAIN_MENU") {
        if (e.code === "Enter" || e.code === "Space") {
          this.startFromMenu();
        }
        return;
      }

      if (this.gameState === "CHAR_NAMING") {
        this.handleNamingKeyboard(e);
        return;
      }

      if (this.gameState === "MAP") {
        if (e.code === "KeyM" || e.code === "Escape") {
          this.toggleMapUI();
          return;
        }
        if (e.code === "Tab" || e.code === "KeyI") {
          e.preventDefault();
          this.showMapSidebar = !this.showMapSidebar;
          if (this.sound) this.sound.playJump();
          return;
        }
        if (e.code === "KeyR") {
          this.mapPanX = 0;
          this.mapPanY = 0;
          if (this.sound) this.sound.playCoin();
          return;
        }
        if (e.code === "KeyT" || e.code === "Enter" || e.code === "Space") {
          this.fastTravelToSelectedRoom();
          return;
        }
        this.handleMapKeyboardNav(e);
        return;
      }

      if (e.code === "KeyO") {
        this.toggleSettings();
        return;
      }

      if (e.code === "Escape") {
        const modalConfirmDelete = document.getElementById("modal-confirm-delete-slot");
        if (modalConfirmDelete && !modalConfirmDelete.classList.contains("hidden")) {
          this.closeConfirmDeleteModal();
          return;
        }
        const modalCh1Mg = document.getElementById("modal-ch1-minigame");
        if (modalCh1Mg && !modalCh1Mg.classList.contains("hidden")) {
          this.closeCh1Minigame();
          return;
        }
        const modalKc = document.getElementById("modal-knowledge-card");
        if (modalKc && !modalKc.classList.contains("hidden")) {
          this.closeKnowledgeCard();
          return;
        }
        const modalAltar = document.getElementById("modal-altar-trial");
        if (modalAltar && !modalAltar.classList.contains("hidden")) {
          modalAltar.classList.add("hidden");
          return;
        }
        const modalStory = document.getElementById("modal-story-journal");
        if (modalStory && !modalStory.classList.contains("hidden")) {
          this.toggleStoryJournal();
          return;
        }
        const modalCodex = document.getElementById("modal-codex");
        if (modalCodex && !modalCodex.classList.contains("hidden")) {
          this.toggleCodex();
          return;
        }
        const modalSet = document.getElementById("modal-settings");
        if (modalSet && !modalSet.classList.contains("hidden")) {
          this.toggleSettings();
          return;
        }
        if (this.gameState === "MAP") {
          this.toggleMapUI();
          return;
        }
      }

      if (e.code === "KeyE") {
        if (this.gameState === "PLAYING") this.handleInteraction();
        else if (this.gameState === "DIALOGUE") this.closeDialogue();
      }
      if (e.code === "KeyB") this.toggleCodex();
      if (e.code === "KeyM") this.toggleMapUI();
      if (e.code === "KeyJ" || (e.code === "F2" && this.isPracticeSession?.())) this.toggleStoryJournal();
    });
    window.addEventListener("keyup", (e) => {
      this.keys[e.code] = false;
    });

    this.canvas.addEventListener("mousedown", (e) => {
      if (this.gameState === "MAP") {
        this.handleMapMouseDown(e);
      }
    });

    this.canvas.addEventListener("mouseup", (e) => {
      if (this.gameState === "MAP") {
        this.handleMapMouseUp(e);
      }
    });

    this.canvas.addEventListener("mousemove", (e) => {
      if (this.gameState === "MAP") {
        this.handleMapMouseMove(e);
      }
    });

    this.canvas.addEventListener("wheel", (e) => {
      if (this.gameState === "MAP") {
        this.handleMapWheel(e);
      }
    }, { passive: false });

    this.canvas.addEventListener("click", (e) => {
      if (this.gameState === "MAP") {
        this.handleMapClick(e);
      }
    });

    const btnOpenMap = document.getElementById("btn-open-map");
    if (btnOpenMap) {
      btnOpenMap.addEventListener("click", () => this.toggleMapUI());
    }

    // ADMIN & STORY / CHAPTER / STAGE SELECTOR CONTROLS
    const btnOpenStory = document.getElementById("btn-open-story");
    if (btnOpenStory) {
      btnOpenStory.addEventListener("click", () => this.toggleStoryJournal());
    }
    const questTrackerBox = document.getElementById("hud-quest-tracker-box");
    if (questTrackerBox) {
      questTrackerBox.addEventListener("click", () => this.toggleStoryJournal());
    }
    const btnMenuAdminTest = document.getElementById("btn-menu-admin-test");
    if (btnMenuAdminTest) {
      btnMenuAdminTest.addEventListener("click", () => {
        const menuOverlay = document.getElementById("main-menu-overlay");
        if (menuOverlay) menuOverlay.classList.add("hidden");
        this.gameState = "PLAYING";
        this.sound.startBGM();
        this.loadRoom(this.currentRoomId || "holy_chapel", 150);
        this.toggleStoryJournal(true);
      });
    }
    const btnCloseStoryJournal = document.getElementById("btn-close-story-journal");
    if (btnCloseStoryJournal) {
      btnCloseStoryJournal.addEventListener("click", () => this.toggleStoryJournal(false));
    }
    const btnCloseStoryBottom = document.getElementById("btn-close-story-bottom");
    if (btnCloseStoryBottom) {
      btnCloseStoryBottom.addEventListener("click", () => this.toggleStoryJournal(false));
    }

    // ADMIN QUICK BAR CONTROLS
    const btnAdminCh1 = document.getElementById("btn-admin-ch1");
    if (btnAdminCh1) {
      btnAdminCh1.addEventListener("click", () => {
        this.sound.playCoin();
        this.gameState = "PLAYING";
        this.loadRoom("holy_chapel", 150);
      });
    }
    const btnAdminCh2 = document.getElementById("btn-admin-ch2");
    if (btnAdminCh2) {
      btnAdminCh2.addEventListener("click", () => {
        this.startChapterTransition(2, "ch2_stage_1");
      });
    }
    const btnAdminCh3 = document.getElementById("btn-admin-ch3");
    if (btnAdminCh3) {
      btnAdminCh3.addEventListener("click", () => {
        this.startChapterTransition(3, "ch3_stage_1");
      });
    }
    const btnAdminCh4 = document.getElementById("btn-admin-ch4");
    if (btnAdminCh4) {
      btnAdminCh4.addEventListener("click", () => {
        this.startChapterTransition(4, "ch4_stage_1");
      });
    }
    const btnAdminPrevStage = document.getElementById("btn-admin-prev-stage");
    if (btnAdminPrevStage) {
      btnAdminPrevStage.addEventListener("click", () => this.adminStepStage(-1));
    }
    const btnAdminNextStage = document.getElementById("btn-admin-next-stage");
    if (btnAdminNextStage) {
      btnAdminNextStage.addEventListener("click", () => this.adminStepStage(1));
    }
    const btnAdminBossWin = document.getElementById("btn-admin-boss-win");
    if (btnAdminBossWin) {
      btnAdminBossWin.addEventListener("click", () => this.adminTestBossOutcome(true));
    }
    const btnAdminBossLose = document.getElementById("btn-admin-boss-lose");
    if (btnAdminBossLose) {
      btnAdminBossLose.addEventListener("click", () => this.adminTestBossOutcome(false));
    }
    const btnAdminResetAll = document.getElementById("btn-admin-reset-all");
    if (btnAdminResetAll) {
      btnAdminResetAll.addEventListener("click", () => this.adminResetAllProgress());
    }
    const btnAdminResetModal = document.getElementById("btn-admin-reset-modal");
    if (btnAdminResetModal) {
      btnAdminResetModal.addEventListener("click", () => this.adminResetAllProgress());
    }
    const btnAdminAllStages = document.getElementById("btn-admin-all-stages");
    if (btnAdminAllStages) {
      btnAdminAllStages.addEventListener("click", () => this.toggleStoryJournal(true));
    }

    // GAME OVER SCREEN CONTROLS
    const btnGameoverRetry = document.getElementById("btn-gameover-retry");
    if (btnGameoverRetry) {
      btnGameoverRetry.addEventListener("click", () => {
        const goOverlay = document.getElementById("game-over-overlay");
        if (goOverlay) goOverlay.classList.add("hidden");
        this.bossConfronted = false;
        this.bossHp = 100;
        this.bossQuizScore = 0;
        this.bossCombo = 0;
        this.gameState = "PLAYING";
        this.sound.playCoin();
        this.loadRoom("boss_ruins", 140);
      });
    }
    const btnGameoverMenu = document.getElementById("btn-gameover-menu");
    if (btnGameoverMenu) {
      btnGameoverMenu.addEventListener("click", () => {
        const goOverlay = document.getElementById("game-over-overlay");
        if (goOverlay) goOverlay.classList.add("hidden");
        this.bossConfronted = false;
        this.returnToMainMenu();
      });
    }

    const btnOpenCodex = document.getElementById("btn-open-codex");
    if (btnOpenCodex) {
      btnOpenCodex.addEventListener("click", () => this.toggleCodex());
    }
    const btnCloseCodex = document.getElementById("btn-close-codex");
    if (btnCloseCodex) {
      btnCloseCodex.addEventListener("click", () => this.toggleCodex());
    }
    const dialogueBox = document.getElementById("dialogue-box");
    if (dialogueBox) {
      dialogueBox.addEventListener("click", () => {
        if (this.gameState === "DIALOGUE") {
          this.closeDialogue();
        }
      });
    }
    const btnRestartGame = document.getElementById("btn-restart-game");
    if (btnRestartGame) {
      btnRestartGame.addEventListener("click", () => window.location.reload());
    }

    // MAIN MENU & SAVE SLOTS buttons
    const btnMenuStart = document.getElementById("btn-menu-start");
    if (btnMenuStart) {
      btnMenuStart.addEventListener("click", () => this.startFromMenu());
    }
    const btnMenuSettings = document.getElementById("btn-menu-settings");
    if (btnMenuSettings) {
      btnMenuSettings.addEventListener("click", () => this.toggleSettings());
    }
    const btnOpenSettings = document.getElementById("btn-open-settings");
    if (btnOpenSettings) {
      btnOpenSettings.addEventListener("click", () => this.toggleSettings());
    }
    const btnHudMenu = document.getElementById("btn-hud-menu");
    if (btnHudMenu) {
      btnHudMenu.addEventListener("click", () => this.returnToMainMenu());
    }
    const btnCloseSaveSlotsX = document.getElementById("btn-close-save-slots-x");
    if (btnCloseSaveSlotsX) {
      btnCloseSaveSlotsX.addEventListener("click", () => this.closeSaveSlotsModal());
    }
    const btnBackFromSaveSlots = document.getElementById("btn-back-from-save-slots");
    if (btnBackFromSaveSlots) {
      btnBackFromSaveSlots.addEventListener("click", () => this.closeSaveSlotsModal());
    }

    // CONFIRM DELETE SAVE SLOT MODAL CONTROLS
    const btnCloseConfirmDeleteX = document.getElementById("btn-close-confirm-delete-x");
    if (btnCloseConfirmDeleteX) {
      btnCloseConfirmDeleteX.addEventListener("click", () => this.closeConfirmDeleteModal());
    }
    const btnConfirmDeleteCancel = document.getElementById("btn-confirm-delete-cancel");
    if (btnConfirmDeleteCancel) {
      btnConfirmDeleteCancel.addEventListener("click", () => this.closeConfirmDeleteModal());
    }
    const btnConfirmDeleteExecute = document.getElementById("btn-confirm-delete-execute");
    if (btnConfirmDeleteExecute) {
      btnConfirmDeleteExecute.addEventListener("click", () => this.executeDeleteSlot());
    }

    const btnMenuExit = document.getElementById("btn-menu-exit");
    if (btnMenuExit) {
      btnMenuExit.addEventListener("click", () => {
        window.location.href = "/";
      });
    }

    // SETTINGS MODAL CONTROLS
    const btnCloseSettingsX = document.getElementById("btn-close-settings-x");
    if (btnCloseSettingsX) {
      btnCloseSettingsX.addEventListener("click", () => this.toggleSettings());
    }
    const btnSaveSettings = document.getElementById("btn-save-settings");
    if (btnSaveSettings) {
      btnSaveSettings.addEventListener("click", () => {
        this.saveSettings();
        this.toggleSettings();
      });
    }
    const btnResetSettings = document.getElementById("btn-reset-settings");
    if (btnResetSettings) {
      btnResetSettings.addEventListener("click", () => {
        this.settings = {
          masterVol: 100,
          bgmVol: 60,
          sfxVol: 80,
          scanlines: true,
          particles: true,
          vignette: true,
          fontScale: "normal"
        };
        this.applySettings();
        this.saveSettings();
        this.sound.playCorrect();
      });
    }

    // Font Scale Buttons
    const groupFontScale = document.getElementById("group-font-scale");
    if (groupFontScale) {
      groupFontScale.querySelectorAll(".settings-btn-choice").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.sound.playCoin();
          this.settings.fontScale = btn.getAttribute("data-scale") || "normal";
          this.applySettings();
          this.saveSettings();
        });
      });
    }

    const btnTestSfx = document.getElementById("btn-test-sfx");
    if (btnTestSfx) {
      btnTestSfx.addEventListener("click", () => this.sound.playCoin());
    }

    // Audio Sliders
    const sMaster = document.getElementById("slider-vol-master");
    if (sMaster) {
      sMaster.addEventListener("input", (e) => {
        this.settings.masterVol = parseInt(e.target.value);
        this.applySettings();
      });
    }
    const sBgm = document.getElementById("slider-vol-bgm");
    if (sBgm) {
      sBgm.addEventListener("input", (e) => {
        this.settings.bgmVol = parseInt(e.target.value);
        this.applySettings();
      });
    }
    const sSfx = document.getElementById("slider-vol-sfx");
    if (sSfx) {
      sSfx.addEventListener("input", (e) => {
        this.settings.sfxVol = parseInt(e.target.value);
        this.applySettings();
      });
    }

    // Effect Toggles
    const tScan = document.getElementById("toggle-scanlines");
    if (tScan) {
      tScan.addEventListener("change", (e) => {
        this.settings.scanlines = e.target.checked;
        this.applySettings();
      });
    }
    const tPart = document.getElementById("toggle-particles");
    if (tPart) {
      tPart.addEventListener("change", (e) => {
        this.settings.particles = e.target.checked;
        this.applySettings();
      });
    }
    const tVig = document.getElementById("toggle-vignette");
    if (tVig) {
      tVig.addEventListener("change", (e) => {
        this.settings.vignette = e.target.checked;
        this.applySettings();
      });
    }

    // Knowledge Card OK Button
    const btnKcOk = document.getElementById("btn-kc-ok");
    if (btnKcOk) {
      btnKcOk.addEventListener("click", () => {
        document.getElementById("modal-knowledge-card").classList.add("hidden");
        if (typeof this.knowledgeCardCallback === "function") {
          const cb = this.knowledgeCardCallback;
          this.knowledgeCardCallback = null;
          cb();
        } else {
          this.gameState = "PLAYING";
        }
      });
    }

    // Minigame Result Continue Button
    const btnMrContinue = document.getElementById("btn-mr-continue");
    if (btnMrContinue) {
      btnMrContinue.addEventListener("click", () => {
        document.getElementById("modal-minigame-result").classList.add("hidden");
        if (typeof this.minigameResultCallback === "function") {
          const cb = this.minigameResultCallback;
          this.minigameResultCallback = null;
          cb();
        } else {
          this.gameState = "PLAYING";
        }
      });
    }

    // Chapter 1 Unified Interactive Minigame Controls
    const btnCloseCh1MgX = document.getElementById("btn-close-ch1-mg-x");
    if (btnCloseCh1MgX) btnCloseCh1MgX.addEventListener("click", () => this.closeCh1Minigame());
    const btnExitCh1Mg = document.getElementById("btn-exit-ch1-mg");
    if (btnExitCh1Mg) btnExitCh1Mg.addEventListener("click", () => this.closeCh1Minigame());
    const btnSubmitCh1Mg = document.getElementById("btn-submit-ch1-mg");
    if (btnSubmitCh1Mg) btnSubmitCh1Mg.addEventListener("click", () => this.checkCh1Minigame());

    const btnCloseKcX = document.getElementById("btn-close-kc-x");
    if (btnCloseKcX) btnCloseKcX.addEventListener("click", () => this.closeKnowledgeCard());
    const btnKcCancel = document.getElementById("btn-kc-cancel");
    if (btnKcCancel) btnKcCancel.addEventListener("click", () => this.closeKnowledgeCard());

    // Quiz choice buttons are dynamically bound with single-action onclick in loadQuestion()


    // Altar Knowledge Trial Modal Buttons
    const btnCloseAltarTrial = document.getElementById("btn-close-altar-trial");
    if (btnCloseAltarTrial) {
      btnCloseAltarTrial.addEventListener("click", () => {
        const modal = document.getElementById("modal-altar-trial");
        if (modal) modal.classList.add("hidden");
      });
    }
    const btnAltarRest = document.getElementById("btn-altar-rest");
    if (btnAltarRest) {
      btnAltarRest.addEventListener("click", () => this.handleAltarRest());
    }
    const btnAltarStartQuiz = document.getElementById("btn-altar-start-quiz");
    if (btnAltarStartQuiz) {
      btnAltarStartQuiz.addEventListener("click", () => this.startAltarQuiz());
    }

    const btnConfirmYes = document.getElementById("btn-confirm-yes");
    if (btnConfirmYes) {
      btnConfirmYes.addEventListener("click", () => {
        this.confirmSelection = "YES";
        this.player.name = this.tempName.trim() || "ผู้กล้า";
        document.getElementById("hud-player-name").innerText = this.player.name;
        this.startCustomizationScene();
      });
    }
    const btnConfirmNo = document.getElementById("btn-confirm-no");
    if (btnConfirmNo) {
      btnConfirmNo.addEventListener("click", () => {
        this.namingStage = "TYPING";
        document.getElementById("undertale-confirm-box").classList.add("hidden");
        this.sound.playWrong();
      });
    }
  }

  /* ===== NAMING: DYNAMIC KEYBOARD (THAI & ENGLISH) ===== */
  renderNamingKeyboard() {
    const container = document.getElementById("undertale-keyboard-container");
    if (!container) return;
    container.innerHTML = "";

    const isThai = (this.namingLang === "TH");
    const grid = isThai ? [
      ["ก", "ข", "ฃ", "ค", "ฅ", "ฆ", "ง", "จ", "ฉ", "ช", "ซ"],
      ["ฌ", "ญ", "ฎ", "ฏ", "ฐ", "ฑ", "ฒ", "ณ", "ด", "ต", "ถ"],
      ["ท", "ธ", "น", "บ", "ป", "ผ", "ฝ", "พ", "ฟ", "ภ", "ม"],
      ["ย", "ร", "ล", "ว", "ศ", "ษ", "ส", "ห", "ฬ", "อ", "ฮ"],
      ["ะ", "า", "ิ", "ี", "ึ", "ื", "ุ", "ู", "เ", "แ", "โ"],
      ["ใ", "ไ", "็", "่", "้", "๊", "๋", "์", "ั", "ำ", "ๆ"],
      ["GENDER", "LANG", "BACKSPACE", "DONE"]
    ] : [
      ["A", "B", "C", "D", "E", "F", "G"],
      ["H", "I", "J", "K", "L", "M", "N"],
      ["O", "P", "Q", "R", "S", "T", "U"],
      ["V", "W", "X", "Y", "Z"],
      ["a", "b", "c", "d", "e", "f", "g"],
      ["h", "i", "j", "k", "l", "m", "n"],
      ["o", "p", "q", "r", "s", "t", "u"],
      ["v", "w", "x", "y", "z"],
      ["GENDER", "LANG", "BACKSPACE", "DONE"]
    ];

    this.currentNamingGrid = grid;

    if (this.gridRow >= grid.length) this.gridRow = 0;
    if (this.gridCol >= grid[this.gridRow].length) this.gridCol = 0;

    grid.forEach((row, rIdx) => {
      const isCmd = (rIdx === grid.length - 1);
      const rowDiv = document.createElement("div");
      rowDiv.className = isCmd ? "cmd-row" : "ut-row";

      row.forEach((keyVal, cIdx) => {
        if (!keyVal) return;
        const keySpan = document.createElement("span");
        keySpan.id = `ut-r${rIdx}c${cIdx}`;
        keySpan.className = isCmd ? "ut-key cmd-key" : "ut-key";
        if (rIdx === this.gridRow && cIdx === this.gridCol) {
          keySpan.classList.add("active");
        }

        if (keyVal === "GENDER") {
          keySpan.innerText = this.player.gender === "farmer_m" ? "♂️ ชาย (Boy)" : "♀️ หญิง (Girl)";
        } else if (keyVal === "LANG") {
          keySpan.innerText = isThai ? "🌐 ภาษา: ไทย" : "🌐 Lang: ENG";
        } else if (keyVal === "BACKSPACE") {
          keySpan.innerText = "⌫ ลบ (Bksp)";
        } else if (keyVal === "DONE") {
          keySpan.innerText = "✔ ตกลง (Done)";
        } else {
          keySpan.innerText = keyVal;
        }

        keySpan.addEventListener("click", () => {
          this.gridRow = rIdx;
          this.gridCol = cIdx;
          this.updateNamingKeyActive();
          this.handleNamingKeyAction(keyVal);
        });

        rowDiv.appendChild(keySpan);
      });

      container.appendChild(rowDiv);
    });

    const display = document.getElementById("player-name-display");
    if (display) display.innerText = this.tempName;
  }

  updateNamingKeyActive() {
    document.querySelectorAll(".ut-key").forEach((el) => el.classList.remove("active"));
    const el = document.getElementById(`ut-r${this.gridRow}c${this.gridCol}`);
    if (el) el.classList.add("active");
  }

  handleNamingKeyAction(val) {
    if (val === "GENDER") {
      this.player.gender = this.player.gender === "farmer_m" ? "farmer_f" : "farmer_m";
      this.sound.playShoot();
      this.renderNamingKeyboard();
    } else if (val === "LANG") {
      this.namingLang = (this.namingLang === "TH") ? "EN" : "TH";
      this.sound.playShoot();
      this.gridRow = 0;
      this.gridCol = 0;
      this.renderNamingKeyboard();
    } else if (val === "BACKSPACE") {
      this.tempName = this.tempName.slice(0, -1);
      this.sound.playShoot();
      const display = document.getElementById("player-name-display");
      if (display) display.innerText = this.tempName;
    } else if (val === "DONE") {
      if (this.tempName.trim().length > 0) {
        this.namingStage = "CONFIRMING";
        const confirmBox = document.getElementById("undertale-confirm-box");
        if (confirmBox) confirmBox.classList.remove("hidden");
        this.confirmSelection = "YES";
        this.sound.playJump();
      }
    } else {
      if (this.tempName.length < 14) {
        this.tempName += val;
        this.sound.playShoot();
        const display = document.getElementById("player-name-display");
        if (display) display.innerText = this.tempName;
      }
    }
  }

  handleNamingKeyboard(e) {
    const code = e.code;
    const key = e.key;

    if (this.namingStage === "TYPING") {
      const grid = this.currentNamingGrid || [
        ["A", "B", "C", "D", "E", "F", "G"],
        ["H", "I", "J", "K", "L", "M", "N"],
        ["O", "P", "Q", "R", "S", "T", "U"],
        ["V", "W", "X", "Y", "Z"],
        ["a", "b", "c", "d", "e", "f", "g"],
        ["h", "i", "j", "k", "l", "m", "n"],
        ["o", "p", "q", "r", "s", "t", "u"],
        ["v", "w", "x", "y", "z"],
        ["GENDER", "LANG", "BACKSPACE", "DONE"]
      ];

      let r = this.gridRow !== undefined ? this.gridRow : 0;
      let c = this.gridCol !== undefined ? this.gridCol : 0;
      let moved = false;

      if (key.startsWith("Arrow") || ["KeyW", "KeyA", "KeyS", "KeyD", "KeyX", "KeyZ", "Space"].includes(code)) {
        e.preventDefault();
      }

      // Move Up
      if (code === "KeyW" || code === "ArrowUp" || key === "ArrowUp") {
        r--;
        moved = true;
      }
      // Move Down
      else if (code === "KeyS" || code === "ArrowDown" || key === "ArrowDown") {
        r++;
        moved = true;
      }
      // Move Left
      else if (code === "KeyA" || code === "ArrowLeft" || key === "ArrowLeft") {
        c--;
        moved = true;
      }
      // Move Right
      else if (code === "KeyD" || code === "ArrowRight" || key === "ArrowRight") {
        c++;
        moved = true;
      }

      if (moved) {
        if (r < 0) r = grid.length - 1;
        if (r >= grid.length) r = 0;

        const maxCol = grid[r].length - 1;
        if (c < 0) c = maxCol;
        if (c > maxCol) c = maxCol;

        this.gridRow = r;
        this.gridCol = c;
        this.updateNamingKeyActive();
        this.sound.playShoot();
        return;
      }

      // Confirm / Select with X, ENTER, Z, or Space
      if (
        code === "KeyX" ||
        code === "Enter" ||
        code === "NumpadEnter" ||
        key === "x" ||
        key === "X" ||
        key === "Enter" ||
        code === "KeyZ" ||
        code === "Space"
      ) {
        const val = grid[r] && grid[r][c];
        if (val) this.handleNamingKeyAction(val);
        return;
      }

      // Backspace key on physical keyboard
      if (code === "Backspace" || key === "Backspace") {
        this.handleNamingKeyAction("BACKSPACE");
        return;
      }

      // Note: Direct keyboard typing is disabled as requested
    } else if (this.namingStage === "CONFIRMING") {
      if (
        code === "KeyA" ||
        code === "KeyD" ||
        key === "ArrowLeft" ||
        key === "ArrowRight" ||
        code === "ArrowLeft" ||
        code === "ArrowRight"
      ) {
        this.confirmSelection = this.confirmSelection === "YES" ? "NO" : "YES";
        if (this.confirmSelection === "YES") {
          document.getElementById("btn-confirm-yes").classList.add("active");
          document.getElementById("btn-confirm-no").classList.remove("active");
        } else {
          document.getElementById("btn-confirm-no").classList.add("active");
          document.getElementById("btn-confirm-yes").classList.remove("active");
        }
        this.sound.playShoot();
      } else if (
        code === "KeyX" ||
        code === "Enter" ||
        code === "NumpadEnter" ||
        key === "x" ||
        key === "X" ||
        key === "Enter" ||
        code === "KeyZ" ||
        code === "Space"
      ) {
        if (this.confirmSelection === "YES") {
          this.player.name = this.tempName.trim() || "ผู้กล้า";
          document.getElementById("hud-player-name").innerText = this.player.name;
          this.startCustomizationScene();
        } else {
          this.namingStage = "TYPING";
          document.getElementById("undertale-confirm-box").classList.add("hidden");
          this.sound.playWrong();
        }
      } else if (code === "Escape" || code === "KeyC") {
        this.namingStage = "TYPING";
        document.getElementById("undertale-confirm-box").classList.add("hidden");
        this.sound.playWrong();
      }
    }
  }

  // Update Player Movement & State
  updateMovement() {
    let isMoving = false;

    if (this.keys["ArrowLeft"] || this.keys["KeyA"]) {
      this.player.dx = -this.player.speed;
      this.player.facingRight = false;
      isMoving = true;
    } else if (this.keys["ArrowRight"] || this.keys["KeyD"]) {
      this.player.dx = this.player.speed;
      this.player.facingRight = true;
      isMoving = true;
    } else {
      this.player.dx = 0;
    }

    if (!this.player.isGrounded) { this.player.state = "jump"; } else if (isMoving) { this.player.state = this.keys["ShiftLeft"] ? "run" : "walk"; if (this.keys["ShiftLeft"]) this.player.dx *= 1.5; } else { this.player.state = "idle"; }

    this.player.frameCount = (this.player.frameCount || 0) + 1;

    // NPC Wandering AI
    for (let ent of this.entities) {
      if (ent.type === "npc") {
        ent.frameCount = (ent.frameCount || 0) + 1;
        ent.wanderTimer = (ent.wanderTimer || 0) - 1;

        if (ent.wanderTimer <= 0) {
          if (Math.random() > 0.5) {
            ent.state = 'idle';
            ent.dx = 0;
            ent.wanderTimer = 60 + Math.random() * 100;
          } else {
            ent.state = 'walk';
            ent.facingRight = Math.random() > 0.5;
            ent.dx = ent.facingRight ? 1 : -1;
            ent.wanderTimer = 40 + Math.random() * 60;
          }
        }

        if (ent.state === 'walk') {
          ent.x += ent.dx;
          if (ent.x < 0) { ent.x = 0; ent.dx = 1; ent.facingRight = true; }
          if (ent.x > this.worldWidth) { ent.x = this.worldWidth; ent.dx = -1; ent.facingRight = false; }
        }
      }
    }
  }

  drawProceduralSprite(ctx, x, y, width, height, gender, state, frameCount, facingRight, isHero = false, customOptions = null) {
    ctx.save();
    ctx.translate(x + width / 2, y + height);
    if (!facingRight) ctx.scale(-1, 1);

    const isF = (gender && typeof gender === "string" && gender.includes("f"));
    const bob = (state === 'walk' || state === 'run') ? Math.abs(Math.sin(frameCount * 0.2)) * 4 : 0;
    const legSwing = (state === 'walk' || state === 'run') ? Math.sin(frameCount * 0.2) * 6 : 0;

    const custom = customOptions || (isHero && this.player && this.player.custom ? this.player.custom : {
      hat: "none",
      hairStyle: isF ? "long" : "short",
      hairColor: isF ? "#d63031" : "#e17055",
      shirt: "overalls",
      shirtColor: isF ? "#ff6b6b" : "#2a5298",
      pants: isF ? "skirt" : "jeans",
      pantsColor: "#1a252c",
      costume: "none"
    });

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -bob);

    // ==========================================
    // FULL BODY COSTUMES (OVERRIDE NORMAL CLOTHES)
    // ==========================================
    if (custom.costume && custom.costume !== "none") {
      const cost = custom.costume;

      // 1. BANANA COSTUME
      if (cost === "banana") {
        // Yellow Feet
        ctx.fillStyle = "#ffeaa7";
        ctx.fillRect(-5 + legSwing, -6, 3, 4);
        ctx.fillRect(2 - legSwing, -6, 3, 4);
        ctx.fillStyle = "#ffd000";
        ctx.fillRect(-7 + legSwing, -2, 6, 3);
        ctx.fillRect(1 - legSwing, -2, 6, 3);

        // Giant Curved Banana Body
        ctx.fillStyle = "#ffcc00";
        ctx.beginPath();
        ctx.moveTo(0, -62);
        ctx.quadraticCurveTo(20, -32, 15, 0);
        ctx.quadraticCurveTo(0, 5, -15, 0);
        ctx.quadraticCurveTo(-22, -32, 0, -62);
        ctx.fill();

        // Banana 3D Ridge
        ctx.strokeStyle = "#e6b800";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -62);
        ctx.quadraticCurveTo(9, -28, 4, 0);
        ctx.stroke();

        // Green Stem on top
        ctx.fillStyle = "#2d6a4f";
        ctx.fillRect(-3, -65, 6, 5);
        ctx.fillStyle = "#1b4332";
        ctx.fillRect(-2, -67, 4, 3);

        // Peeking Face Hole
        ctx.fillStyle = "#1e1b18";
        ctx.beginPath();
        ctx.ellipse(0, -32, 8, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffeaa7";
        ctx.beginPath();
        ctx.ellipse(0, -32, 7, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Face features
        ctx.fillStyle = "#1e1b18";
        ctx.fillRect(-4, -34, 2, 2);
        ctx.fillRect(2, -34, 2, 2);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-4, -34, 1, 1);
        ctx.fillRect(2, -34, 1, 1);
        ctx.fillStyle = "rgba(255, 107, 107, 0.5)";
        ctx.fillRect(-5, -31, 2, 1);
        ctx.fillRect(3, -31, 2, 1);
        ctx.fillStyle = "#e76f51";
        ctx.fillRect(-2, -30, 4, 1);
      }
      // 2. KIRITO (BLACK SWORDSMAN)
      else if (cost === "kirito") {
        // Dual Swords on Back
        ctx.fillStyle = "#27272a";
        ctx.fillRect(-16, -46, 3, 30);
        ctx.fillStyle = "#71717a";
        ctx.fillRect(-18, -40, 7, 2);
        ctx.fillStyle = "#00f5d4";
        ctx.fillRect(13, -46, 3, 30);
        ctx.fillStyle = "#2dd4bf";
        ctx.fillRect(11, -40, 7, 2);

        // Long Coat tails
        ctx.fillStyle = "#18181b";
        ctx.fillRect(-11, -18, 22, 14);
        ctx.fillStyle = "#e4e4e7";
        ctx.fillRect(-11, -5, 22, 1.5);
        ctx.fillRect(-2, -18, 4, 14);

        // Legs & Boots
        ctx.fillStyle = "#09090b";
        ctx.fillRect(-6 + legSwing, -10, 4, 9);
        ctx.fillRect(2 - legSwing, -10, 4, 9);
        ctx.fillStyle = "#27272a";
        ctx.fillRect(-7 + legSwing, -3, 6, 3);
        ctx.fillRect(1 - legSwing, -3, 6, 3);

        // Coat Body & Chest Straps
        ctx.fillStyle = "#18181b";
        ctx.fillRect(-10, -26, 20, 15);
        ctx.fillStyle = "#e4e4e7";
        ctx.fillRect(-10, -25, 20, 2);
        ctx.fillRect(-8, -26, 3, 14);
        ctx.fillRect(5, -26, 3, 14);

        // Arms & Gloves
        ctx.fillStyle = "#18181b";
        ctx.fillRect(-14, -26, 4, 12);
        ctx.fillRect(10, -26, 4, 12);
        ctx.fillStyle = "#09090b";
        ctx.fillRect(-14, -14, 4, 3);
        ctx.fillRect(10, -14, 4, 3);

        // Head
        ctx.fillStyle = "#ffeaa7";
        ctx.fillRect(-8, -42, 16, 16);

        // Spiky Raven Black Hair
        ctx.fillStyle = "#09090b";
        ctx.fillRect(-9, -44, 18, 6);
        ctx.fillRect(-11, -42, 4, 12);
        ctx.fillRect(7, -42, 4, 12);
        ctx.beginPath();
        ctx.moveTo(-9, -44); ctx.lineTo(-5, -49); ctx.lineTo(-2, -44);
        ctx.moveTo(-2, -44); ctx.lineTo(1, -50); ctx.lineTo(4, -44);
        ctx.moveTo(4, -44); ctx.lineTo(8, -48); ctx.lineTo(10, -44);
        ctx.fill();

        // Eyes
        ctx.fillStyle = "#18181b";
        ctx.fillRect(0, -35, 2, 2);
        ctx.fillRect(5, -35, 2, 2);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, -35, 1, 1);
        ctx.fillRect(5, -35, 1, 1);
      }
      // 3. NARUTO (SAGE NINJA)
      else if (cost === "naruto") {
        // Pants & Bandage & Sandals
        ctx.fillStyle = "#f97316";
        ctx.fillRect(-6 + legSwing, -10, 4, 6);
        ctx.fillRect(2 - legSwing, -10, 4, 6);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(2 - legSwing, -7, 4, 3);
        ctx.fillStyle = "#1e40af";
        ctx.fillRect(-6 + legSwing, -3, 5, 3);
        ctx.fillRect(2 - legSwing, -3, 5, 3);

        // Orange & Blue Jumpsuit
        ctx.fillStyle = "#f97316";
        ctx.fillRect(-10, -26, 20, 16);
        ctx.fillStyle = "#1e3a8a";
        ctx.fillRect(-10, -26, 20, 4);
        ctx.fillRect(-10, -26, 4, 12);
        ctx.fillRect(6, -26, 4, 12);
        // Uzumaki Spiral
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(0, -17, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1;
        ctx.stroke();

        // Orange Arms
        ctx.fillStyle = "#f97316";
        ctx.fillRect(-14, -26, 4, 12);
        ctx.fillRect(10, -26, 4, 12);
        ctx.fillStyle = "#ffeaa7";
        ctx.fillRect(-14, -14, 4, 3);
        ctx.fillRect(10, -14, 4, 3);

        // Head
        ctx.fillStyle = "#ffeaa7";
        ctx.fillRect(-8, -42, 16, 16);

        // Spiky Blonde Hair
        ctx.fillStyle = "#facc15";
        ctx.fillRect(-9, -44, 18, 6);
        ctx.fillRect(-10, -42, 4, 8);
        ctx.fillRect(6, -42, 4, 8);
        ctx.beginPath();
        ctx.moveTo(-9, -44); ctx.lineTo(-6, -51); ctx.lineTo(-3, -44);
        ctx.moveTo(-3, -44); ctx.lineTo(0, -52); ctx.lineTo(3, -44);
        ctx.moveTo(3, -44); ctx.lineTo(7, -50); ctx.lineTo(9, -44);
        ctx.fill();

        // Leaf Headband
        ctx.fillStyle = "#1e3a8a";
        ctx.fillRect(-9, -41, 18, 5);
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(-4, -41, 8, 4);
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(-1, -39, 2, 2);

        // Whiskers
        ctx.fillStyle = "#b45309";
        ctx.fillRect(-5, -34, 3, 1);
        ctx.fillRect(-5, -32, 3, 1);
        ctx.fillRect(4, -34, 3, 1);
        ctx.fillRect(4, -32, 3, 1);

        // Blue Eyes
        ctx.fillStyle = "#0284c7";
        ctx.fillRect(0, -36, 2, 2);
        ctx.fillRect(5, -36, 2, 2);
      }
      // 4. LUFFY (STRAW HAT CAPTAIN)
      else if (cost === "luffy") {
        // Bermuda Shorts & Sandals
        ctx.fillStyle = "#2563eb";
        ctx.fillRect(-6 + legSwing, -10, 4, 5);
        ctx.fillRect(2 - legSwing, -10, 4, 5);
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(-7 + legSwing, -5, 6, 2);
        ctx.fillRect(1 - legSwing, -5, 6, 2);
        ctx.fillStyle = "#ffeaa7";
        ctx.fillRect(-5 + legSwing, -3, 3, 2);
        ctx.fillRect(2 - legSwing, -3, 3, 2);
        ctx.fillStyle = "#78350f";
        ctx.fillRect(-6 + legSwing, -1, 5, 1.5);
        ctx.fillRect(1 - legSwing, -1, 5, 1.5);

        // Yellow Sash
        ctx.fillStyle = "#eab308";
        ctx.fillRect(-10, -13, 20, 3);
        ctx.fillRect(-8, -10, 4, 6);

        // Open Red Vest & Bare Chest with X-Scar
        ctx.fillStyle = "#ffeaa7";
        ctx.fillRect(-6, -26, 12, 13);
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(-10, -26, 4, 14);
        ctx.fillRect(6, -26, 4, 14);
        ctx.strokeStyle = "#991b1b";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-3, -24); ctx.lineTo(3, -18);
        ctx.moveTo(3, -24); ctx.lineTo(-3, -18);
        ctx.stroke();

        // Bare Arms
        ctx.fillStyle = "#ffeaa7";
        ctx.fillRect(-14, -26, 4, 14);
        ctx.fillRect(10, -26, 4, 14);

        // Head
        ctx.fillStyle = "#ffeaa7";
        ctx.fillRect(-8, -42, 16, 16);

        // Messy Black Hair
        ctx.fillStyle = "#18181b";
        ctx.fillRect(-9, -43, 18, 5);
        ctx.fillRect(-10, -41, 4, 8);
        ctx.fillRect(6, -41, 4, 8);

        // Straw Hat
        ctx.fillStyle = "#fde047";
        ctx.fillRect(-16, -45, 32, 4);
        ctx.fillRect(-10, -52, 20, 8);
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(-10, -46, 20, 2);

        // Face features
        ctx.fillStyle = "#18181b";
        ctx.fillRect(0, -36, 2, 2);
        ctx.fillRect(5, -36, 2, 2);
        ctx.fillStyle = "#7f1d1d";
        ctx.fillRect(0, -33, 2, 1);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-2, -31, 6, 2);
      }
      // 5. GOKU (SUPER SAIYAN)
      else if (cost === "goku") {
        // Blue Boots with red/yellow accents
        ctx.fillStyle = "#1e3a8a";
        ctx.fillRect(-7 + legSwing, -10, 5, 9);
        ctx.fillRect(2 - legSwing, -10, 5, 9);
        ctx.fillStyle = "#eab308";
        ctx.fillRect(-7 + legSwing, -6, 5, 2);
        ctx.fillRect(2 - legSwing, -6, 5, 2);
        ctx.fillStyle = "#dc2626";
        ctx.fillRect(-7 + legSwing, -1, 5, 1.5);
        ctx.fillRect(2 - legSwing, -1, 5, 1.5);

        // Orange Gi Pants & Blue Belt
        ctx.fillStyle = "#ea580c";
        ctx.fillRect(-6 + legSwing, -14, 4, 6);
        ctx.fillRect(2 - legSwing, -14, 4, 6);
        ctx.fillStyle = "#1e3a8a";
        ctx.fillRect(-10, -14, 20, 3);
        ctx.fillRect(-6, -11, 4, 6);

        // Orange Gi Top & Blue Undershirt
        ctx.fillStyle = "#ea580c";
        ctx.fillRect(-10, -26, 20, 13);
        ctx.fillStyle = "#1e3a8a";
        ctx.fillRect(-4, -26, 8, 8);
        ctx.fillStyle = "#ffeaa7";
        ctx.fillRect(-2, -26, 4, 4);

        // Muscular Arms with Blue Wristbands
        ctx.fillStyle = "#ffeaa7";
        ctx.fillRect(-14, -26, 4, 10);
        ctx.fillRect(10, -26, 4, 10);
        ctx.fillStyle = "#1e3a8a";
        ctx.fillRect(-14, -16, 4, 4);
        ctx.fillRect(10, -16, 4, 4);
        ctx.fillStyle = "#ffeaa7";
        ctx.fillRect(-14, -12, 4, 2);
        ctx.fillRect(10, -12, 4, 2);

        // Head
        ctx.fillStyle = "#ffeaa7";
        ctx.fillRect(-8, -42, 16, 16);

        // Giant Super Saiyan Hair
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.moveTo(-12, -40); ctx.lineTo(-18, -55); ctx.lineTo(-8, -48);
        ctx.lineTo(-4, -60); ctx.lineTo(0, -48);
        ctx.lineTo(8, -62); ctx.lineTo(10, -48);
        ctx.lineTo(18, -54); ctx.lineTo(12, -40);
        ctx.fill();
        ctx.fillStyle = "#facc15";
        ctx.fillRect(-9, -44, 18, 6);

        // Teal Saiyan Eyes
        ctx.fillStyle = "#06b6d4";
        ctx.fillRect(0, -36, 2, 2);
        ctx.fillRect(5, -36, 2, 2);

        // Golden Aura
        ctx.fillStyle = "rgba(254, 240, 138, 0.7)";
        for (let i = 0; i < 4; i++) {
          const ax = Math.sin(frameCount * 0.2 + i * 2) * 18;
          const ay = -40 + Math.cos(frameCount * 0.2 + i * 3) * 20;
          ctx.fillRect(ax, ay, 2, 2);
        }
      }
      // 6. DINO / GODZILLA MASCOT
      else if (cost === "dino") {
        // Tail behind
        ctx.fillStyle = "#15803d";
        ctx.beginPath();
        ctx.moveTo(-10, -14); ctx.lineTo(-24, -8); ctx.lineTo(-10, -2);
        ctx.fill();
        ctx.fillStyle = "#eab308";
        ctx.fillRect(-22, -10, 3, 3);

        // Green Legs & Claws
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(-7 + legSwing, -10, 5, 9);
        ctx.fillRect(2 - legSwing, -10, 5, 9);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-8 + legSwing, -2, 7, 2);
        ctx.fillRect(1 - legSwing, -2, 7, 2);

        // Green Body & Belly
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(-11, -26, 22, 16);
        ctx.fillStyle = "#86efac";
        ctx.beginPath();
        ctx.ellipse(0, -18, 6, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        // Spikes
        ctx.fillStyle = "#eab308";
        ctx.fillRect(-13, -24, 3, 3);
        ctx.fillRect(-13, -18, 3, 3);
        ctx.fillRect(-13, -12, 3, 3);

        // Arms
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(-15, -24, 4, 10);
        ctx.fillRect(11, -24, 4, 10);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-15, -14, 4, 2);
        ctx.fillRect(11, -14, 4, 2);

        // Dino Head Hood
        ctx.fillStyle = "#16a34a";
        ctx.fillRect(-11, -48, 22, 22);
        ctx.fillStyle = "#eab308";
        ctx.fillRect(-2, -52, 4, 4);

        // Open Jaws & Face inside
        ctx.fillStyle = "#18181b";
        ctx.fillRect(-7, -42, 14, 12);
        ctx.fillStyle = "#ffeaa7";
        ctx.fillRect(-6, -41, 12, 10);
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < 4; i++) {
          ctx.fillRect(-6 + i * 3, -42, 2, 2);
          ctx.fillRect(-6 + i * 3, -32, 2, 2);
        }

        // Googly Eyes
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-8, -48, 4, 4);
        ctx.fillRect(4, -48, 4, 4);
        ctx.fillStyle = "#000000";
        ctx.fillRect(-7, -47, 2, 2);
        ctx.fillRect(5, -47, 2, 2);

        // Eyes inside
        ctx.fillStyle = "#2d3436";
        ctx.fillRect(-2, -37, 2, 2);
        ctx.fillRect(2, -37, 2, 2);
      }
      // 7. CYBER MECHA BOT
      else if (cost === "cyber") {
        // Armored Legs & Thrusters
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(-7 + legSwing, -12, 5, 11);
        ctx.fillRect(2 - legSwing, -12, 5, 11);
        ctx.fillStyle = "#3b82f6";
        ctx.fillRect(-8 + legSwing, -3, 7, 3);
        ctx.fillRect(1 - legSwing, -3, 7, 3);
        ctx.fillStyle = "#06b6d4";
        ctx.fillRect(-6 + legSwing, 0, 3, 1.5);
        ctx.fillRect(3 - legSwing, 0, 3, 1.5);

        // Mecha Chassis & Power Core
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(-12, -28, 24, 17);
        ctx.fillStyle = "#3b82f6";
        ctx.fillRect(-10, -26, 20, 13);
        ctx.fillStyle = "#06b6d4";
        ctx.beginPath();
        ctx.arc(0, -20, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, -20, 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Shoulders & Arms
        ctx.fillStyle = "#475569";
        ctx.fillRect(-16, -28, 5, 6);
        ctx.fillRect(11, -28, 5, 6);
        ctx.fillStyle = "#3b82f6";
        ctx.fillRect(-15, -22, 4, 10);
        ctx.fillRect(11, -22, 4, 10);
        ctx.fillStyle = "#06b6d4";
        ctx.fillRect(-15, -12, 4, 3);
        ctx.fillRect(11, -12, 4, 3);

        // Mecha Helmet with Visor
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(-10, -46, 20, 18);
        ctx.fillStyle = "#3b82f6";
        ctx.fillRect(-9, -47, 18, 4);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(-1, -52, 2, 6);

        // Glowing Cyan Visor
        ctx.fillStyle = "#06b6d4";
        ctx.fillRect(-7, -40, 14, 5);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(-5, -39, 10, 1.5);
      }

      ctx.restore();

      // Floating hero nametag rendered crisp in HTML DOM by updateFloatingTags()
      return;
    }

    // ==========================================
    // STANDARD PIECE-BY-PIECE CLOTHING
    // ==========================================

    const skinColor = custom.skinColor || "#ffeaa7";

    // Cloak / Cape
    if (isHero) {
      ctx.fillStyle = isF ? "#8338ec" : "#3a86ff";
      const capeWave = Math.sin(frameCount * 0.15) * 3;
      ctx.beginPath();
      ctx.moveTo(-10, -26);
      ctx.lineTo(-18 + capeWave, -6);
      ctx.lineTo(-6, -6);
      ctx.fill();
    }

    // --- PANTS & LEGS ---
    const pColor = custom.pantsColor || "#1a252c";
    if (custom.pants === "shorts") {
      ctx.fillStyle = pColor;
      ctx.fillRect(-6 + legSwing, -10, 4, 4);
      ctx.fillRect(2 - legSwing, -10, 4, 4);
      ctx.fillStyle = skinColor;
      ctx.fillRect(-6 + legSwing, -6, 4, 4);
      ctx.fillRect(2 - legSwing, -6, 4, 4);
      ctx.fillStyle = "#8b5a2b";
      ctx.fillRect(-7 + legSwing, -2, 6, 2);
      ctx.fillRect(1 - legSwing, -2, 6, 2);
    } else if (custom.pants === "skirt") {
      ctx.fillStyle = pColor;
      ctx.beginPath();
      ctx.moveTo(-10, -14);
      ctx.lineTo(10, -14);
      ctx.lineTo(12, -7);
      ctx.lineTo(-12, -7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = skinColor;
      ctx.fillRect(-5 + legSwing, -7, 3, 5);
      ctx.fillRect(2 - legSwing, -7, 3, 5);
      ctx.fillStyle = "#4a0e17";
      ctx.fillRect(-6 + legSwing, -2, 5, 2);
      ctx.fillRect(1 - legSwing, -2, 5, 2);
    } else if (custom.pants === "cargo") {
      ctx.fillStyle = pColor;
      ctx.fillRect(-7 + legSwing, -10, 5, 9);
      ctx.fillRect(2 - legSwing, -10, 5, 9);
      ctx.fillStyle = "rgba(0,0,0,0.2)";
      ctx.fillRect(-8 + legSwing, -7, 2, 4);
      ctx.fillRect(6 - legSwing, -7, 2, 4);
      ctx.fillStyle = "#2d3436";
      ctx.fillRect(-8 + legSwing, -2, 7, 2);
      ctx.fillRect(1 - legSwing, -2, 7, 2);
    } else {
      ctx.fillStyle = pColor;
      ctx.fillRect(-6 + legSwing, -10, 4, 9);
      ctx.fillRect(2 - legSwing, -10, 4, 9);
      ctx.fillStyle = "#8b5a2b";
      ctx.fillRect(-7 + legSwing, -2, 6, 2);
      ctx.fillRect(1 - legSwing, -2, 6, 2);
    }

    // --- BODY / SHIRT ---
    const sColor = custom.shirtColor || "#2a5298";
    ctx.fillStyle = sColor;
    ctx.fillRect(-10, -26, 20, 15);

    if (custom.shirt === "overalls") {
      ctx.fillStyle = pColor;
      ctx.fillRect(-8, -26, 3, 14);
      ctx.fillRect(5, -26, 3, 14);
      ctx.fillRect(-10, -16, 20, 4);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(-8, -20, 3, 2);
      ctx.fillRect(5, -20, 3, 2);
    } else if (custom.shirt === "plaid") {
      ctx.fillStyle = "rgba(255,255,255,0.25)";
      ctx.fillRect(-10, -22, 20, 2);
      ctx.fillRect(-10, -17, 20, 2);
      ctx.fillRect(-4, -26, 2, 14);
      ctx.fillRect(2, -26, 2, 14);
    } else if (custom.shirt === "armor") {
      ctx.fillStyle = "#54330f";
      ctx.fillRect(-8, -24, 16, 11);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(-2, -22, 4, 4);
    } else if (custom.shirt === "vest") {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-5, -26, 10, 14);
      ctx.fillStyle = sColor;
      ctx.fillRect(-10, -26, 5, 14);
      ctx.fillRect(5, -26, 5, 14);
    } else if (custom.shirt === "tunic") {
      ctx.fillStyle = sColor;
      ctx.fillRect(-11, -12, 22, 3);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(-11, -10, 22, 1);
    }

    // Belt & Gold buckle
    ctx.fillStyle = "#3e2723";
    ctx.fillRect(-10, -14, 20, 3);
    ctx.fillStyle = "#ffd166";
    ctx.fillRect(-3, -14, 6, 3);

    // --- ARMS ---
    ctx.fillStyle = (custom.shirt === "vest") ? skinColor : sColor;
    ctx.fillRect(-14, -26, 4, 12);
    ctx.fillRect(10, -26, 4, 12);
    ctx.fillStyle = skinColor;
    ctx.fillRect(-14, -14, 4, 3);
    ctx.fillRect(10, -14, 4, 3);

    // --- HEAD BASE ---
    ctx.fillStyle = skinColor;
    ctx.fillRect(-8, -42, 16, 16);

    // --- HAIRSTYLES (20 STYLES) ---
    const hColor = custom.hairColor || "#e17055";
    ctx.fillStyle = hColor;
    const hStyle = custom.hairStyle || "short";

    if (hStyle === "bald") {
      // Shiny bald head with specular gleam
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.fillRect(-4, -41, 4, 2);
    } else if (hStyle === "buzz") {
      ctx.fillStyle = hColor;
      ctx.fillRect(-8, -43, 16, 3);
      ctx.fillRect(-9, -42, 2, 6);
      ctx.fillRect(7, -42, 2, 6);
    } else if (hStyle === "long") {
      ctx.fillRect(-9, -44, 18, 6);
      ctx.fillRect(-11, -42, 5, 18);
      ctx.fillRect(6, -42, 5, 18);
    } else if (hStyle === "spiky") {
      ctx.fillRect(-9, -44, 18, 5);
      ctx.fillRect(-10, -42, 4, 10);
      ctx.beginPath();
      ctx.moveTo(-9, -44); ctx.lineTo(-6, -50); ctx.lineTo(-3, -44);
      ctx.moveTo(-3, -44); ctx.lineTo(0, -52); ctx.lineTo(3, -44);
      ctx.moveTo(3, -44); ctx.lineTo(6, -50); ctx.lineTo(9, -44);
      ctx.fill();
    } else if (hStyle === "ponytail") {
      ctx.fillRect(-9, -44, 18, 6);
      ctx.fillRect(-10, -42, 4, 10);
      ctx.fillRect(-14, -46, 6, 15);
      ctx.fillRect(-16, -38, 4, 9);
    } else if (hStyle === "bob") {
      ctx.fillRect(-9, -44, 18, 7);
      ctx.fillRect(-11, -42, 4, 14);
      ctx.fillRect(7, -42, 4, 14);
    } else if (hStyle === "bun") {
      ctx.fillRect(-9, -44, 18, 6);
      ctx.fillRect(-10, -42, 4, 10);
      ctx.fillRect(-4, -49, 8, 6);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(-1, -47, 2, 2);
    } else if (hStyle === "twintail") {
      ctx.fillRect(-9, -44, 18, 6);
      ctx.fillRect(-10, -42, 4, 10);
      // Left & right high pigtails
      ctx.fillRect(-14, -44, 5, 16);
      ctx.fillRect(9, -44, 5, 16);
      // Ribbon ties
      ctx.fillStyle = "#ff4d6d";
      ctx.fillRect(-13, -42, 3, 2);
      ctx.fillRect(10, -42, 3, 2);
    } else if (hStyle === "afro") {
      ctx.beginPath();
      ctx.ellipse(0, -42, 14, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (hStyle === "undercut") {
      ctx.fillRect(-6, -46, 15, 6);
      ctx.fillRect(-8, -44, 4, 4);
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.fillRect(-9, -40, 2, 8); // shaved side
    } else if (hStyle === "wavy") {
      ctx.fillRect(-9, -44, 18, 6);
      ctx.fillRect(-11, -42, 4, 8);
      ctx.fillRect(-12, -34, 4, 8);
      ctx.fillRect(7, -42, 4, 8);
      ctx.fillRect(8, -34, 4, 8);
    } else if (hStyle === "mohawk") {
      ctx.fillRect(-3, -52, 6, 14);
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.fillRect(-8, -41, 5, 8);
      ctx.fillRect(3, -41, 5, 8);
    } else if (hStyle === "sidebraid") {
      ctx.fillRect(-9, -44, 18, 6);
      ctx.fillRect(-10, -42, 4, 8);
      ctx.fillRect(6, -42, 5, 20); // braid draping
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(7, -26, 3, 2); // hair band
    } else if (hStyle === "hime") {
      ctx.fillRect(-9, -44, 18, 7);
      ctx.fillRect(-10, -38, 4, 10); // straight bangs
      ctx.fillRect(6, -38, 4, 10);
      ctx.fillRect(-12, -42, 4, 22); // long back locks
      ctx.fillRect(8, -42, 4, 22);
    } else if (hStyle === "emo") {
      ctx.fillRect(-9, -44, 18, 6);
      ctx.fillRect(-10, -42, 4, 12);
      ctx.fillRect(-2, -40, 8, 10); // covering one eye
    } else if (hStyle === "ultra") {
      ctx.fillRect(-9, -44, 18, 6);
      ctx.fillRect(-12, -42, 5, 36); // reaches near floor
      ctx.fillRect(7, -42, 5, 36);
    } else if (hStyle === "odango") {
      ctx.fillRect(-9, -44, 18, 6);
      ctx.fillRect(-10, -42, 4, 10);
      // Double round buns on sides
      ctx.fillRect(-11, -49, 6, 6);
      ctx.fillRect(5, -49, 6, 6);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(-9, -46, 2, 2);
      ctx.fillRect(7, -46, 2, 2);
    } else if (hStyle === "slick") {
      ctx.fillRect(-9, -45, 18, 6);
      ctx.fillRect(-10, -42, 3, 10);
      ctx.fillRect(7, -42, 3, 10);
      ctx.fillStyle = "rgba(0,0,0,0.15)";
      ctx.fillRect(-6, -44, 12, 2);
    } else if (hStyle === "messy") {
      ctx.fillRect(-9, -44, 18, 6);
      ctx.fillRect(-11, -42, 4, 12);
      ctx.fillRect(7, -42, 4, 12);
      ctx.beginPath();
      ctx.moveTo(-9, -44); ctx.lineTo(-12, -48); ctx.lineTo(-6, -44);
      ctx.moveTo(-2, -44); ctx.lineTo(1, -49); ctx.lineTo(5, -44);
      ctx.moveTo(6, -44); ctx.lineTo(11, -47); ctx.lineTo(9, -44);
      ctx.fill();
    } else {
      // Default short
      ctx.fillRect(-9, -44, 18, 6);
      ctx.fillRect(-10, -42, 4, 11);
    }

    // --- HATS & ACCESSORIES (14 STYLES) ---
    const hat = custom.hat || "none";
    if (hat === "straw") {
      ctx.fillStyle = "#e9c46a";
      ctx.fillRect(-16, -45, 32, 4);
      ctx.fillRect(-10, -52, 20, 8);
      ctx.fillStyle = "#2a9d8f";
      ctx.fillRect(-10, -46, 20, 2);
    } else if (hat === "bandana") {
      ctx.fillStyle = "#e63946";
      ctx.fillRect(-9, -43, 18, 4);
      ctx.fillRect(-13, -41, 4, 6);
      ctx.fillRect(-15, -37, 3, 5);
    } else if (hat === "crown") {
      ctx.fillStyle = "#2d6a4f";
      ctx.fillRect(-9, -41, 18, 2);
      ctx.fillStyle = "#ff4d6d"; ctx.fillRect(-7, -43, 3, 3);
      ctx.fillStyle = "#ffd166"; ctx.fillRect(-2, -43, 3, 3);
      ctx.fillStyle = "#00f5d4"; ctx.fillRect(3, -43, 3, 3);
      ctx.fillStyle = "#fff"; ctx.fillRect(7, -42, 2, 2);
    } else if (hat === "beret") {
      ctx.fillStyle = "#6d597a";
      ctx.beginPath();
      ctx.ellipse(0, -46, 12, 5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-1, -52, 2, 3);
    } else if (hat === "circlet") {
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(-8, -40, 16, 3);
      ctx.fillStyle = "#00f5d4";
      ctx.fillRect(-1, -41, 3, 3);
    } else if (hat === "witch") {
      ctx.fillStyle = "#4a154b";
      ctx.fillRect(-15, -45, 30, 4); // brim
      ctx.beginPath();
      ctx.moveTo(-10, -45); ctx.lineTo(4, -62); ctx.lineTo(8, -45);
      ctx.fill();
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(-4, -47, 8, 3); // star buckle
    } else if (hat === "knight") {
      ctx.fillStyle = "#71717a";
      ctx.fillRect(-9, -48, 18, 14);
      ctx.fillStyle = "#18181b";
      ctx.fillRect(-6, -42, 12, 3); // visor slit
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(-2, -54, 4, 7); // plume feather
    } else if (hat === "king") {
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.moveTo(-9, -44); ctx.lineTo(-9, -52); ctx.lineTo(-4, -46);
      ctx.lineTo(0, -54); ctx.lineTo(4, -46); ctx.lineTo(9, -52); ctx.lineTo(9, -44);
      ctx.fill();
      ctx.fillStyle = "#ef4444"; ctx.fillRect(-1, -48, 2, 2); // ruby
      ctx.fillStyle = "#10b981"; ctx.fillRect(-7, -47, 2, 2); // emerald
      ctx.fillStyle = "#10b981"; ctx.fillRect(5, -47, 2, 2);
    } else if (hat === "cowboy") {
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-15, -44, 30, 3); // upturned brim
      ctx.fillRect(-15, -47, 3, 4);
      ctx.fillRect(12, -47, 3, 4);
      ctx.fillRect(-8, -52, 16, 9);
      ctx.fillStyle = "#3e2723";
      ctx.fillRect(-8, -46, 16, 2);
    } else if (hat === "catears") {
      ctx.fillStyle = hColor;
      ctx.beginPath();
      ctx.moveTo(-8, -44); ctx.lineTo(-6, -52); ctx.lineTo(-2, -44);
      ctx.moveTo(2, -44); ctx.lineTo(6, -52); ctx.lineTo(8, -44);
      ctx.fill();
      ctx.fillStyle = "#ec4899"; // pink inner ear
      ctx.fillRect(-6, -48, 2, 3);
      ctx.fillRect(4, -48, 2, 3);
    } else if (hat === "pirate") {
      ctx.fillStyle = "#18181b";
      ctx.beginPath();
      ctx.moveTo(-15, -44); ctx.lineTo(0, -53); ctx.lineTo(15, -44); ctx.lineTo(0, -47);
      ctx.fill();
      ctx.fillStyle = "#ffd166"; ctx.fillRect(-1, -50, 2, 2); // skull badge
    } else if (hat === "glasses") {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(-7, -37, 6, 4);
      ctx.fillRect(1, -37, 6, 4);
      ctx.fillRect(-1, -36, 2, 2);
      ctx.fillStyle = "#38bdf8"; // specular line
      ctx.fillRect(-6, -37, 2, 1);
      ctx.fillRect(2, -37, 2, 1);
    } else if (hat === "santa") {
      ctx.fillStyle = "#dc2626";
      ctx.beginPath();
      ctx.moveTo(-9, -45); ctx.lineTo(12, -56); ctx.lineTo(8, -45);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-10, -46, 20, 3); // white fur band
      ctx.beginPath();
      ctx.arc(13, -56, 3, 0, Math.PI * 2); // pom-pom
      ctx.fill();
    }

    // --- EYES & EXPRESSION ---
    if (hat !== "glasses" && hStyle !== "emo") {
      ctx.fillStyle = "#2d3436";
      ctx.fillRect(0, -35, 2, 2);
      ctx.fillRect(5, -35, 2, 2);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, -35, 1, 1);
      ctx.fillRect(5, -35, 1, 1);
    } else if (hStyle === "emo") {
      // Only other eye visible
      ctx.fillStyle = "#2d3436";
      ctx.fillRect(5, -35, 2, 2);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(5, -35, 1, 1);
    }
    ctx.fillStyle = "rgba(255, 107, 107, 0.4)";
    ctx.fillRect(-2, -32, 2, 1);
    ctx.fillRect(6, -32, 2, 1);

    ctx.restore();

    // Hero floating name indicator (only in active gameplay)
    // Floating hero nametag rendered crisp in HTML DOM by updateFloatingTags()
  }

  /* ===== CHARACTER CUSTOMIZATION SCENE ===== */
  startCustomizationScene() {
    this.sound.playCoin();
    const charModal = document.getElementById("modal-char-creation");
    if (charModal) charModal.classList.add("hidden");

    this.gameState = "CHAR_CUSTOMIZE";
    this.customizeScene = {
      heroX: -60,
      heroY: 340,
      targetX: 240,
      fadeAlpha: 1.0,
      spotlightRadius: 0,
      frameCount: 0,
      facingRight: true,
      stage: "WALK_IN"
    };

    const overlay = document.getElementById("customization-ui-overlay");
    if (overlay) {
      overlay.classList.remove("hidden");
      overlay.style.opacity = "0";
    }

    this.initCustomizationEvents();
  }

  initCustomizationEvents() {
    if (this.customizationEventsInitialized) return;
    this.customizationEventsInitialized = true;

    // Tabs
    const tabs = ["head", "body", "bottom", "costume"];
    tabs.forEach(t => {
      const btn = document.getElementById(`tab-custom-${t}`);
      if (btn) {
        btn.addEventListener("click", () => {
          this.sound.playShoot();
          tabs.forEach(other => {
            const ob = document.getElementById(`tab-custom-${other}`);
            const op = document.getElementById(`pane-custom-${other}`);
            if (ob) ob.classList.remove("active");
            if (op) op.classList.add("hidden");
          });
          btn.classList.add("active");
          const targetPane = document.getElementById(`pane-custom-${t}`);
          if (targetPane) targetPane.classList.remove("hidden");
        });
      }
    });

    // Helper: Remove costume when choosing regular clothes
    const clearCostumeIfAny = () => {
      if (this.player.custom.costume !== "none") {
        this.player.custom.costume = "none";
        document.querySelectorAll("#grid-opt-costume .custom-opt-btn").forEach(b => {
          b.classList.toggle("active", b.dataset.costume === "none");
        });
      }
    };

    // Hat Options
    document.querySelectorAll("#grid-opt-hat .custom-opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        clearCostumeIfAny();
        document.querySelectorAll("#grid-opt-hat .custom-opt-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.player.custom.hat = btn.dataset.hat;
        this.sound.playCoin();
      });
    });

    // Hair Options
    document.querySelectorAll("#grid-opt-hair .custom-opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        clearCostumeIfAny();
        document.querySelectorAll("#grid-opt-hair .custom-opt-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.player.custom.hairStyle = btn.dataset.hair;
        this.sound.playCoin();
      });
    });

    // Hair Color Presets
    document.querySelectorAll("#grid-color-hair .custom-color-swatch").forEach(btn => {
      btn.addEventListener("click", () => {
        clearCostumeIfAny();
        document.querySelectorAll("#grid-color-hair .custom-color-swatch").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.player.custom.hairColor = btn.dataset.color;
        const picker = document.getElementById("hair-color-picker");
        if (picker) picker.value = btn.dataset.color;
        this.sound.playShoot();
      });
    });

    // Hair Color Wheel Picker Input
    const hairPicker = document.getElementById("hair-color-picker");
    if (hairPicker) {
      hairPicker.addEventListener("input", (e) => {
        clearCostumeIfAny();
        this.player.custom.hairColor = e.target.value;
        document.querySelectorAll("#grid-color-hair .custom-color-swatch").forEach(b => {
          b.classList.toggle("active", b.dataset.color === e.target.value);
        });
      });
    }

    // Skin Color Presets
    document.querySelectorAll("#grid-color-skin .custom-color-swatch").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#grid-color-skin .custom-color-swatch").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.player.custom.skinColor = btn.dataset.color;
        const picker = document.getElementById("skin-color-picker");
        if (picker) picker.value = btn.dataset.color;
        this.sound.playShoot();
      });
    });

    // Skin Color Wheel Picker Input
    const skinPicker = document.getElementById("skin-color-picker");
    if (skinPicker) {
      skinPicker.addEventListener("input", (e) => {
        this.player.custom.skinColor = e.target.value;
        document.querySelectorAll("#grid-color-skin .custom-color-swatch").forEach(b => {
          b.classList.toggle("active", b.dataset.color === e.target.value);
        });
      });
    }

    // Shirt Options
    document.querySelectorAll("#grid-opt-shirt .custom-opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        clearCostumeIfAny();
        document.querySelectorAll("#grid-opt-shirt .custom-opt-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.player.custom.shirt = btn.dataset.shirt;
        this.sound.playCoin();
      });
    });

    // Shirt Colors
    document.querySelectorAll("#grid-color-shirt .custom-color-swatch").forEach(btn => {
      btn.addEventListener("click", () => {
        clearCostumeIfAny();
        document.querySelectorAll("#grid-color-shirt .custom-color-swatch").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.player.custom.shirtColor = btn.dataset.color;
        const picker = document.getElementById("shirt-color-picker");
        if (picker) picker.value = btn.dataset.color;
        this.sound.playShoot();
      });
    });

    // Shirt Color Wheel Picker Input
    const shirtPicker = document.getElementById("shirt-color-picker");
    if (shirtPicker) {
      shirtPicker.addEventListener("input", (e) => {
        clearCostumeIfAny();
        this.player.custom.shirtColor = e.target.value;
        document.querySelectorAll("#grid-color-shirt .custom-color-swatch").forEach(b => {
          b.classList.toggle("active", b.dataset.color === e.target.value);
        });
      });
    }

    // Pants Options
    document.querySelectorAll("#grid-opt-pants .custom-opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        clearCostumeIfAny();
        document.querySelectorAll("#grid-opt-pants .custom-opt-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.player.custom.pants = btn.dataset.pants;
        this.sound.playCoin();
      });
    });

    // Pants Colors
    document.querySelectorAll("#grid-color-pants .custom-color-swatch").forEach(btn => {
      btn.addEventListener("click", () => {
        clearCostumeIfAny();
        document.querySelectorAll("#grid-color-pants .custom-color-swatch").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.player.custom.pantsColor = btn.dataset.color;
        this.sound.playShoot();
      });
    });

    // Costume Options (Full Set)
    document.querySelectorAll("#grid-opt-costume .custom-opt-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#grid-opt-costume .custom-opt-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.player.custom.costume = btn.dataset.costume;
        this.sound.playCoin();
      });
    });

    // Turn around button
    const btnTurn = document.getElementById("btn-custom-turn");
    if (btnTurn) {
      btnTurn.addEventListener("click", () => {
        if (this.customizeScene) {
          this.customizeScene.facingRight = !this.customizeScene.facingRight;
          this.player.facingRight = this.customizeScene.facingRight;
        }
        this.sound.playShoot();
      });
    }

    // Randomize button
    const btnRandom = document.getElementById("btn-custom-random");
    if (btnRandom) {
      btnRandom.addEventListener("click", () => {
        this.randomizeCustomization();
        this.sound.playCoin();
      });
    }

    // Confirm button -> Start Game
    const btnConfirm = document.getElementById("btn-custom-confirm");
    if (btnConfirm) {
      btnConfirm.addEventListener("click", () => {
        this.finishCustomizationAndPlay();
      });
    }
  }

  randomizeCustomization() {
    const isCostume = Math.random() < 0.35;
    const costumes = ["banana", "kirito", "naruto", "luffy", "goku", "dino", "cyber"];

    if (isCostume) {
      this.player.custom.costume = costumes[Math.floor(Math.random() * costumes.length)];
    } else {
      this.player.custom.costume = "none";
      const hats = ["none", "straw", "bandana", "crown", "beret", "circlet", "witch", "knight", "king", "cowboy", "catears", "pirate", "glasses", "santa"];
      const hairs = ["short", "long", "spiky", "ponytail", "bob", "bun", "twintail", "afro", "undercut", "wavy", "mohawk", "sidebraid", "hime", "buzz", "bald", "emo", "ultra", "odango", "slick", "messy"];
      const hairColors = ["#e17055", "#2d3436", "#ffd166", "#ff4d6d", "#00f5d4", "#9d4edd", "#ff758f", "#52b788", "#f8f9fa", "#2563eb"];
      const skinColors = ["#ffeaa7", "#ffdfba", "#e0a96d", "#b87333", "#6b4226", "#d0e1fd", "#86efac", "#fca5a5"];
      const shirts = ["overalls", "plaid", "tunic", "armor", "vest"];
      const shirtColors = ["#2a5298", "#2d6a4f", "#d90429", "#6b21a8", "#e85d04", "#212529", "#f8f9fa"];
      const pants = ["jeans", "shorts", "cargo", "skirt"];
      const pantsColors = ["#1a252c", "#0f172a", "#8b5a2b", "#386641", "#e2e8f0", "#780000"];

      this.player.custom.hat = hats[Math.floor(Math.random() * hats.length)];
      this.player.custom.hairStyle = hairs[Math.floor(Math.random() * hairs.length)];
      this.player.custom.hairColor = hairColors[Math.floor(Math.random() * hairColors.length)];
      this.player.custom.skinColor = skinColors[Math.floor(Math.random() * skinColors.length)];
      this.player.custom.shirt = shirts[Math.floor(Math.random() * shirts.length)];
      this.player.custom.shirtColor = shirtColors[Math.floor(Math.random() * shirtColors.length)];
      this.player.custom.pants = pants[Math.floor(Math.random() * pants.length)];
      this.player.custom.pantsColor = pantsColors[Math.floor(Math.random() * pantsColors.length)];
    }

    this.syncCustomizationUI();
  }

  syncCustomizationUI() {
    document.querySelectorAll("#grid-opt-hat .custom-opt-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.hat === this.player.custom.hat);
    });
    document.querySelectorAll("#grid-opt-hair .custom-opt-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.hair === this.player.custom.hairStyle);
    });
    document.querySelectorAll("#grid-color-hair .custom-color-swatch").forEach(b => {
      b.classList.toggle("active", b.dataset.color === this.player.custom.hairColor);
    });
    const hairPicker = document.getElementById("hair-color-picker");
    if (hairPicker && this.player.custom.hairColor) {
      hairPicker.value = this.player.custom.hairColor;
    }

    document.querySelectorAll("#grid-color-skin .custom-color-swatch").forEach(b => {
      b.classList.toggle("active", b.dataset.color === this.player.custom.skinColor);
    });
    const skinPicker = document.getElementById("skin-color-picker");
    if (skinPicker && this.player.custom.skinColor) {
      skinPicker.value = this.player.custom.skinColor;
    }

    document.querySelectorAll("#grid-opt-shirt .custom-opt-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.shirt === this.player.custom.shirt);
    });
    document.querySelectorAll("#grid-color-shirt .custom-color-swatch").forEach(b => {
      b.classList.toggle("active", b.dataset.color === this.player.custom.shirtColor);
    });
    const shirtPicker = document.getElementById("shirt-color-picker");
    if (shirtPicker && this.player.custom.shirtColor) {
      shirtPicker.value = this.player.custom.shirtColor;
    }

    document.querySelectorAll("#grid-opt-pants .custom-opt-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.pants === this.player.custom.pants);
    });
    document.querySelectorAll("#grid-color-pants .custom-color-swatch").forEach(b => {
      b.classList.toggle("active", b.dataset.color === this.player.custom.pantsColor);
    });
    document.querySelectorAll("#grid-opt-costume .custom-opt-btn").forEach(b => {
      b.classList.toggle("active", b.dataset.costume === (this.player.custom.costume || "none"));
    });
  }

  /* ===== SAVE SLOTS SYSTEM (3 SLOTS) ===== */
  async openSaveSlotsModal() {
    this.sound.playCoin();
    await this.initUserSession();
    this.renderSaveSlots();
    const modal = document.getElementById("modal-save-slots");
    if (modal) modal.classList.remove("hidden");
  }

  closeSaveSlotsModal() {
    this.sound.playShoot();
    const modal = document.getElementById("modal-save-slots");
    if (modal) modal.classList.add("hidden");
  }

  renderSaveSlots() {
    this.updateSaveSlotsAccountBadge();
    const container = document.getElementById("save-slots-container");
    if (!container) return;
    container.innerHTML = "";

    for (let i = 1; i <= 3; i++) {
      const slotData = this.getSlotData(i);

      const card = document.createElement("div");
      card.className = "save-slot-card" + (slotData ? " occupied" : "");

      if (!slotData) {
        card.innerHTML = `
          <div class="save-slot-header">
            <span class="save-slot-title">📁 ช่องเซฟ ${i} (SLOT ${i})</span>
            <span class="save-slot-badge">ว่าง (EMPTY)</span>
          </div>
          <div class="save-slot-body">
            <div class="save-slot-empty-content">
              <div class="save-slot-empty-icon">🌱</div>
              <div style="font-weight: bold; color: #94a3b8; font-size: 13px;">ช่องว่าง</div>
              <div style="font-size: 11px; margin-top: 4px;">ยังไม่มีข้อมูลการผจญภัย</div>
            </div>
          </div>
          <div class="save-slot-actions">
            <button class="btn-slot-start" data-slot="${i}">➕ เล่นเกมใหม่ (New Game)</button>
          </div>
        `;
      } else {
        const dateStr = slotData.updatedAt
          ? new Date(slotData.updatedAt).toLocaleString("th-TH", {
            dateStyle: "short",
            timeStyle: "short",
          })
          : "-";
        const heroName = (slotData.player && slotData.player.name) || "ผู้กล้า";
        const locationName = slotData.currentRoomName || "วิหารศักดิ์สิทธิ์";
        const score = slotData.totalScore || 0;

        card.innerHTML = `
          <div class="save-slot-header">
            <span class="save-slot-title">📁 ช่องเซฟ ${i} (SLOT ${i})</span>
            <span class="save-slot-badge">มีข้อมูล (ACTIVE)</span>
          </div>
          <div class="save-slot-body">
            <div class="save-slot-hero-name">👑 ${heroName}</div>
            <div class="save-slot-detail-row">
              <span>📍 สถานที่:</span>
              <span style="color: var(--mana-cyan); font-weight: bold;">${locationName}</span>
            </div>
            <div class="save-slot-detail-row">
              <span>⭐ คะแนน:</span>
              <span style="color: var(--gold-highlight); font-weight: bold;">${score} แต้ม</span>
            </div>
            <div class="save-slot-detail-row">
              <span>🕒 บันทึกล่าสุด:</span>
              <span style="color: #94a3b8;">${dateStr}</span>
            </div>
          </div>
          <div class="save-slot-actions">
            <button class="btn-slot-continue" data-slot="${i}">▶️ เล่นต่อ</button>
            <button class="btn-slot-delete" data-slot="${i}" title="ลบข้อมูลเซฟนี้">🗑️</button>
          </div>
        `;
      }

      container.appendChild(card);
    }

    // Attach click events
    container.querySelectorAll(".btn-slot-start").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slotId = parseInt(btn.dataset.slot);
        this.startNewGameInSlot(slotId);
      });
    });

    container.querySelectorAll(".btn-slot-continue").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slotId = parseInt(btn.dataset.slot);
        this.continueGameInSlot(slotId);
      });
    });

    container.querySelectorAll(".btn-slot-delete").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slotId = parseInt(btn.dataset.slot);
        this.openConfirmDeleteModal(slotId);
      });
    });
  }

  /* ===== CUSTOM CONFIRM DELETE SAVE SLOT MODAL ===== */
  openConfirmDeleteModal(slotId) {
    this.pendingDeleteSlotId = slotId;
    const slotData = this.getSlotData(slotId);

    const modal = document.getElementById("modal-confirm-delete-slot");
    const nameEl = document.getElementById("confirm-delete-slot-name");

    if (nameEl) {
      const charName = slotData?.player?.name || "ผู้กล้า";
      const score = slotData?.totalScore || 0;
      const room = slotData?.currentRoomId
        ? (this.WORLD_MAP[slotData.currentRoomId]?.nameTh || slotData.currentRoomId)
        : "จุดเริ่มต้น";
      const timestamp = slotData?.updatedAt ? new Date(slotData.updatedAt).toLocaleString("th-TH") : "—";

      nameEl.innerHTML = `
        <div style="font-weight: 700; font-size: 15px; color: #fbbf24; margin-bottom: 6px;">
          📁 ช่องเซฟที่ ${slotId} : 👑 ${charName}
        </div>
        <div style="font-size: 12px; color: #94a3b8; display: flex; justify-content: center; gap: 16px; flex-wrap: wrap;">
          <span>📍 ${room}</span>
          <span>⭐ ${score} แต้ม</span>
          <span>🕒 ${timestamp}</span>
        </div>
      `;
    }

    this.sound.playWrong();
    if (modal) modal.classList.remove("hidden");
  }

  closeConfirmDeleteModal() {
    this.pendingDeleteSlotId = null;
    const modal = document.getElementById("modal-confirm-delete-slot");
    if (modal) modal.classList.add("hidden");
    this.sound.playCoin();
  }

  executeDeleteSlot() {
    if (this.pendingDeleteSlotId) {
      const slotId = this.pendingDeleteSlotId;
      this.closeConfirmDeleteModal();
      this.deleteSaveSlot(slotId);
    }
  }

  startNewGameInSlot(slotId) {
    // CRITICAL: Clean reset all game progress state to guarantee 100% isolation between slots!
    this.resetGameProgressState();
    this.currentSaveSlot = slotId;
    this.closeSaveSlotsModal();

    // Randomize all NPCs across the world for this new save slot
    this.randomizeAllNpcAppearances();

    const menuOverlay = document.getElementById("main-menu-overlay");
    if (menuOverlay) menuOverlay.classList.add("hidden");

    const charModal = document.getElementById("modal-char-creation");
    if (charModal) charModal.classList.remove("hidden");

    this.tempName = "";
    this.namingStage = "TYPING";
    this.gridRow = 0;
    this.gridCol = 0;
    this.renderNamingKeyboard();
    this.gameState = "CHAR_NAMING";
  }

  continueGameInSlot(slotId) {
    const slotData = this.getSlotData(slotId);
    if (!slotData) {
      this.startNewGameInSlot(slotId);
      return;
    }

    // Clean reset first, then restore
    this.resetGameProgressState();
    this.currentSaveSlot = slotId;

    // Restore NPC Appearances (or roll new if missing)
    this.randomizeAllNpcAppearances(slotData.npcAppearances);

    // Restore Player Profile & Customization
    if (slotData.player) {
      this.player.name = slotData.player.name || "ผู้กล้า";
      this.player.gender = slotData.player.gender || "farmer_m";
      if (slotData.player.custom) {
        this.player.custom = { ...this.player.custom, ...slotData.player.custom };
      }
    }
    this.totalScore = slotData.totalScore || 0;
    this.inventory = slotData.inventory || [];
    this.roomsDiscovered = slotData.roomsDiscovered || { holy_chapel: true };
    const savedRoom = slotData.currentRoomId || "holy_chapel";
    this.currentRoomId = this.WORLD_MAP[savedRoom] ? savedRoom : "holy_chapel";
    this.chapter2Unlocked = !!slotData.chapter2Unlocked;
    if (slotData.minigamesCompleted) {
      Object.keys(this.minigamesCompleted).forEach(k => {
        if (slotData.minigamesCompleted[k] === true) {
          this.minigamesCompleted[k] = true;
        }
      });
    }
    // Data integrity check: Guarantee 100% accurate minigame progress matching discovered rooms
    const roomMinigameMap = {
      holy_chapel: "ch1_1",
      drawbridge: "ch1_2",
      abandoned_village: "ch1_3",
      rodenia_chapel: "ch1_4",
      sewers: "ch1_5",
      buried_church: "ch1_6",
      white_cathedral: "ch1_7",
      canyon: "ch1_8",
      pilgrimage: "ch1_9",
      lunar_gallery: "ch1_10"
    };
    for (const [rId, mgKey] of Object.entries(roomMinigameMap)) {
      if (!this.roomsDiscovered || !this.roomsDiscovered[rId]) {
        this.minigamesCompleted[mgKey] = false;
      }
    }
    this.saveCurrentSlot();

    // Update HUD
    const hudName = document.getElementById("hud-player-name");
    if (hudName) hudName.innerText = this.player.name;

    this.closeSaveSlotsModal();

    const menuOverlay = document.getElementById("main-menu-overlay");
    if (menuOverlay) menuOverlay.classList.add("hidden");

    const hudTop = document.getElementById("hud-top");
    if (hudTop) hudTop.classList.remove("hidden");
    const hudBottom = document.getElementById("hud-bottom-right");
    if (hudBottom) hudBottom.classList.remove("hidden");

    this.sound.playCoin();
    this.sound.startBGM();
    this.gameState = "PLAYING";
    this.loadRoom(this.currentRoomId, 150);
    this.showNotification(
      `✨ ยินดีต้อนรับกลับ ผู้กล้า ${this.player.name}! (ช่องเซฟ ${slotId})`,
      "#00f5d4"
    );
  }

  /* ===== RANDOMIZE ALL NPC APPEARANCES ===== */
  randomizeAllNpcAppearances(savedAppearances = null) {
    // If we have saved NPC appearances for this save slot, load and preserve them!
    if (savedAppearances && Object.keys(savedAppearances).length > 0) {
      this.npcAppearances = { ...savedAppearances };
      // Sanitize: ensure only AT MOST 1 NPC wears a special costume in the entire game
      const costumeNpcIds = Object.keys(this.npcAppearances).filter(
        id => this.npcAppearances[id] && this.npcAppearances[id].costume && this.npcAppearances[id].costume !== "none"
      );
      if (costumeNpcIds.length > 1) {
        // Keep only 1 random costume NPC, revert the others to regular clothes
        const luckyId = costumeNpcIds[Math.floor(Math.random() * costumeNpcIds.length)];
        costumeNpcIds.forEach(id => {
          if (id !== luckyId) {
            this.npcAppearances[id].costume = "none";
          }
        });
      }
      this.applyNpcAppearances();
      return;
    }

    const hats = [
      "none", "straw", "bandana", "crown", "beret", "circlet",
      "witch", "knight", "king", "cowboy", "catears", "pirate", "glasses", "santa"
    ];
    const hairs = [
      "short", "long", "spiky", "ponytail", "bob", "bun",
      "twintail", "afro", "undercut", "wavy", "mohawk", "sidebraid",
      "hime", "buzz", "bald", "emo", "ultra", "odango", "slick", "messy"
    ];
    const hairColors = [
      "#e17055", "#2d3436", "#ffd166", "#ff4d6d", "#00f5d4", "#9d4edd",
      "#ff758f", "#52b788", "#f8f9fa", "#2563eb", "#d63031", "#e67e22",
      "#f1c40f", "#8e44ad", "#1abc9c", "#e84393", "#0984e3"
    ];
    const skinColors = [
      "#ffeaa7", "#ffdfba", "#e0a96d", "#b87333",
      "#6b4226", "#d0e1fd", "#86efac", "#fca5a5"
    ];
    const shirts = ["overalls", "plaid", "tunic", "armor", "vest"];
    const shirtColors = [
      "#2a5298", "#2d6a4f", "#d90429", "#6b21a8", "#e85d04",
      "#212529", "#f8f9fa", "#b5179e", "#4361ee", "#7209b7", "#3a0ca3", "#4cc9f0"
    ];
    const pants = ["jeans", "shorts", "cargo", "skirt"];
    const pantsColors = [
      "#1a252c", "#0f172a", "#8b5a2b", "#386641",
      "#e2e8f0", "#780000", "#2b2d42", "#4a4e69"
    ];
    // Exactly 7 special costumes in the game
    const costumes = ["banana", "kirito", "naruto", "luffy", "goku", "dino", "cyber"];

    // Collect all NPC IDs across all rooms
    const allNpcIds = [];
    for (const roomId in this.WORLD_MAP) {
      const room = this.WORLD_MAP[roomId];
      if (room && room.entities) {
        for (const ent of room.entities) {
          if (ent.type === "npc") {
            allNpcIds.push(ent.id);
          }
        }
      }
    }

    // Pick EXACTLY 1 random costume for EXACTLY 1 random NPC in the whole game!
    const shuffledNpcs = [...allNpcIds].sort(() => Math.random() - 0.5);
    const chosenCostume = costumes[Math.floor(Math.random() * costumes.length)];
    const luckyNpcId = shuffledNpcs.length > 0 ? shuffledNpcs[0] : null;

    this.npcAppearances = {};

    shuffledNpcs.forEach((npcId) => {
      if (npcId === luckyNpcId) {
        // Only this single lucky NPC gets the special costume in the entire game!
        this.npcAppearances[npcId] = {
          costume: chosenCostume,
          hat: "none",
          hairStyle: "short",
          hairColor: "#2d3436",
          skinColor: skinColors[Math.floor(Math.random() * skinColors.length)],
          shirt: "overalls",
          shirtColor: "#2a5298",
          pants: "jeans",
          pantsColor: "#1a252c"
        };
      } else {
        // All other NPCs wear regular randomized clothing
        this.npcAppearances[npcId] = {
          costume: "none",
          hat: hats[Math.floor(Math.random() * hats.length)],
          hairStyle: hairs[Math.floor(Math.random() * hairs.length)],
          hairColor: hairColors[Math.floor(Math.random() * hairColors.length)],
          skinColor: skinColors[Math.floor(Math.random() * skinColors.length)],
          shirt: shirts[Math.floor(Math.random() * shirts.length)],
          shirtColor: shirtColors[Math.floor(Math.random() * shirtColors.length)],
          pants: pants[Math.floor(Math.random() * pants.length)],
          pantsColor: pantsColors[Math.floor(Math.random() * pantsColors.length)]
        };
      }
    });

    this.applyNpcAppearances();
  }

  applyNpcAppearances() {
    if (!this.npcAppearances) return;
    for (const roomId in this.WORLD_MAP) {
      const room = this.WORLD_MAP[roomId];
      if (room && room.entities) {
        for (const ent of room.entities) {
          if (ent.type === "npc" && this.npcAppearances[ent.id]) {
            ent.custom = this.npcAppearances[ent.id];
          }
        }
      }
    }
  }

  saveCurrentSlot() {
    if (!this.currentSaveSlot) return;
    const room = this.WORLD_MAP[this.currentRoomId];
    const roomName = room ? `${room.name} (${room.nameTh})` : "วิหารศักดิ์สิทธิ์";

    const slotData = {
      slotId: this.currentSaveSlot,
      userId: this.currentUser ? this.currentUser.id : null,
      username: this.currentUser ? (this.currentUser.username || this.currentUser.name) : "guest",
      updatedAt: new Date().toISOString(),
      currentRoomId: this.currentRoomId,
      currentRoomName: roomName,
      totalScore: this.totalScore || 0,
      roomsDiscovered: this.roomsDiscovered,
      inventory: this.inventory || [],
      bossHp: this.bossHp,
      chapter2Unlocked: !!this.chapter2Unlocked,
      npcAppearances: this.npcAppearances || {},
      minigamesCompleted: this.minigamesCompleted || {},
      player: {
        name: this.player.name,
        gender: this.player.gender,
        custom: { ...this.player.custom }
      }
    };

    try {
      const key = this.getSaveSlotKey(this.currentSaveSlot);
      localStorage.setItem(key, JSON.stringify(slotData));
    } catch (e) {
      console.warn("Could not save slot", e);
    }
  }

  saveGameSlot(slotId = null) {
    if (slotId) this.currentSaveSlot = slotId;
    this.saveCurrentSlot();
  }

  deleteSaveSlot(slotId) {
    try {
      const key = this.getSaveSlotKey(slotId);
      localStorage.removeItem(key);
      localStorage.removeItem("harvest_frontier_save_slot_" + slotId);

      // Clean up in-memory progress if active slot is being deleted
      if (this.currentSaveSlot === slotId) {
        this.resetGameProgressState();
        this.currentSaveSlot = null;
      }

      this.sound.playWrong();
      this.renderSaveSlots();
      this.showNotification(`🗑️ ลบข้อมูลในช่องเซฟที่ ${slotId} ออกอย่างถาวรแล้ว`, "#ff4d6d");
    } catch (e) {
      console.warn("Could not delete slot", e);
    }
  }

  returnToMainMenu() {
    if (this.currentSaveSlot) {
      this.saveCurrentSlot();
    }
    this.sound.playShoot();
    this.gameState = "MAIN_MENU";

    // Hide all game overlays and modals
    const hudTop = document.getElementById("hud-top");
    if (hudTop) hudTop.classList.add("hidden");
    const hudBottom = document.getElementById("hud-bottom-right");
    if (hudBottom) hudBottom.classList.add("hidden");
    const adminBar = document.getElementById("admin-quick-bar");
    if (adminBar) adminBar.classList.add("hidden");
    const goOverlay = document.getElementById("game-over-overlay");
    if (goOverlay) goOverlay.classList.add("hidden");

    const charModal = document.getElementById("modal-char-creation");
    if (charModal) charModal.classList.add("hidden");

    const customOverlay = document.getElementById("customization-ui-overlay");
    if (customOverlay) {
      customOverlay.classList.add("hidden");
      customOverlay.style.opacity = "0";
    }

    const setModal = document.getElementById("modal-settings");
    if (setModal) setModal.classList.add("hidden");

    const saveModal = document.getElementById("modal-save-slots");
    if (saveModal) saveModal.classList.add("hidden");

    const codexModal = document.getElementById("modal-codex");
    if (codexModal) codexModal.classList.add("hidden");

    const dialogueBox = document.getElementById("dialogue-box");
    if (dialogueBox) dialogueBox.classList.add("hidden");

    // Show main menu overlay
    const menuOverlay = document.getElementById("main-menu-overlay");
    if (menuOverlay) menuOverlay.classList.remove("hidden");

    // Reset menu chase animation
    this.menuChase.heroX = 200;
    this.menuChase.demonX = 50;
    this.menuChase.direction = 1;
    this.menuChase.panicTimer = 0;
  }

  updateCustomizationScene() {
    const cs = this.customizeScene;
    if (!cs) return;
    cs.frameCount++;

    if (cs.stage === "WALK_IN") {
      if (cs.fadeAlpha > 0) cs.fadeAlpha -= 0.03;
      cs.heroX += 3.5;
      if (cs.heroX >= cs.targetX) {
        cs.heroX = cs.targetX;
        cs.stage = "CUSTOMIZING";
        this.sound.playCoin();
        const overlay = document.getElementById("customization-ui-overlay");
        if (overlay) {
          overlay.classList.remove("hidden");
          overlay.style.opacity = "1";
        }
      }
    }
  }

  drawCustomizationScene() {
    const ctx = this.ctx;
    const w = 960, h = 540;
    const cs = this.customizeScene;

    // Background
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#0a0818");
    grad.addColorStop(0.5, "#15102a");
    grad.addColorStop(1, "#23183d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Floor
    ctx.fillStyle = "#1e140d";
    ctx.fillRect(0, 390, w, 150);
    ctx.strokeStyle = "#382314";
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 405 + i * 22);
      ctx.lineTo(w, 405 + i * 22);
      ctx.stroke();
    }
    ctx.fillStyle = "#c9a100";
    ctx.fillRect(0, 388, w, 3);

    // Spotlight on Pedestal
    const spotX = cs.targetX + 16;
    const spotY = 388;

    ctx.save();
    ctx.translate(spotX, spotY);
    ctx.scale(2.2, 2.2);
    ctx.translate(-spotX, -spotY);
    const spotGrad = ctx.createRadialGradient(spotX, spotY, 10, spotX, spotY, 160);
    spotGrad.addColorStop(0, "rgba(255, 223, 109, 0.35)");
    spotGrad.addColorStop(0.5, "rgba(255, 223, 109, 0.15)");
    spotGrad.addColorStop(1, "rgba(255, 223, 109, 0)");
    ctx.fillStyle = spotGrad;
    ctx.beginPath();
    ctx.ellipse(spotX, spotY, 150, 45, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pedestal rug
    ctx.fillStyle = "#780000";
    ctx.beginPath();
    ctx.ellipse(spotX, spotY, 70, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Floating sparkle dust particles
    ctx.fillStyle = "rgba(255, 223, 109, 0.8)";
    for (let i = 0; i < 15; i++) {
      const px = spotX + Math.sin(cs.frameCount * 0.04 + i) * 60;
      const py = 260 + ((cs.frameCount * 0.8 + i * 25) % 130);
      const pSize = (Math.sin(cs.frameCount * 0.1 + i) + 1.5) * 1.5;
      ctx.fillRect(px, py, pSize, pSize);
    }

    // Hero Character
    const state = (cs.stage === "WALK_IN") ? "walk" : "idle";
    this.drawProceduralSprite(
      ctx,
      cs.heroX,
      cs.heroY,
      32,
      48,
      this.player.gender,
      state,
      cs.frameCount,
      cs.facingRight,
      true
    );

    // Hero name badge in dressing room
    if (cs.stage === "CUSTOMIZING") {
      ctx.save();
      const tagY = cs.heroY - 14;
      const nameStr = this.player.name || "ผู้เล่น";
      ctx.font = "bold 13px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
      const textWidth = ctx.measureText(nameStr).width;

      // Badge background box
      ctx.fillStyle = "rgba(10, 15, 28, 0.85)";
      ctx.fillRect(spotX - textWidth / 2 - 10, tagY - 14, textWidth + 20, 20);
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(spotX - textWidth / 2 - 10, tagY - 14, textWidth + 20, 20);

      // Badge text
      ctx.fillStyle = "#ffd166";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(nameStr, spotX, tagY - 3);
      ctx.restore();
    }
    ctx.restore();

    // Fade overlay
    if (cs.fadeAlpha > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.max(0, cs.fadeAlpha)})`;
      ctx.fillRect(0, 0, w, h);
    }
  }

  finishCustomizationAndPlay() {
    this.sound.playCoin();
    const overlay = document.getElementById("customization-ui-overlay");
    if (overlay) overlay.classList.add("hidden");

    document.getElementById("hud-top").classList.remove("hidden");
    const hudBottom = document.getElementById("hud-bottom-right");
    if (hudBottom) hudBottom.classList.remove("hidden");
    this.gameState = "PLAYING";
    this.loadRoom("holy_chapel");

    // Auto save newly created character into selected slot
    this.saveCurrentSlot();

    const room = this.WORLD_MAP["holy_chapel"];
    if (room) {
      this.showNotification(`📍 เข้าสู่: ${room.name} - ${room.nameTh} (บันทึกช่องที่ ${this.currentSaveSlot})`, "#4facfe");
    }
  }

  /* ===== MAIN MENU: Start Game -> Show Save Slots ===== */
  startFromMenu() {
    this.openSaveSlotsModal();
  }

  /* ===== MAIN MENU: Update chase animation ===== */
  updateMenuChase() {
    const mc = this.menuChase;
    mc.frameCount++;

    // Move characters
    mc.heroX += mc.heroSpeed * mc.direction;
    mc.demonX += mc.demonSpeed * mc.direction;

    // Boundary check: reverse direction at edges
    if (mc.direction > 0 && mc.heroX > 860) {
      mc.direction = -1;
      mc.panicTimer = 20;
    } else if (mc.direction < 0 && mc.heroX < 60) {
      mc.direction = 1;
      mc.panicTimer = 20;
    }

    // Keep demon from overlapping hero too much
    const gap = Math.abs(mc.heroX - mc.demonX);
    if (gap < 80) {
      mc.demonSpeed = mc.heroSpeed * 0.7;
    } else if (gap > 200) {
      mc.demonSpeed = mc.heroSpeed * 1.1;
    } else {
      mc.demonSpeed = mc.heroSpeed * 0.85;
    }

    if (mc.panicTimer > 0) mc.panicTimer--;

    // Spawn dust particles
    if (this.settings && this.settings.particles && mc.frameCount % 4 === 0) {
      const heroTrailX = mc.direction > 0 ? mc.heroX - 5 : mc.heroX + 37;
      mc.dustParticles.push({
        x: heroTrailX, y: 408 + Math.random() * 10,
        vx: -mc.direction * (1.5 + Math.random()), vy: -Math.random() * 2,
        life: 20, color: "rgba(180,160,120,0.6)", size: 2 + Math.random() * 2
      });
      const demonTrailX = mc.direction > 0 ? mc.demonX - 10 : mc.demonX + 58;
      mc.dustParticles.push({
        x: demonTrailX, y: 410 + Math.random() * 10,
        vx: -mc.direction * (1 + Math.random()), vy: -Math.random() * 3,
        life: 25, color: "rgba(107,33,168,0.5)", size: 3 + Math.random() * 3
      });
    }

    // Update dust particles
    for (let i = mc.dustParticles.length - 1; i >= 0; i--) {
      const p = mc.dustParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      if (p.life <= 0) mc.dustParticles.splice(i, 1);
    }
  }

  /* ===== MAIN MENU: Draw the chase scene ===== */
  drawMenuScene() {
    const ctx = this.ctx;
    const w = 960, h = 540;
    const mc = this.menuChase;

    // === BACKGROUND: Dark purple-blue gradient sky ===
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, "#050815");
    skyGrad.addColorStop(0.35, "#0d1030");
    skyGrad.addColorStop(0.65, "#1a0e3a");
    skyGrad.addColorStop(1, "#2d1550");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // === STARS ===
    for (const star of mc.stars) {
      const brightness = 0.3 + Math.sin(mc.frameCount * star.twinkleSpeed) * 0.4;
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.1, brightness)})`;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }

    // === MOON (top-right) ===
    const moonGrad = ctx.createRadialGradient(800, 80, 5, 800, 80, 50);
    moonGrad.addColorStop(0, "rgba(255,255,240,0.9)");
    moonGrad.addColorStop(0.5, "rgba(200,180,255,0.4)");
    moonGrad.addColorStop(1, "rgba(200,180,255,0)");
    ctx.fillStyle = moonGrad;
    ctx.beginPath();
    ctx.arc(800, 80, 50, 0, Math.PI * 2);
    ctx.fill();

    // Moon inner
    ctx.fillStyle = "rgba(230,225,255,0.9)";
    ctx.beginPath();
    ctx.arc(800, 80, 28, 0, Math.PI * 2);
    ctx.fill();

    // === DISTANT MOUNTAINS / HILLS ===
    ctx.fillStyle = "#120a24";
    ctx.beginPath();
    ctx.moveTo(0, 380);
    ctx.lineTo(100, 300); ctx.lineTo(200, 340); ctx.lineTo(320, 280);
    ctx.lineTo(450, 320); ctx.lineTo(550, 270); ctx.lineTo(680, 310);
    ctx.lineTo(800, 260); ctx.lineTo(900, 300); ctx.lineTo(960, 340);
    ctx.lineTo(960, 420); ctx.lineTo(0, 420);
    ctx.fill();

    // Closer hills
    ctx.fillStyle = "#1a0e30";
    ctx.beginPath();
    ctx.moveTo(0, 400);
    ctx.lineTo(120, 360); ctx.lineTo(250, 380); ctx.lineTo(400, 350);
    ctx.lineTo(520, 370); ctx.lineTo(650, 340); ctx.lineTo(780, 365);
    ctx.lineTo(900, 350); ctx.lineTo(960, 370);
    ctx.lineTo(960, 420); ctx.lineTo(0, 420);
    ctx.fill();

    // === GROUND ===
    ctx.fillStyle = "#1c0f28";
    ctx.fillRect(0, 420, w, 120);
    // Ground top grass line
    ctx.fillStyle = "#2d6a4f";
    ctx.fillRect(0, 420, w, 6);
    // Dirt line
    ctx.fillStyle = "#3e2312";
    ctx.fillRect(0, 426, w, 4);

    // === GRASS TUFTS ===
    ctx.fillStyle = "#1e5e3a";
    for (let i = 0; i < 20; i++) {
      const gx = (i * 53 + 20) % w;
      ctx.fillRect(gx, 416, 4, 6);
      ctx.fillRect(gx + 8, 417, 3, 5);
    }

    // === DUST PARTICLES ===
    for (const p of mc.dustParticles) {
      const alpha = p.life / 25;
      ctx.fillStyle = p.color.replace(/[\d.]+\)$/, (alpha * 0.6) + ")");
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }

    // === DRAW DEMON (behind if chasing to the right, otherwise in front) ===
    if (mc.direction > 0) {
      this.drawDemonSprite(ctx, mc.demonX, mc.demonY, 48, 72, "run", mc.frameCount, true);
      this.drawProceduralSprite(ctx, mc.heroX, mc.heroY, 32, 48, "farmer_m", "run", mc.frameCount, true, true);
    } else {
      this.drawProceduralSprite(ctx, mc.heroX, mc.heroY, 32, 48, "farmer_m", "run", mc.frameCount, false, true);
      this.drawDemonSprite(ctx, mc.demonX, mc.demonY, 48, 72, "run", mc.frameCount, false);
    }

    // === PANIC INDICATOR above hero ===
    if (mc.panicTimer > 0 || mc.frameCount % 80 < 40) {
      const exBob = Math.sin(mc.frameCount * 0.4) * 4;
      ctx.fillStyle = "#ff5555";
      ctx.font = "bold 16px 'Press Start 2P'";
      ctx.textAlign = "center";
      ctx.fillText("!", mc.heroX + 16, mc.heroY - 18 + exBob);
    }

    // === EVIL AURA around demon ===
    const auraAlpha = 0.15 + Math.sin(mc.frameCount * 0.08) * 0.1;
    const auraGrad = ctx.createRadialGradient(
      mc.demonX + 24, mc.demonY + 36, 10,
      mc.demonX + 24, mc.demonY + 36, 70
    );
    auraGrad.addColorStop(0, `rgba(107, 33, 168, ${auraAlpha})`);
    auraGrad.addColorStop(1, "rgba(107, 33, 168, 0)");
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(mc.demonX + 24, mc.demonY + 36, 70, 0, Math.PI * 2);
    ctx.fill();

    // === DARK VIGNETTE overlay ===
    if (this.settings && this.settings.vignette) {
      const vGrad = ctx.createRadialGradient(480, 270, 200, 480, 270, 520);
      vGrad.addColorStop(0, "rgba(0,0,0,0)");
      vGrad.addColorStop(1, "rgba(0,0,0,0.5)");
      ctx.fillStyle = vGrad;
      ctx.fillRect(0, 0, w, h);
    }
  }

  /* ===== DEMON SPRITE: Procedural pixel-art boss ===== */
  drawDemonSprite(ctx, x, y, width, height, state, frameCount, facingRight) {
    ctx.save();
    ctx.translate(x + width / 2, y + height);
    if (!facingRight) ctx.scale(-1, 1);

    const bob = (state === "run") ? Math.abs(Math.sin(frameCount * 0.2)) * 5 : 0;
    const legSwing = (state === "run") ? Math.sin(frameCount * 0.2) * 7 : 0;

    // Shadow
    ctx.fillStyle = "rgba(60,0,80,0.5)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -bob);

    // === Cape (flowing behind) ===
    ctx.fillStyle = "#12002a";
    const capeWave = Math.sin(frameCount * 0.12) * 5;
    ctx.beginPath();
    ctx.moveTo(-12, -32);
    ctx.lineTo(-26 + capeWave, -8);
    ctx.lineTo(-22 + capeWave, 2);
    ctx.lineTo(-6, -8);
    ctx.closePath();
    ctx.fill();
    // Cape inner highlight
    ctx.fillStyle = "#2d0060";
    ctx.beginPath();
    ctx.moveTo(-10, -28);
    ctx.lineTo(-20 + capeWave, -8);
    ctx.lineTo(-16 + capeWave, -2);
    ctx.lineTo(-6, -12);
    ctx.closePath();
    ctx.fill();

    // === Legs ===
    ctx.fillStyle = "#1a0a2e";
    ctx.fillRect(-7 + legSwing, -12, 5, 12);
    ctx.fillStyle = "#2d1550";
    ctx.fillRect(3 - legSwing, -12, 5, 12);

    // === Heavy Boots ===
    ctx.fillStyle = "#0d0d0d";
    ctx.fillRect(-8 + legSwing, -3, 7, 3);
    ctx.fillRect(2 - legSwing, -3, 7, 3);
    // Boot spikes
    ctx.fillStyle = "#6b21a8";
    ctx.fillRect(-9 + legSwing, -5, 2, 3);
    ctx.fillRect(8 - legSwing, -5, 2, 3);

    // === Body / Heavy Armor ===
    ctx.fillStyle = "#2d1550";
    ctx.fillRect(-13, -36, 26, 24);
    // Armor border trim top
    ctx.fillStyle = "#6b21a8";
    ctx.fillRect(-13, -36, 26, 3);
    // Armor border trim bottom
    ctx.fillRect(-13, -15, 26, 3);
    // Center gem on chest
    ctx.fillStyle = "#c084fc";
    ctx.fillRect(-3, -28, 6, 6);
    ctx.fillStyle = "#e9d5ff";
    ctx.fillRect(-1, -26, 2, 2); // gem highlight

    // === Belt ===
    ctx.fillStyle = "#0d0d0d";
    ctx.fillRect(-13, -15, 26, 4);
    ctx.fillStyle = "#7c3aed";
    ctx.fillRect(-4, -15, 8, 4); // belt buckle

    // === Shoulder Pads (big, spiky) ===
    // Left shoulder
    ctx.fillStyle = "#3b0764";
    ctx.fillRect(-19, -38, 8, 10);
    ctx.fillStyle = "#6b21a8";
    ctx.fillRect(-19, -42, 4, 6); // left spike
    ctx.fillStyle = "#c084fc";
    ctx.fillRect(-19, -44, 3, 3); // spike tip glow
    // Right shoulder
    ctx.fillStyle = "#3b0764";
    ctx.fillRect(11, -38, 8, 10);
    ctx.fillStyle = "#6b21a8";
    ctx.fillRect(15, -42, 4, 6); // right spike
    ctx.fillStyle = "#c084fc";
    ctx.fillRect(16, -44, 3, 3); // spike tip glow

    // === Arms ===
    ctx.fillStyle = "#2d1550";
    ctx.fillRect(-19, -34, 6, 14);
    ctx.fillRect(13, -34, 6, 14);
    // Gauntlets
    ctx.fillStyle = "#0d0d0d";
    ctx.fillRect(-19, -22, 6, 5);
    ctx.fillRect(13, -22, 6, 5);
    // Gauntlet accent
    ctx.fillStyle = "#4c1d95";
    ctx.fillRect(-19, -22, 6, 2);
    ctx.fillRect(13, -22, 6, 2);

    // === Head ===
    ctx.fillStyle = "#3a1a5e";
    ctx.fillRect(-9, -52, 18, 16);

    // === Horned Helmet ===
    ctx.fillStyle = "#1a002e";
    ctx.fillRect(-11, -56, 22, 8);
    // Helmet visor slit
    ctx.fillStyle = "#0d001a";
    ctx.fillRect(-7, -52, 14, 3);

    // Left Horn
    ctx.fillStyle = "#4c1d95";
    ctx.fillRect(-15, -62, 4, 12);
    ctx.fillRect(-17, -66, 4, 6);
    ctx.fillStyle = "#7c3aed";
    ctx.fillRect(-17, -68, 3, 4);
    ctx.fillStyle = "#c084fc";
    ctx.fillRect(-17, -70, 3, 3); // horn tip glow

    // Right Horn
    ctx.fillStyle = "#4c1d95";
    ctx.fillRect(11, -62, 4, 12);
    ctx.fillRect(13, -66, 4, 6);
    ctx.fillStyle = "#7c3aed";
    ctx.fillRect(14, -68, 3, 4);
    ctx.fillStyle = "#c084fc";
    ctx.fillRect(14, -70, 3, 3); // horn tip glow

    // === Eyes (Glowing Red) ===
    ctx.fillStyle = "#ff0000";
    ctx.fillRect(-5, -48, 3, 3);
    ctx.fillRect(2, -48, 3, 3);
    // Eye glow aura
    ctx.fillStyle = "rgba(255, 0, 0, 0.25)";
    ctx.beginPath();
    ctx.arc(-3, -47, 6, 0, Math.PI * 2);
    ctx.arc(4, -47, 6, 0, Math.PI * 2);
    ctx.fill();
    // Eye white dots
    ctx.fillStyle = "#ff6666";
    ctx.fillRect(-4, -49, 1, 1);
    ctx.fillRect(3, -49, 1, 1);

    // === Mouth (Evil grin) ===
    ctx.fillStyle = "#660000";
    ctx.fillRect(-4, -42, 8, 2);
    ctx.fillStyle = "#ff3333";
    ctx.fillRect(-2, -42, 1, 2);
    ctx.fillRect(1, -42, 1, 2);

    ctx.restore();

    // === NAME TAG above demon ===
    ctx.fillStyle = "#c084fc";
    ctx.font = "bold 10px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
    ctx.textAlign = "center";
    const tagBob = Math.sin(frameCount * 0.1) * 2;
    ctx.fillText("\ud83d\udc80 \u0e1b\u0e35\u0e28\u0e32\u0e08\u0e41\u0e2b\u0e48\u0e07\u0e04\u0e27\u0e32\u0e21\u0e44\u0e21\u0e48\u0e23\u0e39\u0e49", x + width / 2, y - 10 + tagBob);
  }

  /* ===== CHAPTER 2 ISLAND BOSS SPRITE: 🥀 อสูรพฤกษาต้องสาป : ราชันย์เถาวัลย์ทมิฬ ===== */
  drawFloraArchfiendSprite(ctx, x, y, width, height, state, frameCount, facingRight) {
    ctx.save();
    ctx.translate(x + width / 2, y + height);
    if (!facingRight) ctx.scale(-1, 1);

    const bob = Math.sin(frameCount * 0.08) * 3;
    const vineSway = Math.sin(frameCount * 0.1) * 4;

    // Toxic Spore Aura & Shadow
    ctx.fillStyle = "rgba(134, 25, 143, 0.55)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, -bob);

    // Writhing Root-Tentacles at Base
    ctx.strokeStyle = "#3b0764";
    ctx.lineWidth = 4;
    for (let r = -2; r <= 2; r++) {
      ctx.beginPath();
      ctx.moveTo(r * 6, -12);
      ctx.quadraticCurveTo(r * 10 + vineSway, -4, r * 12, 2);
      ctx.stroke();
    }

    // Corrupted Bark Torso Armor
    ctx.fillStyle = "#1e2917";
    ctx.fillRect(-14, -38, 28, 26);
    ctx.fillStyle = "#4a044e";
    ctx.fillRect(-11, -35, 22, 20);

    // Pulsing Cursed Seed-Heart on Chest
    const heartPulse = 4 + Math.sin(frameCount * 0.15) * 1.2;
    ctx.fillStyle = "#a3e635";
    ctx.beginPath();
    ctx.arc(0, -25, heartPulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff0055";
    ctx.beginPath();
    ctx.arc(0, -25, 2, 0, Math.PI * 2);
    ctx.fill();

    // Crimson Rafflesia / Withered Corolla Mantle on Shoulders
    ctx.fillStyle = "#9d174d";
    ctx.beginPath();
    ctx.ellipse(-17, -36, 9, 5, -0.4, 0, Math.PI * 2);
    ctx.ellipse(17, -36, 9, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f43f5e";
    ctx.fillRect(-20, -38, 3, 3);
    ctx.fillRect(17, -38, 3, 3);

    // Thorny Vine Whip Arms
    ctx.strokeStyle = "#365314";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-15, -33);
    ctx.quadraticCurveTo(-26, -24 + vineSway, -22, -12);
    ctx.moveTo(15, -33);
    ctx.quadraticCurveTo(26, -24 - vineSway, 22, -12);
    ctx.stroke();

    // Head (Hollowed Corrupted Elder-Wood Skull)
    ctx.fillStyle = "#29141d";
    ctx.fillRect(-10, -54, 20, 16);

    // Crown of Twisted Deadwood Antlers & Blooming Poison Rose
    ctx.fillStyle = "#451a03";
    ctx.fillRect(-15, -65, 4, 13);
    ctx.fillRect(-19, -70, 5, 6);
    ctx.fillRect(11, -65, 4, 13);
    ctx.fillRect(14, -70, 5, 6);
    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.arc(0, -59, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-2, -61, 4, 4);

    // Glowing Acid-Green & Crimson Eyes
    ctx.fillStyle = "#a3e635";
    ctx.fillRect(-6, -49, 4, 3);
    ctx.fillRect(2, -49, 4, 3);
    ctx.fillStyle = "#ff0055";
    ctx.fillRect(-5, -48, 2, 2);
    ctx.fillRect(3, -48, 2, 2);

    // Jagged Carnivorous Maw
    ctx.fillStyle = "#09010f";
    ctx.fillRect(-6, -43, 12, 3);
    ctx.fillStyle = "#d9f99d";
    ctx.fillRect(-5, -43, 2, 2);
    ctx.fillRect(-1, -43, 2, 2);
    ctx.fillRect(3, -43, 2, 2);

    ctx.restore();

    // Name Tag above Chapter 2 Island Boss
    ctx.fillStyle = "#f43f5e";
    ctx.font = "bold 9px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
    ctx.textAlign = "center";
    const tagBob = Math.sin(frameCount * 0.1) * 2;
    ctx.fillText("🥀 อสูรพฤกษาต้องสาป (บอสประจำเกาะ 2)", x + width / 2, y - 10 + tagBob);
  }

  drawSeasonArchfiendSprite(ctx, x, y, width, height, state, frameCount, facingRight) {
    ctx.save();
    const bob = Math.sin(frameCount * 0.09) * 3.5;
    const vortexSpin = frameCount * 0.08;
    const isHit = (this.bossHitTimer && this.bossHitTimer > 0 && this.bossHitTimer % 2 === 1);

    ctx.translate(x + width / 2, y + height);
    if (!facingRight) ctx.scale(-1, 1);

    // 1. Tri-Season Cataclysm Aura (Solar Orange + Monsoon Cyan + Frost Violet)
    const auraGrad = ctx.createRadialGradient(0, -height / 2 + bob, 4, 0, -height / 2 + bob, 46);
    auraGrad.addColorStop(0, isHit ? "rgba(255, 255, 255, 0.95)" : "rgba(251, 146, 60, 0.7)");
    auraGrad.addColorStop(0.5, "rgba(56, 189, 248, 0.45)");
    auraGrad.addColorStop(1, "rgba(192, 132, 252, 0)");
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(0, -height / 2 + bob, 46, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, bob);

    // 2. Swirling Tornado Cyclone Base (Replacing legs)
    for (let ring = 0; ring < 5; ring++) {
      const ry = -4 - ring * 5;
      const rw = 6 + ring * 3.2 + Math.sin(vortexSpin + ring) * 2;
      ctx.fillStyle = ring % 2 === 0 ? "#1e293b" : "#38bdf8";
      ctx.fillRect(-rw, ry, rw * 2, 4);
    }

    // 3. Split Elemental Torso (Left: Solar Magma / Right: Black Frost / Center: Storm Eye)
    ctx.fillStyle = isHit ? "#ffffff" : "#7c2d12";
    ctx.fillRect(-15, -48, 15, 24);
    ctx.fillStyle = isHit ? "#ffffff" : "#1e1b4b";
    ctx.fillRect(0, -48, 15, 24);

    // Solar Magma Pauldron (Left) & Frost Crystal Pauldron (Right)
    ctx.fillStyle = "#fb923c";
    ctx.beginPath();
    ctx.moveTo(-15, -48);
    ctx.lineTo(-27, -56);
    ctx.lineTo(-22, -36);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#67e8f9";
    ctx.beginPath();
    ctx.moveTo(15, -48);
    ctx.lineTo(28, -58);
    ctx.lineTo(22, -36);
    ctx.closePath();
    ctx.fill();

    // Swirling Storm Core on Chest
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(0, -36, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0284c7";
    ctx.beginPath();
    ctx.arc(0, -36, 3, 0, Math.PI * 2);
    ctx.fill();

    // 4. Orbiting Tri-Season Elemental Orbs (Fire, Storm, Ice)
    const orbColors = ["#f97316", "#38bdf8", "#e879f9"];
    for (let i = 0; i < 3; i++) {
      const ang = vortexSpin + (i * Math.PI * 2) / 3;
      const ox = Math.cos(ang) * 26;
      const oy = -38 + Math.sin(ang) * 10;
      ctx.fillStyle = orbColors[i];
      ctx.beginPath();
      ctx.arc(ox, oy, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Head & Shattered Sundial Crown
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-10, -63, 20, 15);
    // Sundial Halo Spikes
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-14, -71, 3, 9);
    ctx.fillRect(-2, -75, 4, 12);
    ctx.fillRect(11, -71, 3, 9);

    // Dual-Elemental Eyes (Solar Gold & Frost Cyan)
    ctx.fillStyle = "#fb923c";
    ctx.fillRect(-6, -58, 4, 3);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(2, -58, 4, 3);

    ctx.restore();

    // Name Tag above Chapter 3 Island Boss
    ctx.fillStyle = "#fb923c";
    ctx.font = "bold 9px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
    ctx.textAlign = "center";
    const tagBob = Math.sin(frameCount * 0.1) * 2;
    ctx.fillText("🌪️ อสูรวัฏจักรวิปริต (บอสประจำเกาะ 3)", x + width / 2, y - 12 + tagBob);
  }

  drawOverlordFinalBossSprite(ctx, x, y, width, height, state, frameCount, facingRight) {
    ctx.save();
    const bob = Math.sin(frameCount * 0.08) * 3;
    const wingBuzz = Math.sin(frameCount * 0.35) * 6;
    const isHit = (this.bossHitTimer && this.bossHitTimer > 0 && this.bossHitTimer % 2 === 1);

    ctx.translate(x + width / 2, y + height);
    if (!facingRight) ctx.scale(-1, 1);

    // 1. Apocalyptic Plague & Ignorance Aura
    const auraGrad = ctx.createRadialGradient(0, -height / 2 + bob, 5, 0, -height / 2 + bob, 52);
    auraGrad.addColorStop(0, isHit ? "rgba(255, 255, 255, 0.95)" : "rgba(225, 29, 72, 0.85)");
    auraGrad.addColorStop(0.55, "rgba(132, 204, 22, 0.45)");
    auraGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(0, -height / 2 + bob, 52, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, bob);

    // 2. Four Insectoid-Demonic Plague Wings
    ctx.fillStyle = "rgba(190, 18, 60, 0.65)";
    ctx.strokeStyle = "#a3e635";
    ctx.lineWidth = 1.2;
    // Upper Wings
    ctx.beginPath();
    ctx.moveTo(-8, -44);
    ctx.lineTo(-38, -68 + wingBuzz);
    ctx.lineTo(-30, -36 + wingBuzz * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(8, -44);
    ctx.lineTo(38, -68 - wingBuzz);
    ctx.lineTo(30, -36 - wingBuzz * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lower Wings
    ctx.fillStyle = "rgba(88, 28, 135, 0.65)";
    ctx.beginPath();
    ctx.moveTo(-8, -32);
    ctx.lineTo(-32, -26 - wingBuzz * 0.6);
    ctx.lineTo(-20, -10);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(8, -32);
    ctx.lineTo(32, -26 + wingBuzz * 0.6);
    ctx.lineTo(20, -10);
    ctx.closePath();
    ctx.fill();

    // 3. Armored Chitinous Legs & Mantis Scythe Arms
    ctx.fillStyle = "#09010f";
    ctx.fillRect(-13, -18, 8, 18);
    ctx.fillRect(5, -18, 8, 18);

    // Serrated Mantis Scythe Claws
    ctx.strokeStyle = "#f43f5e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, -40);
    ctx.lineTo(-28, -28);
    ctx.lineTo(-20, -14);
    ctx.moveTo(16, -40);
    ctx.lineTo(28, -28);
    ctx.lineTo(20, -14);
    ctx.stroke();

    // 4. Obsidian Carapace Torso & Ignorance Core
    ctx.fillStyle = isHit ? "#ffffff" : "#18041c";
    ctx.fillRect(-16, -48, 32, 30);
    ctx.strokeStyle = "#a3e635";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-16, -48, 32, 30);

    // Glowing Crimson-Green Rib Core
    ctx.fillStyle = "#ff0055";
    ctx.beginPath();
    ctx.arc(0, -34, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#a3e635";
    ctx.fillRect(-10, -43, 6, 2);
    ctx.fillRect(4, -43, 6, 2);
    ctx.fillRect(-10, -25, 6, 2);
    ctx.fillRect(4, -25, 6, 2);

    // 5. Sovereign Demon-Insect Head, Mandibles & 6 Compound Eyes
    ctx.fillStyle = "#09010f";
    ctx.fillRect(-11, -64, 22, 16);

    // Great Sovereign Horns & Crown of Ignorance
    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.moveTo(-11, -62);
    ctx.lineTo(-22, -78);
    ctx.lineTo(-6, -64);
    ctx.moveTo(11, -62);
    ctx.lineTo(22, -78);
    ctx.lineTo(6, -64);
    ctx.fill();
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-3, -74, 6, 10);

    // 6 Glowing Compound Eyes (3 pairs)
    ctx.fillStyle = "#a3e635";
    ctx.fillRect(-8, -59, 3, 2);
    ctx.fillRect(5, -59, 3, 2);
    ctx.fillStyle = "#ff0055";
    ctx.fillRect(-6, -55, 4, 3);
    ctx.fillRect(2, -55, 4, 3);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(-2, -61, 4, 2);

    // Serrated Pincer Mandibles
    ctx.fillStyle = "#d9f99d";
    ctx.fillRect(-9, -49, 4, 4);
    ctx.fillRect(5, -49, 4, 4);

    ctx.restore();

    // Name Tag above Chapter 4 Final Boss
    ctx.fillStyle = "#fb7185";
    ctx.font = "bold 9px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
    ctx.textAlign = "center";
    const tagBob = Math.sin(frameCount * 0.1) * 2;
    ctx.fillText("👹 จอมมารแห่งความไม่รู้ : ราชันย์ศัตรูพืช (บอสใหญ่เกาะ 4)", x + width / 2, y - 14 + tagBob);
  }

  startBossCutscene() {
    this.gameState = "BOSS_CUTSCENE";
    this.bossCutscenePlayed = true;
    this.cutsceneTimer = 0;
    this.cameraTargetX = this.cameraX;
    this.player.dx = 2; // Auto walk right
    this.player.vx = 2;
    this.player.facingRight = true;

    // Hide HUD
    const hudTop = document.getElementById("hud-top");
    if (hudTop) hudTop.classList.add("hidden");
    const hudBottom = document.getElementById("hud-bottom-right");
    if (hudBottom) hudBottom.classList.add("hidden");
    const adminBar = document.getElementById("admin-quick-bar");
    if (adminBar) adminBar.classList.add("hidden");
    const goOverlay = document.getElementById("game-over-overlay");
    if (goOverlay) goOverlay.classList.add("hidden");
  }

  handleInteraction() {
    for (let ent of this.entities) {
      const dist = Math.abs(
        this.player.x + this.player.width / 2 - (ent.x + ent.width / 2),
      );
      if (dist < 65) {
        if (ent.type === "portal") {
          if (ent.id === "portal_chapter2") {
            this.startChapterTransition(2, "ch2_stage_1");
            return;
          }
          if (ent.id === "portal_chapter3") {
            this.startChapterTransition(3, "ch3_stage_1");
            return;
          }
          if (ent.id === "portal_chapter4") {
            this.startChapterTransition(4, "ch4_stage_1");
            return;
          }
          const isBoss = (ent.id === "portal_boss");
          if (ent.reqMinigame && (!this.minigamesCompleted || !this.minigamesCompleted[ent.reqMinigame])) {
            this.sound.playWrong();
            const minigameNames = {
              ch1_1: "1-1 องค์ประกอบดินอุดมสมบูรณ์ (45:25:25:5)",
              ch1_2: "1-2 จัดลำดับ 5 ขั้นตอนเตรียมแปลงปลูก",
              ch1_3: "1-3 ห้องปฏิบัติการปรับค่า pH ดิน 3 แปลง (6.0-7.0)",
              ch1_4: "1-4 คัดเมล็ดพันธุ์จมน้ำและเพาะกล้า",
              ch1_5: "1-5 เลือกเวลาและจับคู่ระบบให้น้ำพืช",
              ch1_6: "1-6 สูตรปุ๋ยหมักและพันธมิตรจุลินทรีย์ดิน",
              ch1_7: "1-7 วินิจฉัยอาการพืชและจ่ายธาตุ N-P-K",
              ch1_8: "1-8 คลุมดิน ปลูกหญ้าแฝก และอนุรักษ์ดิน",
              ch1_9: "1-9 วางผังพืชหมุนเวียน 4 ตระกูลและปุ๋ยพืชสด",
              ch1_10: "1-10 เก็บเกี่ยว คัดเกรด และคลังเก็บเมล็ดพันธุ์"
            };
            const taskName = minigameNames[ent.reqMinigame] || ent.reqMinigame;
            this.showToastFeedback(`🔒 ประตูถูกผนึก! ต้องผ่านมินิเกม '${taskName}' ประจำด่านนี้ก่อน`, "danger");
            return;
          }
          if (isBoss) {
            // Data integrity sanitization: A minigame can only be completed if the room was actually discovered
            const roomMinigameMap = {
              holy_chapel: "ch1_1",
              drawbridge: "ch1_2",
              abandoned_village: "ch1_3",
              rodenia_chapel: "ch1_4",
              sewers: "ch1_5",
              buried_church: "ch1_6",
              white_cathedral: "ch1_7",
              canyon: "ch1_8",
              pilgrimage: "ch1_9",
              lunar_gallery: "ch1_10"
            };
            for (const [rId, mgKey] of Object.entries(roomMinigameMap)) {
              if (!this.roomsDiscovered || !this.roomsDiscovered[rId]) {
                if (this.minigamesCompleted) this.minigamesCompleted[mgKey] = false;
              }
            }

            const requiredMinigames = [
              { id: "ch1_1", name: "1-1 องค์ประกอบดิน (โถงธรณี)" },
              { id: "ch1_2", name: "1-2 เตรียมแปลงปลูก (สะพานชัก)" },
              { id: "ch1_3", name: "1-3 ปรับค่า pH ดิน (หมู่บ้านร้าง)" },
              { id: "ch1_4", name: "1-4 คัดเมล็ดและเพาะกล้า (เรือนเพาะ)" },
              { id: "ch1_5", name: "1-5 ระบบให้น้ำพืช (ร่องชลประทาน)" },
              { id: "ch1_6", name: "1-6 ปุ๋ยหมักและจุลินทรีย์ (ลานหมักดิน)" },
              { id: "ch1_7", name: "1-7 ธาตุอาหาร N-P-K (ศาลาธาตุอาหาร)" },
              { id: "ch1_8", name: "1-8 คลุมดินและอนุรักษ์ดิน (ผาชัน)" },
              { id: "ch1_9", name: "1-9 พืชหมุนเวียนและปุ๋ยพืชสด (ทางสลับแปลง)" },
              { id: "ch1_10", name: "1-10 เก็บเกี่ยวและคลังเมล็ด (ยุ้งฉางจันทรา)" }
            ];
            const missing = requiredMinigames.filter(m => !this.minigamesCompleted || !this.minigamesCompleted[m.id]);
            if (missing.length > 0) {
              this.sound.playWrong();
              const missingList = missing.map(m => m.name).join(", ");
              this.showToastFeedback(`🔒 มหาประตูบอสถูกสะกด! ต้องผ่านมินิเกมให้ครบทั้ง 10 ด่านก่อน (ยังขาดอีก ${missing.length} ด่าน: ${missingList})`, "danger");
              return;
            }
            this.sound.playCorrect();
            this.showToastFeedback("🌋 ก้าวข้ามมิติสู่แดนล่มสลาย... เผชิญหน้าปีศาจแห่งความไม่รู้!", "danger");
            this.loadRoom("boss_ruins", 140);
            return;
          }
          if (ent.targetRoom) {
            this.sound.playCoin();
            this.loadRoom(ent.targetRoom, ent.spawnX);
          }
        } else if (ent.id === "boss_ch2_flora") {
          this.startCh2BossPreview();
        } else if (ent.id === "boss_ch3_seasons") {
          this.startCh3BossPreview();
        } else if (ent.id === "boss_ch4_overlord") {
          this.startCh4BossPreview();
        } else if (ent.type === "boss" || ent.id === "boss_demon") {
          this.startBossConfrontation();
        } else if (ent.type && ent.type.startsWith("minigame_ch1_")) {
          const stageNum = parseInt(ent.type.replace("minigame_ch1_", ""), 10);
          const alreadyDone = !!(this.minigamesCompleted && this.minigamesCompleted[`ch1_${stageNum}`]);
          const doneTag = alreadyDone ? " (ผ่านแล้ว — ทบทวนซ้ำได้)" : "";
          const ch1KnowledgeCards = {
            1: {
              icon: "🧱",
              title: `1-1 องค์ประกอบของดินอุดมสมบูรณ์ (Soil Composition)${doneTag}`,
              category: "การเกษตรพื้นฐาน — โครงสร้างดิน",
              facts: [
                "1. ดินร่วนที่เหมาะแก่การปลูกพืชประกอบด้วย <b>ของแข็ง 50%</b> และ <b>ช่องว่าง 50%</b>",
                "2. สัดส่วนมาตรฐานคือ <b>แร่ธาตุ 45% : น้ำ 25% : อากาศ 25% : อินทรียวัตถุ 5%</b>",
                "3. <b>ช่องว่างอากาศ 25%</b> สำคัญมากต่อการหายใจของรากพืช หากน้ำท่วมขังจนไร้อากาศ รากจะขาดออกซิเจนและเน่าตาย",
                "4. แม้ <b>อินทรียวัตถุ (ฮิวมัส)</b> จะมีเพียง 5% แต่เป็นหัวใจที่ช่วยยึดเม็ดดินให้ร่วนซุย อุ้มน้ำ และปลดปล่อยธาตุอาหาร"
              ]
            },
            2: {
              icon: "🚜",
              title: `1-2 ขั้นตอนการเตรียมแปลงปลูก (Land Preparation)${doneTag}`,
              category: "การเกษตรพื้นฐาน — เตรียมแปลง",
              facts: [
                "1. <b>กำจัดวัชพืชและเศษซากโรค</b> ก่อนไถ เพื่อตัดแหล่งสะสมของแมลงศัตรูพืชและการแย่งธาตุอาหาร",
                "2. <b>ไถดะเปิดหน้าดินและตากดิน 7–14 วัน</b> ให้รังสีอัลตราไวโอเลตจากแดดฆ่าเชื้อรา ไข่แมลง และทำลายวงจรวัชพืช",
                "3. <b>ไถแปรย่อยดิน</b> ให้ก้อนดินแตกตัวละเอียด ร่วนซุย อากาศและน้ำซึมผ่านสะดวก",
                "4. <b>ใส่ปุ๋ยคอก/ปุ๋ยหมัก</b> คลุกเคล้าปรับโครงสร้างดิน แล้วจึง <b>ยกร่องและรางระบายน้ำ</b> ป้องกันน้ำท่วมขังราก"
              ]
            },
            3: {
              icon: "🧪",
              title: `1-3 การปรับค่าความเป็นกรด-ด่างของดิน (Soil pH)${doneTag}`,
              category: "การเกษตรพื้นฐาน — เคมีดิน",
              facts: [
                "1. พืชส่วนใหญ่ดูดซึมธาตุอาหารได้สมดุลที่สุดในช่วง <b>pH 6.0 – 7.0</b> (เป็นกรดอ่อนถึงเป็นกลาง)",
                "2. <b>ดินกรดจัด (pH &lt; 5.5)</b> แก้ได้โดยใส่ <b>ปูนขาว</b> (เพิ่ม pH เร็ว) หรือ <b>โดโลไมท์</b> (เพิ่ม pH พร้อมให้ธาตุ Ca และ Mg)",
                "3. <b>ดินด่างจัด (pH &gt; 7.5)</b> ทำให้พืชขาดธาตุเหล็ก/จุลธาตุ แก้ได้โดยเติม <b>กำมะถันผง (Sulfur)</b> เพื่อลดค่า pH",
                "4. <b>ปุ๋ยหมัก/อินทรียวัตถุ</b> ทำหน้าที่เป็นบัฟเฟอร์ (Buffer) ช่วยดึงดินที่เป็นกรดหรือด่างให้ขยับเข้าสู่ค่ากลาง (~6.5)"
              ]
            },
            4: {
              icon: "🌱",
              title: `1-4 การคัดเลือกเมล็ดพันธุ์และเพาะกล้า (Seed & Nursery)${doneTag}`,
              category: "การเกษตรพื้นฐาน — ขยายพันธุ์",
              facts: [
                "1. <b>การคัดเมล็ดด้วยการแช่น้ำ</b>: เมล็ดสมบูรณ์ที่มีเนื้อแป้งและคัพภะแข็งแรงจะ <b>จมน้ำ</b> ส่วนเมล็ดลีบ/ฝ่อจะลอยน้ำให้คัดทิ้ง",
                "2. ปัจจัยหลักในการงอกคือ <b>ความชื้น 60%–75%</b>, <b>อุณหภูมิ 25–30°C</b> และ <b>ออกซิเจน</b> เพียงพอ (ห้ามชุ่มแฉะจนรากเน่า)",
                "3. เมื่อต้นกล้างอกต้องได้รับ <b>แสงรำไรเพียงพอ</b> เพื่อสังเคราะห์แสง หากขาดแสงต้นกล้าจะยืดยาวผอมซีดเรียกว่า <b>Etiolation</b>"
              ]
            },
            5: {
              icon: "💧",
              title: `1-5 การให้น้ำพืชอย่างถูกวิธีและประหยัดน้ำ (Irrigation)${doneTag}`,
              category: "การเกษตรพื้นฐาน — จัดการน้ำ",
              facts: [
                "1. เวลาที่ดีที่สุดในการรดน้ำคือ <b>ช่วงเช้าตรู่ (06:00–08:00 น.)</b> เพราะอากาศเย็น น้ำระเหยน้อย และใบแห้งทันก่อนค่ำลดเสี่ยงเชื้อรา",
                "2. <b>ระบบน้ำหยด (Drip)</b> ประหยัดน้ำสูงสุด ส่งน้ำตรงโคนราก เหมาะกับไม้ผล มะเขือเทศ และพืชแถว",
                "3. <b>มินิสปริงเกลอร์ (Micro-Sprinkler)</b> พ่นฝอยครอบคลุมพื้นที่สม่ำเสมอ เหมาะกับผักกินใบที่มีรากตื้น",
                "4. <b>การขังน้ำ/ร่องน้ำ (Basin/Furrow)</b> ใช้กับพืชน้ำหรือนาข้าวที่ต้องการระดับน้ำหล่อเลี้ยงสม่ำเสมอ"
              ]
            },
            6: {
              icon: "🪱",
              title: `1-6 ปุ๋ยหมักชีวภาพและพันธมิตรสิ่งมีชีวิตในดิน (Compost & Soil Life)${doneTag}`,
              category: "การเกษตรพื้นฐาน — ดินมีชีวิต",
              facts: [
                "1. กองปุ๋ยหมักคุณภาพต้องการสมดุล <b>คาร์บอน (ใบไม้แห้ง/ฟาง) : ไนโตรเจน (เศษผักสด) : มูลสัตว์ : หัวเชื้อจุลินทรีย์ EM</b>",
                "2. <b>ห้ามใส่พลาสติก เศษแก้ว น้ำยาฟอกขาว หรือสารเคมี</b> ลงในกองปุ๋ยเพราะจะฆ่าจุลินทรีย์ย่อยสลายและปนเปื้อนดิน",
                "3. <b>ไส้เดือนดิน</b> ชอนไชย่อยเศษซากพืชและสร้างโพรงอากาศ (Aeration) พร้อมมูลไส้เดือนที่อุดมธาตุอาหาร",
                "4. <b>เชื้อราไมคอร์ไรซา (Mycorrhizae)</b> พึ่งพาอาศัยกับรากพืช ช่วยขยายพื้นที่ดูดซึมน้ำและฟอสฟอรัส (P)"
              ]
            },
            7: {
              icon: "🌿",
              title: `1-7 ธาตุอาหารหลัก N-P-K และอาการขาดธาตุ (Plant Nutrition)${doneTag}`,
              category: "การเกษตรพื้นฐาน — โภชนาการพืช",
              facts: [
                "1. <b>ไนโตรเจน (N)</b> สร้างโปรตีนและคลอโรฟิลล์ บำรุงใบและลำต้น หากขาด <b>ใบล่างจะเหลืองซีด</b> ก่อนใบบน",
                "2. <b>ฟอสฟอรัส (P)</b> สร้างพลังงาน ATP เร่งการเจริญของรากและการออกดอกติดผล หากขาด <b>ขอบใบล่างจะมีสีม่วงแดง</b> และรากแคระ",
                "3. <b>โพแทสเซียม (K)</b> ควบคุมปากใบและลำเลียงแป้ง/น้ำตาล ทำให้ผลดก รสชาติดี แข็งแรง หากขาด <b>ขอบใบแก่จะไหม้เกรียมเป็นสีน้ำตาล</b>"
              ]
            },
            8: {
              icon: "🌾",
              title: `1-8 การคลุมดินและอนุรักษ์หน้าดิน (Soil Conservation)${doneTag}`,
              category: "การเกษตรพื้นฐาน — อนุรักษ์ดิน",
              facts: [
                "1. <b>การคลุมดินด้วยฟาง/เศษพืช (Mulching)</b> ลดการระเหยของน้ำ รักษาอุณหภูมิดิน คุมวัชพืช และป้องกันเม็ดฝนกระแทกหน้าดิน",
                "2. <b>หญ้าแฝก (Vetiver Grass)</b> มีระบบรากฝอยหยั่งลึก 3–5 เมตร สานกันแน่นเป็นกำแพงมีชีวิตยึดเกาะดินและดักตะกอน",
                "3. บนพื้นที่ลาดชันต้องปลูก <b>ขวางแนวระดับ/ขั้นบันได + ฝายชะลอน้ำ</b> ห้ามไถพรวนขึ้นลงตามความชันและห้ามเผาซังทำลายหน้าดิน"
              ]
            },
            9: {
              icon: "🔄",
              title: `1-9 เกษตรหมุนเวียนและปุ๋ยพืชสด (Crop Rotation & Green Manure)${doneTag}`,
              category: "การเกษตรพื้นฐาน — ระบบปลูกพืช",
              facts: [
                "1. <b>การปลูกพืชหมุนเวียนต่างตระกูล</b> (เช่น ผักกินใบ → พืชผล/ธัญพืช → พืชตระกูลถั่ว → พืชหัว) ช่วยตัดวงจรโรคแมลงศัตรูพืชและลดการใช้ดินซ้ำซาก",
                "2. <b>พืชตระกูลถั่วและปอเทือง</b> มีแบคทีเรีย <b>ไรโซเบียม (Rhizobium)</b> ที่ปมราก คอยตรึงก๊าซไนโตรเจนจากอากาศมาเป็นปุ๋ย",
                "3. การ <b>ไถกลบปอเทือง/ถั่วช่วงออกดอก (Green Manure)</b> คือจังหวะที่พืชสะสมไนโตรเจนสูงสุดก่อนสร้างเมล็ด ทำให้ดินอุดมสมบูรณ์มาก"
              ]
            },
            10: {
              icon: "🧺",
              title: `1-10 การเก็บเกี่ยว คัดเกรด และคลังเมล็ดพันธุ์ (Harvest & Storage)${doneTag}`,
              category: "การเกษตรพื้นฐาน — หลังเก็บเกี่ยว",
              facts: [
                "1. เวลาที่เหมาะแก่การเก็บเกี่ยวพืชผักและผลผลิตคือ <b>ช่วงเช้าตรู่หลังน้ำค้างแห้ง</b> เพราะพืชเต่งน้ำ สดกรอบ และคลายความร้อนในแปลงน้อย",
                "2. ต้อง <b>คัดแยกผลผลิตที่ช้ำ มีแผล หรือเริ่มเน่า</b> ออกทันที เพราะผลเน่าปล่อยก๊าซเอทิลีนและสปอร์เชื้อราลามสู่ผลดีในลัง",
                "3. การเก็บรักษาเมล็ดพันธุ์ระยะยาวในคลังมาตรฐาน ต้องลด <b>ความชื้นเมล็ดเหลือ 4%–6%</b> และคุมอุณหภูมิห้องเย็น <b>-18°C</b>"
              ]
            }
          };
          const cardInfo = ch1KnowledgeCards[stageNum];
          if (cardInfo) {
            this.showKnowledgeCard({
              ...cardInfo,
              onStart: () => this.openCh1Minigame(stageNum)
            });
          }
        } else if (ent.type === "altar") {
          this.openAltarTrial(ent);
        } else if (ent.type === "item") {
          this.sound.playCoin();
          this.inventory.push({ id: ent.id, name: ent.name, icon: ent.icon, desc: ent.desc });
          this.spawnParticles(ent.x + 14 - this.cameraX, ent.y + 14, "#00f5d4");
          this.showNotification(`✨ ได้รับไอเทม: ${ent.name} (${ent.desc || ""})!`, "#00f5d4");
          this.entities = this.entities.filter(e => e !== ent);
        } else {
          this.openDialogue(ent.name, ent.dialogue, ent.icon);
        }
        break;
      }
    }
  }

  /* ===== TOAST FEEDBACK SYSTEM ===== */
  showToastFeedback(message, type = "success") {
    let toast = document.getElementById("ingame-feedback-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "ingame-feedback-toast";
      toast.className = "ingame-feedback-toast";
      document.body.appendChild(toast);
    }
    toast.className = `ingame-feedback-toast ${type}`;
    toast.innerText = message;
    toast.classList.remove("hidden");
    toast.style.opacity = "1";

    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => toast.classList.add("hidden"), 300);
    }, 2000);
  }

  /* ===== KNOWLEDGE CARD SYSTEM ===== */
  showKnowledgeCard(opts) {
    this.gameState = "MINIGAME";
    this.knowledgeCardCallback = opts.onStart || null;

    const modal = document.getElementById("modal-knowledge-card");
    if (!modal) return;

    const iconEl = document.getElementById("kc-icon");
    if (iconEl) iconEl.innerText = opts.icon || "📖";

    const titleEl = document.getElementById("kc-title");
    if (titleEl) titleEl.innerText = opts.title || "ความรู้ใหม่!";

    const catEl = document.getElementById("kc-category");
    if (catEl) catEl.innerText = opts.category || "เกษตรกรรม";

    const bodyEl = document.getElementById("kc-body");
    if (bodyEl) {
      bodyEl.innerHTML = (opts.facts || [])
        .map((fact) => `<div class="kc-fact">${fact}</div>`)
        .join("");
    }

    const btnOk = document.getElementById("btn-kc-ok");
    if (btnOk) {
      btnOk.innerText = opts.onStart ? "เข้าใจแล้ว! ✨ ไปเล่นมินิเกมกัน" : "เข้าใจแล้ว! ✨ ปิดหน้าต่าง";
    }

    modal.classList.remove("hidden");
    this.sound.playCoin();
  }

  /* ===== MINIGAME RESULT OVERLAY ===== */
  showMinigameResult(opts) {
    this.minigameResultCallback = opts.onContinue || null;
    const modal = document.getElementById("modal-minigame-result");
    if (!modal) return;

    const titleEl = document.getElementById("mr-title");
    if (titleEl) titleEl.innerText = opts.title || "🎉 สำเร็จ!";

    const subtitleEl = document.getElementById("mr-subtitle");
    if (subtitleEl) subtitleEl.innerText = opts.subtitle || "คุณผ่านมินิเกมแล้ว";

    const starsEl = document.getElementById("mr-stars");
    if (starsEl) {
      const starCount = opts.stars || 3;
      let starsHtml = "";
      for (let i = 1; i <= 3; i++) {
        if (i <= starCount) {
          starsHtml += `<span class="mr-star lit glow">⭐</span>`;
        } else {
          starsHtml += `<span class="mr-star dim">⭐</span>`;
        }
      }
      starsEl.innerHTML = starsHtml;
    }

    const knowEl = document.getElementById("mr-knowledge-text");
    if (knowEl) knowEl.innerText = opts.knowledgeText || "";

    modal.classList.remove("hidden");
    this.sound.playVictory();
  }

  /* ===== CHAPTER 1 UNIFIED INTERACTIVE MINIGAME SUITE (10 STAGES) ===== */
  getCh1MinigameCatalog() {
    return {
      1: {
        ribbon: "🧪 ด่าน 1-1 : องค์ประกอบดินอุดมสมบูรณ์ (Soil Composition)",
        subtitle: "ช่วยให้รากหายใจได้! ผสมดิน 100% ให้ของแข็งและช่องว่างแบ่งกันคนละครึ่ง น้ำกับอากาศต้องเท่ากัน และมีอินทรียวัตถุ 5%",
        successToast: "🧱 สำเร็จ! เข้าใจสมดุลองค์ประกอบดิน 45:25:25:5 แล้ว ประตูสู่ด่าน 1-2 เปิดออก!",
        knowledgeText: "ดินร่วนอุดมสมบูรณ์ประกอบด้วย ของแข็ง 50% (แร่ธาตุ 45% + อินทรียวัตถุ 5%) และช่องว่าง 50% (น้ำ 25% + อากาศ 25%) ช่วยให้รากพืชหายใจและดูดซึมธาตุอาหารได้เต็มที่!",
        initState: () => ({ mineral: 60, water: 15, air: 15, organic: 10 }),
        evaluate: (s) => {
          const sum = s.mineral + s.water + s.air + s.organic;
          const ok = sum === 100 && s.mineral === 45 && s.water === 25 && s.air === 25 && s.organic === 5;
          if (ok) {
            return { ok: true, tone: "ok", text: "✅ สมบูรณ์แบบ! รวม 100% (แร่ธาตุ 45% : น้ำ 25% : อากาศ 25% : อินทรียวัตถุ 5%)" };
          }
          const hint = sum !== 100 ? (sum > 100 ? `ลดลงอีก ${sum - 100}%` : `เติมอีก ${100 - sum}%`)
            : s.organic !== 5 ? "ตรวจปริมาณอินทรียวัตถุอีกครั้ง"
            : s.air + s.water < 50 ? "ดินแน่นเกินไป ลองเพิ่มช่องว่างให้ราก"
            : s.air + s.water > 50 ? "ช่องว่างมากไป ลองเพิ่มส่วนของแข็ง"
            : s.water > s.air ? "น้ำเบียดอากาศ รากอาจขาดออกซิเจน" : "น้ำยังน้อย ลองลดช่องอากาศแล้วเติมน้ำ";
          return {
            ok: false,
            tone: sum === 100 ? "warn" : "bad",
            text: `📊 รวม ${sum}% • ${hint}`
          };
        }
      },
      2: {
        ribbon: "🚜 ด่าน 1-2 : จัดลำดับ 5 ขั้นตอนเตรียมแปลงปลูก (Land Prep)",
        subtitle: "กดปุ่มเลื่อนขึ้น-ลง (▲ / ▼) เพื่อเรียงขั้นตอนการเตรียมแปลงปลูกตั้งแต่ก่อนไถจนถึงพร้อมปลูกให้ถูกต้องทั้ง 5 ขั้น",
        successToast: "🚜 สำเร็จ! เตรียมแปลงปลูกได้ถูกหลักเกษตรศาสตร์แล้ว ประตูสู่ด่าน 1-3 เปิดออก!",
        knowledgeText: "การเตรียมแปลงที่ถูกต้อง: 1) กำจัดวัชพืช → 2) ไถดะตากดิน 7–14 วันฆ่าเชื้อ/แมลง → 3) ไถแปรย่อยดิน → 4) ใส่ปุ๋ยคอกปรับโครงสร้าง → 5) ยกร่องระบายน้ำ!",
        initState: () => ({
          order: [2, 0, 4, 1, 3],
          steps: [
            { id: 0, icon: "🌿", label: "กำจัดวัชพืชและเศษซากพืชโรคในแปลง" },
            { id: 1, icon: "☀️", label: "ไถดะเปิดหน้าดิน ตากแดด 7–14 วัน ฆ่าเชื้อรา-ไข่แมลง" },
            { id: 2, icon: "⚙️", label: "ไถแปรย่อยดินให้ร่วนซุย ละเอียดสม่ำเสมอ" },
            { id: 3, icon: "💩", label: "ใส่ปุ๋ยคอก/ปุ๋ยหมัก คลุกเคล้าบำรุงอินทรียวัตถุ" },
            { id: 4, icon: "⛰️", label: "ยกร่องและทำรางระบายน้ำ ป้องกันน้ำท่วมขังราก" }
          ]
        }),
        evaluate: (s) => {
          const matches = s.order.filter((v, idx) => v === idx).length;
          const ok = matches === 5;
          return {
            ok,
            tone: ok ? "ok" : matches >= 3 ? "warn" : "bad",
            text: ok
              ? "✅ เรียงครบถูกต้องทั้ง 5 ขั้นตอน! แปลงพร้อมสำหรับการเพาะปลูกแล้ว"
              : `📋 จัดลำดับถูกต้องแล้ว ${matches}/5 ขั้น (นึกภาพจากหน้างาน: ถางหญ้า → ไถตากแดด → ย่อยดิน → ใส่ปุ๋ย → ยกร่อง)`
          };
        }
      },
      3: {
        ribbon: "🧪 ด่าน 1-3 : ห้องแล็บปรับค่า pH ดิน 3 แปลง (Soil pH Lab)",
        subtitle: "ปรับค่า pH ของดินทั้ง 3 แปลงให้เข้าสู่ช่วงเหมาะสม '6.0 – 7.0' ด้วยปูนขาว (+0.6), โดโลไมท์ (+0.3), กำมะถันผง (-0.5) และปุ๋ยหมักบัฟเฟอร์",
        successToast: "🧪 สำเร็จ! ฟื้นฟูค่า pH ดินทั้ง 3 แปลงสู่สมดุล 6.0–7.0 แล้ว ประตูสู่ด่าน 1-4 เปิดออก!",
        knowledgeText: "ค่า pH 6.0–7.0 ทำให้ธาตุอาหารละลายได้ดีที่สุด: ดินกรดแก้ด้วยปูนขาว/โดโลไมท์ ดินด่างแก้ด้วยกำมะถันผง ส่วนปุ๋ยหมักช่วยเป็นบัฟเฟอร์ปรับสมดุล!",
        initState: () => ({
          selectedPlot: 0,
          plots: [
            { name: "แปลง A (ดินกรดเปรี้ยว)", ph: 4.5, initial: 4.5 },
            { name: "แปลง B (ดินด่าง/ปูนสูง)", ph: 8.0, initial: 8.0 },
            { name: "แปลง C (ดินกรดอ่อน)", ph: 5.4, initial: 5.4 }
          ]
        }),
        evaluate: (s) => {
          const okPlots = s.plots.filter((p) => p.ph >= 6.0 && p.ph <= 7.0).length;
          const ok = okPlots === 3;
          const detail = s.plots.map((p) => `${p.name.split(" ")[1]}: ${p.ph.toFixed(1)}`).join(" | ");
          return {
            ok,
            tone: ok ? "ok" : okPlots > 0 ? "warn" : "bad",
            text: ok
              ? `✅ สมบูรณ์ทั้ง 3 แปลง! (${detail})`
              : `🧪 สมดุลแล้ว ${okPlots}/3 แปลง [${detail}] — เป้าหมายทุกแปลงคือ 6.0 – 7.0`
          };
        }
      },
      4: {
        ribbon: "🌱 ด่าน 1-4 : คัดเมล็ดพันธุ์จมน้ำและเพาะกล้า (Seed & Nursery)",
        subtitle: "1) คัดเก็บ 'เมล็ดสมบูรณ์ที่จมน้ำ' ครบ 3 เมล็ด (ห้ามเก็บเมล็ดลีบลอยน้ำ) และ 2) ตั้งค่าโรงเรือน: ความชื้น 60–75%, อุณหภูมิ 25–30°C, แสงรำไรพอเหมาะ",
        successToast: "🌱 สำเร็จ! คัดเมล็ดเต่งและเพาะกล้าแข็งแรงไร้โรคยืดตัวแล้ว ประตูสู่ด่าน 1-5 เปิดออก!",
        knowledgeText: "การแช่น้ำคัดเอาเมล็ดจมที่คัพภะสมบูรณ์ ช่วยให้อัตรางอกสูง และต้องคุมความชื้น 60–75% อุณหภูมิ 25–30°C พร้อมแสงรำไรเพียงพอเพื่อป้องกันอาการต้นยืด (Etiolation)!",
        initState: () => ({
          seeds: [
            { id: 0, label: "เมล็ด #1 (จมก้น)", sinks: true, picked: false },
            { id: 1, label: "เมล็ด #2 (ลอยผิว)", sinks: false, picked: false },
            { id: 2, label: "เมล็ด #3 (จมก้น)", sinks: true, picked: false },
            { id: 3, label: "เมล็ด #4 (ลอยผิว)", sinks: false, picked: false },
            { id: 4, label: "เมล็ด #5 (จมก้น)", sinks: true, picked: false },
            { id: 5, label: "เมล็ด #6 (ลอยผิว)", sinks: false, picked: false }
          ],
          moisture: 40,
          temp: 36,
          light: "dark"
        }),
        evaluate: (s) => {
          const goodPicked = s.seeds.filter((x) => x.picked && x.sinks).length;
          const badPicked = s.seeds.filter((x) => x.picked && !x.sinks).length;
          const seedOk = goodPicked === 3 && badPicked === 0;
          const moistOk = s.moisture >= 60 && s.moisture <= 75;
          const tempOk = s.temp >= 25 && s.temp <= 30;
          const lightOk = s.light === "filtered";
          const ok = seedOk && moistOk && tempOk && lightOk;
          let hint = "";
          if (badPicked > 0) hint = "❌ เผลอเก็บเมล็ดลอยน้ำ (ลีบ/ฝ่อ) มาด้วย!";
          else if (!seedOk) hint = `เลือกเมล็ดจมอีก ${3 - goodPicked} เมล็ด`;
          else if (!moistOk) hint = "ปรับความชื้นให้อยู่ในช่วง 60–75%";
          else if (!tempOk) hint = "ปรับอุณหภูมิให้อยู่ในช่วง 25–30°C";
          else if (!lightOk) hint = "เลือก 'แสงรำไรพอเหมาะ' เพื่อกันต้นยืด (Etiolation)";
          return {
            ok,
            tone: ok ? "ok" : badPicked > 0 ? "bad" : "warn",
            text: ok
              ? "✅ ยอดเยี่ยม! เมล็ดจม 3/3 + ความชื้น " + s.moisture + "% + อุณหภูมิ " + s.temp + "°C + แสงรำไรพอเหมาะ"
              : `🌱 เมล็ดจม ${goodPicked}/3 (เมล็ดลอย ${badPicked}) | ชื้น ${s.moisture}% | ${s.temp}°C — ${hint}`
          };
        }
      },
      5: {
        ribbon: "💧 ด่าน 1-5 : เวลาและระบบให้น้ำพืช (Smart Irrigation)",
        subtitle: "1) เลือกช่วงเวลารดน้ำที่ลดการระเหยและกันเชื้อราได้ดีที่สุด และ 2) ติดตั้งระบบให้น้ำให้เหมาะกับแปลงปลูกทั้ง 3 ชนิด",
        successToast: "💧 สำเร็จ! วางระบบให้น้ำประหยัดและเหมาะกับพืชทั้ง 3 แปลงแล้ว ประตูสู่ด่าน 1-6 เปิดออก!",
        knowledgeText: "การรดน้ำเช้าตรู่ (06:00–08:00 น.) ลดการระเหยและลดเสี่ยงเชื้อราตอนค่ำ โดยน้ำหยดเหมาะกับไม้ผล/มะเขือเทศ สปริงเกลอร์เหมาะกับผักใบ และการขังร่องน้ำเหมาะกับนาข้าว!",
        initState: () => ({
          time: "noon",
          plots: [
            { name: "🍅 แปลงมะเขือเทศ & ไม้ผลแถว", expected: "drip", value: "" },
            { name: "🥬 แปลงผักกาด & คะน้า (ผักใบ)", expected: "sprinkler", value: "" },
            { name: "🌾 แปลงนาข้าว (ต้องการน้ำขัง)", expected: "basin", value: "" }
          ]
        }),
        evaluate: (s) => {
          const timeOk = s.time === "morning";
          const matched = s.plots.filter((p) => p.value === p.expected).length;
          const ok = timeOk && matched === 3;
          return {
            ok,
            tone: ok ? "ok" : timeOk || matched > 0 ? "warn" : "bad",
            text: ok
              ? "✅ สมบูรณ์! รดน้ำเช้าตรู่ (06:00–08:00 น.) และจับคู่ระบบน้ำครบทั้ง 3 แปลง"
              : `💧 เวลา: ${timeOk ? "เช้าตรู่ ✓" : "ยังไม่เหมาะสม"} | ระบบน้ำถูก ${matched}/3 แปลง`
          };
        }
      },
      6: {
        ribbon: "🪱 ด่าน 1-6 : ปุ๋ยหมักและจุลินทรีย์ดิน (Compost & Soil Life)",
        subtitle: "1) เลือกวัตถุดิบทำปุ๋ยหมักที่ถูกต้องครบ 4 อย่าง (หลีกเลี่ยงขยะปนเปื้อน) และ 2) จับคู่บทบาทของสิ่งมีชีวิตช่วยบำรุงดิน",
        successToast: "🪱 สำเร็จ! กองปุ๋ยหมักสมบูรณ์และพันธมิตรดินทำงานเต็มที่ ประตูสู่ด่าน 1-7 เปิดออก!",
        knowledgeText: "ปุ๋ยหมักคุณภาพต้องการคาร์บอน (ใบไม้แห้ง) + ไนโตรเจน (เศษผักสด) + มูลสัตว์ + หัวเชื้อ EM ขณะที่ไส้เดือนช่วยพรวนดินเพิ่มอากาศ และไมคอร์ไรซาช่วยดูดฟอสฟอรัส (P)!",
        initState: () => ({
          items: [
            { id: "dry", label: "🍂 ใบไม้แห้ง/ฟาง (คาร์บอน C)", good: true, selected: false },
            { id: "green", label: "🥬 เศษผักผลไม้สด (ไนโตรเจน N)", good: true, selected: false },
            { id: "plastic", label: "🛍️ ถุงพลาสติก & โฟม", good: false, selected: false },
            { id: "manure", label: "🐄 มูลสัตว์แห้ง (ธาตุอาหาร)", good: true, selected: false },
            { id: "bleach", label: "🧴 น้ำยาฟอกขาว/โซดาไฟ", good: false, selected: false },
            { id: "em", label: "🦠 หัวเชื้อจุลินทรีย์ EM", good: true, selected: false }
          ],
          wormRole: "",
          mycoRole: ""
        }),
        evaluate: (s) => {
          const goodCount = s.items.filter((i) => i.good && i.selected).length;
          const badCount = s.items.filter((i) => !i.good && i.selected).length;
          const rolesOk = s.wormRole === "aeration" && s.mycoRole === "phosphorus";
          const ok = goodCount === 4 && badCount === 0 && rolesOk;
          return {
            ok,
            tone: badCount > 0 ? "bad" : ok ? "ok" : "warn",
            text: ok
              ? "✅ เยี่ยมยอด! สูตรปุ๋ยหมักครบ 4 ส่วนไร้สารปนเปื้อน + เข้าใจหน้าที่ไส้เดือน & ไมคอร์ไรซา"
              : badCount > 0
              ? `❌ มีวัตถุดิบปนเปื้อนในกองปุ๋ย (${badCount} ชิ้น) รีบนำพลาสติก/น้ำยาเคมีออก!`
              : `🪱 วัตถุดิบปุ๋ยหมัก ${goodCount}/4 | บทบาทสิ่งมีชีวิต: ${rolesOk ? "ถูกต้อง ✓" : "ยังไม่ครบ"}`
          };
        }
      },
      7: {
        ribbon: "🌿 ด่าน 1-7 : วินิจฉัยอาการขาดธาตุอาหารหลัก N-P-K",
        subtitle: "สังเกตอาการผิดปกติบนพืชตัวอย่างทั้ง 3 ต้น แล้วจ่ายธาตุอาหารหลัก (N, P หรือ K) ให้ตรงกับอาการและระยะเติบโต",
        successToast: "🌿 สำเร็จ! วินิจฉัยและรักษาอาการขาดธาตุ N-P-K ได้ตรงจุด ประตูสู่ด่าน 1-8 เปิดออก!",
        knowledgeText: "จำง่ายๆ: N (ไนโตรเจน) บำรุงใบ/ลำต้น (ขาด→ใบล่างเหลือง) | P (ฟอสฟอรัส) เร่งราก/ดอก (ขาด→ขอบใบม่วง) | K (โพแทสเซียม) สะสมแป้ง/ผลดก (ขาด→ขอบใบแก่ไหม้)!",
        initState: () => ({
          cases: [
            { title: "ต้นที่ 1: ใบล่างเหลืองซีด ลำต้นแคระ (ระยะสร้างใบ)", expected: "N", chosen: "" },
            { title: "ต้นที่ 2: ขอบใบล่างม่วงแดง รากสั้น ดอกร่วง (ระยะราก/ดอก)", expected: "P", chosen: "" },
            { title: "ต้นที่ 3: ขอบใบแก่ไหม้สีน้ำตาล เมล็ดลีบ (ระยะลงเมล็ด)", expected: "K", chosen: "" }
          ]
        }),
        evaluate: (s) => {
          const correct = s.cases.filter((c) => c.chosen === c.expected).length;
          const ok = correct === 3;
          return {
            ok,
            tone: ok ? "ok" : correct > 0 ? "warn" : "bad",
            text: ok
              ? "✅ วินิจฉัยแม่นยำ 3/3 ต้น! พืชทุกต้นฟื้นตัวเขียวสมบูรณ์"
              : `🔬 จ่ายธาตุอาหารตรงจุดแล้ว ${correct}/3 ต้น (เลือก N, P หรือ K ให้แต่ละต้น)`
          };
        }
      },
      8: {
        ribbon: "🌾 ด่าน 1-8 : คลุมดิน หญ้าแฝก และอนุรักษ์หน้าดิน",
        subtitle: "เปิดใช้ '3 มาตรการอนุรักษ์ดินและน้ำ' เพื่อหยุดการพังทลายบนพื้นที่ลาดชัน และปิดพฤติกรรมทำลายหน้าดินให้หมด!",
        successToast: "🌾 สำเร็จ! หน้าดินปลอดภัยจากพายุฝนและแดดจัดแล้ว ประตูสู่ด่าน 1-9 เปิดออก!",
        knowledgeText: "การคลุมฟางช่วยรักษาความชื้นและกันฝนกระแทก หญ้าแฝกมีรากลึก 3–5 ม. ยึดดินเป็นกำแพงมีชีวิต และขั้นบันได/ฝายชะลอน้ำช่วยดักตะกอน ส่วนการเผาตอซังและไถขึ้นลงลาดชันเร่งดินถล่ม!",
        initState: () => ({
          measures: [
            { id: "mulch", label: "🌾 คลุมดินด้วยฟาง/เศษพืช (Mulching)", good: true, active: false },
            { id: "burn", label: "🔥 เผาตอซังให้แปลงโล่งเตียน", good: false, active: true },
            { id: "vetiver", label: "🌱 ปลูกแนวหญ้าแฝก (รากลึก 3–5 ม.)", good: true, active: false },
            { id: "vplow", label: "🚜 ไถพรวนขึ้น–ลงตามแนวความลาดชัน", good: false, active: false },
            { id: "terrace", label: "⛰️ ทำขั้นบันไดขวางลาด & ฝายชะลอน้ำ", good: true, active: false }
          ]
        }),
        evaluate: (s) => {
          const goodOn = s.measures.filter((m) => m.good && m.active).length;
          const badOn = s.measures.filter((m) => !m.good && m.active).length;
          const ok = goodOn === 3 && badOn === 0;
          return {
            ok,
            tone: badOn > 0 ? "bad" : ok ? "ok" : "warn",
            text: ok
              ? "✅ ป้องกันหน้าดินสำเร็จ! น้ำไหลใสสะอาดและรากหญ้าแฝกยึดชั้นดินแน่นหนา"
              : badOn > 0
              ? `⚠️ ปิดวิธีทำลายดินที่เปิดอยู่ ${badOn} อย่าง (ห้ามเผาซัง / ห้ามไถตามแนวลาดชัน!)`
              : `🌾 เปิดมาตรการอนุรักษ์แล้ว ${goodOn}/3 อย่าง`
          };
        }
      },
      9: {
        ribbon: "🔄 ด่าน 1-9 : ผังพืชหมุนเวียน 4 ตระกูลและปุ๋ยพืชสด",
        subtitle: "จัดผังปลูก 4 ฤดูให้ครบ '4 ตระกูลพืชไม่ซ้ำกัน' เพื่อตัดวงจรศัตรูพืช และเลือกจังหวะไถกลบปุ๋ยพืชสด (ปอเทือง/ถั่ว) ให้ได้ไนโตรเจนสูงสุด",
        successToast: "🔄 สำเร็จ! ระบบปลูกพืชหมุนเวียนและไรโซเบียมตรึงไนโตรเจนสมบูรณ์แล้ว ประตูสู่ด่าน 1-10 เปิดออก!",
        knowledgeText: "การปลูกพืชหมุนเวียน 4 ตระกูล (ใบ → ผล/ธัญพืช → ตระกูลถั่ว → หัว/ราก) ตัดวงจรโรคแมลง และการไถกลบปอเทือง/ถั่ว 'ช่วงออกดอกเต็มที่' ให้ไนโตรเจนจากปมรากไรโซเบียมสูงสุด!",
        initState: () => ({
          families: [
            { id: "leaf", label: "🥬 ผักกินใบ (คะน้า/กะหล่ำ)" },
            { id: "fruit", label: "🌽 พืชผล/ธัญพืช (ข้าวโพด/มะเขือเทศ)" },
            { id: "legume", label: "🫘 พืชตระกูลถั่ว (ปอเทือง/ถั่วเขียว)" },
            { id: "root", label: "🥕 พืชหัว/ราก (มันเทศ/แครอท)" }
          ],
          seasons: ["leaf", "leaf", "fruit", "root"],
          plowTiming: "late"
        }),
        evaluate: (s) => {
          const uniqueCount = new Set(s.seasons).size;
          const plowOk = s.plowTiming === "flowering";
          const ok = uniqueCount === 4 && plowOk;
          return {
            ok,
            tone: ok ? "ok" : uniqueCount >= 3 || plowOk ? "warn" : "bad",
            text: ok
              ? "✅ ผัง 4 ฤดูครบ 4 ตระกูลไม่ซ้ำ + ไถกลบช่วงออกดอกเต็มที่ (ไรโซเบียมตรึง N สูงสุด)!"
              : `🔄 ใช้ครบแล้ว ${uniqueCount}/4 ตระกูล${uniqueCount < 4 ? " (ห้ามซ้ำตระกูล!)" : ""} | ไถกลบ: ${plowOk ? "ช่วงออกดอก ✓" : "เลือก 'ช่วงออกดอกเต็มที่'"}`
          };
        }
      },
      10: {
        ribbon: "🧺 ด่าน 1-10 : เก็บเกี่ยว คัดเกรด และคลังเมล็ดพันธุ์",
        subtitle: "1) เลือกเวลาเก็บเกี่ยวที่สดที่สุด 2) กดคัดแยกเก็บผลดี 4 ลัง / คัดผลเน่าช้ำ 2 ลังทิ้ง และ 3) ตั้งค่าคลังเมล็ดพันธุ์ (-18°C, ความชื้น 4–6%)",
        successToast: "🧺 สำเร็จครบทั้ง 10 ด่านพื้นฐานการเกษตร! มหาประตูสู่แดนบอสแห่งบทที่ 1 เปิดออกแล้ว!",
        knowledgeText: "เก็บเกี่ยวช่วงเช้าตรู่หลังน้ำค้างแห้งช่วยให้ผลผลิตสด คัดผลเน่าช้ำออกเพื่อป้องกันสปอร์เชื้อราลาม และเก็บรักษาเมล็ดพันธุ์ระยะยาวที่อุณหภูมิ -18°C ความชื้น 4%–6%!",
        initState: () => ({
          harvestTime: "afternoon",
          crates: [
            { id: 0, icon: "🌽", label: "ข้าวโพดเกรด A (เต่งสมบูรณ์)", good: true, action: null },
            { id: 1, icon: "🤢", label: "มะเขือเทศช้ำมีเชื้อรา", good: false, action: null },
            { id: 2, icon: "🍅", label: "มะเขือเทศสดผิวตึง", good: true, action: null },
            { id: 3, icon: "🥭", label: "มะม่วงแก่จัดไร้ตำหนิ", good: true, action: null },
            { id: 4, icon: "🦠", label: "เมล็ดพันธุ์ขึ้นราชื้นแฉะ", good: false, action: null },
            { id: 5, icon: "🌾", label: "รวงข้าวสีทองแห้งสนิท", good: true, action: null }
          ],
          vaultTemp: -6,
          vaultMoist: 12
        }),
        evaluate: (s) => {
          const timeOk = s.harvestTime === "morning";
          const allGraded = s.crates.every((c) => (c.good ? c.action === "keep" : c.action === "discard"));
          const rightCount = s.crates.filter((c) => (c.good ? c.action === "keep" : c.action === "discard")).length;
          const tempOk = s.vaultTemp === -18;
          const moistOk = s.vaultMoist >= 4 && s.vaultMoist <= 6;
          const ok = timeOk && allGraded && tempOk && moistOk;
          return {
            ok,
            tone: ok ? "ok" : rightCount >= 4 && (timeOk || tempOk) ? "warn" : "bad",
            text: ok
              ? "✅ สมบูรณ์! เก็บเช้าตรู่ + คัดเกรด 6/6 + คลังเมล็ด (-18°C, ชื้น " + s.vaultMoist + "%)"
              : `🧺 เวลา: ${timeOk ? "เช้า ✓" : "เลือกเช้าตรู่"} | คัดเกรด ${rightCount}/6 | คลัง: ${s.vaultTemp}°C, ชื้น ${s.vaultMoist}% (เป้า -18°C / 4–6%)`
          };
        }
      }
    };
  }

  openCh1Minigame(stageNum) {
    const catalog = this.getCh1MinigameCatalog();
    const spec = catalog[stageNum];
    if (!spec) return;

    this.stopCh1MinigameLoop();
    this.gameState = "MINIGAME";
    this.ch1Mg = {
      active: true,
      stageNum,
      spec,
      tick: 0,
      animFrame: null,
      state: spec.initState()
    };

    const titleEl = document.getElementById("ch1-mg-ribbon-title");
    if (titleEl) titleEl.innerText = spec.ribbon;
    const subEl = document.getElementById("ch1-mg-subtitle");
    if (subEl) subEl.innerText = spec.subtitle;

    this.renderCh1MinigameWorkspace();
    this.updateCh1MinigameStatus();

    const modal = document.getElementById("modal-ch1-minigame");
    if (modal) modal.classList.remove("hidden");
    this.startCh1MinigameLoop();
  }

  closeCh1Minigame() {
    this.stopCh1MinigameLoop();
    if (this.ch1Mg) this.ch1Mg.active = false;
    const modal = document.getElementById("modal-ch1-minigame");
    if (modal) modal.classList.add("hidden");
    this.gameState = "PLAYING";
    if (this.sound) this.sound.playCoin();
    this.showToastFeedback("ออกจากมินิเกมประจำด่านแล้ว", "info");
  }

  startCh1MinigameLoop() {
    this.stopCh1MinigameLoop();
    const step = () => {
      if (!this.ch1Mg || !this.ch1Mg.active) return;
      this.ch1Mg.tick = (this.ch1Mg.tick || 0) + 1;
      this.drawCh1MinigameCanvas();
      this.ch1Mg.animFrame = requestAnimationFrame(step);
    };
    this.ch1Mg.animFrame = requestAnimationFrame(step);
  }

  stopCh1MinigameLoop() {
    if (this.ch1Mg && this.ch1Mg.animFrame) {
      cancelAnimationFrame(this.ch1Mg.animFrame);
      this.ch1Mg.animFrame = null;
    }
  }

  updateCh1MinigameStatus() {
    if (!this.ch1Mg || !this.ch1Mg.spec) return { ok: false };
    const res = this.ch1Mg.spec.evaluate(this.ch1Mg.state);
    const bar = document.getElementById("ch1-mg-live-status");
    if (bar) {
      bar.className = `ch1-mg-status-bar ${res.tone || ""}`;
      bar.innerText = res.text;
    }
    return res;
  }

  updateCh1HudQuest() {
    const hudQuest = document.getElementById("hud-quest-text");
    const room = this.WORLD_MAP && this.WORLD_MAP[this.currentRoomId];
    if (!hudQuest || !room || room.chapter !== 1) return;
    const reqs = ["ch1_1", "ch1_2", "ch1_3", "ch1_4", "ch1_5", "ch1_6", "ch1_7", "ch1_8", "ch1_9", "ch1_10"];
    const doneCount = reqs.filter((k) => this.minigamesCompleted && this.minigamesCompleted[k]).length;
    hudQuest.innerText = `บทที่ 1 (เกาะการเกษตร) : ${this.currentRoomId === "boss_ruins" ? "สนามบอส" : `ด่าน ${room.stageNum || 1}/10`} — ${room.shortNameTh || room.nameTh} (${doneCount}/10 ผนึก)`;
  }

  renderCh1MinigameWorkspace() {
    const ws = document.getElementById("ch1-mg-workspace");
    if (!ws || !this.ch1Mg) return;
    const n = this.ch1Mg.stageNum;
    const s = this.ch1Mg.state;
    const rerender = () => {
      this.renderCh1MinigameWorkspace();
      this.updateCh1MinigameStatus();
    };

    if (n === 1) {
      const comps = [
        { key: "mineral", icon: "🪨", name: "แร่ธาตุ", color: "#d97706" },
        { key: "water", icon: "💧", name: "น้ำในดิน", color: "#38bdf8" },
        { key: "air", icon: "💨", name: "อากาศ", color: "#a7f3d0" },
        { key: "organic", icon: "🍂", name: "อินทรียวัตถุ", color: "#a16207" }
      ];
      ws.innerHTML = `<div class="ch1-mg-grid-4">${comps.map((c) => `
        <div class="ch1-mg-card">
          <div class="ch1-mg-card-title">${c.icon} ${c.name}</div>
          <div class="ch1-mg-card-val" style="color:${c.color}">${s[c.key]}%</div>
          <div class="ch1-mg-btn-row">
            <button class="ch1-mg-btn" data-comp="${c.key}" data-delta="-5">-5%</button>
            <button class="ch1-mg-btn" data-comp="${c.key}" data-delta="5">+5%</button>
          </div>
        </div>`).join("")}</div>`;
      ws.querySelectorAll("[data-comp]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const k = btn.dataset.comp;
          const d = parseInt(btn.dataset.delta, 10);
          s[k] = Math.max(0, Math.min(100, s[k] + d));
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
    } else if (n === 2) {
      ws.innerHTML = s.order.map((stepIdx, pos) => {
        const item = s.steps[stepIdx];
        const isCorrect = stepIdx === pos;
        return `<div class="ch1-mg-step-row" style="border-color:${isCorrect ? "#10b981" : "#2b4268"}">
          <span class="ch1-mg-step-badge">ขั้นที่ ${pos + 1}</span>
          <span class="ch1-mg-step-text">${item.icon} ${item.label}</span>
          <button class="ch1-mg-btn" style="flex:0 0 42px" data-move="${pos}" data-dir="-1" ${pos === 0 ? "disabled" : ""}>▲</button>
          <button class="ch1-mg-btn" style="flex:0 0 42px" data-move="${pos}" data-dir="1" ${pos === 4 ? "disabled" : ""}>▼</button>
        </div>`;
      }).join("");
      ws.querySelectorAll("[data-move]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const p = parseInt(btn.dataset.move, 10);
          const dir = parseInt(btn.dataset.dir, 10);
          const target = p + dir;
          if (target < 0 || target >= s.order.length) return;
          const tmp = s.order[p];
          s.order[p] = s.order[target];
          s.order[target] = tmp;
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
    } else if (n === 3) {
      const sel = s.plots[s.selectedPlot];
      ws.innerHTML = `
        <div class="ch1-mg-grid-3">${s.plots.map((p, idx) => {
          const ok = p.ph >= 6.0 && p.ph <= 7.0;
          return `<div class="ch1-mg-card ${s.selectedPlot === idx ? "selected" : ok ? "ok" : ""}" data-select-plot="${idx}" style="cursor:pointer">
            <div class="ch1-mg-card-title">${p.name}</div>
            <div class="ch1-mg-card-val" style="color:${ok ? "#34d399" : "#fbbf24"}">pH ${p.ph.toFixed(1)}</div>
            <div class="ch1-mg-card-sub">${s.selectedPlot === idx ? "กำลังเลือกปรับปรุง" : "คลิกเพื่อเลือกแปลงนี้"}</div>
          </div>`;
        }).join("")}</div>
        <div class="ch1-mg-btn-row">
          <button class="ch1-mg-btn" data-ph-act="lime">🪨 ปูนขาว (+0.6)</button>
          <button class="ch1-mg-btn" data-ph-act="dolomite">⚪ โดโลไมท์ (+0.3)</button>
          <button class="ch1-mg-btn" data-ph-act="sulfur">💛 กำมะถันผง (-0.5)</button>
          <button class="ch1-mg-btn" data-ph-act="compost">🍂 ปุ๋ยหมักบัฟเฟอร์ (±0.2 สู่ 6.5)</button>
          <button class="ch1-mg-btn" data-ph-act="reset" style="flex:0 0 90px">↺ รีเซ็ต</button>
        </div>`;
      ws.querySelectorAll("[data-select-plot]").forEach((card) => {
        card.addEventListener("click", () => {
          s.selectedPlot = parseInt(card.dataset.selectPlot, 10);
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
      ws.querySelectorAll("[data-ph-act]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const act = btn.dataset.phAct;
          if (act === "lime") sel.ph = +(sel.ph + 0.6).toFixed(1);
          else if (act === "dolomite") sel.ph = +(sel.ph + 0.3).toFixed(1);
          else if (act === "sulfur") sel.ph = +(sel.ph - 0.5).toFixed(1);
          else if (act === "compost") {
            const diff = 6.5 - sel.ph;
            sel.ph = +(sel.ph + (Math.abs(diff) <= 0.2 ? diff : Math.sign(diff) * 0.2)).toFixed(1);
          } else if (act === "reset") {
            s.plots.forEach((p) => (p.ph = p.initial));
          }
          sel.ph = Math.max(3.0, Math.min(10.0, sel.ph));
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
    } else if (n === 4) {
      ws.innerHTML = `<div class="ch1-mg-grid-2">
        <div class="ch1-mg-card">
          <div class="ch1-mg-card-title">1️⃣ บีกเกอร์คัดเมล็ด (คลิกเก็บ 3 เมล็ดที่จมก้น)</div>
          <div class="ch1-mg-grid-2">${s.seeds.map((sd) => `
            <button class="ch1-mg-btn ${sd.picked ? (sd.sinks ? "active" : "danger-active") : ""}" data-seed-id="${sd.id}">
              ${sd.sinks ? "🌰" : "🫧"} ${sd.label} ${sd.picked ? "✓" : ""}
            </button>`).join("")}</div>
        </div>
        <div class="ch1-mg-card">
          <div class="ch1-mg-card-title">2️⃣ สภาพแวดล้อมถาดเพาะกล้า</div>
          <div class="ch1-mg-btn-row" style="align-items:center">
            <span class="ch1-mg-card-sub" style="flex:1">💧 ความชื้น (60–75%): <b>${s.moisture}%</b></span>
            <button class="ch1-mg-btn" style="flex:0 0 42px" data-m="-5">-5</button>
            <button class="ch1-mg-btn" style="flex:0 0 42px" data-m="5">+5</button>
          </div>
          <div class="ch1-mg-btn-row" style="align-items:center">
            <span class="ch1-mg-card-sub" style="flex:1">🌡️ อุณหภูมิ (25–30°C): <b>${s.temp}°C</b></span>
            <button class="ch1-mg-btn" style="flex:0 0 42px" data-t="-2">-2</button>
            <button class="ch1-mg-btn" style="flex:0 0 42px" data-t="2">+2</button>
          </div>
          <div class="ch1-mg-btn-row">
            <button class="ch1-mg-btn ${s.light === "dark" ? "active" : ""}" data-light="dark">🌑 มืดทึบ</button>
            <button class="ch1-mg-btn ${s.light === "filtered" ? "active" : ""}" data-light="filtered">🌤️ แสงรำไรพอเหมาะ</button>
            <button class="ch1-mg-btn ${s.light === "glare" ? "active" : ""}" data-light="glare">☀️ แดดจ้าเผา</button>
          </div>
        </div>
      </div>`;
      ws.querySelectorAll("[data-seed-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const sd = s.seeds[parseInt(btn.dataset.seedId, 10)];
          sd.picked = !sd.picked;
          if (this.sound) sd.sinks ? this.sound.playCoin() : this.sound.playWrong();
          rerender();
        });
      });
      ws.querySelectorAll("[data-m]").forEach((btn) => {
        btn.addEventListener("click", () => {
          s.moisture = Math.max(10, Math.min(95, s.moisture + parseInt(btn.dataset.m, 10)));
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
      ws.querySelectorAll("[data-t]").forEach((btn) => {
        btn.addEventListener("click", () => {
          s.temp = Math.max(15, Math.min(42, s.temp + parseInt(btn.dataset.t, 10)));
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
      ws.querySelectorAll("[data-light]").forEach((btn) => {
        btn.addEventListener("click", () => {
          s.light = btn.dataset.light;
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
    } else if (n === 5) {
      const times = [
        { id: "morning", label: "🌅 เช้าตรู่ (06:00–08:00)" },
        { id: "noon", label: "☀️ เที่ยงวัน (12:00–14:00)" },
        { id: "night", label: "🌙 ดึกค้างคืน (22:00–00:00)" }
      ];
      const sysOpts = [
        { id: "drip", label: "💧 น้ำหยด (Drip)" },
        { id: "sprinkler", label: "🌦️ มินิสปริงเกลอร์" },
        { id: "basin", label: "🌊 ขังน้ำ/ร่องน้ำ" }
      ];
      ws.innerHTML = `
        <div class="ch1-mg-card">
          <div class="ch1-mg-card-title">⏰ ขั้นที่ 1 : ช่วงเวลารดน้ำที่ลดการระเหยและเชื้อราได้ดีที่สุด</div>
          <div class="ch1-mg-btn-row">${times.map((t) => `
            <button class="ch1-mg-btn ${s.time === t.id ? "active" : ""}" data-time="${t.id}">${t.label}</button>`).join("")}</div>
        </div>
        <div class="ch1-mg-grid-3">${s.plots.map((p, idx) => `
          <div class="ch1-mg-card ${p.value === p.expected ? "ok" : ""}">
            <div class="ch1-mg-card-title">${p.name}</div>
            ${sysOpts.map((opt) => `
              <button class="ch1-mg-btn ${p.value === opt.id ? "active" : ""}" data-plot="${idx}" data-sys="${opt.id}">${opt.label}</button>`).join("")}
          </div>`).join("")}</div>`;
      ws.querySelectorAll("[data-time]").forEach((btn) => {
        btn.addEventListener("click", () => {
          s.time = btn.dataset.time;
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
      ws.querySelectorAll("[data-plot]").forEach((btn) => {
        btn.addEventListener("click", () => {
          s.plots[parseInt(btn.dataset.plot, 10)].value = btn.dataset.sys;
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
    } else if (n === 6) {
      ws.innerHTML = `
        <div class="ch1-mg-grid-3">${s.items.map((it) => `
          <button class="ch1-mg-btn ${it.selected ? (it.good ? "active" : "danger-active") : ""}" data-compost="${it.id}">
            ${it.label} ${it.selected ? "✓" : ""}
          </button>`).join("")}</div>
        <div class="ch1-mg-grid-2">
          <div class="ch1-mg-card ${s.wormRole === "aeration" ? "ok" : ""}">
            <div class="ch1-mg-card-title">🪱 บทบาทหลักของ 'ไส้เดือนดิน'</div>
            <div class="ch1-mg-btn-row">
              <button class="ch1-mg-btn ${s.wormRole === "aeration" ? "active" : ""}" data-worm="aeration">พรวนดินสร้างโพรงอากาศ</button>
              <button class="ch1-mg-btn ${s.wormRole === "eatroot" ? "active" : ""}" data-worm="eatroot">กัดกินรากแก้วพืช</button>
            </div>
          </div>
          <div class="ch1-mg-card ${s.mycoRole === "phosphorus" ? "ok" : ""}">
            <div class="ch1-mg-card-title">🍄 บทบาทของ 'เชื้อราไมคอร์ไรซา'</div>
            <div class="ch1-mg-btn-row">
              <button class="ch1-mg-btn ${s.mycoRole === "phosphorus" ? "active" : ""}" data-myco="phosphorus">ช่วยรากดูดฟอสฟอรัส (P) & น้ำ</button>
              <button class="ch1-mg-btn ${s.mycoRole === "rot" ? "active" : ""}" data-myco="rot">ทำให้โคนเน่าตาย</button>
            </div>
          </div>
        </div>`;
      ws.querySelectorAll("[data-compost]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = s.items.find((x) => x.id === btn.dataset.compost);
          if (item) {
            item.selected = !item.selected;
            if (this.sound) item.good ? this.sound.playCoin() : this.sound.playWrong();
            rerender();
          }
        });
      });
      ws.querySelectorAll("[data-worm]").forEach((btn) => {
        btn.addEventListener("click", () => {
          s.wormRole = btn.dataset.worm;
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
      ws.querySelectorAll("[data-myco]").forEach((btn) => {
        btn.addEventListener("click", () => {
          s.mycoRole = btn.dataset.myco;
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
    } else if (n === 7) {
      const nutrients = [
        { k: "N", label: "N ไนโตรเจน (ใบ/ลำต้น)" },
        { k: "P", label: "P ฟอสฟอรัส (ราก/ดอก)" },
        { k: "K", label: "K โพแทสเซียม (ผล/แป้ง)" }
      ];
      ws.innerHTML = `<div class="ch1-mg-grid-3">${s.cases.map((c, idx) => `
        <div class="ch1-mg-card ${c.chosen === c.expected ? "ok" : ""}">
          <div class="ch1-mg-card-title">${c.title}</div>
          ${nutrients.map((nu) => `
            <button class="ch1-mg-btn ${c.chosen === nu.k ? "active" : ""}" data-case="${idx}" data-nu="${nu.k}">${nu.label}</button>`).join("")}
        </div>`).join("")}</div>`;
      ws.querySelectorAll("[data-case]").forEach((btn) => {
        btn.addEventListener("click", () => {
          s.cases[parseInt(btn.dataset.case, 10)].chosen = btn.dataset.nu;
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
    } else if (n === 8) {
      ws.innerHTML = `<div class="ch1-mg-grid-2">${s.measures.map((m) => `
        <button class="ch1-mg-btn ${m.active ? (m.good ? "active" : "danger-active") : ""}" data-measure="${m.id}" style="padding:9px 10px">
          ${m.active ? (m.good ? "✅ เปิดใช้: " : "⚠️ กำลังทำลายดิน: ") : "⬜ ปิดอยู่: "}${m.label}
        </button>`).join("")}</div>`;
      ws.querySelectorAll("[data-measure]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = s.measures.find((x) => x.id === btn.dataset.measure);
          if (item) {
            item.active = !item.active;
            if (this.sound) this.sound.playCoin();
            rerender();
          }
        });
      });
    } else if (n === 9) {
      ws.innerHTML = `
        <div class="ch1-mg-grid-4">${s.seasons.map((famId, idx) => {
          const fam = s.families.find((f) => f.id === famId) || s.families[0];
          const isDup = s.seasons.filter((x) => x === famId).length > 1;
          return `<div class="ch1-mg-card ${isDup ? "bad" : "ok"}">
            <div class="ch1-mg-card-title">ฤดูที่ ${idx + 1}</div>
            <div class="ch1-mg-card-sub" style="min-height:30px;color:#f8fafc">${fam.label}</div>
            <button class="ch1-mg-btn" data-cycle-season="${idx}">🔄 สลับตระกูลพืช</button>
          </div>`;
        }).join("")}</div>
        <div class="ch1-mg-card">
          <div class="ch1-mg-card-title">🌱 จังหวะไถกลบปอเทือง/พืชตระกูลถั่วเป็น 'ปุ๋ยพืชสด' (ไรโซเบียมตรึงไนโตรเจน)</div>
          <div class="ch1-mg-btn-row">
            <button class="ch1-mg-btn ${s.plowTiming === "seedling" ? "active" : ""}" data-plow="seedling">ไถกลบตั้งแต่ต้นกล้าเล็ก</button>
            <button class="ch1-mg-btn ${s.plowTiming === "flowering" ? "active" : ""}" data-plow="flowering">ไถกลบช่วงออกดอกเต็มที่</button>
            <button class="ch1-mg-btn ${s.plowTiming === "late" ? "active" : ""}" data-plow="late">รอแก่จัดเก็บเมล็ดแห้ง</button>
          </div>
        </div>`;
      ws.querySelectorAll("[data-cycle-season]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = parseInt(btn.dataset.cycleSeason, 10);
          const curIdx = s.families.findIndex((f) => f.id === s.seasons[idx]);
          s.seasons[idx] = s.families[(curIdx + 1) % s.families.length].id;
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
      ws.querySelectorAll("[data-plow]").forEach((btn) => {
        btn.addEventListener("click", () => {
          s.plowTiming = btn.dataset.plow;
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
    } else if (n === 10) {
      ws.innerHTML = `
        <div class="ch1-mg-grid-2">
          <div class="ch1-mg-card">
            <div class="ch1-mg-card-title">⏰ เวลาเก็บเกี่ยว & ❄️ ห้องเย็นคลังเมล็ด (-18°C / ชื้น 4–6%)</div>
            <div class="ch1-mg-btn-row">
              <button class="ch1-mg-btn ${s.harvestTime === "morning" ? "active" : ""}" data-ht="morning">🌅 เช้าตรู่หลังน้ำค้างแห้ง</button>
              <button class="ch1-mg-btn ${s.harvestTime === "afternoon" ? "active" : ""}" data-ht="afternoon">☀️ บ่ายจัดแดดแรง</button>
            </div>
            <div class="ch1-mg-btn-row" style="align-items:center">
              <span class="ch1-mg-card-sub" style="flex:1">❄️ อุณหภูมิคลัง: <b>${s.vaultTemp}°C</b></span>
              <button class="ch1-mg-btn" style="flex:0 0 44px" data-vt="-4">-4</button>
              <button class="ch1-mg-btn" style="flex:0 0 44px" data-vt="4">+4</button>
            </div>
            <div class="ch1-mg-btn-row" style="align-items:center">
              <span class="ch1-mg-card-sub" style="flex:1">💧 ความชื้นเมล็ด: <b>${s.vaultMoist}%</b></span>
              <button class="ch1-mg-btn" style="flex:0 0 44px" data-vm="-2">-2</button>
              <button class="ch1-mg-btn" style="flex:0 0 44px" data-vm="2">+2</button>
            </div>
          </div>
          <div class="ch1-mg-card">
            <div class="ch1-mg-card-title">🧺 คัดเกรด (คลิกสลับ: เก็บผลดี 4 / คัดผลช้ำรา 2)</div>
            <div class="ch1-mg-grid-2">${s.crates.map((c) => {
              const cls = c.action === "keep" ? (c.good ? "active" : "danger-active") : c.action === "discard" ? (!c.good ? "active" : "danger-active") : "";
              const tag = c.action === "keep" ? "✅ เก็บ" : c.action === "discard" ? "🗑️ ทิ้ง" : "❓ รอตรวจ";
              return `<button class="ch1-mg-btn ${cls}" data-crate="${c.id}">${c.icon} ${tag}</button>`;
            }).join("")}</div>
          </div>
        </div>`;
      ws.querySelectorAll("[data-ht]").forEach((btn) => {
        btn.addEventListener("click", () => {
          s.harvestTime = btn.dataset.ht;
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
      ws.querySelectorAll("[data-vt]").forEach((btn) => {
        btn.addEventListener("click", () => {
          s.vaultTemp = Math.max(-26, Math.min(10, s.vaultTemp + parseInt(btn.dataset.vt, 10)));
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
      ws.querySelectorAll("[data-vm]").forEach((btn) => {
        btn.addEventListener("click", () => {
          s.vaultMoist = Math.max(2, Math.min(20, s.vaultMoist + parseInt(btn.dataset.vm, 10)));
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
      ws.querySelectorAll("[data-crate]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const c = s.crates[parseInt(btn.dataset.crate, 10)];
          c.action = c.action === null ? "keep" : c.action === "keep" ? "discard" : "keep";
          if (this.sound) this.sound.playCoin();
          rerender();
        });
      });
    }
  }

  _drawRoundRect(ctx, x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  }

  drawCh1MinigameCanvas() {
    const canvas = document.getElementById("ch1-mg-canvas");
    if (!canvas || !this.ch1Mg) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const n = this.ch1Mg.stageNum;
    const s = this.ch1Mg.state;
    const t = this.ch1Mg.tick * 0.06;

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#091529");
    bg.addColorStop(1, "#102542");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
    ctx.font = "bold 12px Prompt, sans-serif";

    if (n === 1) {
      const total = Math.max(1, s.mineral + s.water + s.air + s.organic);
      const parts = [
        { val: s.mineral, label: `แร่ธาตุ ${s.mineral}%`, color: "#d97706" },
        { val: s.water, label: `น้ำ ${s.water}%`, color: "#0284c7" },
        { val: s.air, label: `อากาศ ${s.air}%`, color: "#34d399" },
        { val: s.organic, label: `อินทรียวัตถุ ${s.organic}%`, color: "#78350f" }
      ];
      let cx = 24;
      const barW = 420;
      parts.forEach((p) => {
        const w = (p.val / Math.max(100, total)) * barW;
        if (w > 2) {
          this._drawRoundRect(ctx, cx, 46, w - 2, 46, 6, p.color, "#0f172a");
          if (w > 54) {
            ctx.fillStyle = "#ffffff";
            ctx.fillText(p.label, cx + 6, 74);
          }
          cx += w;
        }
      });
      ctx.fillStyle = "#94a3b8";
      ctx.fillText(`ของแข็ง (แร่ธาตุ + อินทรียวัตถุ) ${s.mineral + s.organic}%  |  ช่องว่าง (น้ำ + อากาศ) ${s.water + s.air}%`, 24, 28);
      // Draw mini cross-section jar
      this._drawRoundRect(ctx, 470, 26, 140, 140, 10, "#1e293b", "#38bdf8");
      const ok = s.mineral === 45 && s.water === 25 && s.air === 25 && s.organic === 5;
      ctx.fillStyle = ok ? "#10b981" : "#fbbf24";
      ctx.fillText(ok ? "🌿 ดินร่วนสมบูรณ์!" : "🧱 กำลังปรับสมดุล...", 485, 102 + Math.sin(t) * 2);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(`ผลรวม: ${s.mineral + s.water + s.air + s.organic}%`, 24, 126);
    } else if (n === 2) {
      const labels = ["1.ถางหญ้า", "2.ไถตาก 7-14d", "3.ไถย่อยดิน", "4.ใส่ปุ๋ยคอก", "5.ยกร่องน้ำ"];
      s.order.forEach((stepIdx, pos) => {
        const x = 18 + pos * 122;
        const ok = stepIdx === pos;
        this._drawRoundRect(ctx, x, 36, 112, 118, 8, ok ? "#064e3b" : "#1e293b", ok ? "#34d399" : "#475569");
        ctx.fillStyle = ok ? "#6ee7b7" : "#fbbf24";
        ctx.fillText(`ขั้น ${pos + 1}`, x + 10, 56);
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(labels[stepIdx], x + 10, 88);
        ctx.fillText(ok ? "✅ ตรงลำดับ" : "⏳ สลับตำแหน่ง", x + 10, 126);
      });
    } else if (n === 3) {
      s.plots.forEach((p, idx) => {
        const x = 35 + idx * 200;
        const ph = p.ph;
        const ok = ph >= 6.0 && ph <= 7.0;
        const color = ph < 5.5 ? "#ef4444" : ph < 6.0 ? "#f59e0b" : ph <= 7.0 ? "#10b981" : "#3b82f6";
        this._drawRoundRect(ctx, x, 24, 170, 140, 10, "#0f172a", idx === s.selectedPlot ? "#00f5d4" : "#334155");
        const fillH = Math.min(90, Math.max(20, (ph - 3) * 14));
        this._drawRoundRect(ctx, x + 20, 134 - fillH, 48, fillH, 5, color);
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(p.name.split(" ")[1], x + 80, 54);
        ctx.fillStyle = color;
        ctx.fillText(`pH ${ph.toFixed(1)}`, x + 80, 82);
        ctx.fillStyle = ok ? "#6ee7b7" : "#cbd5e1";
        ctx.fillText(ok ? "✅ สมดุล!" : "เป้า 6.0–7.0", x + 80, 114);
      });
    } else if (n === 4) {
      this._drawRoundRect(ctx, 24, 24, 270, 140, 10, "#0c2d48", "#38bdf8");
      ctx.fillStyle = "#bae6fd";
      ctx.fillText("บีกเกอร์คัดเมล็ด (จม = เต่ง / ลอย = ลีบ)", 36, 44);
      s.seeds.forEach((sd, i) => {
        const sx = 46 + i * 40;
        const sy = sd.sinks ? 136 : 68 + Math.sin(t + i) * 4;
        ctx.fillStyle = sd.picked ? (sd.sinks ? "#10b981" : "#ef4444") : sd.sinks ? "#fbbf24" : "#94a3b8";
        ctx.beginPath();
        ctx.arc(sx, sy, 9, 0, Math.PI * 2);
        ctx.fill();
      });
      this._drawRoundRect(ctx, 320, 24, 296, 140, 10, "#132a13", "#34d399");
      const stemH = s.light === "dark" ? 86 : 44;
      ctx.strokeStyle = s.light === "dark" ? "#fde047" : s.light === "glare" ? "#b45309" : "#4ade80";
      ctx.lineWidth = s.light === "dark" ? 3 : 6;
      ctx.beginPath();
      ctx.moveTo(468, 145);
      ctx.lineTo(468, 145 - stemH);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText(s.light === "dark" ? "⚠️ ขาดแสง: ต้นยืด (Etiolation)" : s.light === "glare" ? "☀️ แดดแรงใบไหม้" : "🌱 แสงรำไร: ต้นกล้าอวบแข็งแรง", 336, 46);
    } else if (n === 5) {
      ctx.fillStyle = s.time === "morning" ? "#fde68a" : "#fb7185";
      ctx.beginPath();
      ctx.arc(58, 34, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(s.time === "morning" ? "🌅 06:00–08:00 น. (ระเหยน้อย กันเชื้อรา)" : "⏰ ช่วงเวลาปัจจุบันยังไม่เหมาะสม", 84, 38);
      s.plots.forEach((p, idx) => {
        const x = 24 + idx * 200;
        const ok = p.value === p.expected;
        this._drawRoundRect(ctx, x, 66, 186, 100, 8, "#0f172a", ok ? "#10b981" : "#334155");
        ctx.fillStyle = "#e2e8f0";
        ctx.fillText(p.name.slice(0, 18), x + 10, 92);
        ctx.fillStyle = ok ? "#34d399" : "#38bdf8";
        ctx.fillText(`ระบบ: ${p.value || "ยังไม่เลือก"}`, x + 10, 126);
        const dropY = 142 + ((t * 18 + idx * 7) % 16);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(x + 20, dropY, 6, 8);
        ctx.fillRect(x + 80, dropY, 6, 8);
      });
    } else if (n === 6) {
      const goodSel = s.items.filter((x) => x.good && x.selected).length;
      const badSel = s.items.filter((x) => !x.good && x.selected).length;
      this._drawRoundRect(ctx, 24, 24, 280, 140, 10, badSel > 0 ? "#450a0a" : "#2e1f14", badSel > 0 ? "#ef4444" : "#84cc16");
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(`กองปุ๋ยหมักชีวภาพ (${goodSel}/4 ส่วน)`, 40, 50);
      ctx.fillStyle = badSel > 0 ? "#fca5a5" : "#bef264";
      ctx.fillText(badSel > 0 ? "☠️ พบพลาสติก/สารเคมีปนเปื้อน!" : "🌡️ จุลินทรีย์ EM กำลังย่อยสลาย", 40, 88);
      this._drawRoundRect(ctx, 326, 24, 290, 140, 10, "#1e1b2e", "#a855f7");
      ctx.fillStyle = "#e9d5ff";
      ctx.fillText("🪱 ไส้เดือนพรวนดิน & 🍄 ไมคอร์ไรซา", 342, 50);
      ctx.strokeStyle = "#f472b6";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(360, 120);
      ctx.bezierCurveTo(395, 100 + Math.sin(t) * 14, 435, 140 - Math.sin(t) * 14, 470, 118);
      ctx.stroke();
      ctx.lineWidth = 1;
    } else if (n === 7) {
      s.cases.forEach((c, i) => {
        const x = 24 + i * 202;
        const ok = c.chosen === c.expected;
        this._drawRoundRect(ctx, x, 24, 188, 140, 10, "#0f172a", ok ? "#10b981" : "#475569");
        const leafColor = ok ? "#22c55e" : c.expected === "N" ? "#fde047" : c.expected === "P" ? "#c084fc" : "#b45309";
        ctx.fillStyle = leafColor;
        ctx.beginPath();
        ctx.arc(x + 94, 78, 22 + (ok ? Math.sin(t) * 2 : 0), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f8fafc";
        ctx.fillText(`ต้นที่ ${i + 1}: จ่าย ${c.chosen || "-"}`, x + 18, 126);
        ctx.fillStyle = ok ? "#6ee7b7" : "#fbbf24";
        ctx.fillText(ok ? "✅ ฟื้นฟูสมบูรณ์" : "⏳ รอธาตุที่ขาด", x + 18, 148);
      });
    } else if (n === 8) {
      const badOn = s.measures.filter((m) => !m.good && m.active).length;
      const goodOn = s.measures.filter((m) => m.good && m.active).length;
      ctx.fillStyle = badOn > 0 ? "#92400e" : "#15803d";
      ctx.beginPath();
      ctx.moveTo(30, 155);
      ctx.lineTo(380, 62);
      ctx.lineTo(610, 155);
      ctx.closePath();
      ctx.fill();
      for (let i = 0; i < 16; i++) {
        const rx = 40 + ((i * 39 + t * 25) % 560);
        const ry = 18 + ((i * 27 + t * 40) % 120);
        ctx.fillStyle = "#60a5fa";
        ctx.fillRect(rx, ry, 2, 10);
      }
      ctx.fillStyle = "#f8fafc";
      ctx.fillText(`มาตรการอนุรักษ์: ${goodOn}/3 | พฤติกรรมทำลายดิน: ${badOn}`, 24, 32);
    } else if (n === 9) {
      s.seasons.forEach((famId, idx) => {
        const cx = 86 + idx * 145;
        const colorMap = { leaf: "#22c55e", fruit: "#f59e0b", legume: "#06b6d4", root: "#fb7185" };
        this._drawRoundRect(ctx, cx - 50, 34, 114, 114, 14, "#0f172a", colorMap[famId] || "#475569");
        ctx.fillStyle = colorMap[famId] || "#fff";
        ctx.fillText(`ฤดู ${idx + 1}: ${famId.toUpperCase()}`, cx - 34, 72);
        if (famId === "legume") {
          ctx.fillStyle = "#67e8f9";
          ctx.fillText("N₂ → ไรโซเบียม", cx - 42, 108 + Math.sin(t) * 2);
        }
      });
    } else if (n === 10) {
      this._drawRoundRect(ctx, 24, 24, 280, 140, 10, "#132540", "#fbbf24");
      ctx.fillStyle = "#fde68a";
      ctx.fillText(`🧺 เก็บเกี่ยว: ${s.harvestTime === "morning" ? "เช้าตรู่สดกรอบ ✓" : "บ่ายแดดจัด (เหี่ยวง่าย)"}`, 38, 54);
      s.crates.forEach((c, idx) => {
        const bx = 42 + idx * 42;
        ctx.fillStyle = c.action === "keep" ? "#10b981" : c.action === "discard" ? "#64748b" : "#334155";
        ctx.fillRect(bx, 90, 32, 36);
        ctx.fillStyle = "#fff";
        ctx.fillText(c.icon, bx + 6, 114);
      });
      this._drawRoundRect(ctx, 326, 24, 290, 140, 10, "#082f49", "#38bdf8");
      const okVault = s.vaultTemp === -18 && s.vaultMoist >= 4 && s.vaultMoist <= 6;
      ctx.fillStyle = okVault ? "#6ee7b7" : "#bae6fd";
      ctx.fillText(`❄️ คลังเมล็ดพันธุ์ (-18°C / 4–6%)`, 342, 54);
      ctx.fillText(`อุณหภูมิ: ${s.vaultTemp}°C | ความชื้น: ${s.vaultMoist}%`, 342, 92);
      ctx.fillText(okVault ? "✅ สภาวะจำศีลเมล็ดพันธุ์สมบูรณ์!" : "⏳ กำลังปรับสภาพห้องเย็น...", 342, 128);
    }
  }

  checkCh1Minigame() {
    if (!this.ch1Mg || !this.ch1Mg.active) return;
    const res = this.updateCh1MinigameStatus();
    if (!res.ok) {
      if (this.sound) this.sound.playWrong();
      this.showToastFeedback(res.text, "danger");
      return;
    }

    const n = this.ch1Mg.stageNum;
    const spec = this.ch1Mg.spec;
    this.stopCh1MinigameLoop();
    this.ch1Mg.active = false;
    const modal = document.getElementById("modal-ch1-minigame");
    if (modal) modal.classList.add("hidden");

    this.showMinigameResult({
      title: `🎉 ผ่านด่าน 1-${n} สำเร็จ!`,
      subtitle: spec.ribbon,
      stars: 3,
      knowledgeText: spec.knowledgeText,
      onContinue: () => {
        this.minigamesCompleted = this.minigamesCompleted || {};
        this.minigamesCompleted[`ch1_${n}`] = true;
        this.updateCh1HudQuest();
        this.saveCurrentSlot();
        this.showToastFeedback(spec.successToast, "success");
        this.gameState = "PLAYING";
      }
    });
  }

  closeKnowledgeCard() {
    const modal = document.getElementById("modal-knowledge-card");
    if (modal) modal.classList.add("hidden");
    this.knowledgeCardCallback = null;
    this.gameState = "PLAYING";
    if (this.sound) this.sound.playCoin();
  }

  openDialogue(speaker, text, icon) {
    this.gameState = "DIALOGUE";
    if (Array.isArray(text)) {
      this.dialogueLines = text.length > 0 ? text : ["..."];
    } else if (typeof text === "string" && text.length > 0) {
      this.dialogueLines = [text];
    } else {
      this.dialogueLines = ["..."];
    }
    this.dialogueIndex = 0;

    const iconEl = document.getElementById("dialogue-portrait-icon");
    if (iconEl) iconEl.innerText = icon || "💬";
    const speakerEl = document.getElementById("dialogue-speaker-name");
    if (speakerEl) speakerEl.innerText = speaker || "บทสนทนา";
    const textEl = document.getElementById("dialogue-text-stream");
    if (textEl) textEl.innerText = this.dialogueLines[0] || "";
    const boxEl = document.getElementById("dialogue-box");
    if (boxEl) boxEl.classList.remove("hidden");
  }

  closeDialogue() {
    if (!this.dialogueLines || !Array.isArray(this.dialogueLines) || this.dialogueLines.length === 0) {
      const boxEl = document.getElementById("dialogue-box");
      if (boxEl) boxEl.classList.add("hidden");
      this.dialogueLines = [];
      this.dialogueIndex = 0;
      if (this.gameState === "DIALOGUE") {
        this.gameState = (this.resumeState === "CUTSCENE") ? "CUTSCENE" : "PLAYING";
      }
      return;
    }

    this.dialogueIndex = (this.dialogueIndex || 0) + 1;
    if (this.dialogueIndex < this.dialogueLines.length) {
      const textEl = document.getElementById("dialogue-text-stream");
      if (textEl) textEl.innerText = this.dialogueLines[this.dialogueIndex];
    } else {
      const boxEl = document.getElementById("dialogue-box");
      if (boxEl) boxEl.classList.add("hidden");
      this.dialogueLines = [];
      this.dialogueIndex = 0;
      if (this.onDialogueEnd) {
        const callback = this.onDialogueEnd;
        this.onDialogueEnd = null;
        callback();
        return;
      }
      if (this.resumeState === "CUTSCENE") {
        this.advanceCutscene();
      } else {
        this.gameState = "PLAYING";
      }
    }
  }

  toggleCodex() {
    const m = document.getElementById("modal-codex");
    if (m) m.classList.toggle("hidden");
  }

  openAltarTrial(altar) {
    this.activeAltar = altar;
    const room = this.WORLD_MAP[this.currentRoomId] || {};

    const modal = document.getElementById("modal-altar-trial");
    if (modal) {
      document.getElementById("altar-trial-title").innerText = `🌱 ${altar.name}`;
      document.getElementById("altar-trial-icon").innerText = altar.icon || "🌱";
      document.getElementById("altar-trial-name").innerText = altar.name;
      document.getElementById("altar-trial-topic").innerText = `สถานที่ศักดิ์สิทธิ์ประจำโซน`;
      document.getElementById("altar-trial-desc").innerHTML = `แท่นศักดิ์สิทธิ์ประจำ ${room.nameTh || "เขตลอยฟ้า"} บันทึกภูมิปัญญาเกษตรกรรมอันล้ำค่าเอาไว้...<br><br>คุณสามารถพักผ่อนที่นี่เพื่อฟื้นฟูพลังและบันทึกความก้าวหน้าของคุณได้`;
      modal.classList.remove("hidden");
      this.sound.playCorrect();
    }
  }

  handleAltarRest() {
    const modal = document.getElementById("modal-altar-trial");
    if (modal) modal.classList.add("hidden");
    this.sound.playCorrect();
    this.spawnParticles(this.player.x + 16 - this.cameraX, this.player.y + 20, "#fee440");
    this.showToastFeedback(`🕯️ พักผ่อนที่ ${this.activeAltar?.name || "แท่นศักดิ์สิทธิ์"} - เซฟจุดเกิดเรียบร้อย!`, "success");
    this.saveCurrentSlot();
  }

  startAltarQuiz() {
    const modal = document.getElementById("modal-altar-trial");
    if (modal) modal.classList.add("hidden");

    const qData = MASTER_DATABASE.roomTrials[this.currentRoomId] || {
      title: this.activeAltar?.name || "แท่นศักดิ์สิทธิ์",
      topic: "บททดสอบปัญญาประจำเกาะ",
      questions: MASTER_DATABASE.bossQuestions.slice(0, 3)
    };

    this.gameState = "BOSS_QUIZ";
    this.currentQuestionIdx = 0;
    this.bossHp = 100;
    this.activeQuizQuestions = qData.questions;
    this.isBossBattleMode = false;
    this.currentQuizTopic = qData.topic;
    this.altarQuizScore = 0;

    const modalBossQuiz = document.getElementById("modal-boss-quiz");
    if (modalBossQuiz) {
      modalBossQuiz.classList.remove("hidden");
      const hud = modalBossQuiz.querySelector(".boss-arena-hud");
      if (hud) hud.style.marginTop = "10vh"; // Reset position for altar quiz
    }
    document.getElementById("boss-name-label").innerText = `บททดสอบปัญญา : ${qData.title}`;
    document.getElementById("boss-hp-fill").style.width = "100%";
    document.getElementById("boss-hp-ghost").style.width = "100%";
    this.loadQuestion();
  }

  startBossConfrontation() {
    if (this.gameState === "BOSS_QUIZ" || this.gameState === "DIALOGUE") return;
    this.player.vx = 0;
    this.player.dx = 0;
    this.player.facingRight = true;
    this.cameraX = 350;
    this.sound.playWrong();

    this.openDialogue(
      "ปีศาจแห่งความไม่รู้ (The Demon of Ignorance)",
      [
        "ฮ่าๆๆ! เจ้ามนุษย์ผู้ดิ้นรน... เจ้าบุกมาถึงส่วนลึกของแดนล่มสลายนี้เพื่อประชันกับข้าอย่างนั้นรึ?!",
        "ข้าคือ 'ปีศาจแห่งความไม่รู้' (The Demon of Ignorance)... ความไม่รู้คือต้นตอของดินเสื่อมโทรม โรคพืชระบาด ภัยแล้ง และความอดอยากทั้งปวง!",
        "คิดหรือว่าภูมิปัญญาการเกษตรพื้นฐานจากทั้ง 10 ด่านของเจ้าจะหยุดยั้งความไม่รู้ได้?",
        "จงตอบ 10 มหาคำถามประชันปัญญากับข้า... หากเจ้าพ่ายแพ้ แดนกสิกรรมจะล่มสลายตลอดกาล!"
      ],
      "👹"
    );

    this.onDialogueEnd = () => {
      this.startBossBattle();
    };
  }

  startCh2BossPreview() {
    if (this.gameState === "DIALOGUE") return;
    this.player.vx = 0;
    this.player.dx = 0;
    this.player.facingRight = true;
    this.sound.playWrong();
    this.screenShake = 18;
    this.spawnParticles(1280 - this.cameraX + 110, 260, "#c026d3");
    this.spawnParticles(1280 - this.cameraX + 110, 310, "#ff0055");

    this.openDialogue(
      "🥀 อสูรพฤกษาต้องสาป : ราชันย์เถาวัลย์ทมิฬ (บอสประจำเกาะพืชพรรณ)",
      [
        "กึกก้อง...! เจ้ามนุษย์ผู้บังอาจเหยียบย่างเข้ามาถึงด่านที่ 10 'บัลลังก์มหาพฤกษาต้องสาป' แห่งเกาะพืชพรรณ!",
        "ข้าคือ 'อสูรพฤกษาต้องสาป : ราชันย์เถาวัลย์ทมิฬ' ขุนพลผู้พิทักษ์บทที่ 2 (เกาะพืชพรรณ)... ข้าได้กัดกร่อนเมล็ด รากแก้ว ท่อลำเลียง ใบ ดอก และผลบนเกาะนี้จนแปดเปื้อนไปด้วยพิษมืด!",
        "ทางด้านขวาของบัลลังก์นี้คือประตูมิติที่เชื่อมต่อไปยัง 'บทที่ 3 : เกาะฤดูกาล (วัฏจักรวิปริต)' ที่ขุนพลพายุสามฤดูเฝ้าอยู่!",
        "จงเตรียมตัวไว้ให้ดี... เมื่อมินิเกมบททดสอบพฤกษศาสตร์ (ติวก่อนสอบ) เปิดใช้งานครบถ้วน ข้าจะเปิดศึกคำถามตัดสินชะตากับเจ้า ณ บัลลังก์แห่งนี้! (ตอนนี้สามารถเดินเข้าประตูทางขวาเพื่อไปสำรวจบทที่ 3 ได้เลย)"
      ],
      "🥀"
    );
  }

  startCh3BossPreview() {
    if (this.gameState === "DIALOGUE") return;
    this.player.vx = 0;
    this.player.dx = 0;
    this.player.facingRight = true;
    this.sound.playWrong();
    this.screenShake = 22;
    this.spawnParticles(1280 - this.cameraX + 110, 250, "#fb923c");
    this.spawnParticles(1280 - this.cameraX + 110, 290, "#38bdf8");
    this.spawnParticles(1280 - this.cameraX + 110, 330, "#c084fc");

    this.openDialogue(
      "🌪️ อสูรวัฏจักรวิปริต : ราชันย์พายุสามฤดู (บอสประจำเกาะฤดูกาล)",
      [
        "เปรี้ยงงง...! เจ้ากล้าฝ่าแดดแล้งแผดเผา มรสุมคลั่ง และแม่คะนิ้งสีเลือด มาจนถึง 'จุดศูนย์กลางพายุสามฤดูวิปริต' ด่านที่ 10 แห่งเกาะฤดูกาลเชียวรึ?!",
        "ข้าคือ 'อสูรวัฏจักรวิปริต : ราชันย์พายุสามฤดู' ขุนพลผู้บิดเบือนปฏิทินสุริยคติและภูมิอากาศเกษตรกรรมให้พังพินาศ!",
        "เบื้องหลังของข้าคือประตูมิติบานสุดท้ายที่มุ่งหน้าสู่ 'บทที่ 4 : เกาะแห่งศัตรูพืช (รังอสูรล้างผลาญ)' ที่องค์จอมมารแห่งความไม่รู้รอคอยเจ้าอยู่!",
        "เมื่อมินิเกมบททดสอบภูมิอากาศและฤดูกาลพร้อมสมบูรณ์ ข้าจะพิพากษาเจ้าด้วยมหาพายุคำถาม! (ตอนนี้สามารถกด [E] หรือเดินชิดขวาเข้าประตูมิติสู่บทที่ 4 ได้เลย)"
      ],
      "🌪️"
    );
  }

  startCh4BossPreview() {
    if (this.gameState === "DIALOGUE") return;
    this.player.vx = 0;
    this.player.dx = 0;
    this.player.facingRight = true;
    this.sound.playWrong();
    this.screenShake = 28;
    this.spawnParticles(1260 - this.cameraX + 110, 240, "#e11d48");
    this.spawnParticles(1260 - this.cameraX + 110, 280, "#a3e635");
    this.spawnParticles(1260 - this.cameraX + 110, 320, "#facc15");

    this.openDialogue(
      "👹 จอมมารแห่งความไม่รู้ : ราชันย์ศัตรูพืชล้างผลาญ (บอสใหญ่เกาะสุดท้าย)",
      [
        "ฮ่าๆๆๆ! ในที่สุดเจ้าก็ดั้นด้นข้ามผ่านทั้ง 4 หมู่เกาะ มาจนถึง 'บัลลังก์จอมมารแห่งความไม่รู้' ณ ด่านที่ 10 ของเกาะแห่งศัตรูพืชจนได้!",
        "จงดูความพินาศรอบตัวเจ้าสิ! กองทัพแมลงปากกัด แมลงปากดูด ไวรัสพืช เชื้อรา แบคทีเรีย ไส้เดือนฝอย และพิษสารเคมีตกค้าง... ทั้งหมดล้วนเติบโตขึ้นจาก 'ความไม่รู้' ของมนุษย์!",
        "ร่างราชันย์ศัตรูพืชล้างผลาญของข้า ณ เกาะสุดท้ายนี้ คือบททดสอบสูงสุดของการจัดการศัตรูพืชแบบผสมผสาน (IPM) และภูมิปัญญาเกษตรกรรมทั้งหมด!",
        "จงสำรวจพื้นที่ทั้ง 10 ด่านของเกาะสุดท้ายนี้ให้ทั่ว... และเมื่อมินิเกมติวก่อนสอบประจำเกาะพร้อมครบถ้วน ศึกตัดสินชะตาครั้งสุดท้ายจะเริ่มต้นขึ้น ณ ที่แห่งนี้!"
      ],
      "👹"
    );
  }

  startBossBattle() {
    this.gameState = "BOSS_QUIZ";
    this.currentQuestionIdx = 0;
    this.bossHp = 100;
    this.bossQuizScore = 0;
    this.bossCombo = 0;
    this.isSubmittingQuizAnswer = false;
    this.activeQuizQuestions = MASTER_DATABASE.bossQuestions;
    this.isBossBattleMode = true;
    this.cameraX = 350;

    const modal = document.getElementById("modal-boss-quiz");
    if (modal) {
      modal.classList.remove("hidden");
      const hud = modal.querySelector(".boss-arena-hud");
      if (hud) hud.style.marginTop = "28vh"; // Move down to not block the boss
    }
    const nameLabel = document.getElementById("boss-name-label");
    if (nameLabel) {
      nameLabel.innerText = "🔥 จอมอสูรบรรพกาล : ปีศาจแห่งความไม่รู้ (The Demon of Ignorance)";
    }
    const hpFill = document.getElementById("boss-hp-fill");
    if (hpFill) hpFill.style.width = "100%";
    const hpGhost = document.getElementById("boss-hp-ghost");
    if (hpGhost) hpGhost.style.width = "100%";
    this.loadQuestion();
  }

  loadQuestion() {
    const questions = this.activeQuizQuestions || MASTER_DATABASE.bossQuestions;
    const q = questions[this.currentQuestionIdx];
    if (!q) {
      this.finishQuizSession();
      return;
    }
    this.isSubmittingQuizAnswer = false;
    document.getElementById("quiz-question-index").innerText =
      `ข้อที่ ${this.currentQuestionIdx + 1} / ${questions.length}`;
    document.getElementById("quiz-question-text").innerText = q.q;
    document.getElementById("quiz-feedback-box").classList.add("hidden");

    // Shuffle options to prevent fixed A/B answers
    const optionsWithIndices = q.options.map((opt, originalIdx) => ({ opt, originalIdx }));
    for (let i = optionsWithIndices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [optionsWithIndices[i], optionsWithIndices[j]] = [optionsWithIndices[j], optionsWithIndices[i]];
    }
    this.currentQuizMapping = optionsWithIndices.map(o => o.originalIdx);

    const buttons = document.querySelectorAll(".choice-btn");
    buttons.forEach((btn, idx) => {
      btn.className = "choice-btn";
      const label = btn.querySelector(".choice-label");
      if (label) {
        label.innerText = optionsWithIndices[idx] ? optionsWithIndices[idx].opt : "";
      }
      btn.disabled = false;

      btn.onclick = () => {
        const cIdx = btn.dataset.index !== undefined ? btn.dataset.index : btn.getAttribute("data-index");
        this.submitAnswer(parseInt(cIdx));
      };
    });

    this.quizTimer = 20;
    this.quizTimeRemainingMs = 20000;
    const timerCounterEl = document.getElementById("quiz-timer-counter");
    if (timerCounterEl) timerCounterEl.innerText = `⏳ 20 วินาที`;

    const timerFillEl = document.getElementById("boss-quiz-timer-fill");
    if (timerFillEl) {
      timerFillEl.style.width = "100%";
      timerFillEl.classList.remove("timer-warning", "timer-danger");
    }

    if (this.quizInterval) clearInterval(this.quizInterval);
    this.quizInterval = setInterval(() => {
      this.quizTimeRemainingMs = Math.max(0, this.quizTimeRemainingMs - 100);
      this.quizTimer = Math.ceil(this.quizTimeRemainingMs / 1000);

      const tc = document.getElementById("quiz-timer-counter");
      if (tc) tc.innerText = `⏳ ${this.quizTimer} วินาที`;

      const tf = document.getElementById("boss-quiz-timer-fill");
      if (tf) {
        const pct = (this.quizTimeRemainingMs / 20000) * 100;
        tf.style.width = `${pct.toFixed(1)}%`;
        tf.classList.toggle("timer-warning", this.quizTimeRemainingMs <= 10000 && this.quizTimeRemainingMs > 5000);
        tf.classList.toggle("timer-danger", this.quizTimeRemainingMs <= 5000);
      }

      if (this.quizTimeRemainingMs <= 0) {
        clearInterval(this.quizInterval);
        this.quizInterval = null;
        this.submitAnswer(-1);
      }
    }, 100);
  }

  submitAnswer(choiceIdx) {
    // Guard against multiple rapid clicks, timer race conditions, or duplicate triggers
    if (this.isSubmittingQuizAnswer) return;
    this.isSubmittingQuizAnswer = true;

    if (this.quizInterval) {
      clearInterval(this.quizInterval);
      this.quizInterval = null;
    }

    const questions = this.activeQuizQuestions || MASTER_DATABASE.bossQuestions;
    const q = questions[this.currentQuestionIdx];
    if (!q) {
      this.isSubmittingQuizAnswer = false;
      return;
    }

    const buttons = document.querySelectorAll(".choice-btn");
    buttons.forEach((btn) => {
      btn.disabled = true;
      btn.onclick = null;
    });

    const fb = document.getElementById("quiz-feedback-box");
    const exp = document.getElementById("feedback-explanation");
    if (!this.isBossBattleMode) {
      fb.classList.remove("hidden");
    }

    const originalChoiceIdx = choiceIdx === -1 ? -1 : (this.currentQuizMapping ? this.currentQuizMapping[choiceIdx] : choiceIdx);
    const renderedCorrectIdx = this.currentQuizMapping ? this.currentQuizMapping.indexOf(q.correct) : q.correct;

    if (originalChoiceIdx === q.correct) {
      this.sound.playCorrect();
      this.bossCombo++;
      if (this.isBossBattleMode) {
        this.bossQuizScore = (this.bossQuizScore || 0) + 1;
        const questionScore = 100 * this.bossCombo;
        this.totalScore += questionScore;
        // Boss HP drops by exactly 10% per correct answer. 10 questions answered correctly = 100% defeat!
        this.bossHp = Math.max(0, 100 - (this.bossQuizScore * 10));
      } else {
        this.altarQuizScore = (this.altarQuizScore || 0) + 1;
        const dmg = 100 / questions.length;
        this.bossHp = Math.max(0, Math.round((this.bossHp - dmg) * 10) / 10);
      }

      const comboBonus = this.bossCombo > 1 ? ` (🔥 Combo x${this.bossCombo}! +${100 * this.bossCombo} แต้ม)` : " (+100 แต้ม)";
      if (buttons[choiceIdx]) buttons[choiceIdx].classList.add("correct-glow");
      fb.style.borderColor = "var(--hp-green)";
      exp.innerHTML = `<b style="color:var(--hp-green)">ถูกต้อง!${comboBonus}</b> ${q.exp}`;

      document.getElementById("boss-hp-fill").style.width = `${this.bossHp}%`;
      setTimeout(() => {
        const hpGhost = document.getElementById("boss-hp-ghost");
        if (hpGhost) hpGhost.style.width = `${this.bossHp}%`;
      }, 200);
      this.bossHitTimer = 22;
      this.spawnParticles(1050 - this.cameraX, 220, "#00f5d4");
      this.spawnParticles(1050 - this.cameraX, 250, "#ffd166");
      this.spawnParticles(1050 - this.cameraX, 280, "#ffffff");
      this.showToastFeedback(this.isBossBattleMode ? `✨ ภูมิปัญญาทำลายความไม่รู้! โจมตีบอสสำเร็จ! (บอสเหลือ HP ${this.bossHp}%)` : `✨ ถูกต้อง! ได้รับคะแนนปัญญา`, "success");
    } else {
      this.sound.playWrong();
      this.bossCombo = 0;
      if (buttons[choiceIdx]) buttons[choiceIdx].classList.add("wrong-glow");
      if (buttons[renderedCorrectIdx]) buttons[renderedCorrectIdx].classList.add("correct-glow");
      fb.style.borderColor = "var(--danger-crimson)";
      exp.innerHTML = `<b style="color:var(--danger-crimson)">ยังไม่ถูกต้อง!</b> ${q.exp}`;
      this.screenShake = 12;
      this.spawnParticles(this.player.x - this.cameraX + 16, this.player.y + 16, "#e71d36");
      this.showToastFeedback(this.isBossBattleMode ? `⚠️ ตอบผิด! บอสไม่ได้รับความเสียหาย (บอสเหลือ HP ${this.bossHp}%)` : `⚠️ ความไม่รู้เข้าครอบงำ! ศึกษาคำอธิบายด้านล่างเพื่อลบล้าง`, "danger");
    }

    const waitTime = this.isBossBattleMode ? 1600 : 2200;

    setTimeout(() => {
      this.currentQuestionIdx++;
      if (this.currentQuestionIdx < questions.length) {
        this.loadQuestion();
      } else {
        this.finishQuizSession();
      }
    }, waitTime);
  }

  finishQuizSession() {
    const modal = document.getElementById("modal-boss-quiz");
    if (modal) modal.classList.add("hidden");

    if (this.isBossBattleMode) {
      const score = this.bossQuizScore || 0;

      // GRADING RULE: 0 - 5 Points (<= 50%) -> FAIL & GAME OVER + SAVAGE BOSS TAUNT
      if (score <= 5) {
        this.sound.playWrong();
        this.screenShake = 28;
        this.spawnParticles(this.player.x - this.cameraX + 16, this.player.y + 16, "#e11d48");
        this.openDialogue(
          "ปีศาจแห่งความไม่รู้ (The Demon of Ignorance)",
          [
            `ฮ่าๆๆๆ! นี่น่ะหรือ 'ผู้กล้า' ที่อุตส่าห์ดั้นด้นผ่านมาถึงแดนล่มสลาย?! ตอบถูกแค่ ${score} จาก 10 ข้อ... น่าสมเพชจนข้าแทบกลั้นขำไม่อยู่!`,
            "เดินสะสมความรู้มาตั้ง 10 ด่าน แต่หัวสมองกลับกลวงโบ๋เหมือนตอไม้ผุพัง! ที่ผ่านมาเจ้าคงแค่กดสุ่มมั่วๆ จนฟลุ๊คผ่านมาถึงที่นี่สินะ?!",
            "มีปัญญาแค่นี้ยังกล้าสะเออะคิดจะมากอบกู้หมู่เกาะ... ความพยายามทั้งหมดของเจ้ามันสูญเปล่าและไร้ค่าสิ้นดี!",
            "จงจมดิ่งลงสู่ความสิ้นหวัง ถอดใจแล้วเลิกเล่นไปซะเถอะ เพราะคนไม่เอาไหนอย่างเจ้า ต่อให้ฝืนเล่นอีกกี่สิบรอบก็ไม่มีวันชนะข้าได้หรอก ฮ่าๆๆๆ!"
          ],
          "💀"
        );
        this.onDialogueEnd = () => {
          this.showGameOverScreen(score);
        };
        return;
      }

      // GRADING RULE: 6 - 10 Points (> 50%) -> PASS! Boss grudgingly praises, taunts, flees, and unlocks Chapter 2 Portal!
      const grade = score === 10 ? "S (สมบูรณ์แบบ)" : (score >= 8 ? "A (ยอดเยี่ยม)" : "B (ผ่านเกณฑ์)");
      this.sound.playVictory();
      this.spawnParticles(1050 - this.cameraX, 220, "#ffd166");
      this.spawnParticles(1050 - this.cameraX, 260, "#00f5d4");
      this.spawnParticles(1050 - this.cameraX, 300, "#52b788");

      this.openDialogue(
        "ปีศาจแห่งความไม่รู้ (The Demon of Ignorance)",
        [
          `ชิ...! ตอบถูกถึง ${score} จาก 10 ข้อ (เกรด ${grade}) เชียวรึ?! ยอมรับก็ได้ว่าเจ้าพอมีกึ๋นและภูมิปัญญาการเกษตรติดตัวอยู่บ้าง ไม่ได้โง่เขลาเบาปัญญาเหมือนพวกชาวบ้านพวกนั้น!`,
          "แต่อย่าเพิ่งเหลิงได้ใจไปหน่อยเลยเจ้ามนุษย์! 'เกาะการเกษตร (บทที่ 1)' แห่งนี้เป็นเพียงแค่จุดเริ่มต้นเท่านั้น... บัดนี้คำสาปของข้าได้กัดกร่อน 'เกาะพืชพรรณ (บทที่ 2)' และ 'เกาะฤดูกาล (บทที่ 3)' จนพังพินาศไปหมดแล้ว!",
          "ข้าได้ทิ้งขุนพลเอก 'อสูรพฤกษาต้องสาป' ให้เฝ้าด่านที่ 10 ของเกาะพืชพรรณไว้ ส่วนข้าจะหนีไปรอขยี้เจ้าอยู่ที่เกาะสุดท้าย — 'บทที่ 4 : เกาะแห่งศัตรูพืช'! ถ้าแน่จริงก็ก้าวผ่านประตูมิติด้านขวาตามข้ามาสิ ฮ่าๆๆๆ!"
        ],
        "👹"
      );

      this.onDialogueEnd = () => {
        this.triggerBossFleeAndUnlockChapter2(score, grade);
      };
    } else {
      const score = this.altarQuizScore || 0;
      const total = this.activeQuizQuestions ? this.activeQuizQuestions.length : 3;
      const stars = score === total ? 3 : (score >= 2 ? 2 : 1);
      this.sound.playVictory();
      this.showMinigameResult({
        title: score >= 2 ? "🎉 ผ่านบททดสอบปัญญาประจำเกาะ!" : "🌱 พยายามได้ดี!",
        subtitle: `คุณทำคะแนนได้ ${score} / ${total} ข้อ สำหรับ ${this.WORLD_MAP[this.currentRoomId]?.nameTh || "เกาะลอยฟ้า"}`,
        stars: stars,
        knowledgeText: `หัวข้อ: ${this.currentQuizTopic || "เกษตรกรรมยั่งยืน"} — คุณสามารถเปิด 'มหาบันทึกปัญญา (กด B)' เพื่อทบทวนความรู้ได้ตลอดเวลา!`,
        onContinue: () => {
          this.showToastFeedback("⭐ บันทึกความรู้ลงมหาบันทึกปัญญาแล้ว!", "success");
          this.gameState = "PLAYING";
        }
      });
    }
  }

  showGameOverScreen(score) {
    this.gameState = "GAME_OVER";
    this.isSubmittingQuizAnswer = false;
    const goOverlay = document.getElementById("game-over-overlay");
    const badgeEl = document.getElementById("gameover-score-badge");
    const tauntEl = document.getElementById("gameover-taunt-text");

    if (badgeEl) {
      badgeEl.innerText = `คะแนนประชันปัญญา: ${score} / 10 ข้อ (เกรด F — ไม่ผ่านเกณฑ์มากกว่า 5 ข้อ)`;
    }
    if (tauntEl) {
      tauntEl.innerText = `"ตอบถูกแค่ ${score} ข้อจาก 10 ข้อเนี่ยนะ?! เดินผ่านมาถึงแดนล่มสลายได้ยังไงกัน สมองกลวงโบ๋เหมือนตอไม้ผุพัง! ความพยายามของเจ้ามันไร้ค่าสิ้นดี ยอมแพ้แล้วปิดเกมหนีไปซะเถอะ เจ้ามนุษย์ผู้สิ้นหวัง ฮ่าๆๆๆ!"`;
    }
    if (goOverlay) {
      goOverlay.classList.remove("hidden");
    }
  }

  triggerBossFleeAndUnlockChapter2(score, grade) {
    this.chapter2Unlocked = true;
    this.bossConfronted = true;
    this.isSubmittingQuizAnswer = false;

    // Boss vanishes in dark particles
    this.sound.playShoot();
    for (let i = 0; i < 3; i++) {
      this.spawnParticles(1050 - this.cameraX + i * 30, 220 + i * 20, "#a855f7");
      this.spawnParticles(1050 - this.cameraX + i * 30, 250, "#e11d48");
    }
    this.entities = this.entities.filter(e => e.id !== "boss_demon");

    // Spawn Unlocked Chapter 2 Portal on the right side of boss_ruins
    if (!this.entities.some(e => e.id === "portal_chapter2")) {
      this.entities.push({
        type: "portal",
        id: "portal_chapter2",
        x: 1580,
        y: 340,
        width: 65,
        height: 100,
        name: "🌀 ประตูมิติสู่บทที่ 2 : เกาะแห่งพืชพรรณ (ธรรมชาติหยั่งแท้)",
        icon: "🌀"
      });
    }

    this.saveCurrentSlot();

    // Save score to leaderboard asynchronously
    const finalPlayerName = (this.player && this.player.name) ? this.player.name : "ผู้กล้าแห่งพืชพันธุ์";
    if (!this.isPracticeSession?.()) fetch("/api/scores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        player_name: finalPlayerName,
        appearance: { gender: this.player?.gender, custom: this.player?.custom },
        score: this.totalScore || (score * 100),
        trophy: `พิชิตบทที่ 1 (${score}/10 - เกรด ${grade})`,
        island_completed: "island_1",
        total_questions: 10,
        time_spent_seconds: Math.floor((Date.now() - (this.gameStartTime || Date.now())) / 1000)
      })
    }).catch(() => {});

    // Pan camera to the right to reveal the unlocked Chapter 2 portal!
    this.playCutscene([
      { type: "WAIT", ms: 300 },
      { type: "MOVE_CAMERA", x: 840, speed: 6 },
      {
        type: "CUSTOM",
        action: (eng) => {
          eng.sound.playVictory();
          eng.spawnParticles(1580 - eng.cameraX + 30, 370, "#00f5d4");
          eng.spawnParticles(1580 - eng.cameraX + 30, 390, "#ffd166");
          eng.showNotification("🔓 ปลดล็อคประตูมิติสู่ บทที่ 2 : เกาะแห่งพืชพรรณ! กด [E] หรือเดินเข้าประตูทางขวาได้เลย!", "#00f5d4");
          const hudQuest = document.getElementById("hud-quest-text");
          if (hudQuest) hudQuest.innerText = "บทที่ 1 สำเร็จ! กด [E] หรือเดินเข้าประตูมิติทางขวาเพื่อเข้าสู่ บทที่ 2 : เกาะแห่งพืชพรรณ";
        }
      },
      { type: "MOVE_PLAYER", x: 1340, speed: 5.5 },
      { type: "WAIT", ms: 800 }
    ]);
  }

  startChapter2Transition(targetStageId = "ch2_stage_1") {
    this.startChapterTransition(2, targetStageId);
  }

  startChapterTransition(chapterNum = 2, targetStageId = null) {
    if (this.gameState === "CHAPTER_TRANSITION") return;
    this.gameState = "CHAPTER_TRANSITION";
    this.chapter2Unlocked = true;
    this.sound.playVictory();

    const defaultStages = {
      2: "ch2_stage_1",
      3: "ch3_stage_1",
      4: "ch4_stage_1"
    };
    const finalTargetId = targetStageId || defaultStages[chapterNum] || "ch2_stage_1";

    const chapterMeta = {
      2: {
        badge: "CHAPTER II • บทที่ 2",
        title: "ธรรมชาติหยั่งแท้",
        subtitle: "🌿 เกาะแห่งพืชพรรณ (The Corrupted Island of Flora) 🌿",
        desc: "ก้าวข้ามมิติสู่เกาะที่ 2 — ดินแดนสรีรวิทยาพืชพรรณที่ถูกกัดกร่อนด้วยหมอกกรดและสปอร์ทมิฬ ทั้ง 10 เขต"
      },
      3: {
        badge: "CHAPTER III • บทที่ 3",
        title: "วัฏจักรวิปริต",
        subtitle: "🍂 เกาะฤดูกาล (The Corrupted Seasons Island) ❄️",
        desc: "ก้าวข้ามมิติสู่เกาะที่ 3 — ดินแดนที่ฤดูกาลแตกสลายเป็น 3 โซนสุดขั้ว: คิมหันต์เพลิงแล้ง วัสสานะมรสุมคลั่ง และเหมันต์เยือกแข็งมรณะ"
      },
      4: {
        badge: "CHAPTER IV • บทที่ 4 (FINAL ISLAND)",
        title: "รังอสูรล้างผลาญ",
        subtitle: "🐛 เกาะแห่งศัตรูพืช (The Pest & Pathogen Abyss) 👹",
        desc: "ก้าวสู่เกาะสุดท้าย — รังใหญ่ของกองทัพแมลงศัตรูพืชและเชื้อโรคพืช ที่จอมมารแห่งความไม่รู้รอคอยการตัดสินชะตาครั้งสุดท้าย"
      }
    };
    const meta = chapterMeta[chapterNum] || chapterMeta[2];

    const badgeEl = document.getElementById("chapter-transition-badge");
    if (badgeEl) badgeEl.innerText = meta.badge;
    const titleEl = document.getElementById("chapter-transition-title");
    if (titleEl) titleEl.innerText = meta.title;
    const subEl = document.getElementById("chapter-transition-subtitle");
    if (subEl) subEl.innerText = meta.subtitle;
    const descEl = document.getElementById("chapter-transition-desc");
    if (descEl) descEl.innerText = meta.desc;

    // Close any open modals
    const storyModal = document.getElementById("modal-story-journal");
    if (storyModal) storyModal.classList.add("hidden");
    const goOverlay = document.getElementById("game-over-overlay");
    if (goOverlay) goOverlay.classList.add("hidden");

    const overlay = document.getElementById("chapter-transition-overlay");
    if (!overlay) {
      this.gameState = "PLAYING";
      this.loadRoom(finalTargetId, 80);
      return;
    }

    overlay.classList.remove("hidden", "fade-in", "show-title");
    // Trigger reflow for smooth CSS transition
    void overlay.offsetWidth;
    overlay.classList.add("fade-in");

    setTimeout(() => {
      overlay.classList.add("show-title");
      this.sound.playCorrect();
    }, 550);

    setTimeout(() => {
      this.gameState = "PLAYING";
      this.loadRoom(finalTargetId, 80);
      this.saveCurrentSlot();
      overlay.classList.remove("show-title");
      overlay.classList.remove("fade-in");
      setTimeout(() => {
        overlay.classList.add("hidden");
      }, 850);
    }, 3400);
  }

  /* ===== ADMIN & STORY CHAPTER / STAGE SELECTOR ===== */
  getOrderedStages() {
    return [
      "holy_chapel",
      "drawbridge",
      "abandoned_village",
      "rodenia_chapel",
      "sewers",
      "buried_church",
      "white_cathedral",
      "canyon",
      "pilgrimage",
      "lunar_gallery",
      "boss_ruins",
      "ch2_stage_1",
      "ch2_stage_2",
      "ch2_stage_3",
      "ch2_stage_4",
      "ch2_stage_5",
      "ch2_stage_6",
      "ch2_stage_7",
      "ch2_stage_8",
      "ch2_stage_9",
      "ch2_stage_10",
      "ch3_stage_1",
      "ch3_stage_2",
      "ch3_stage_3",
      "ch3_stage_4",
      "ch3_stage_5",
      "ch3_stage_6",
      "ch3_stage_7",
      "ch3_stage_8",
      "ch3_stage_9",
      "ch3_stage_10",
      "ch4_stage_1",
      "ch4_stage_2",
      "ch4_stage_3",
      "ch4_stage_4",
      "ch4_stage_5",
      "ch4_stage_6",
      "ch4_stage_7",
      "ch4_stage_8",
      "ch4_stage_9",
      "ch4_stage_10"
    ];
  }

  adminStepStage(delta) {
    if (!this.isPracticeSession?.()) return;
    const list = this.getOrderedStages();
    const curIdx = list.indexOf(this.currentRoomId);
    const nextIdx = (curIdx === -1) ? 0 : Math.max(0, Math.min(list.length - 1, curIdx + delta));
    const targetId = list[nextIdx];
    this.sound.playCoin();
    this.gameState = "PLAYING";
    this.loadRoom(targetId, 100, { practiceJump: true });
  }

  adminTestBossOutcome(isWin) {
    if (!this.isPracticeSession?.()) return;
    const storyModal = document.getElementById("modal-story-journal");
    if (storyModal) storyModal.classList.add("hidden");
    const goOverlay = document.getElementById("game-over-overlay");
    if (goOverlay) goOverlay.classList.add("hidden");

    this.chapter2Unlocked = false;
    this.bossConfronted = true;
    this.gameState = "PLAYING";
    this.loadRoom("boss_ruins", 820);
    this.cameraX = 350;
    this.isBossBattleMode = true;
    this.bossQuizScore = isWin ? 8 : 3;
    this.bossHp = isWin ? 20 : 70;
    this.finishQuizSession();
  }

  adminResetAllProgress() {
    if (!this.isPracticeSession?.()) return;
    // Stop any active quiz / minigame intervals & animations
    if (this.quizInterval) {
      clearInterval(this.quizInterval);
      this.quizInterval = null;
    }
    this.stopCh1MinigameLoop();

    // Close any open overlays/modals
    [
      "modal-story-journal",
      "modal-boss-quiz",
      "modal-ch1-minigame",
      "modal-knowledge-card",
      "modal-minigame-result",
      "game-over-overlay",
      "chapter-transition-overlay",
      "dialogue-box"
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.add("hidden");
    });

    // Reset all minigames, boss states, chapter unlocks, and discovered rooms
    this.totalScore = 0;
    this.inventory = [];
    this.roomsDiscovered = { holy_chapel: true };
    this.minigamesCompleted = {
      ch1_1: false,
      ch1_2: false,
      ch1_3: false,
      ch1_4: false,
      ch1_5: false,
      ch1_6: false,
      ch1_7: false,
      ch1_8: false,
      ch1_9: false,
      ch1_10: false
    };
    this.ch1Mg = { active: false, stageNum: 1, animFrame: null, state: {} };

    this.bossHp = 100;
    this.bossConfronted = false;
    this.bossCutscenePlayed = false;
    this.bossQuizScore = 0;
    this.bossCombo = 0;
    this.chapter2Unlocked = false;
    this.isSubmittingQuizAnswer = false;

    this.mapPanX = 0;
    this.mapPanY = 0;
    this.gameState = "PLAYING";
    this.sound.playVictory();
    this.loadRoom("holy_chapel", 150);
    this.saveCurrentSlot();
    this.showToastFeedback("🔄 รีเซ็ตทุกมินิเกมและทุกบอสเรียบร้อย! กลับสู่จุดเริ่มต้นใหม่พร้อมเทส!", "success");
    this.showNotification("🔄 รีเซ็ตทุกมินิเกม & ทุกบอส — เริ่มต้นใหม่ที่ด่าน 1-1 เกาะการเกษตร!", "#34d399");
  }

  toggleStoryJournal(forceOpen = null) {
    const modal = document.getElementById("modal-story-journal");
    if (!modal) return;
    const isHidden = modal.classList.contains("hidden");
    const shouldOpen = forceOpen !== null ? forceOpen : isHidden;

    if (shouldOpen) {
      this.sound.playCoin();
      this.renderStoryJournal();
      modal.classList.remove("hidden");
    } else {
      this.sound.playShoot();
      modal.classList.add("hidden");
    }
  }

  renderStoryJournal() {
    const container = document.getElementById("story-journal-content");
    if (!container) return;

    const ch1Stages = [
      { id: "holy_chapel", label: "🧱 ด่าน 1-1 : องค์ประกอบดินอุดมสมบูรณ์" },
      { id: "drawbridge", label: "🚜 ด่าน 1-2 : เตรียมแปลงปลูก (5 ขั้นตอน)" },
      { id: "abandoned_village", label: "🧪 ด่าน 1-3 : ปรับค่า pH ดิน (6.0–7.0)" },
      { id: "rodenia_chapel", label: "🌱 ด่าน 1-4 : คัดเมล็ดพันธุ์และเพาะกล้า" },
      { id: "sewers", label: "💧 ด่าน 1-5 : เวลาและระบบให้น้ำพืช" },
      { id: "buried_church", label: "🪱 ด่าน 1-6 : ปุ๋ยหมักและจุลินทรีย์ดิน" },
      { id: "white_cathedral", label: "🌿 ด่าน 1-7 : ธาตุอาหารหลัก N-P-K" },
      { id: "canyon", label: "🌾 ด่าน 1-8 : คลุมดิน หญ้าแฝก และอนุรักษ์ดิน" },
      { id: "pilgrimage", label: "🔄 ด่าน 1-9 : พืชหมุนเวียนและปุ๋ยพืชสด" },
      { id: "lunar_gallery", label: "🧺 ด่าน 1-10 : เก็บเกี่ยวและคลังเมล็ดพันธุ์" },
      { id: "boss_ruins", label: "🌋 ด่านบอส : แดนล่มสลาย (บอสเกาะ 1)" }
    ];

    const ch2Stages = [
      { id: "ch2_stage_1", label: "🌰 ด่าน 2-1 : ผาเมล็ดพันธุ์ปริร้าว (หมอกกรด)" },
      { id: "ch2_stage_2", label: "🫚 ด่าน 2-2 : หุบเหวรากแก้วสูบโลหิต (ลมสปอร์มืด)" },
      { id: "ch2_stage_3", label: "🩸 ด่าน 2-3 : ป่าท่อลำเลียงที่ฉีกขาด (ฝนกรดพิษ)" },
      { id: "ch2_stage_4", label: "🍃 ด่าน 2-4 : โดมใบคลอโรฟิลล์มืดบอด (พายุเขม่ามืด)" },
      { id: "ch2_stage_5", label: "🌿 ด่าน 2-5 : โพรงมอสส์และเฟิร์นกลายพันธุ์ (สปอร์เรืองแสง)" },
      { id: "ch2_stage_6", label: "🌺 ด่าน 2-6 : หุบเขาบุปผาวิปริต (พายุเกสรต้องสาป)" },
      { id: "ch2_stage_7", label: "🥀 ด่าน 2-7 : ดงพฤกษากินแมลงคลุ้มคลั่ง (พายุฝนกรดหนัก)" },
      { id: "ch2_stage_8", label: "🍇 ด่าน 2-8 : เนินผลไม้เน่าเปื่อย (พายุเถ้า & ฟ้าผ่ามืด)" },
      { id: "ch2_stage_9", label: "🪵 ด่าน 2-9 : โถงวงปีและเนื้อเยื่อเจริญร้าว (พายุหมอกทมิฬ)" },
      { id: "ch2_stage_10", label: "💀 ด่าน 2-10 : บัลลังก์มหาพฤกษาต้องสาป (บอสเกาะ 2)" }
    ];

    const ch3Stages = [
      { id: "ch3_stage_1", label: "☀️ ด่าน 3-1 : ชายฝั่งสุริยะแผดเผา (คิมหันต์เพลิงแล้ง)" },
      { id: "ch3_stage_2", label: "🏜️ ด่าน 3-2 : แอ่งระเหยและคลองชลประทานมรณะ" },
      { id: "ch3_stage_3", label: "🔥 ด่าน 3-3 : หุบเหวธรณีแตกระแหงและไฟป่าทมิฬ" },
      { id: "ch3_stage_4", label: "⛈️ ด่าน 3-4 : กำแพงเมฆมรสุมพิษทมิฬ (วัสสานะคลั่ง)" },
      { id: "ch3_stage_5", label: "🌊 ด่าน 3-5 : สันเขื่อนแตกและหุบเขาน้ำป่าทะลัก" },
      { id: "ch3_stage_6", label: "⚡ ด่าน 3-6 : เนินดินถล่มและหน้าดินชะล้าง" },
      { id: "ch3_stage_7", label: "❄️ ด่าน 3-7 : ทุ่งน้ำค้างแข็งสีเลือด (เหมันต์มรณะ)" },
      { id: "ch3_stage_8", label: "🧊 ด่าน 3-8 : ป่าผลึกน้ำแข็งปริแตกและพายุลูกเห็บ" },
      { id: "ch3_stage_9", label: "⏳ ด่าน 3-9 : วิหารสุริยคติและปฏิทินฤดูกาลร้าว" },
      { id: "ch3_stage_10", label: "🌪️ ด่าน 3-10 : จุดศูนย์กลางพายุสามฤดูวิปริต (บอสเกาะ 3)" }
    ];

    const ch4Stages = [
      { id: "ch4_stage_1", label: "🦗 ด่าน 4-1 : ชายฝั่งซากใบพรุนและกรามแมลงยักษ์ (ปากกัด)" },
      { id: "ch4_stage_2", label: "🐛 ด่าน 4-2 : โพรงรังหนอนกระทู้และดักแด้ทมิฬ" },
      { id: "ch4_stage_3", label: "🪲 ด่าน 4-3 : อุโมงค์ด้วงเจาะลำต้นและตอไม้กลวง" },
      { id: "ch4_stage_4", label: "🐜 ด่าน 4-4 : บึงน้ำหวานเพลี้ยพิษและราดำ (ปากดูด)" },
      { id: "ch4_stage_5", label: "🦟 ด่าน 4-5 : หุบเขาใบหงิกเหลืองและหมอกไวรัสพืช" },
      { id: "ch4_stage_6", label: "🕷️ ด่าน 4-6 : ป่าใยไรแดงและเข็มดูดน้ำเลี้ยง" },
      { id: "ch4_stage_7", label: "🍄 ด่าน 4-7 : ดงเส้นใยราสนิมและแผลใบไหม้ (โรคพืช)" },
      { id: "ch4_stage_8", label: "🪱 ด่าน 4-8 : เหวไส้เดือนฝอยรากปมและหนองแบคทีเรีย" },
      { id: "ch4_stage_9", label: "☠️ ด่าน 4-9 : ป้อมปราการสารพิษตกค้างและดินตาย" },
      { id: "ch4_stage_10", label: "👹 ด่าน 4-10 : บัลลังก์จอมมารแห่งความไม่รู้ (บอสใหญ่เกาะ 4)" }
    ];

    container.innerHTML = `
      ${this.isPracticeSession?.() ? `<div id="sj-admin-tools" style="background: rgba(88, 28, 135, 0.25); border: 1px solid #a855f7; border-radius: 10px; padding: 12px 16px;">
        <div style="font-weight: 800; color: #e9d5ff; font-size: 15px; margin-bottom: 8px;">
          🛡️ เครื่องมือแอดมินทดสอบด่วน (Admin Test Shortcuts)
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button id="sj-btn-unlock-all" class="retro-btn-sm" style="background: linear-gradient(180deg, #059669, #047857); border-color: #34d399; padding: 7px 14px;">
            ✅ ปลดล็อคมินิเกมทั้งหมด (10/10)
          </button>
          <button id="sj-btn-test-win" class="retro-btn-sm" style="background: linear-gradient(180deg, #1d4ed8, #1e3a8a); border-color: #60a5fa; padding: 7px 14px;">
            ⚔️ ทดสอบฉากชนะบอส (คะแนน 8/10 -> บอสหนี & เปิดประตูบท 2)
          </button>
          <button id="sj-btn-test-lose" class="retro-btn-sm" style="background: linear-gradient(180deg, #be123c, #881337); border-color: #fb7185; padding: 7px 14px;">
            💀 ทดสอบฉากแพ้บอส (คะแนน 3/10 -> บอสเยาะเย้ย & Game Over)
          </button>
          <button id="sj-btn-ch2-cine" class="retro-btn-sm" style="background: linear-gradient(180deg, #6b21a8, #4c1d95); border-color: #c084fc; padding: 7px 14px;">
            🎬 ไตเติล บทที่ 2 (เกาะพืชพรรณ)
          </button>
          <button id="sj-btn-ch3-cine" class="retro-btn-sm" style="background: linear-gradient(180deg, #d97706, #92400e); border-color: #fbbf24; padding: 7px 14px;">
            🎬 ไตเติล บทที่ 3 (เกาะฤดูกาล)
          </button>
          <button id="sj-btn-ch4-cine" class="retro-btn-sm" style="background: linear-gradient(180deg, #9f1239, #4c0519); border-color: #fb7185; padding: 7px 14px;">
            🎬 ไตเติล บทที่ 4 (เกาะแห่งศัตรูพืช)
          </button>
          <button id="sj-btn-reset-all" class="retro-btn-sm" style="background: linear-gradient(180deg, #991b1b, #450a0a); border-color: #f87171; color: #fecaca; padding: 7px 14px; font-weight: 800;">
            🔄 รีเซ็ตทุกมินิเกม & ทุกบอส (กลับจุดเริ่มต้นใหม่)
          </button>
        </div>
      </div>` : ""}

      <div style="background: rgba(15, 23, 42, 0.75); border: 1px solid #38bdf8; border-radius: 10px; padding: 12px 16px;">
        <div style="font-weight: 800; color: #38bdf8; font-size: 15px; margin-bottom: 8px;">
          🏝️ บทที่ 1 : เกาะการเกษตร (Agricultural Island — 10 ด่านพื้นฐานการเกษตรเรียงเส้นตรง + แดนล่มสลาย)
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 8px;">
          ${ch1Stages.map(s => `
            <button class="sj-stage-jump-btn retro-btn-sm" data-room="${s.id}" style="text-align: left; padding: 8px 10px; background: ${this.currentRoomId === s.id ? '#1e3a8a' : '#0f172a'}; border-color: ${this.currentRoomId === s.id ? '#fbbf24' : '#334155'};">
              ${this.currentRoomId === s.id ? '📍 ' : ''}${s.label}
            </button>
          `).join("")}
        </div>
      </div>

      <div style="background: rgba(28, 10, 45, 0.8); border: 1px solid #c084fc; border-radius: 10px; padding: 12px 16px;">
        <div style="font-weight: 800; color: #f3e8ff; font-size: 15px; margin-bottom: 4px;">
          🥀 บทที่ 2 : เกาะพืชพรรณ — ธรรมชาติหยั่งแท้ (Botanical Island — 10 ด่าน + บอสประจำเกาะที่ด่าน 10)
        </div>
        <div style="font-size: 12px; color: #cbd5e1; margin-bottom: 10px;">
          * เน้นโครงสร้างและสรีรวิทยาของพืชพรรณ (เมล็ด, รากแก้ว, ท่อลำเลียง, ใบคลอโรฟิลล์, เฟิร์นสปอร์, ดอกและเกสร, พืชกินแมลง, ผล, วงปี, มหาพฤกษา)
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 8px;">
          ${ch2Stages.map(s => `
            <button class="sj-stage-jump-btn retro-btn-sm" data-room="${s.id}" style="text-align: left; padding: 8px 10px; background: ${this.currentRoomId === s.id ? '#581c87' : '#180b28'}; border-color: ${this.currentRoomId === s.id ? '#fbbf24' : '#7e22ce'}; color: #f3e8ff;">
              ${this.currentRoomId === s.id ? '📍 ' : ''}${s.label}
            </button>
          `).join("")}
        </div>
      </div>

      <div style="background: rgba(45, 22, 8, 0.82); border: 1px solid #fbbf24; border-radius: 10px; padding: 12px 16px;">
        <div style="font-weight: 800; color: #fde68a; font-size: 15px; margin-bottom: 4px;">
          🍂 บทที่ 3 : เกาะฤดูกาล — วัฏจักรวิปริต (Seasons Island — 10 ด่าน 3 โซนฤดูกาลวิปริต + บอสประจำเกาะที่ด่าน 10)
        </div>
        <div style="font-size: 12px; color: #fed7aa; margin-bottom: 10px;">
          * แบ่งเป็น 3 โซนสภาพภูมิอากาศสุดขั้ว: โซนคิมหันต์เพลิงแล้ง (ด่าน 1-3), โซนวัสสานะมรสุมคลั่ง (ด่าน 4-6), โซนเหมันต์เยือกแข็งมรณะ (ด่าน 7-9) และจุดศูนย์กลางพายุสามฤดู (ด่าน 10)
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 8px;">
          ${ch3Stages.map(s => `
            <button class="sj-stage-jump-btn retro-btn-sm" data-room="${s.id}" style="text-align: left; padding: 8px 10px; background: ${this.currentRoomId === s.id ? '#92400e' : '#1c1208'}; border-color: ${this.currentRoomId === s.id ? '#38bdf8' : '#d97706'}; color: #fef3c7;">
              ${this.currentRoomId === s.id ? '📍 ' : ''}${s.label}
            </button>
          `).join("")}
        </div>
      </div>

      <div style="background: rgba(40, 6, 18, 0.85); border: 1px solid #fb7185; border-radius: 10px; padding: 12px 16px;">
        <div style="font-weight: 800; color: #fecdd3; font-size: 15px; margin-bottom: 4px;">
          🐛 บทที่ 4 : เกาะแห่งศัตรูพืช — รังอสูรล้างผลาญ (Pest Island — 10 ด่านเกาะสุดท้าย + จอมมารแห่งความไม่รู้ที่ด่าน 10)
        </div>
        <div style="font-size: 12px; color: #fda4af; margin-bottom: 10px;">
          * เกาะสุดท้ายที่ถูกกัดกร่อนหนักที่สุด! แบ่งเป็น 3 โซนศัตรูพืช: โซนแมลงปากกัด (ด่าน 1-3), โซนแมลงปากดูดและไวรัสพืช (ด่าน 4-6), โซนเชื้อรา แบคทีเรีย และไส้เดือนฝอย (ด่าน 7-9) สู่บัลลังก์จอมมารแห่งความไม่รู้ (ด่าน 10)
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 8px;">
          ${ch4Stages.map(s => `
            <button class="sj-stage-jump-btn retro-btn-sm" data-room="${s.id}" style="text-align: left; padding: 8px 10px; background: ${this.currentRoomId === s.id ? '#881337' : '#1f0510'}; border-color: ${this.currentRoomId === s.id ? '#a3e635' : '#e11d48'}; color: #ffe4e6;">
              ${this.currentRoomId === s.id ? '📍 ' : ''}${s.label}
            </button>
          `).join("")}
        </div>
      </div>
    `;

    // Bind events inside the modal
    const btnUnlockAll = document.getElementById("sj-btn-unlock-all");
    if (btnUnlockAll) {
      btnUnlockAll.addEventListener("click", () => {
        const reqs = ["ch1_1", "ch1_2", "ch1_3", "ch1_4", "ch1_5", "ch1_6", "ch1_7", "ch1_8", "ch1_9", "ch1_10"];
        reqs.forEach(k => { this.minigamesCompleted[k] = true; });
        Object.keys(this.WORLD_MAP).forEach(r => { this.roomsDiscovered[r] = true; });
        this.updateCh1HudQuest();
        this.saveCurrentSlot();
        this.sound.playVictory();
        this.showToastFeedback("✅ ปลดล็อคมินิเกมทั้ง 10 ด่าน และแผนที่ทั้งหมดเรียบร้อย!", "success");
      });
    }

    const btnTestWin = document.getElementById("sj-btn-test-win");
    if (btnTestWin) {
      btnTestWin.addEventListener("click", () => this.adminTestBossOutcome(true));
    }

    const btnTestLose = document.getElementById("sj-btn-test-lose");
    if (btnTestLose) {
      btnTestLose.addEventListener("click", () => this.adminTestBossOutcome(false));
    }

    const btnCh2Cine = document.getElementById("sj-btn-ch2-cine");
    if (btnCh2Cine) {
      btnCh2Cine.addEventListener("click", () => this.startChapterTransition(2, "ch2_stage_1"));
    }

    const btnCh3Cine = document.getElementById("sj-btn-ch3-cine");
    if (btnCh3Cine) {
      btnCh3Cine.addEventListener("click", () => this.startChapterTransition(3, "ch3_stage_1"));
    }

    const btnCh4Cine = document.getElementById("sj-btn-ch4-cine");
    if (btnCh4Cine) {
      btnCh4Cine.addEventListener("click", () => this.startChapterTransition(4, "ch4_stage_1"));
    }

    const btnResetAll = document.getElementById("sj-btn-reset-all");
    if (btnResetAll) {
      btnResetAll.addEventListener("click", () => this.adminResetAllProgress());
    }

    container.querySelectorAll(".sj-stage-jump-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const targetRoom = btn.getAttribute("data-room");
        if (targetRoom) {
          this.toggleStoryJournal(false);
          this.gameState = "PLAYING";
          this.sound.playCoin();
          this.loadRoom(targetRoom, 120, { practiceJump: true });
        }
      });
    });
  }

  showEndCredits(score, scoreSaved) {
    this.gameState = "CREDITS";
    const creditsOverlay = document.getElementById("end-credits-overlay");
    if (creditsOverlay) {
      creditsOverlay.classList.remove("hidden");
    }

    const content = document.getElementById("credits-content");
    if (content) {
      setTimeout(() => {
        content.classList.add("active");
        content.style.opacity = "1";
        content.style.transform = "translateY(0) scale(1)";
      }, 100);
    }

    const finalPlayerName = (this.player && this.player.name) ? this.player.name : "ผู้กล้าแห่งพืชพันธุ์";
    const finalScore = this.totalScore || score * 100;

    const nameEl = document.getElementById("credits-player-name");
    if (nameEl) nameEl.innerText = finalPlayerName;
    const scoreEl = document.getElementById("credits-score-value");
    if (scoreEl) scoreEl.innerText = `${finalScore.toLocaleString()} แต้ม`;

    const quizEl = document.getElementById("credits-quiz-score");
    if (quizEl) quizEl.innerText = `${score} / 10 ข้อ`;
    const savingEl = document.getElementById("credits-saving-text");
    if (savingEl) savingEl.innerText = "กำลังบันทึกคะแนนสู่หอเกียรติยศ...";
    document.getElementById("btn-return-home")?.classList.remove("hidden");
    const practice = this.isPracticeSession?.();
    Promise.resolve(scoreSaved).then(saved => {
      if (savingEl) savingEl.innerText = practice
        ? "โหมดทดสอบ • ไม่ส่งคะแนนขึ้นหอเกียรติยศ"
        : saved ? "🎉 บันทึกความสำเร็จลงหอเกียรติยศเรียบร้อย!" : "เกิดข้อผิดพลาดในการบันทึกคะแนน";
    });
  }

  spawnParticles(x, y, color) {
    if (this.settings && !this.settings.particles) return;
    for (let i = 0; i < 20; i++) {
      this.particles.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        life: 30,
        color: color,
      });
    }
  }


  playCutscene(events) {
    this.gameState = "CUTSCENE";
    this.cutsceneQueue = [...events];
    this.currentCutsceneStep = null;
    this.advanceCutscene();
  }

  advanceCutscene() {
    if (this.cutsceneQueue.length === 0) {
      this.gameState = this.resumeState || "PLAYING";
      this.resumeState = "PLAYING";
      this.currentCutsceneStep = null;
      return;
    }
    const step = this.cutsceneQueue.shift();
    this.currentCutsceneStep = step;
    this.cutsceneTimer = 0;

    if (step.type === "DIALOGUE") {
      this.resumeState = "CUTSCENE";
      this.openDialogue(step.speaker, step.text, step.icon);
    } else if (step.type === "MOVE_PLAYER") {
      this.player.targetX = step.x;
      this.player.moveSpeed = step.speed || 3;
    } else if (step.type === "MOVE_CAMERA") {
      this.cameraTargetX = step.x;
      this.cameraMoveSpeed = step.speed || 5;
    } else if (step.type === "CUSTOM") {
      if (step.action) step.action(this);
      this.advanceCutscene();
    }
  }

  updateCutscene() {
    if (!this.currentCutsceneStep) return;
    const step = this.currentCutsceneStep;

    if (step.type === "WAIT") {
      this.cutsceneTimer += 16.6; // approx 60fps
      if (this.cutsceneTimer >= step.ms) {
        this.advanceCutscene();
      }
    } else if (step.type === "MOVE_PLAYER") {
      const diff = this.player.targetX - this.player.x;
      if (Math.abs(diff) < this.player.moveSpeed) {
        this.player.x = this.player.targetX;
        this.player.state = "idle";
        this.advanceCutscene();
      } else {
        this.player.state = "walk";
        this.player.facingRight = diff > 0;
        this.player.x += Math.sign(diff) * this.player.moveSpeed;
        this.player.frameCount++;
      }
      this.cameraX += (this.player.x - 480 - this.cameraX) * 0.1;
    } else if (step.type === "MOVE_CAMERA") {
      const diff = this.cameraTargetX - this.cameraX;
      if (Math.abs(diff) < this.cameraMoveSpeed) {
        this.cameraX = this.cameraTargetX;
        this.advanceCutscene();
      } else {
        this.cameraX += Math.sign(diff) * this.cameraMoveSpeed;
      }
    }
  }


  playIntroCutscene() {
    this.playCutscene([
      { type: "WAIT", ms: 1000 },
      { type: "MOVE_CAMERA", x: this.cameraX + 200, speed: 2 },
      { type: "WAIT", ms: 500 },
      { type: "MOVE_CAMERA", x: this.cameraX - 50, speed: 4 },
      { type: "MOVE_PLAYER", x: this.player.x + 100, speed: 3 },
      { type: "DIALOGUE", speaker: this.player.name, icon: "👑", text: ["เช้าวันใหม่ในฟาร์มลอยฟ้า...", "เริ่มต้นปลูกผักกันเลยดีกว่า!"] }
    ]);
  }

  update() {
    this.mapAnimTimer = (this.mapAnimTimer || 0) + 0.05;
    if (this.notificationTimer > 0) {
      this.notificationTimer--;
      if (this.notificationTimer <= 0) this.notification = null;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      let p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    if (this.gameState === "CUTSCENE") {
      this.updateCutscene();
      return;
    }
    if (this.gameState === "MAIN_MENU") {
      this.updateMenuChase();
      return;
    }

    if (this.gameState === "CHAR_CUSTOMIZE") {
      this.updateCustomizationScene();
      return;
    }

    if (this.gameState !== "PLAYING") return;

    if (this.edgeTransitionCooldown && this.edgeTransitionCooldown > 0) {
      this.edgeTransitionCooldown--;
    }

    this.updateWeatherSystem();

    // Auto-trigger boss confrontation when approaching in boss_ruins (unless already defeated/unlocked Ch2)
    if (this.currentRoomId === "boss_ruins" && !this.bossConfronted && !this.chapter2Unlocked && this.player.x > 450) {
      this.bossConfronted = true;
      this.startBossConfrontation();
      return;
    }

    if (this.bossHitTimer && this.bossHitTimer > 0) {
      this.bossHitTimer--;
    }
    if (this.screenShake && this.screenShake > 0) {
      this.screenShake--;
      this.cameraX += (Math.random() - 0.5) * 8;
    }

    this.updateMovement(); // call the new movement & AI logic
    this.player.vx = this.player.dx; // map dx to vx for the physics engine

    if (
      (this.keys["Space"] || this.keys["ArrowUp"] || this.keys["KeyW"]) &&
      this.player.isGrounded
    ) {
      this.player.vy = this.player.jumpPower * -1;
      this.player.isGrounded = false;
      this.sound.playJump();
    }

    this.player.vy += this.gravity;
    this.player.x += this.player.vx;
    this.player.y += this.player.vy;

    if (this.player.y + this.player.height >= this.groundY) {
      this.player.y = this.groundY - this.player.height;
      this.player.vy = 0;
      this.player.isGrounded = true;
    }

    // Classic Right-Edge / Left-Edge Screen Transition for Chapters 2, 3, and 4 (Stages 1-10)
    const curRoom = this.WORLD_MAP[this.currentRoomId];
    if (!this.edgeTransitionCooldown || this.edgeTransitionCooldown <= 0) {
      if (this.currentRoomId === "boss_ruins" && this.chapter2Unlocked && this.player.x >= 1555) {
        this.startChapterTransition(2, "ch2_stage_1");
        return;
      }
      if (curRoom && curRoom.chapter >= 2) {
        if (this.player.x >= this.worldWidth - this.player.width - 8) {
          if (curRoom.nextStageId) {
            this.sound.playCoin();
            this.loadRoom(curRoom.nextStageId, 65);
            this.saveCurrentSlot();
            return;
          } else if (this.currentRoomId === "ch2_stage_10") {
            this.startChapterTransition(3, "ch3_stage_1");
            return;
          } else if (this.currentRoomId === "ch3_stage_10") {
            this.startChapterTransition(4, "ch4_stage_1");
            return;
          }
        }
        if (this.player.x <= 6 && (this.keys["ArrowLeft"] || this.keys["KeyA"]) && curRoom.prevStageId) {
          const prevRoom = this.WORLD_MAP[curRoom.prevStageId];
          const spawnRight = prevRoom ? Math.max(120, prevRoom.width - 110) : 1650;
          this.sound.playCoin();
          this.loadRoom(curRoom.prevStageId, spawnRight);
          this.saveCurrentSlot();
          return;
        }
      }
    }

    if (this.player.x < 0) this.player.x = 0;
    if (this.player.x > this.worldWidth - this.player.width)
      this.player.x = this.worldWidth - this.player.width;

    this.cameraX = this.player.x - 480; // 960/2 = 480 (centered)
    if (this.cameraX < 0) this.cameraX = 0;
    if (this.cameraX > this.worldWidth - 960)
      this.cameraX = this.worldWidth - 960;
  }


  updateFloatingTags() {
    const container = document.getElementById("floating-tags-container");
    if (!container) return;

    if (this.gameState !== "PLAYING") {
      if (container.innerHTML !== "") container.innerHTML = "";
      return;
    }

    let html = "";

    // 1. Hero floating nametag
    const prx = this.player.x - this.cameraX;
    const heroScreenX = ((prx + this.player.width / 2) / 960) * 100;
    const heroScreenY = ((this.player.y - 12) / 540) * 100;
    html += `<div class="floating-nametag tag-hero" style="left:${heroScreenX.toFixed(2)}%;top:${heroScreenY.toFixed(2)}%;">👑 ${this.player.name || "ผู้กล้า"}</div>`;

    // 2. Entities floating nametags
    for (let ent of this.entities) {
      const rx = ent.x - this.cameraX;
      if (rx < -80 || rx > 1040) continue;

      const screenX = ((rx + ent.width / 2) / 960) * 100;

      if (ent.type === "npc") {
        const screenY = ((ent.y - 20) / 540) * 100;
        html += `<div class="floating-nametag tag-npc" style="left:${screenX.toFixed(2)}%;top:${screenY.toFixed(2)}%;">${ent.name}</div>`;
      } else if (ent.type === "altar") {
        const screenY = ((ent.y - 40) / 540) * 100;
        html += `<div class="floating-nametag tag-altar" style="left:${screenX.toFixed(2)}%;top:${screenY.toFixed(2)}%;">${ent.icon || "🌱"} ${ent.name}</div>`;
      } else if (ent.type === "portal") {
        const isBoss = (ent.id === "portal_boss");
        let isLocked = false;
        let lockReason = "";
        if (ent.reqMinigame && (!this.minigamesCompleted || !this.minigamesCompleted[ent.reqMinigame])) {
          isLocked = true;
          lockReason = " 🔒 [ต้องผ่านมินิเกม]";
        } else if (isBoss) {
          const roomMinigameMap = {
            holy_chapel: "ch1_1",
            drawbridge: "ch1_2",
            abandoned_village: "ch1_3",
            rodenia_chapel: "ch1_4",
            sewers: "ch1_5",
            buried_church: "ch1_6",
            white_cathedral: "ch1_7",
            canyon: "ch1_8",
            pilgrimage: "ch1_9",
            lunar_gallery: "ch1_10"
          };
          for (const [rId, mgKey] of Object.entries(roomMinigameMap)) {
            if (!this.roomsDiscovered || !this.roomsDiscovered[rId]) {
              if (this.minigamesCompleted) this.minigamesCompleted[mgKey] = false;
            }
          }
          const reqs = ["ch1_1", "ch1_2", "ch1_3", "ch1_4", "ch1_5", "ch1_6", "ch1_7", "ch1_8", "ch1_9", "ch1_10"];
          const missingCount = reqs.filter(k => !this.minigamesCompleted || !this.minigamesCompleted[k]).length;
          if (missingCount > 0) {
            isLocked = true;
            lockReason = ` 🔒 [บอสสะกด: ขาดอีก ${missingCount} ด่าน]`;
          }
        }
        const screenY = ((ent.y - 40) / 540) * 100;
        const tagClass = isLocked ? "tag-portal-locked" : (isBoss ? "tag-boss-portal" : "tag-portal");
        html += `<div class="floating-nametag ${tagClass}" style="left:${screenX.toFixed(2)}%;top:${screenY.toFixed(2)}%;">${ent.name}${lockReason}</div>`;
      } else if (ent.type === "boss") {
        // เอาชื่อบนหัวบอสออกตามที่ผู้ใช้ร้องขอ
        // const screenY = ((ent.y - 45) / 540) * 100;
        // html += `<div class="floating-nametag tag-boss-portal" style="left:${screenX.toFixed(2)}%;top:${screenY.toFixed(2)}%;font-size:14px;padding:4px 12px;border:2px solid #ff2a5f;color:#ffd166;">👹 ${ent.name}</div>`;
      } else if (ent.type.startsWith("minigame")) {
        const minigameKey = ent.type.replace("minigame_", "");
        const isCompleted = this.minigamesCompleted && this.minigamesCompleted[minigameKey];
        const yOffset = isCompleted ? -75 : -40;
        const screenY = ((ent.y + yOffset) / 540) * 100;
        const statusBadge = isCompleted ? " <span style='color:#52b788;font-weight:bold;'>✅ ผ่านแล้ว</span>" : "";
        html += `<div class="floating-nametag tag-minigame" style="left:${screenX.toFixed(2)}%;top:${screenY.toFixed(2)}%;">${ent.icon || "🌱"} ${ent.name}${statusBadge}</div>`;
      }

      // Interaction prompt [E]
      const dist = Math.abs((this.player.x + this.player.width / 2) - (ent.x + ent.width / 2));
      if (dist < 65) {
        const promptY = ((ent.y - 48) / 540) * 100;
        html += `<div class="floating-nametag tag-prompt" style="left:${screenX.toFixed(2)}%;top:${promptY.toFixed(2)}%;">💬 กด [E]</div>`;
      }
    }

    container.innerHTML = html;
  }

  draw() {
    this.ctx.clearRect(0, 0, 960, 540);
    this.updateFloatingTags();

    if (this.gameState === "MAIN_MENU") {
      this.drawMenuScene();
      return;
    }

    if (this.gameState === "CHAR_CUSTOMIZE") {
      this.drawCustomizationScene();
      return;
    }

    const room = this.WORLD_MAP[this.currentRoomId] || {};
    const theme = room.theme || "sanctum";

    // Dynamic Thematic Background
    this.drawThematicBackground(theme);

    // Ground Floor
    this.drawThematicGround(theme);

    // Entities (NPCs, Altars, Items, Portals, Minigames)
    this.drawEntities();

    // Player
    const prx = this.player.x - this.cameraX;
    this.drawProceduralSprite(
      this.ctx, prx, this.player.y, this.player.width, this.player.height,
      this.player.gender || "farmer_m", this.player.state || 'idle',
      this.player.frameCount || 0, this.player.facingRight !== false,
      true // isHero
    );

    // Particles
    for (let p of this.particles) {
      this.ctx.fillStyle = p.color;
      this.ctx.fillRect(p.x, p.y, 4, 4);
    }

    // Dynamic Atmospheric Weather Overlay (Rain, Acid Drops, Spores, Ash, Dark Lightning)
    this.drawWeatherEffects();

    // On-screen notification banner
    this.drawNotificationBanner();
  }

  /* ============================================================================
     DYNAMIC WEATHER & ATMOSPHERIC EFFECTS SYSTEM (ระบบเอฟเฟกต์สภาพอากาศประจำด่าน)
     ============================================================================ */
  getRoomWeatherConfig(room) {
    if (!room) return { type: "clear", label: "☀️ ท้องฟ้าแจ่มใส", count: 14, color: "#fef08a" };
    if (room.weatherType) {
      const map = {
        // Chapter 2: Botanical Island Weather Presets
        toxic_mist: { type: "mist_spores", label: room.weatherNameTh || "🌫️ หมอกกรดกัดกร่อนเปลือกเมล็ด", count: 28, primary: "#c084fc", secondary: "#a3e635", windX: -0.6, speedY: 0.35, hasMist: true, lightningChance: 0 },
        spore_wind: { type: "wind_spores", label: room.weatherNameTh || "🍃 ลมละอองสปอร์มืดพัดรากแก้ว", count: 36, primary: "#a855f7", secondary: "#f472b6", windX: -2.6, speedY: 0.5, hasMist: false, lightningChance: 0 },
        acid_drizzle: { type: "acid_rain", label: room.weatherNameTh || "🌧️ ฝนกรดพิษกัดเซาะท่อลำเลียง", count: 48, primary: "#a3e635", secondary: "#c084fc", windX: -1.5, speedY: 6.5, hasMist: true, lightningChance: 0.002 },
        eclipsed_smog: { type: "smog_ash", label: room.weatherNameTh || "🌑 พายุเขม่ามืดบดบังคลอโรฟิลล์", count: 42, primary: "#475569", secondary: "#9333ea", windX: -2.2, speedY: 0.8, hasMist: true, lightningChance: 0 },
        mutated_spores: { type: "glowing_spores", label: room.weatherNameTh || "🍄 พายุละอองสปอร์กลายพันธุ์", count: 44, primary: "#d946ef", secondary: "#4ade80", windX: -1.2, speedY: -0.65, hasMist: true, lightningChance: 0.002 },
        cursed_pollen: { type: "pollen_gale", label: room.weatherNameTh || "🌺 พายุละอองเรณูต้องสาป", count: 50, primary: "#fb7185", secondary: "#facc15", windX: -3.2, speedY: 0.9, hasMist: false, lightningChance: 0.004 },
        acid_downpour: { type: "acid_rain", label: room.weatherNameTh || "⛈️ พายุฝนกรดพิษรุนแรง", count: 75, primary: "#84cc16", secondary: "#e879f9", windX: -2.8, speedY: 9.2, hasMist: true, lightningChance: 0.007 },
        putrid_ash: { type: "ash_storm", label: room.weatherNameTh || "☄️ พายุเถ้าเน่าเปื่อยและฟ้าผ่ามืด", count: 58, primary: "#f43f5e", secondary: "#a855f7", windX: -3.0, speedY: 1.8, hasMist: true, lightningChance: 0.012 },
        void_tempest: { type: "void_storm", label: room.weatherNameTh || "⚡ พายุหมอกทมิฬผ่าวงปี", count: 64, primary: "#e11d48", secondary: "#c084fc", windX: -3.8, speedY: 2.5, hasMist: true, lightningChance: 0.016 },
        abyssal_flora_storm: { type: "blood_acid_storm", label: room.weatherNameTh || "🩸 มหาพายุฝนกรดเลือดและสายฟ้าอสูรพฤกษา", count: 88, primary: "#ff0055", secondary: "#a3e635", windX: -3.5, speedY: 10.5, hasMist: true, lightningChance: 0.022 },

        // Chapter 3: Corrupted Seasons Island Weather Presets
        solar_heatwave: { type: "ash_storm", label: room.weatherNameTh || "☀️ คลื่นความร้อนแผดเผาและไอร้อนระอุ", count: 36, primary: "#fb923c", secondary: "#fde047", windX: -1.4, speedY: -1.2, hasMist: true, lightningChance: 0 },
        ember_sandstorm: { type: "pollen_gale", label: room.weatherNameTh || "🏜️ พายุฝุ่นทรายร้อนและไอน้ำเค็มพิษ", count: 52, primary: "#f59e0b", secondary: "#fed7aa", windX: -3.8, speedY: 0.6, hasMist: true, lightningChance: 0.002 },
        wildfire_ash: { type: "ash_storm", label: room.weatherNameTh || "🔥 พายุลูกไฟและเถ้าถ่านไฟป่าทมิฬ", count: 60, primary: "#ef4444", secondary: "#f97316", windX: -2.5, speedY: -1.6, hasMist: true, lightningChance: 0.006 },
        monsoon_gale: { type: "acid_rain", label: room.weatherNameTh || "⛈️ ลมกรรโชกแรงและฝนกรดมรสุม", count: 68, primary: "#38bdf8", secondary: "#818cf8", windX: -3.2, speedY: 8.5, hasMist: true, lightningChance: 0.01 },
        typhoon_downpour: { type: "acid_rain", label: room.weatherNameTh || "🌊 พายุฝนไต้ฝุ่นทะลักและสายฟ้าฟาด", count: 82, primary: "#0ea5e9", secondary: "#e0f2fe", windX: -4.2, speedY: 10.5, hasMist: true, lightningChance: 0.016 },
        acid_tempest: { type: "blood_acid_storm", label: room.weatherNameTh || "⚡ มหาพายุฝนชะล้างหน้าดินและฟ้าผ่ามืด", count: 78, primary: "#6366f1", secondary: "#38bdf8", windX: -3.8, speedY: 9.8, hasMist: true, lightningChance: 0.02 },
        black_frost: { type: "cryo_snow", label: room.weatherNameTh || "❄️ หิมะทมิฬและหมอกแม่คะนิ้งสีเลือด", count: 48, primary: "#e0f2fe", secondary: "#f43f5e", windX: -1.5, speedY: 1.4, hasMist: true, lightningChance: 0 },
        dark_hailstorm: { type: "void_storm", label: room.weatherNameTh || "🧊 พายุลูกเห็บทมิฬและลมหนาวกรีดแทง", count: 64, primary: "#67e8f9", secondary: "#c084fc", windX: -3.6, speedY: 5.2, hasMist: true, lightningChance: 0.008 },
        blizzard_vortex: { type: "void_storm", label: room.weatherNameTh || "🌨️ พายุหิมะวิปริตและสายฟ้าเยือกแข็ง", count: 72, primary: "#a5f3fc", secondary: "#e879f9", windX: -4.4, speedY: 3.4, hasMist: true, lightningChance: 0.016 },
        tri_season_cataclysm: { type: "blood_acid_storm", label: room.weatherNameTh || "🌪️ มหาพายุสามฤดูวิปริต (เพลิงแล้ง-มรสุม-ลูกเห็บทมิฬ)", count: 92, primary: "#fb923c", secondary: "#38bdf8", windX: -4.5, speedY: 8.8, hasMist: true, lightningChance: 0.026 },

        // Chapter 4: Pest & Pathogen Abyss Island Weather Presets
        locust_swarm: { type: "pollen_gale", label: room.weatherNameTh || "🦗 พายุฝูงตั๊กแตนอสูรและเศษใบไม้ขาดวิ่น", count: 55, primary: "#84cc16", secondary: "#eab308", windX: -4.0, speedY: 0.8, hasMist: false, lightningChance: 0.003 },
        silk_ash: { type: "mist_spores", label: room.weatherNameTh || "🐛 ละอองใยไหมพิษและมูลหนอนกระทู้", count: 48, primary: "#a3e635", secondary: "#d9f99d", windX: -1.8, speedY: 1.1, hasMist: true, lightningChance: 0 },
        frass_storm: { type: "wind_spores", label: room.weatherNameTh || "🪲 พายุขุยไม้พิษและละอองด้วงเจาะลำต้น", count: 54, primary: "#ca8a04", secondary: "#a3e635", windX: -3.2, speedY: 1.4, hasMist: true, lightningChance: 0.005 },
        honeydew_rain: { type: "acid_rain", label: room.weatherNameTh || "🐜 ฝนน้ำหวานเหนียวและสปอร์ราดำมืด", count: 62, primary: "#10b981", secondary: "#475569", windX: -1.8, speedY: 7.2, hasMist: true, lightningChance: 0.005 },
        virus_miasma: { type: "glowing_spores", label: room.weatherNameTh || "🦟 หมอกพิษไวรัสพืชสีเหลืองหม่นและฝูงแมลงหวี่ขาว", count: 58, primary: "#facc15", secondary: "#f8fafc", windX: -2.4, speedY: -0.5, hasMist: true, lightningChance: 0.008 },
        crimson_mites: { type: "pollen_gale", label: room.weatherNameTh || "🕷️ พายุฝุ่นไรแดงและเส้นใยสูบโลหิตพืช", count: 66, primary: "#ef4444", secondary: "#fca5a5", windX: -3.8, speedY: 1.2, hasMist: true, lightningChance: 0.012 },
        rust_spores: { type: "wind_spores", label: room.weatherNameTh || "🍄 พายุสปอร์ราสนิมสีส้มเลือดและหมอกเน่าคอดิน", count: 68, primary: "#ea580c", secondary: "#a855f7", windX: -3.0, speedY: 0.9, hasMist: true, lightningChance: 0.012 },
        necrotic_acid: { type: "acid_rain", label: room.weatherNameTh || "🪱 ฝนกรดแบคทีเรียเน่าเละและไส้เดือนฝอยพิษ", count: 78, primary: "#84cc16", secondary: "#be123c", windX: -2.9, speedY: 9.5, hasMist: true, lightningChance: 0.016 },
        apocalypse_swarm: { type: "void_storm", label: room.weatherNameTh || "☠️ พายุหมอกสารเคมีตกค้างและสายฟ้าสีเลือด", count: 84, primary: "#e11d48", secondary: "#a3e635", windX: -4.0, speedY: 3.0, hasMist: true, lightningChance: 0.022 },
        overlord_cataclysm: { type: "blood_acid_storm", label: room.weatherNameTh || "👹 มหาพายุล้างผลาญของจอมมารแห่งความไม่รู้", count: 96, primary: "#ff0055", secondary: "#a3e635", windX: -4.2, speedY: 10.8, hasMist: true, lightningChance: 0.03 }
      };
      if (map[room.weatherType]) return map[room.weatherType];
    }

    // Chapter 1 Thematic Weather
    const theme = room.theme || "sanctum";
    if (theme === "cataclysm") {
      return { type: "ash_storm", label: "🌋 พายุเถ้าถ่านแดนล่มสลาย", count: 45, primary: "#ff4d6d", secondary: "#ff9e00", windX: -1.8, speedY: -1.1, hasMist: false, lightningChance: 0.01 };
    } else if (theme === "storm") {
      return { type: "gentle_rain", label: "🌦️ ละอองฝนเวหาชุ่มฉ่ำ", count: 35, primary: "#7dd3fc", secondary: "#bae6fd", windX: -0.8, speedY: 5.5, hasMist: false, lightningChance: 0 };
    } else if (theme === "lab") {
      return { type: "cryo_snow", label: "❄️ ละอองความเย็นไครโอเจนิก (-18°C)", count: 30, primary: "#67e8f9", secondary: "#ffffff", windX: -0.4, speedY: 0.9, hasMist: true, lightningChance: 0 };
    } else if (theme === "cathedral") {
      return { type: "golden_breeze", label: "🌾 สายลมละอองรวงทอง", count: 26, primary: "#fde047", secondary: "#fdba74", windX: -1.6, speedY: 0.4, hasMist: false, lightningChance: 0 };
    } else if (theme === "lunar") {
      return { type: "starlight", label: "✨ ละอองแสงดาวพฤกษาจันทรา", count: 28, primary: "#e879f9", secondary: "#38bdf8", windX: -0.3, speedY: -0.45, hasMist: false, lightningChance: 0 };
    }
    return { type: "sun_pollen", label: "🍃 สายลมละอองเกสรธรรมชาติ", count: 18, primary: "#bbf7d0", secondary: "#fef08a", windX: -0.7, speedY: 0.35, hasMist: false, lightningChance: 0 };
  }

  initRoomWeather(room) {
    const cfg = this.getRoomWeatherConfig(room);
    this.weatherConfig = cfg;
    this.weatherParticles = [];
    this.weatherSplashes = [];
    this.weatherLightningAlpha = 0;
    this.weatherLightningBolt = null;

    const count = cfg.count || 24;
    for (let i = 0; i < count; i++) {
      this.weatherParticles.push({
        x: Math.random() * 960,
        y: Math.random() * 440,
        vx: cfg.windX + (Math.random() - 0.5) * 0.8,
        vy: cfg.speedY + (Math.random() - 0.5) * 0.6,
        size: 2 + Math.random() * 3.5,
        color: (i % 2 === 0) ? cfg.primary : cfg.secondary,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  updateWeatherSystem() {
    if (!this.weatherConfig || !this.weatherParticles) {
      const room = this.WORLD_MAP[this.currentRoomId];
      this.initRoomWeather(room);
    }
    const cfg = this.weatherConfig;
    if (!cfg) return;

    const gy = this.groundY || 440;
    const isRain = (cfg.type === "acid_rain" || cfg.type === "blood_acid_storm" || cfg.type === "gentle_rain");

    for (let i = 0; i < this.weatherParticles.length; i++) {
      const p = this.weatherParticles[i];
      p.phase += 0.06;
      p.x += p.vx + (isRain ? 0 : Math.sin(p.phase) * 0.45);
      p.y += p.vy;

      if (p.x < -20) p.x = 975;
      if (p.x > 980) p.x = -15;

      if (p.y > gy) {
        if (isRain && this.weatherSplashes.length < 36 && Math.random() < 0.45) {
          this.weatherSplashes.push({
            x: p.x,
            y: gy - 1,
            radius: 1.5,
            maxRadius: 6 + Math.random() * 5,
            color: p.color,
            alpha: 0.85
          });
        }
        p.y = -10;
        p.x = Math.random() * 960;
      } else if (p.y < -15) {
        p.y = gy - 4;
        p.x = Math.random() * 960;
      }
    }

    for (let i = this.weatherSplashes.length - 1; i >= 0; i--) {
      const s = this.weatherSplashes[i];
      s.radius += 0.55;
      s.alpha -= 0.07;
      if (s.alpha <= 0 || s.radius >= s.maxRadius) {
        this.weatherSplashes.splice(i, 1);
      }
    }

    // Trigger occasional dark lightning bolt in high-corruption stages
    if (cfg.lightningChance > 0 && Math.random() < cfg.lightningChance && this.weatherLightningAlpha <= 0.05) {
      this.weatherLightningAlpha = 0.55;
      const startX = 120 + Math.random() * 720;
      const pts = [{ x: startX, y: 0 }];
      let cx = startX;
      let cy = 0;
      while (cy < gy) {
        cx += (Math.random() - 0.5) * 55;
        cy += 35 + Math.random() * 35;
        pts.push({ x: cx, y: Math.min(gy, cy) });
      }
      this.weatherLightningBolt = {
        points: pts,
        color: cfg.primary || "#ff0055"
      };
    }

    if (this.weatherLightningAlpha > 0) {
      this.weatherLightningAlpha = Math.max(0, this.weatherLightningAlpha - 0.04);
      if (this.weatherLightningAlpha <= 0) {
        this.weatherLightningBolt = null;
      }
    }
  }

  drawWeatherEffects() {
    if (!this.weatherConfig || !this.weatherParticles) return;
    const ctx = this.ctx;
    const cfg = this.weatherConfig;
    const w = 960;
    const gy = this.groundY || 440;
    const frame = this.player ? (this.player.frameCount || 0) : 0;
    const isRain = (cfg.type === "acid_rain" || cfg.type === "blood_acid_storm" || cfg.type === "gentle_rain");

    ctx.save();

    // 1. Corrosive Low-Lying Ground Mist / Smog Band
    if (cfg.hasMist) {
      const mistGrad = ctx.createLinearGradient(0, gy - 85, 0, gy + 10);
      mistGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
      mistGrad.addColorStop(0.65, cfg.type === "smog_ash" ? "rgba(30, 15, 45, 0.36)" : "rgba(88, 28, 135, 0.24)");
      mistGrad.addColorStop(1, cfg.type === "blood_acid_storm" ? "rgba(190, 18, 60, 0.38)" : "rgba(126, 34, 206, 0.34)");
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, gy - 85, w, 95);
    }

    // 2. Weather Particles (Acid Rain Streaks, Wind Spores, Ash Embers, Pollen)
    for (let i = 0; i < this.weatherParticles.length; i++) {
      const p = this.weatherParticles[i];
      if (isRain) {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = (cfg.type === "blood_acid_storm") ? 2.2 : 1.6;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.vx * 1.6, p.y + p.vy * 1.4);
        ctx.stroke();
      } else if (cfg.type === "wind_spores" || cfg.type === "pollen_gale" || cfg.type === "void_storm") {
        // Wind streak + glowing spore orb
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.2;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 4.5, p.y - p.vy * 2);
        ctx.stroke();

        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.75, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Floating Spores, Ash, or Sun Pollen
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.65 + Math.sin(frame * 0.08 + i) * 0.25;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Acid / Rain Ground Splash Rings
    for (let i = 0; i < this.weatherSplashes.length; i++) {
      const s = this.weatherSplashes[i];
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = Math.max(0, s.alpha);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, s.radius, s.radius * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 4. Jagged Dark Lightning Bolt & Sky Flash
    if (this.weatherLightningAlpha > 0) {
      ctx.fillStyle = cfg.primary || "#ff0055";
      ctx.globalAlpha = this.weatherLightningAlpha * 0.28;
      ctx.fillRect(0, 0, w, 540);

      if (this.weatherLightningBolt && this.weatherLightningBolt.points.length > 1) {
        const pts = this.weatherLightningBolt.points;
        ctx.globalAlpha = Math.min(1, this.weatherLightningAlpha * 1.7);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let k = 1; k < pts.length; k++) {
          ctx.lineTo(pts[k].x, pts[k].y);
        }
        ctx.stroke();

        ctx.strokeStyle = this.weatherLightningBolt.color;
        ctx.lineWidth = 7;
        ctx.globalAlpha = this.weatherLightningAlpha * 0.6;
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  drawFloatingIsland(ctx, x, y, width, height, opts = {}) {
    ctx.save();

    // Hanging roots and underside crags of distant floating island
    ctx.fillStyle = opts.stoneColor || "#4a3525";
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.lineTo(x + width, y + 8);
    ctx.lineTo(x + width * 0.88, y + height * 0.6);
    ctx.lineTo(x + width * 0.55, y + height);
    ctx.lineTo(x + width * 0.42, y + height * 0.85);
    ctx.lineTo(x + width * 0.22, y + height * 0.95);
    ctx.lineTo(x + width * 0.06, y + height * 0.5);
    ctx.closePath();
    ctx.fill();

    // Dark rock underside shadow
    ctx.fillStyle = opts.darkStoneColor || "#312217";
    ctx.beginPath();
    ctx.moveTo(x + width * 0.42, y + 8);
    ctx.lineTo(x + width * 0.72, y + 8);
    ctx.lineTo(x + width * 0.55, y + height);
    ctx.closePath();
    ctx.fill();

    // Dangling Root Vines
    ctx.strokeStyle = opts.vineColor || "#2d6a4f";
    ctx.lineWidth = 1.5;
    const vCount = opts.vineCount || 3;
    for (let v = 0; v < vCount; v++) {
      const vx = x + width * (0.2 + v * (0.6 / vCount));
      const vh = height + 6 + (v % 2) * 10;
      ctx.beginPath();
      ctx.moveTo(vx, y + height * 0.4);
      ctx.quadraticCurveTo(vx + Math.sin(v * 2) * 4, y + height * 0.75, vx, y + vh);
      ctx.stroke();
    }

    // Sky Waterfall cascading off the floating island into the clouds
    if (opts.hasWaterfall) {
      ctx.fillStyle = "rgba(144, 224, 239, 0.85)";
      ctx.fillRect(x + width * 0.18, y + 4, 8, height + 35);
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.fillRect(x + width * 0.18 + 1, y + height + 30, 6, 4);
    }

    // Island Top Soil & Turf
    ctx.fillStyle = opts.soilColor || "#5a3a22";
    ctx.fillRect(x, y + 2, width, 8);
    ctx.fillStyle = opts.grassColor || "#52b788";
    ctx.fillRect(x - 2, y - 2, width + 4, 6);

    // Island Features (Windmill, Tree, Greenhouse)
    const frame = this.player ? (this.player.frameCount || 0) : 0;
    if (opts.feature === "windmill") {
      const mx = x + width * 0.5;
      ctx.fillStyle = "#8a5a36";
      ctx.fillRect(mx - 5, y - 24, 10, 24);
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      const sailAng = frame * 0.04;
      for (let s = 0; s < 4; s++) {
        const a = sailAng + s * Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(mx, y - 20);
        ctx.lineTo(mx + Math.cos(a) * 16, y - 20 + Math.sin(a) * 16);
        ctx.stroke();
      }
    } else if (opts.feature === "tree") {
      const tx = x + width * 0.45;
      ctx.fillStyle = "#5c4033";
      ctx.fillRect(tx - 3, y - 16, 6, 16);
      ctx.fillStyle = opts.foliageColor || "#2d6a4f";
      ctx.beginPath();
      ctx.arc(tx, y - 20, 12, 0, Math.PI * 2);
      ctx.fill();
      if (opts.hasFruit) {
        ctx.fillStyle = "#e63946";
        ctx.beginPath();
        ctx.arc(tx - 3, y - 22, 2.5, 0, Math.PI * 2);
        ctx.arc(tx + 4, y - 18, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (opts.feature === "greenhouse") {
      const gx = x + width * 0.3;
      ctx.fillStyle = "rgba(216, 243, 220, 0.65)";
      ctx.strokeStyle = "#40916c";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(gx + 14, y, 14, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  drawThematicBackground(theme) {
    const ctx = this.ctx;
    const w = 960;
    const h = 540;
    const gy = this.groundY; // 440 (exact anchor for ground continuity)
    const frame = this.player ? (this.player.frameCount || 0) : 0;

    if (theme === "cataclysm") {
      // Apocalyptic Void Sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
      skyGrad.addColorStop(0, "#2b0a1a");
      skyGrad.addColorStop(0.5, "#520011");
      skyGrad.addColorStop(1, "#140107");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);
    } else if (theme === "sanctum") {
      // 1. Sky Nursery Island (เกาะเรือนเพาะชำลอยฟ้า)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
      skyGrad.addColorStop(0, "#70c1b3");
      skyGrad.addColorStop(0.5, "#d8f3dc");
      skyGrad.addColorStop(1, "#b7e4c7");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Distant Floating Sky Pods (Upper sky)
      this.drawFloatingIsland(ctx, 80 - (this.cameraX * 0.05) % 400, 120, 120, 40, { feature: "greenhouse", grassColor: "#70e000" });
      this.drawFloatingIsland(ctx, 420 - (this.cameraX * 0.05) % 500, 140, 140, 50, { feature: "tree", hasFruit: true });
      this.drawFloatingIsland(ctx, 760 - (this.cameraX * 0.05) % 600, 110, 110, 38, { feature: "greenhouse" });

      // Greenhouse Grand Glass Arches (Seamlessly anchored from top down to groundY)
      ctx.strokeStyle = "rgba(45, 106, 79, 0.35)";
      ctx.lineWidth = 4;
      for (let i = 0; i < 7; i++) {
        const gx = i * 200 - (this.cameraX * 0.15) % 200;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx, 100);
        ctx.quadraticCurveTo(gx + 100, 20, gx + 200, 100);
        ctx.lineTo(gx + 200, gy);
        ctx.stroke();
      }

      // Sunbeams streaming from ceiling down into the soil
      const sunbeam = ctx.createLinearGradient(120, 0, 350, gy);
      sunbeam.addColorStop(0, "rgba(255, 255, 200, 0.3)");
      sunbeam.addColorStop(1, "rgba(255, 255, 200, 0.02)");
      ctx.fillStyle = sunbeam;
      ctx.beginPath();
      ctx.moveTo(100, 0); ctx.lineTo(260, 0); ctx.lineTo(480, gy); ctx.lineTo(220, gy);
      ctx.fill();

      // Nursery Planter Benches along the back horizon (Anchored directly to groundY)
      for (let i = 0; i < 6; i++) {
        const px = i * 220 + 30 - (this.cameraX * 0.25) % 220;
        ctx.fillStyle = "#6c584c";
        ctx.fillRect(px, gy - 26, 120, 26);
        ctx.fillStyle = "#52b788";
        for (let s = 0; s < 5; s++) {
          ctx.beginPath();
          ctx.arc(px + 15 + s * 22, gy - 28, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

    } else if (theme === "ruins") {
      // 2. Restored Farmland Island (เกาะทุ่งกสิกรรมฟื้นฟูดิน)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
      skyGrad.addColorStop(0, "#48cae4");
      skyGrad.addColorStop(0.6, "#caf0f8");
      skyGrad.addColorStop(1, "#b7e4c7");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Drifting clouds in upper sky
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      for (let i = 0; i < 4; i++) {
        const cx = i * 320 - (this.cameraX * 0.05 + frame * 0.1) % 320;
        ctx.beginPath();
        ctx.arc(cx + 60, 60, 28, 0, Math.PI * 2);
        ctx.arc(cx + 90, 50, 36, 0, Math.PI * 2);
        ctx.arc(cx + 120, 60, 28, 0, Math.PI * 2);
        ctx.fill();
      }

      // Distant Floating Sky Islands (Upper-mid sky)
      this.drawFloatingIsland(ctx, 100 - (this.cameraX * 0.08) % 500, 130, 160, 50, { feature: "windmill", hasWaterfall: true });
      this.drawFloatingIsland(ctx, 500 - (this.cameraX * 0.08) % 600, 150, 180, 55, { feature: "tree", foliageColor: "#52b788" });

      // Hot Air Balloon in background sky
      const bx = (frame * 0.3 - this.cameraX * 0.04) % (w + 200) - 100;
      ctx.fillStyle = "#f77f00";
      ctx.beginPath();
      ctx.arc(bx + 50, 90, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#eae2b7";
      ctx.fillRect(bx + 45, 110, 10, 8);

      // Rolling Farmland Hills Backdrop (Connecting seamlessly down to groundY)
      ctx.fillStyle = "#74c69d";
      ctx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 0; x <= w; x += 30) {
        const hillH = 40 + Math.sin((x + this.cameraX * 0.15) * 0.008) * 25;
        ctx.lineTo(x, gy - hillH);
      }
      ctx.lineTo(w, gy);
      ctx.fill();

      // Red Barn on the backdrop hill (Anchored to the hill slope)
      const barnX = 350 - (this.cameraX * 0.18) % 700;
      ctx.fillStyle = "#b93c3c";
      ctx.fillRect(barnX, gy - 75, 75, 55);
      ctx.fillStyle = "#f8f9fa";
      ctx.beginPath();
      ctx.moveTo(barnX - 5, gy - 75); ctx.lineTo(barnX + 37, gy - 105); ctx.lineTo(barnX + 80, gy - 75);
      ctx.fill();
      ctx.fillStyle = "#ced4da";
      ctx.fillRect(barnX + 80, gy - 95, 22, 75);

      // Wooden Farm Fences (Firmly planted directly in groundY)
      for (let i = 0; i < 14; i++) {
        const fx = i * 90 - (this.cameraX * 0.3) % 90;
        ctx.fillStyle = "#9c6644";
        ctx.fillRect(fx, gy - 32, 6, 32);
        ctx.fillRect(fx - 10, gy - 26, 100, 5);
        ctx.fillRect(fx - 10, gy - 12, 100, 5);
      }

    } else if (theme === "storm") {
      // 3. Sky Orchard & Waterfalls (เกาะสวนผลไม้และน้ำตกเวหา)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
      skyGrad.addColorStop(0, "#f39a59");
      skyGrad.addColorStop(0.5, "#fdba74");
      skyGrad.addColorStop(1, "#bbf7d0");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Distant Orchard Islets with Cascading Waterfalls
      this.drawFloatingIsland(ctx, 60 - (this.cameraX * 0.08) % 450, 110, 150, 48, { feature: "tree", hasFruit: true, hasWaterfall: true });
      this.drawFloatingIsland(ctx, 400 - (this.cameraX * 0.08) % 550, 135, 170, 55, { feature: "tree", hasFruit: true, hasWaterfall: true });
      this.drawFloatingIsland(ctx, 740 - (this.cameraX * 0.08) % 650, 100, 140, 45, { feature: "tree", hasFruit: true });

      // Translucent Rainbow Mist in sky
      ctx.strokeStyle = "rgba(255, 200, 220, 0.4)";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(w * 0.65, 240, 160, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      // Backdrop Orchard Hills (Flowing smoothly into groundY)
      ctx.fillStyle = "#52b788";
      ctx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 0; x <= w; x += 30) {
        const hillH = 35 + Math.sin((x + this.cameraX * 0.15) * 0.007) * 20;
        ctx.lineTo(x, gy - hillH);
      }
      ctx.lineTo(w, gy);
      ctx.fill();

      // Orchard Fruit Trees (Rooted directly in groundY)
      for (let i = 0; i < 7; i++) {
        const tx = i * 160 + 50 - (this.cameraX * 0.25) % 160;
        ctx.fillStyle = "#5c4033";
        ctx.fillRect(tx + 22, gy - 65, 12, 65);
        ctx.fillStyle = "#2d6a4f";
        ctx.beginPath();
        ctx.arc(tx + 28, gy - 75, 34, 0, Math.PI * 2);
        ctx.fill();
        // Red Apples on tree
        ctx.fillStyle = "#e63946";
        ctx.beginPath();
        ctx.arc(tx + 18, gy - 85, 4.5, 0, Math.PI * 2);
        ctx.arc(tx + 40, gy - 78, 4.5, 0, Math.PI * 2);
        ctx.arc(tx + 26, gy - 65, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Flowing Irrigation Canal Stream along the backdrop (Seated right at groundY)
      ctx.fillStyle = "rgba(72, 202, 228, 0.55)";
      ctx.fillRect(0, gy - 14, w, 14);
      ctx.fillStyle = "#caf0f8";
      for (let i = 0; i < 8; i++) {
        const rx = (i * 140 + frame * 1.5 - this.cameraX * 0.3) % w;
        ctx.fillRect(rx, gy - 10 + (i % 2) * 4, 30, 2);
      }

    } else if (theme === "chapel") {
      // 4. Floating Botanical Sanctuary (เกาะพฤกษศาสตร์สมุนไพรลอยฟ้า)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
      skyGrad.addColorStop(0, "#9d4edd");
      skyGrad.addColorStop(0.5, "#e0aaff");
      skyGrad.addColorStop(1, "#d8f3dc");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Distant Lavender Floating Terraces
      this.drawFloatingIsland(ctx, 90 - (this.cameraX * 0.08) % 480, 120, 160, 50, { grassColor: "#9d4edd", feature: "tree", foliageColor: "#7209b7" });
      this.drawFloatingIsland(ctx, 500 - (this.cameraX * 0.08) % 600, 140, 180, 55, { grassColor: "#9d4edd", hasWaterfall: true });

      // Floating Pollen Dust in breeze
      ctx.fillStyle = "#fee440";
      for (let i = 0; i < 16; i++) {
        const px = (i * 63 + frame * 0.4) % w;
        const py = 80 + (i * 37 + Math.sin(frame * 0.05 + i) * 15) % 220;
        ctx.fillRect(px, py, 2.5, 2.5);
      }

      // Backdrop Herb Slopes (Connecting smoothly to groundY)
      ctx.fillStyle = "#8338ec";
      ctx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 0; x <= w; x += 30) {
        const hillH = 30 + Math.sin((x + this.cameraX * 0.16) * 0.008) * 18;
        ctx.lineTo(x, gy - hillH);
      }
      ctx.lineTo(w, gy);
      ctx.fill();

      // Blooming Lavender Beds & Trellises (Rooted firmly in groundY)
      for (let i = 0; i < 16; i++) {
        const lx = i * 75 - (this.cameraX * 0.26) % 75;
        ctx.fillStyle = "#5a189a";
        ctx.fillRect(lx, gy - 38, 22, 38);
        ctx.fillStyle = "#c77dff";
        ctx.fillRect(lx + 3, gy - 48, 16, 14);
      }

    } else if (theme === "catacombs") {
      // 5. Sub-Island Rhizosphere (เกาะห้องทดลองรากพืชใต้พิภพ)
      ctx.fillStyle = "#180e08";
      ctx.fillRect(0, 0, w, h);

      // Open Chasm in center showing the open sky below the floating island
      const abyssGrad = ctx.createLinearGradient(0, 180, 0, gy);
      abyssGrad.addColorStop(0, "#180e08");
      abyssGrad.addColorStop(0.6, "#1d3557");
      abyssGrad.addColorStop(1, "#457b9d");
      ctx.fillStyle = abyssGrad;
      ctx.fillRect(0, 160, w, gy - 160);

      // Giant Living Roots vaulting down from ceiling into groundY
      ctx.strokeStyle = "#bc6c25";
      ctx.lineWidth = 6;
      for (let i = 0; i < 6; i++) {
        const rx = i * 200 - (this.cameraX * 0.18) % 200;
        ctx.beginPath();
        ctx.moveTo(rx, 0);
        ctx.bezierCurveTo(rx + 50, 120, rx - 40, 260, rx + 20, gy);
        ctx.stroke();
      }

      // Bioluminescent Giant Mushrooms (Sprouting directly from groundY)
      for (let i = 0; i < 9; i++) {
        const mx = i * 130 + 35 - (this.cameraX * 0.28) % 130;
        ctx.fillStyle = (i % 2 === 0) ? "#2ec4b6" : "#00f5d4";
        ctx.beginPath();
        ctx.arc(mx, gy - 20, 14, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = "#f8f9fa";
        ctx.fillRect(mx - 3, gy - 20, 6, 20);
      }

    } else if (theme === "city") {
      // 6. Solar AgriTech Sky City (เกาะนครเกษตรอัจฉริยะลอยฟ้า)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
      skyGrad.addColorStop(0, "#03045e");
      skyGrad.addColorStop(0.5, "#0077b6");
      skyGrad.addColorStop(1, "#48cae4");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Distant Floating City Platforms
      this.drawFloatingIsland(ctx, 100 - (this.cameraX * 0.08) % 500, 120, 160, 50, { grassColor: "#00f5d4" });
      this.drawFloatingIsland(ctx, 480 - (this.cameraX * 0.08) % 600, 145, 190, 60, { grassColor: "#00f5d4" });

      // Delivery Drones in sky
      for (let d = 0; d < 3; d++) {
        const dx = (frame * 0.8 + d * 300 - this.cameraX * 0.12) % (w + 100) - 50;
        ctx.fillStyle = "#00f5d4";
        ctx.fillRect(dx, 70 + d * 22, 14, 5);
        ctx.fillRect(dx + 4, 66 + d * 22, 6, 4);
      }

      // Vertical Hydroponic Towers (Foundations seated firmly on groundY)
      for (let i = 0; i < 6; i++) {
        const tx = i * 190 + 20 - (this.cameraX * 0.22) % 190;
        ctx.fillStyle = "#0f1f38";
        ctx.fillRect(tx, gy - 260, 75, 260);
        ctx.fillStyle = (i % 2 === 0) ? "rgba(181, 23, 158, 0.75)" : "rgba(76, 201, 240, 0.75)";
        for (let j = 0; j < 5; j++) {
          ctx.fillRect(tx + 8, gy - 240 + j * 44, 59, 22);
        }
      }

      // Angled IoT Solar Panels (Anchored directly to groundY)
      for (let i = 0; i < 7; i++) {
        const sx = i * 170 + 60 - (this.cameraX * 0.28) % 170;
        ctx.fillStyle = "#1d3557";
        ctx.beginPath();
        ctx.moveTo(sx, gy); ctx.lineTo(sx + 35, gy - 30); ctx.lineTo(sx + 75, gy - 30); ctx.lineTo(sx + 40, gy);
        ctx.fill();
      }

    } else if (theme === "sewer") {
      // 7. Celestial Aquaponics Island (เกาะบึงน้ำลอยฟ้าอควาโปนิกส์)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
      skyGrad.addColorStop(0, "#1b4332");
      skyGrad.addColorStop(0.5, "#40916c");
      skyGrad.addColorStop(1, "#95d5b2");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Distant Floating Wetland Reserves
      this.drawFloatingIsland(ctx, 70 - (this.cameraX * 0.08) % 450, 120, 150, 50, { hasWaterfall: true });
      this.drawFloatingIsland(ctx, 440 - (this.cameraX * 0.08) % 550, 140, 170, 55, { feature: "tree" });

      // Aquaponics Water Lake Backdrop (Seamlessly touching groundY)
      ctx.fillStyle = "rgba(46, 196, 182, 0.6)";
      ctx.fillRect(0, gy - 35, w, 35);

      // Tall Cattails & Reeds (Rooted directly in groundY)
      for (let i = 0; i < 18; i++) {
        const rx = i * 60 - (this.cameraX * 0.25) % 60;
        ctx.fillStyle = "#2d6a4f";
        ctx.fillRect(rx, gy - 65, 4, 65);
        ctx.fillStyle = "#6f4e37";
        ctx.fillRect(rx - 2, gy - 55, 8, 22);
      }

      // Blooming Lotus Water Lilies (Sitting on water level above groundY)
      for (let i = 0; i < 8; i++) {
        const lx = i * 140 + 25 - (this.cameraX * 0.28) % 140;
        ctx.fillStyle = "#38b000";
        ctx.beginPath();
        ctx.arc(lx, gy - 16, 12, 0, Math.PI * 1.8);
        ctx.fill();
        ctx.fillStyle = "#ff70a6";
        ctx.beginPath();
        ctx.arc(lx + 4, gy - 20, 6, 0, Math.PI * 2);
        ctx.fill();
      }

    } else if (theme === "skywalk") {
      // 8. Skyward Terrace Rice Island (เกาะนาขั้นบันไดเสียดฟ้า)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
      skyGrad.addColorStop(0, "#1d3557");
      skyGrad.addColorStop(0.5, "#457b9d");
      skyGrad.addColorStop(1, "#a8dadc");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Distant Terraced Floating Paddy Steps (Ascending in the clouds)
      for (let i = 0; i < 4; i++) {
        const ty = 100 + i * 40;
        const tx = i * 120 - (this.cameraX * 0.08) % 400;
        this.drawFloatingIsland(ctx, tx, ty, 200, 42, { grassColor: (i % 2 === 0) ? "#52b788" : "#95d5b2", hasWaterfall: true });
      }

      // Backdrop Rice Terrace Ridges (Stepping down right into groundY)
      for (let i = 0; i < 3; i++) {
        const ry = gy - 70 + i * 25;
        ctx.fillStyle = (i % 2 === 0) ? "#40916c" : "#52b788";
        ctx.beginPath();
        ctx.moveTo(0, ry);
        for (let x = 0; x <= w; x += 40) {
          ctx.lineTo(x, ry + Math.sin((x + this.cameraX * 0.15) * 0.01) * 8);
        }
        ctx.lineTo(w, gy);
        ctx.lineTo(0, gy);
        ctx.fill();
      }

      // Wooden Scarecrow with Straw Hat (Standing firmly planted in groundY)
      const scx = 420 - (this.cameraX * 0.3) % 700;
      ctx.fillStyle = "#8d5b4c";
      ctx.fillRect(scx, gy - 70, 6, 70);
      ctx.fillRect(scx - 20, gy - 55, 46, 6);
      ctx.fillStyle = "#e9c46a";
      ctx.beginPath();
      ctx.arc(scx + 3, gy - 75, 10, 0, Math.PI * 2);
      ctx.fill();

    } else if (theme === "canyon") {
      // 9. Floating Savanna & Agroforestry (เกาะสะวันนาลอยฟ้าพืชทนแล้ง)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
      skyGrad.addColorStop(0, "#f77f00");
      skyGrad.addColorStop(0.5, "#fcbf49");
      skyGrad.addColorStop(1, "#e9d8a6");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Distant Red Sandstone Floating Mesas
      this.drawFloatingIsland(ctx, 110 - (this.cameraX * 0.08) % 500, 130, 180, 55, { stoneColor: "#804e28", grassColor: "#dda15e" });
      this.drawFloatingIsland(ctx, 520 - (this.cameraX * 0.08) % 600, 120, 160, 50, { stoneColor: "#804e28", grassColor: "#dda15e" });

      // Terracotta Savanna Backdrop Hills (Flowing into groundY)
      ctx.fillStyle = "#bc6c25";
      ctx.beginPath();
      ctx.moveTo(0, gy);
      for (let x = 0; x <= w; x += 30) {
        const hillH = 35 + Math.sin((x + this.cameraX * 0.15) * 0.007) * 22;
        ctx.lineTo(x, gy - hillH);
      }
      ctx.lineTo(w, gy);
      ctx.fill();

      // Giant Umbrella Acacia Trees (Rooted directly in groundY)
      for (let i = 0; i < 4; i++) {
        const ax = i * 280 + 70 - (this.cameraX * 0.22) % 280;
        ctx.fillStyle = "#6f4e37";
        ctx.fillRect(ax + 20, gy - 95, 16, 95);
        ctx.fillStyle = "#588157";
        ctx.beginPath();
        ctx.ellipse(ax + 28, gy - 100, 65, 20, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cacti & Dragon Fruit bushes along the ground (Anchored to groundY)
      for (let i = 0; i < 8; i++) {
        const cx = i * 150 + 20 - (this.cameraX * 0.28) % 150;
        ctx.fillStyle = "#2d6a4f";
        ctx.fillRect(cx, gy - 40, 12, 40);
        ctx.fillRect(cx - 8, gy - 30, 10, 8);
        ctx.fillRect(cx + 10, gy - 24, 10, 8);
      }

    } else if (theme === "lab") {
      // 10. Global Sky Seed Vault (เกาะคลังพันธุกรรมเมล็ดพันธุ์เวหา)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
      skyGrad.addColorStop(0, "#081c15");
      skyGrad.addColorStop(0.6, "#1b4332");
      skyGrad.addColorStop(1, "#2d6a4f");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Distant Floating Seed Vault Modules
      this.drawFloatingIsland(ctx, 120 - (this.cameraX * 0.08) % 500, 120, 160, 50, { grassColor: "#00f5d4" });
      this.drawFloatingIsland(ctx, 500 - (this.cameraX * 0.08) % 600, 140, 170, 55, { grassColor: "#00f5d4" });

      // Cryogenic Seed Preservation Columns (Standing firmly on groundY)
      for (let i = 0; i < 8; i++) {
        const cx = i * 150 + 10 - (this.cameraX * 0.22) % 150;
        ctx.fillStyle = "#092f23";
        ctx.fillRect(cx, gy - 240, 50, 240);
        ctx.fillStyle = "rgba(46, 196, 182, 0.4)";
        ctx.fillRect(cx + 6, gy - 220, 38, 200);
        ctx.fillStyle = "#fee440";
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          ctx.arc(cx + 25, gy - 190 + k * 45 + Math.sin(frame * 0.1 + k) * 4, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

    } else if (theme === "cathedral") {
      // 11. Golden Harvest Sky Sanctuary (เกาะทุ่งรวงทองแห่งสวรรค์)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
      skyGrad.addColorStop(0, "#ffb703");
      skyGrad.addColorStop(0.5, "#fb8500");
      skyGrad.addColorStop(1, "#ffe49e");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Distant Golden Wheat Floating Islands
      this.drawFloatingIsland(ctx, 80 - (this.cameraX * 0.08) % 450, 120, 160, 50, { grassColor: "#e9c46a", feature: "windmill", hasWaterfall: true });
      this.drawFloatingIsland(ctx, 460 - (this.cameraX * 0.08) % 550, 140, 180, 55, { grassColor: "#e9c46a", hasWaterfall: true });

      // Golden Sunburst Rays from above
      const sunburst = ctx.createRadialGradient(w / 2, 100, 20, w / 2, 100, 300);
      sunburst.addColorStop(0, "rgba(255, 255, 230, 0.6)");
      sunburst.addColorStop(1, "rgba(255, 220, 100, 0)");
      ctx.fillStyle = sunburst;
      ctx.fillRect(0, 0, w, h);

      // Grand Windmill in backdrop (Standing on the wheat ridge)
      const wx = 650 - (this.cameraX * 0.18) % w;
      ctx.fillStyle = "#8a5a36";
      ctx.beginPath();
      ctx.moveTo(wx + 20, gy - 180); ctx.lineTo(wx + 55, gy - 180); ctx.lineTo(wx + 70, gy); ctx.lineTo(wx + 5, gy);
      ctx.fill();
      const sailAng = frame * 0.03;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      for (let s = 0; s < 4; s++) {
        const a = sailAng + (s * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(wx + 37, gy - 180);
        ctx.lineTo(wx + 37 + Math.cos(a) * 60, gy - 180 + Math.sin(a) * 60);
        ctx.stroke();
      }

      // Swaying Golden Wheat Ocean (Rooted seamlessly from gy - 55 down to groundY)
      ctx.fillStyle = "#e9c46a";
      for (let i = 0; i < 45; i++) {
        const whx = i * 25 - (this.cameraX * 0.3) % 25;
        const sway = Math.sin(frame * 0.08 + i) * 6;
        ctx.fillRect(whx + sway, gy - 45, 4, 45);
        ctx.beginPath();
        ctx.arc(whx + sway + 2, gy - 48, 5, 0, Math.PI * 2);
        ctx.fill();
      }

    } else if (theme === "cataclysm") {
      // 13. Cataclysmic Wasteland (แดนล่มสลาย : มิติปีศาจแห่งความไม่รู้)
      // Ominous Apocalyptic Dark Blood-Sky
      const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
      skyGrad.addColorStop(0, "#080004");
      skyGrad.addColorStop(0.35, "#1f000e");
      skyGrad.addColorStop(0.7, "#420015");
      skyGrad.addColorStop(1, "#660c18");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Occasional Apocalyptic Thunder Flash
      if (Math.sin(frame * 0.05) > 0.96) {
        ctx.fillStyle = "rgba(255, 60, 90, 0.16)";
        ctx.fillRect(0, 0, w, h);
      }

      // Black Sun of Ignorance with Fiery Corona
      const sunX = 480 - (this.cameraX * 0.05) % w;
      const sunY = 100;
      const coronaGrad = ctx.createRadialGradient(sunX, sunY, 25, sunX, sunY, 110);
      coronaGrad.addColorStop(0, "rgba(255, 30, 80, 0.9)");
      coronaGrad.addColorStop(0.4, "rgba(180, 20, 100, 0.6)");
      coronaGrad.addColorStop(0.7, "rgba(100, 0, 80, 0.25)");
      coronaGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = coronaGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 110, 0, Math.PI * 2);
      ctx.fill();

      // Black Void Sphere
      ctx.fillStyle = "#050002";
      ctx.beginPath();
      ctx.arc(sunX, sunY, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ff0055";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Shattered Floating Ruin Islands
      this.drawFloatingIsland(ctx, 80 - (this.cameraX * 0.06) % 600, 135, 140, 45, { grassColor: "#3a0914", stoneColor: "#150207" });
      this.drawFloatingIsland(ctx, 620 - (this.cameraX * 0.06) % 700, 155, 170, 50, { grassColor: "#3a0914", stoneColor: "#150207" });

      // Floating Sharp Obsidian Shards
      for (let i = 0; i < 8; i++) {
        const ox = (i * 140 + 50 - this.cameraX * 0.1) % (w + 200);
        const oy = 80 + (i * 37) % 180 + Math.sin(frame * 0.03 + i) * 6;
        ctx.fillStyle = "#1b0008";
        ctx.strokeStyle = "#e63946";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ox, oy - 15);
        ctx.lineTo(ox + 8, oy + 12);
        ctx.lineTo(ox, oy + 8);
        ctx.lineTo(ox - 8, oy + 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Crumbling Ancient Temple Columns
      const cols = [180, 450, 750, 1120, 1480];
      cols.forEach((colX, idx) => {
        const scx = colX - (this.cameraX * 0.3);
        if (scx > -60 && scx < w + 60) {
          ctx.fillStyle = "#20060d";
          const colH = 90 + (idx % 3) * 35;
          ctx.fillRect(scx, gy - colH, 24, colH);
          ctx.beginPath();
          ctx.moveTo(scx - 4, gy - colH);
          ctx.lineTo(scx + 12, gy - colH - 12);
          ctx.lineTo(scx + 28, gy - colH);
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 75, 92, 0.6)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(scx + 5, gy - colH + 10);
          ctx.lineTo(scx + 14, gy - colH + 35);
          ctx.lineTo(scx + 9, gy - colH + 60);
          ctx.stroke();
        }
      });

      // Withered Ancient Dead Trees with Claw-like Branches
      const trees = [300, 850, 1400];
      trees.forEach(tx => {
        const stx = tx - (this.cameraX * 0.4);
        if (stx > -100 && stx < w + 100) {
          ctx.fillStyle = "#120205";
          ctx.beginPath();
          ctx.moveTo(stx - 18, gy);
          ctx.lineTo(stx - 8, gy - 140);
          ctx.lineTo(stx, gy - 160);
          ctx.lineTo(stx + 8, gy - 140);
          ctx.lineTo(stx + 18, gy);
          ctx.fill();
          ctx.strokeStyle = "#120205";
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(stx - 4, gy - 110);
          ctx.lineTo(stx - 45, gy - 150);
          ctx.lineTo(stx - 60, gy - 190);
          ctx.moveTo(stx + 4, gy - 120);
          ctx.lineTo(stx + 40, gy - 165);
          ctx.lineTo(stx + 55, gy - 205);
          ctx.stroke();
        }
      });

      // Floating Burning Embers
      for (let i = 0; i < 25; i++) {
        const ex = (i * 73 + frame * 0.8) % w;
        const ey = (gy - 20 - ((i * 47 + frame * 1.2) % 360));
        const esize = (i % 3) + 1.5;
        ctx.fillStyle = (i % 2 === 0) ? "#ff7b00" : "#ff0055";
        ctx.fillRect(ex, ey, esize, esize);
      }

    } else if (theme === "lunar") {
      // 12. Celestial Tree of Life Island (เกาะพฤกษาจันทราลอยฟ้า)
      ctx.fillStyle = "#0c1328";
      ctx.fillRect(0, 0, w, h);

      // Cosmic Starry sky
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 35; i++) {
        const sx = (i * 97 + frame * 0.05) % w;
        const sy = (i * 61) % 240;
        ctx.fillRect(sx, sy, 2, 2);
      }

      // Distant Starlit Floating Islands
      this.drawFloatingIsland(ctx, 100 - (this.cameraX * 0.08) % 500, 130, 160, 50, { grassColor: "#7209b7", stoneColor: "#221b3a" });
      this.drawFloatingIsland(ctx, 500 - (this.cameraX * 0.08) % 600, 150, 180, 55, { grassColor: "#7209b7", stoneColor: "#221b3a" });

      // Luminous Giant Moon
      const moonGrad = ctx.createRadialGradient(720, 100, 10, 720, 100, 75);
      moonGrad.addColorStop(0, "#ffffff");
      moonGrad.addColorStop(0.6, "#c77dff");
      moonGrad.addColorStop(1, "rgba(199, 125, 255, 0)");
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(720, 100, 75, 0, Math.PI * 2);
      ctx.fill();

      // Giant Tree of Life Trunk & Luminous Canopy (Rooted firmly in groundY)
      const treeX = 380 - (this.cameraX * 0.18) % w;
      ctx.fillStyle = "#4a2810";
      ctx.beginPath();
      ctx.moveTo(treeX - 25, gy); ctx.lineTo(treeX - 12, gy - 160); ctx.lineTo(treeX + 12, gy - 160); ctx.lineTo(treeX + 25, gy);
      ctx.fill();
      // Luminous celestial canopy
      ctx.fillStyle = "#7209b7";
      ctx.beginPath();
      ctx.arc(treeX, gy - 180, 110, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#4cc9f0";
      ctx.beginPath();
      ctx.arc(treeX, gy - 180, 80, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme === "ch2_corrupted") {
      const room = this.WORLD_MAP[this.currentRoomId] || {};
      this.drawCorruptedChapter2Background(room);
    } else if (theme === "ch3_seasons") {
      const room = this.WORLD_MAP[this.currentRoomId] || {};
      this.drawChapter3SeasonsBackground(room);
    } else if (theme === "ch4_pest_abyss") {
      const room = this.WORLD_MAP[this.currentRoomId] || {};
      this.drawChapter4PestBackground(room);
    }
  }

  drawCorruptedChapter2Background(room) {
    const ctx = this.ctx;
    const w = 960;
    const h = 540;
    const gy = this.groundY;
    const frame = this.player ? (this.player.frameCount || 0) : 0;
    const cLevel = room.corruptionLevel || 1; // 1 to 10
    const sub = room.subTheme || "ruined_bridge";

    // 1. Progressive Corrupted Sky Gradient (bruised twilight -> toxic violet -> demonic abyss)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
    if (cLevel <= 3) {
      skyGrad.addColorStop(0, "#120c24");
      skyGrad.addColorStop(0.5, "#261a3b");
      skyGrad.addColorStop(1, "#3a4035");
    } else if (cLevel <= 6) {
      skyGrad.addColorStop(0, "#140620");
      skyGrad.addColorStop(0.5, "#33103e");
      skyGrad.addColorStop(1, "#2a3122");
    } else if (cLevel <= 9) {
      skyGrad.addColorStop(0, "#0b0314");
      skyGrad.addColorStop(0.45, "#2d0728");
      skyGrad.addColorStop(1, "#4a0e2e");
    } else {
      skyGrad.addColorStop(0, "#050008");
      skyGrad.addColorStop(0.4, "#240018");
      skyGrad.addColorStop(0.75, "#4c0027");
      skyGrad.addColorStop(1, "#1f0010");
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Demonic Miasma Rift / Eclipsed Moon in Sky (Grows larger & more sinister with stage 1->10)
    const riftX = 680 - (this.cameraX * 0.04) % w;
    const riftY = 95;
    const riftRadius = 35 + cLevel * 4.5;
    const riftGlow = ctx.createRadialGradient(riftX, riftY, 8, riftX, riftY, riftRadius * 2.2);
    riftGlow.addColorStop(0, cLevel >= 8 ? "rgba(255, 0, 85, 0.85)" : "rgba(168, 85, 247, 0.75)");
    riftGlow.addColorStop(0.5, "rgba(88, 28, 135, 0.35)");
    riftGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = riftGlow;
    ctx.beginPath();
    ctx.arc(riftX, riftY, riftRadius * 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Cracked Dark Core
    ctx.fillStyle = "#09010f";
    ctx.beginPath();
    ctx.arc(riftX, riftY, riftRadius * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = cLevel >= 7 ? "#ff0055" : "#c084fc";
    ctx.lineWidth = 2;
    ctx.stroke();

    // 3. Shattered & Corroded Floating Islands in the Distance
    const islandCount = 2 + Math.floor(cLevel / 3);
    for (let i = 0; i < islandCount; i++) {
      const ix = ((i * 340 + 90) - (this.cameraX * 0.07)) % (w + 220) - 80;
      const iy = 115 + (i % 2) * 38 + Math.sin(frame * 0.03 + i) * 5;
      this.drawFloatingIsland(ctx, ix, iy, 140, 48, {
        grassColor: cLevel >= 6 ? "#4c1d95" : "#3f6212",
        stoneColor: "#1c1917",
        darkStoneColor: "#0c0a09",
        vineColor: "#7e22ce",
        vineCount: 4
      });
      // Dripping black-purple demonic ichor under floating islands
      ctx.fillStyle = "rgba(147, 51, 234, 0.65)";
      ctx.fillRect(ix + 35, iy + 42, 3, 22 + (frame + i * 17) % 18);
      ctx.fillRect(ix + 85, iy + 45, 2, 18 + (frame + i * 29) % 24);
    }

    // 4. Distant Corroded Ridge Silhouette
    ctx.fillStyle = cLevel >= 7 ? "#1f081e" : "#1a1f16";
    ctx.beginPath();
    ctx.moveTo(0, gy);
    for (let x = 0; x <= w; x += 28) {
      const jagged = Math.sin((x + this.cameraX * 0.14) * 0.012) * 28 + ((x % 56 === 0) ? 14 : -6);
      ctx.lineTo(x, gy - 48 - jagged);
    }
    ctx.lineTo(w, gy);
    ctx.fill();

    // 5. Stage-Specific Botanical Landmarks Corroded by the Demon (Stages 1 to 10 on Flora Island)
    if (cLevel === 1 || sub === "seed_bluff") {
      // Stage 1 (ผาเมล็ดพันธุ์ปริร้าว): Colossal cracked seeds (Seed Coat split open, withered Cotyledons & Embryo)
      for (let i = 0; i < 5; i++) {
        const sx = i * 230 + 60 - (this.cameraX * 0.24) % 230;
        ctx.fillStyle = "#3b1d11";
        ctx.beginPath();
        ctx.ellipse(sx, gy - 38, 42, 52, -0.15 + (i % 2) * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#a855f7";
        ctx.lineWidth = 3;
        // Jagged crack down the seed coat
        ctx.beginPath();
        ctx.moveTo(sx - 6, gy - 86);
        ctx.lineTo(sx + 8, gy - 54);
        ctx.lineTo(sx - 10, gy - 28);
        ctx.lineTo(sx + 4, gy - 4);
        ctx.stroke();
        // Withered glowing embryo sprout inside crack
        ctx.fillStyle = "#a3e635";
        ctx.beginPath();
        ctx.arc(sx, gy - 48, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cLevel === 2 || sub === "taproot_abyss") {
      // Stage 2 (หุบเหวรากแก้วสูบโลหิต): Colossal Taproots & Fibrous Root Hairs plunging from sky into earth
      for (let i = 0; i < 5; i++) {
        const rx = i * 220 + 50 - (this.cameraX * 0.22) % 220;
        ctx.fillStyle = "#2a121f";
        ctx.beginPath();
        ctx.moveTo(rx - 28, 0);
        ctx.lineTo(rx + 28, 0);
        ctx.lineTo(rx + 10, gy);
        ctx.lineTo(rx - 10, gy);
        ctx.closePath();
        ctx.fill();
        // Pulsing blood-violet root veins & lateral root hairs
        ctx.strokeStyle = "#c026d3";
        ctx.lineWidth = 2.5;
        for (let hIdx = 0; hIdx < 4; hIdx++) {
          const hy = 90 + hIdx * 80;
          ctx.beginPath();
          ctx.moveTo(rx, hy);
          ctx.quadraticCurveTo(rx + (hIdx % 2 === 0 ? 45 : -45), hy + 18, rx + (hIdx % 2 === 0 ? 68 : -68), hy + 42);
          ctx.stroke();
        }
      }
    } else if (cLevel === 3 || sub === "xylem_woods") {
      // Stage 3 (ป่าท่อลำเลียงที่ฉีกขาด): Giant ruptured plant stems with torn Xylem/Phloem bundles & leaking toxic sap
      for (let i = 0; i < 5; i++) {
        const tx = i * 225 + 45 - (this.cameraX * 0.25) % 225;
        ctx.fillStyle = "#1f2419";
        ctx.fillRect(tx, gy - 210, 54, 210);
        // Ruptured vascular bundle cavity
        ctx.fillStyle = "#3b0764";
        ctx.beginPath();
        ctx.ellipse(tx + 27, gy - 105, 18, 55, 0, 0, Math.PI * 2);
        ctx.fill();
        // Gushing toxic green-violet sap waterfall from ruptured xylem
        ctx.fillStyle = (frame % 16 < 8) ? "#a3e635" : "#c084fc";
        ctx.fillRect(tx + 21, gy - 110, 12, 110);
      }
    } else if (cLevel === 4 || sub === "chlorophyll_canopy") {
      // Stage 4 (โดมใบคลอโรฟิลล์มืดบอด): Giant corroded leaf blades & choked Stomata pores
      for (let i = 0; i < 5; i++) {
        const lx = i * 215 + 50 - (this.cameraX * 0.23) % 215;
        ctx.fillStyle = "#1b2e1e";
        ctx.strokeStyle = "#7e22ce";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(lx + 30, gy - 120, 62, 28, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Choked Stomata (Guard Cells) glowing dark violet on leaf surface
        ctx.fillStyle = "#e879f9";
        ctx.beginPath();
        ctx.ellipse(lx + 20, gy - 122, 8, 4, 0, 0, Math.PI * 2);
        ctx.ellipse(lx + 45, gy - 115, 8, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cLevel === 5 || sub === "fern_hollow") {
      // Stage 5 (โพรงมอสส์และเฟิร์นกลายพันธุ์): Giant coiled Fiddlehead Ferns & glowing Sori spore clusters
      for (let i = 0; i < 6; i++) {
        const fx = i * 190 + 40 - (this.cameraX * 0.25) % 190;
        ctx.strokeStyle = "#3f6212";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(fx, gy);
        ctx.quadraticCurveTo(fx - 18, gy - 95, fx + 22, gy - 145);
        ctx.arc(fx + 22, gy - 120, 24, -Math.PI * 0.5, Math.PI * 1.1);
        ctx.stroke();
        // Glowing mutated sporangia (Sori) dots along the fern frond
        ctx.fillStyle = "#d946ef";
        for (let s = 0; s < 4; s++) {
          ctx.beginPath();
          ctx.arc(fx - 4 + s * 6, gy - 45 - s * 22, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (cLevel === 6 || sub === "corolla_vale") {
      // Stage 6 (หุบเขาบุปผาวิปริต): Colossal withered flowers with twisted Corolla petals, Stamens & Pistils
      for (let i = 0; i < 5; i++) {
        const cx = i * 225 + 65 - (this.cameraX * 0.24) % 225;
        ctx.fillStyle = "#271426";
        ctx.fillRect(cx - 6, gy - 135, 12, 135);
        // Withered crimson-purple petals (Corolla)
        ctx.fillStyle = "#9d174d";
        for (let p = 0; p < 5; p++) {
          const ang = (p * Math.PI * 2) / 5 + Math.sin(frame * 0.03 + i) * 0.08;
          ctx.beginPath();
          ctx.ellipse(cx + Math.cos(ang) * 32, gy - 145 + Math.sin(ang) * 24, 22, 12, ang, 0, Math.PI * 2);
          ctx.fill();
        }
        // Central Pistil & Anthers dripping cursed pollen
        ctx.fillStyle = "#facc15";
        ctx.beginPath();
        ctx.arc(cx, gy - 145, 12, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cLevel === 7 || sub === "carnivore_thicket") {
      // Stage 7 (ดงพฤกษากินแมลงคลุ้มคลั่ง): Giant Venus Flytrap jaws & Nepenthes Pitcher Plants overflowing with acid
      for (let i = 0; i < 5; i++) {
        const vx = i * 220 + 55 - (this.cameraX * 0.25) % 220;
        ctx.strokeStyle = "#365314";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(vx, gy);
        ctx.quadraticCurveTo(vx + 25, gy - 65, vx + 8, gy - 125);
        ctx.stroke();
        // Snapping Venus Flytrap head with fangs
        ctx.fillStyle = "#4c0519";
        ctx.beginPath();
        ctx.arc(vx + 8, gy - 130, 28, 0.2, Math.PI * 1.4);
        ctx.fill();
        ctx.strokeStyle = "#a3e635";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    } else if (cLevel === 8 || sub === "pericarp_cliff") {
      // Stage 8 (เนินผลไม้เน่าเปื่อยและเปลือกผลร้าว): Giant split-open rotting fruits (Exocarp/Mesocarp/Endocarp)
      for (let i = 0; i < 5; i++) {
        const fx = i * 220 + 60 - (this.cameraX * 0.23) % 220;
        // Outer Exocarp shell
        ctx.fillStyle = "#4a044e";
        ctx.beginPath();
        ctx.arc(fx, gy - 45, 48, Math.PI, 0);
        ctx.fill();
        // Putrid glowing Mesocarp flesh & dark seeds inside
        ctx.fillStyle = "#be123c";
        ctx.beginPath();
        ctx.arc(fx, gy - 42, 36, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = "#a3e635";
        ctx.beginPath();
        ctx.arc(fx - 12, gy - 55, 5, 0, Math.PI * 2);
        ctx.arc(fx + 14, gy - 52, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cLevel === 9 || sub === "cambium_sanctum") {
      // Stage 9 (โถงวงปีและเนื้อเยื่อเจริญที่แหลกสลาย): Colossal cross-section tree stumps with glowing cracked Annual Rings
      for (let i = 0; i < 4; i++) {
        const sx = i * 260 + 80 - (this.cameraX * 0.22) % 260;
        ctx.fillStyle = "#29141d";
        ctx.fillRect(sx - 55, gy - 95, 110, 95);
        // Concentric Annual Rings & Cambium layer on slanted stump top
        for (let r = 48; r >= 12; r -= 12) {
          ctx.strokeStyle = (r === 24) ? "#f43f5e" : "#a855f7";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(sx, gy - 95, r, r * 0.35, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    } else if (cLevel === 10 || sub === "corrupted_world_tree" || sub === "dark_heart") {
      // Stage 10 (บัลลังก์มหาพฤกษาต้องสาป): Colossal Corrupted World Tree bound in dark chains at the island heart
      const treeX = 520 - (this.cameraX * 0.18);
      // Giant dead trunk
      ctx.fillStyle = "#180512";
      ctx.beginPath();
      ctx.moveTo(treeX - 85, gy);
      ctx.lineTo(treeX - 45, gy - 260);
      ctx.lineTo(treeX - 95, gy - 360);
      ctx.lineTo(treeX, gy - 320);
      ctx.lineTo(treeX + 95, gy - 360);
      ctx.lineTo(treeX + 45, gy - 260);
      ctx.lineTo(treeX + 85, gy);
      ctx.closePath();
      ctx.fill();

      // Glowing Demonic Chains binding the World Tree
      ctx.strokeStyle = "#ff0055";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(treeX - 160, gy - 40);
      ctx.lineTo(treeX + 60, gy - 210);
      ctx.moveTo(treeX + 160, gy - 50);
      ctx.lineTo(treeX - 60, gy - 220);
      ctx.stroke();

      // Pulsing Corrupted Heart Core in the trunk
      const pulse = 22 + Math.sin(frame * 0.1) * 5;
      ctx.fillStyle = "rgba(255, 0, 85, 0.85)";
      ctx.beginPath();
      ctx.arc(treeX, gy - 165, pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Floating Demonic Corrosion Spores & Ash Particles (Denser with higher corruptionLevel)
    const sporeCount = 10 + cLevel * 2;
    for (let i = 0; i < sporeCount; i++) {
      const sx = (i * 83 + frame * (0.4 + cLevel * 0.05)) % w;
      const sy = gy - 15 - ((i * 53 + frame * 0.9) % (gy - 40));
      ctx.fillStyle = (i % 3 === 0) ? "#a3e635" : ((i % 2 === 0) ? "#c084fc" : "#ff0055");
      ctx.fillRect(sx, sy, 3, 3);
    }
  }

  drawChapter3SeasonsBackground(room) {
    const ctx = this.ctx;
    const w = 960;
    const h = 540;
    const gy = this.groundY;
    const frame = this.player ? (this.player.frameCount || 0) : 0;
    const sNum = room.stageNum || 1;
    const zone = room.seasonZone || (sNum <= 3 ? "drought" : (sNum <= 6 ? "monsoon" : (sNum <= 9 ? "frost" : "vortex")));

    // 1. Zone-Specific Sky Gradient (Drought Solar / Monsoon Tempest / Blood Frost / Tri-Season Vortex)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
    if (zone === "drought") {
      skyGrad.addColorStop(0, "#240702");
      skyGrad.addColorStop(0.45, "#6b1d07");
      skyGrad.addColorStop(0.8, "#b45309");
      skyGrad.addColorStop(1, "#f59e0b");
    } else if (zone === "monsoon") {
      skyGrad.addColorStop(0, "#050814");
      skyGrad.addColorStop(0.45, "#0f172a");
      skyGrad.addColorStop(0.8, "#1e293b");
      skyGrad.addColorStop(1, "#0c4a6e");
    } else if (zone === "frost") {
      skyGrad.addColorStop(0, "#070516");
      skyGrad.addColorStop(0.45, "#1e1b4b");
      skyGrad.addColorStop(0.8, "#3b0764");
      skyGrad.addColorStop(1, "#164e63");
    } else {
      skyGrad.addColorStop(0, "#09020f");
      skyGrad.addColorStop(0.35, "#3b0764");
      skyGrad.addColorStop(0.7, "#7c2d12");
      skyGrad.addColorStop(1, "#0f172a");
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Celestial Phenomenon in Sky (Blazing Cracked Sun / Cyclone Eye / Blood-Frost Aurora / Tri-Season Sundial)
    const celX = 680 - (this.cameraX * 0.04) % w;
    const celY = 95;
    if (zone === "drought") {
      const sunPulse = 52 + Math.sin(frame * 0.06) * 4;
      const sunGrad = ctx.createRadialGradient(celX, celY, 10, celX, celY, sunPulse * 2);
      sunGrad.addColorStop(0, "#ffffff");
      sunGrad.addColorStop(0.3, "#fde047");
      sunGrad.addColorStop(0.65, "rgba(249, 115, 22, 0.65)");
      sunGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(celX, celY, sunPulse * 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (zone === "monsoon") {
      // Swirling Dark Storm Supercell
      ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
      ctx.lineWidth = 3;
      for (let r = 20; r <= 80; r += 20) {
        ctx.beginPath();
        ctx.ellipse(celX, celY, r * 1.6, r * 0.6, Math.sin(frame * 0.02) * 0.2, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (zone === "frost") {
      // Blood-Frost Aurora Ribbons & Frozen Eclipse
      const aurGrad = ctx.createLinearGradient(0, 30, w, 150);
      aurGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
      aurGrad.addColorStop(0.35, "rgba(103, 232, 249, 0.35)");
      aurGrad.addColorStop(0.7, "rgba(244, 63, 94, 0.35)");
      aurGrad.addColorStop(1, "rgba(192, 132, 252, 0)");
      ctx.fillStyle = aurGrad;
      ctx.beginPath();
      ctx.moveTo(0, 80);
      for (let x = 0; x <= w; x += 60) {
        ctx.lineTo(x, 65 + Math.sin(x * 0.01 + frame * 0.04) * 28);
      }
      ctx.lineTo(w, 145);
      ctx.lineTo(0, 145);
      ctx.closePath();
      ctx.fill();
    } else {
      // Stage 10: Tri-Season Sundial Vortex Wheel in the Sky
      ctx.save();
      ctx.translate(celX, celY);
      ctx.rotate(frame * 0.015);
      ctx.strokeStyle = "#fb923c";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 0.66);
      ctx.stroke();
      ctx.strokeStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(0, 0, 56, Math.PI * 0.66, Math.PI * 1.33);
      ctx.stroke();
      ctx.strokeStyle = "#c084fc";
      ctx.beginPath();
      ctx.arc(0, 0, 56, Math.PI * 1.33, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Distant Floating Seasonal Islands
    for (let i = 0; i < 3; i++) {
      const ix = ((i * 330 + 80) - (this.cameraX * 0.07)) % (w + 220) - 80;
      const iy = 120 + (i % 2) * 35 + Math.sin(frame * 0.03 + i) * 5;
      this.drawFloatingIsland(ctx, ix, iy, 145, 48, {
        grassColor: zone === "drought" ? "#d97706" : (zone === "monsoon" ? "#0284c7" : (zone === "frost" ? "#67e8f9" : "#c084fc")),
        stoneColor: zone === "frost" ? "#1e293b" : "#291d18",
        darkStoneColor: "#0f172a",
        vineColor: zone === "frost" ? "#a5f3fc" : "#f97316",
        vineCount: 4
      });
    }

    // 4. Distant Horizon Ridge
    ctx.fillStyle = zone === "drought" ? "#451a03" : (zone === "monsoon" ? "#0f172a" : "#1e1b4b");
    ctx.beginPath();
    ctx.moveTo(0, gy);
    for (let x = 0; x <= w; x += 32) {
      const mh = Math.sin((x + this.cameraX * 0.14) * 0.012) * 30 + ((x % 64 === 0) ? 16 : -6);
      ctx.lineTo(x, gy - 52 - mh);
    }
    ctx.lineTo(w, gy);
    ctx.fill();

    // 5. Stage-Specific Seasonal Landmarks (Stages 3-1 to 3-10)
    if (sNum === 1) {
      // 3-1 Scorched Coast: Withered sun-bleached palms & heat shimmer pillars
      for (let i = 0; i < 5; i++) {
        const px = i * 220 + 60 - (this.cameraX * 0.24) % 220;
        ctx.fillStyle = "#451a03";
        ctx.fillRect(px - 6, gy - 140, 12, 140);
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 3;
        for (let b = -2; b <= 2; b++) {
          ctx.beginPath();
          ctx.moveTo(px, gy - 140);
          ctx.quadraticCurveTo(px + b * 22, gy - 155, px + b * 36, gy - 120);
          ctx.stroke();
        }
      }
    } else if (sNum === 2) {
      // 3-2 Evaporated Basin: Broken stone irrigation aqueduct arches & dry salt crystals
      for (let i = 0; i < 4; i++) {
        const ax = i * 250 + 50 - (this.cameraX * 0.23) % 250;
        ctx.fillStyle = "#573625";
        ctx.fillRect(ax, gy - 150, 28, 150);
        ctx.fillRect(ax + 110, gy - 130, 28, 130);
        ctx.beginPath();
        ctx.arc(ax + 69, gy - 130, 55, Math.PI, 0);
        ctx.lineWidth = 14;
        ctx.strokeStyle = "#78350f";
        ctx.stroke();
      }
    } else if (sNum === 3) {
      // 3-3 Wildfire Ravine: Charred tree trunks with glowing ember veins & ground fire geysers
      for (let i = 0; i < 5; i++) {
        const fx = i * 220 + 55 - (this.cameraX * 0.25) % 220;
        ctx.fillStyle = "#1c0a05";
        ctx.fillRect(fx - 14, gy - 165, 28, 165);
        ctx.fillStyle = (frame % 14 < 7) ? "#ef4444" : "#fb923c";
        ctx.fillRect(fx - 4, gy - 145, 8, 135);
      }
    } else if (sNum === 4) {
      // 3-4 Monsoon Wall: Bent trees & flattened crops under violent gale winds
      for (let i = 0; i < 6; i++) {
        const mx = i * 190 + 50 - (this.cameraX * 0.24) % 190;
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(mx, gy);
        ctx.quadraticCurveTo(mx - 35, gy - 85, mx - 85, gy - 115);
        ctx.stroke();
        ctx.fillStyle = "#0284c7";
        ctx.beginPath();
        ctx.ellipse(mx - 85, gy - 115, 36, 16, -0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sNum === 5) {
      // 3-5 Broken Dam: Shattered dam floodgates with gushing torrential waterfalls
      for (let i = 0; i < 4; i++) {
        const dx = i * 250 + 60 - (this.cameraX * 0.22) % 250;
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(dx, gy - 180, 95, 180);
        ctx.fillStyle = (frame % 10 < 5) ? "#38bdf8" : "#0284c7";
        ctx.fillRect(dx + 22, gy - 155, 50, 155);
      }
    } else if (sNum === 6) {
      // 3-6 Landslide Slope: Eroded terraced cliffs & exposed red laterite rock pillars
      for (let i = 0; i < 5; i++) {
        const lx = i * 220 + 45 - (this.cameraX * 0.24) % 220;
        ctx.fillStyle = "#3b1d11";
        ctx.beginPath();
        ctx.moveTo(lx, gy);
        ctx.lineTo(lx + 35, gy - 145);
        ctx.lineTo(lx + 95, gy - 95);
        ctx.lineTo(lx + 115, gy);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    } else if (sNum === 7) {
      // 3-7 Blood Frost Field: Trees encased in crimson-tinted black frost (แม่คะนิ้งสีเลือด)
      for (let i = 0; i < 5; i++) {
        const bx = i * 220 + 55 - (this.cameraX * 0.24) % 220;
        ctx.fillStyle = "#1e1b4b";
        ctx.fillRect(bx - 10, gy - 135, 20, 135);
        ctx.fillStyle = "rgba(244, 63, 94, 0.65)";
        ctx.beginPath();
        ctx.moveTo(bx - 42, gy - 85);
        ctx.lineTo(bx, gy - 185);
        ctx.lineTo(bx + 42, gy - 85);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#67e8f9";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    } else if (sNum === 8) {
      // 3-8 Hail Crystal Woods: Giant jagged ice crystal spires jutting from the frozen soil
      for (let i = 0; i < 6; i++) {
        const hx = i * 195 + 45 - (this.cameraX * 0.25) % 195;
        ctx.fillStyle = "rgba(103, 232, 249, 0.55)";
        ctx.beginPath();
        ctx.moveTo(hx - 26, gy);
        ctx.lineTo(hx - 6, gy - 170);
        ctx.lineTo(hx + 28, gy);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    } else if (sNum === 9) {
      // 3-9 Broken Sundial Temple: Cracked stone astronomical sundial rings & calendar obelisks
      for (let i = 0; i < 4; i++) {
        const tx = i * 255 + 75 - (this.cameraX * 0.22) % 255;
        ctx.strokeStyle = "#c084fc";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(tx, gy - 95, 58, Math.PI * 0.85, Math.PI * 2.15);
        ctx.stroke();
        ctx.fillStyle = "#1e1b4b";
        ctx.fillRect(tx - 14, gy - 145, 28, 145);
      }
    } else {
      // 3-10 Tri-Season Vortex Core: 3 Colossal Elemental Obelisks (Solar, Monsoon, Frost) converging
      const centerX = 520 - (this.cameraX * 0.18);
      const pillarColors = ["#fb923c", "#38bdf8", "#c084fc"];
      [-180, 0, 180].forEach((offset, idx) => {
        const px = centerX + offset;
        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.moveTo(px - 28, gy);
        ctx.lineTo(px - 14, gy - 260);
        ctx.lineTo(px + 14, gy - 260);
        ctx.lineTo(px + 28, gy);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = pillarColors[idx];
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = pillarColors[idx];
        ctx.beginPath();
        ctx.arc(px, gy - 280, 18 + Math.sin(frame * 0.08 + idx) * 4, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  drawChapter4PestBackground(room) {
    const ctx = this.ctx;
    const w = 960;
    const h = 540;
    const gy = this.groundY;
    const frame = this.player ? (this.player.frameCount || 0) : 0;
    const sNum = room.stageNum || 1;
    const zone = room.pestZone || (sNum <= 3 ? "chewing" : (sNum <= 6 ? "sucking" : (sNum <= 9 ? "pathogen" : "overlord")));

    // 1. Apocalyptic Pest & Pathogen Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, gy);
    if (zone === "chewing") {
      skyGrad.addColorStop(0, "#0c1204");
      skyGrad.addColorStop(0.5, "#1f2909");
      skyGrad.addColorStop(1, "#3f2e08");
    } else if (zone === "sucking") {
      skyGrad.addColorStop(0, "#04140e");
      skyGrad.addColorStop(0.5, "#132a1e");
      skyGrad.addColorStop(1, "#3b2f0b");
    } else if (zone === "pathogen") {
      skyGrad.addColorStop(0, "#14040d");
      skyGrad.addColorStop(0.5, "#33081a");
      skyGrad.addColorStop(1, "#2d0b38");
    } else {
      skyGrad.addColorStop(0, "#040006");
      skyGrad.addColorStop(0.4, "#220010");
      skyGrad.addColorStop(0.75, "#4c0519");
      skyGrad.addColorStop(1, "#18020c");
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Demonic Hive Eclipse & Compound Eye Rift in the Sky
    const hiveX = 680 - (this.cameraX * 0.04) % w;
    const hiveY = 95;
    const hiveRad = 45 + sNum * 3;
    const hiveGrad = ctx.createRadialGradient(hiveX, hiveY, 8, hiveX, hiveY, hiveRad * 2.1);
    hiveGrad.addColorStop(0, zone === "overlord" ? "rgba(255, 0, 85, 0.9)" : "rgba(132, 204, 22, 0.7)");
    hiveGrad.addColorStop(0.55, "rgba(159, 18, 57, 0.35)");
    hiveGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = hiveGrad;
    ctx.beginPath();
    ctx.arc(hiveX, hiveY, hiveRad * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Hexagonal Hive Core in Sky
    ctx.fillStyle = "#09010f";
    ctx.beginPath();
    ctx.arc(hiveX, hiveY, hiveRad * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = zone === "overlord" ? "#ff0055" : "#a3e635";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // 3. Devastated Floating Hive Islands in the Distance
    for (let i = 0; i < 3; i++) {
      const ix = ((i * 330 + 70) - (this.cameraX * 0.07)) % (w + 220) - 80;
      const iy = 115 + (i % 2) * 36 + Math.sin(frame * 0.03 + i) * 5;
      this.drawFloatingIsland(ctx, ix, iy, 145, 48, {
        grassColor: zone === "overlord" ? "#be123c" : "#4d7c0f",
        stoneColor: "#18181b",
        darkStoneColor: "#09090b",
        vineColor: "#84cc16",
        vineCount: 5
      });
    }

    // 4. Jagged Chitin & Blight Ridge Silhouette
    ctx.fillStyle = "#140710";
    ctx.beginPath();
    ctx.moveTo(0, gy);
    for (let x = 0; x <= w; x += 26) {
      const jh = Math.sin((x + this.cameraX * 0.15) * 0.014) * 32 + ((x % 52 === 0) ? 18 : -8);
      ctx.lineTo(x, gy - 50 - jh);
    }
    ctx.lineTo(w, gy);
    ctx.fill();

    // 5. Stage-Specific Pest & Pathogen Landmarks (Stages 4-1 to 4-10)
    if (sNum === 1) {
      // 4-1 Skeleton Leaf Coast: Giant chewed leaves with holes & serrated insect mandibles
      for (let i = 0; i < 5; i++) {
        const lx = i * 220 + 55 - (this.cameraX * 0.24) % 220;
        ctx.strokeStyle = "#84cc16";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(lx, gy - 110, 52, 28, -0.3, 0, Math.PI * 2);
        ctx.stroke();
        // Giant dark chitin mandible pincers jutting from ground
        ctx.fillStyle = "#18181b";
        ctx.beginPath();
        ctx.moveTo(lx - 18, gy);
        ctx.lineTo(lx - 4, gy - 95);
        ctx.lineTo(lx + 12, gy);
        ctx.fill();
      }
    } else if (sNum === 2) {
      // 4-2 Armyworm Burrow: Giant pulsing dark chrysalis cocoons & silk webs
      for (let i = 0; i < 5; i++) {
        const cx = i * 220 + 60 - (this.cameraX * 0.23) % 220;
        ctx.strokeStyle = "#d9f99d";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, gy - 125);
        ctx.stroke();
        ctx.fillStyle = "#365314";
        ctx.beginPath();
        ctx.ellipse(cx, gy - 105, 22, 42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#a3e635";
        ctx.stroke();
      }
    } else if (sNum === 3) {
      // 4-3 Stem Borer Tunnel: Hollowed tree trunks riddled with borehole circles & oozing sawdust
      for (let i = 0; i < 5; i++) {
        const tx = i * 225 + 50 - (this.cameraX * 0.24) % 225;
        ctx.fillStyle = "#271c19";
        ctx.fillRect(tx - 28, gy - 190, 56, 190);
        ctx.fillStyle = "#090504";
        ctx.beginPath();
        ctx.arc(tx, gy - 135, 14, 0, Math.PI * 2);
        ctx.arc(tx - 8, gy - 75, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#eab308";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    } else if (sNum === 4) {
      // 4-4 Aphid Honeydew Bog: Sticky green honeydew globules & black sooty-mold (ราดำ)
      for (let i = 0; i < 5; i++) {
        const bx = i * 220 + 55 - (this.cameraX * 0.24) % 220;
        ctx.fillStyle = "#090d0a";
        ctx.fillRect(bx - 16, gy - 150, 32, 150);
        ctx.fillStyle = "#10b981";
        ctx.beginPath();
        ctx.arc(bx, gy - 150, 28, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sNum === 5) {
      // 4-5 Virus Mosaic Valley: Curled yellow-mosaic diseased leaves & whitefly haze
      for (let i = 0; i < 5; i++) {
        const vx = i * 220 + 50 - (this.cameraX * 0.23) % 220;
        ctx.fillStyle = "#ca8a04";
        ctx.beginPath();
        ctx.arc(vx, gy - 115, 38, 0.3, Math.PI * 1.6);
        ctx.fill();
        ctx.strokeStyle = "#fef08a";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    } else if (sNum === 6) {
      // 4-6 Spider Mite WebWoods: Giant crimson spider-mite webs & red mite nests
      for (let i = 0; i < 5; i++) {
        const wx = i * 220 + 55 - (this.cameraX * 0.25) % 220;
        ctx.strokeStyle = "rgba(248, 113, 113, 0.55)";
        ctx.lineWidth = 2;
        for (let r = 18; r <= 54; r += 18) {
          ctx.beginPath();
          ctx.arc(wx, gy - 115, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.arc(wx, gy - 115, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sNum === 7) {
      // 4-7 Rust & Blight Thicket: Giant orange-red Rust mushroom caps & concentric leaf-blight rings
      for (let i = 0; i < 5; i++) {
        const rx = i * 220 + 55 - (this.cameraX * 0.24) % 220;
        ctx.fillStyle = "#431407";
        ctx.fillRect(rx - 10, gy - 130, 20, 130);
        ctx.fillStyle = "#ea580c";
        ctx.beginPath();
        ctx.arc(rx, gy - 130, 44, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(rx - 14, gy - 148, 5, 0, Math.PI * 2);
        ctx.arc(rx + 16, gy - 144, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sNum === 8) {
      // 4-8 Nematode Gall Abyss: Swollen knotted root-gall pillars (รากปม) & bacterial slime
      for (let i = 0; i < 5; i++) {
        const nx = i * 220 + 60 - (this.cameraX * 0.23) % 220;
        ctx.fillStyle = "#3f2e21";
        ctx.fillRect(nx - 14, 0, 28, gy);
        // Swollen Nematode Galls along the root pillar
        ctx.fillStyle = "#84cc16";
        ctx.beginPath();
        ctx.arc(nx - 8, gy - 140, 22, 0, Math.PI * 2);
        ctx.arc(nx + 10, gy - 75, 26, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (sNum === 9) {
      // 4-9 Pesticide Deadzone: Corroded toxic chemical barrels leaking neon-crimson sludge
      for (let i = 0; i < 5; i++) {
        const px = i * 225 + 65 - (this.cameraX * 0.24) % 225;
        ctx.fillStyle = "#3f3f46";
        ctx.fillRect(px - 22, gy - 68, 44, 68);
        ctx.strokeStyle = "#e11d48";
        ctx.lineWidth = 3;
        ctx.strokeRect(px - 22, gy - 68, 44, 68);
        ctx.fillStyle = "#a3e635";
        ctx.fillRect(px - 10, gy - 35, 20, 35);
      }
    } else {
      // 4-10 Overlord Throne of Ignorance: Colossal Obsidian-Chitin Spire & Plague Core
      const throneX = 520 - (this.cameraX * 0.18);
      ctx.fillStyle = "#14020c";
      ctx.beginPath();
      ctx.moveTo(throneX - 110, gy);
      ctx.lineTo(throneX - 55, gy - 290);
      ctx.lineTo(throneX - 105, gy - 380);
      ctx.lineTo(throneX, gy - 330);
      ctx.lineTo(throneX + 105, gy - 380);
      ctx.lineTo(throneX + 55, gy - 290);
      ctx.lineTo(throneX + 110, gy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#e11d48";
      ctx.lineWidth = 3;
      ctx.stroke();

      const corePulse = 26 + Math.sin(frame * 0.1) * 6;
      ctx.fillStyle = "rgba(255, 0, 85, 0.85)";
      ctx.beginPath();
      ctx.arc(throneX, gy - 180, corePulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#a3e635";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  drawThematicGround(theme) {
    const ctx = this.ctx;
    const gx = 0 - this.cameraX;
    const gy = this.groundY; // 440
    const ww = this.worldWidth;
    const frame = this.player ? (this.player.frameCount || 0) : 0;

    // 1. Soft Horizon Shadow (blends background seamlessly into ground)
    const blendGrad = ctx.createLinearGradient(0, gy - 12, 0, gy + 8);
    blendGrad.addColorStop(0, "rgba(0,0,0,0)");
    blendGrad.addColorStop(1, "rgba(0,0,0,0.22)");
    ctx.fillStyle = blendGrad;
    ctx.fillRect(gx, gy - 12, ww, 20);

    // 2. Main Ground Soil Core (Topsoil -> Humus -> Subsoil -> Rock)
    // Deep Humus Soil
    ctx.fillStyle = "#3a2012";
    ctx.fillRect(gx, gy + 12, ww, 40);

    // Subsoil & Bedrock Stratum
    ctx.fillStyle = "#2c170b";
    ctx.fillRect(gx, gy + 52, ww, 30);

    // Island Underside Jagged Cliff Edge & Crags
    ctx.fillStyle = "#1b0d06";
    ctx.beginPath();
    ctx.moveTo(gx, gy + 72);
    for (let x = 0; x <= ww; x += 35) {
      const cragH = 72 + Math.sin(x * 0.04) * 14 + Math.cos(x * 0.08) * 8;
      ctx.lineTo(gx + x, gy + cragH);
    }
    ctx.lineTo(gx + ww, gy + 100);
    ctx.lineTo(gx, gy + 100);
    ctx.fill();

    // 3. Dangling Roots and Vines swaying into the open sky beneath the island
    ctx.strokeStyle = (theme === "city" || theme === "lab") ? "rgba(76, 201, 240, 0.45)" : "#40916c";
    ctx.lineWidth = 2;
    for (let x = 20; x < ww; x += 60) {
      const sway = Math.sin(frame * 0.04 + x * 0.5) * 5;
      const vlen = 20 + (x % 7) * 4;
      ctx.beginPath();
      ctx.moveTo(gx + x, gy + 70);
      ctx.quadraticCurveTo(gx + x + sway, gy + 70 + vlen * 0.5, gx + x + sway * 1.2, gy + 70 + vlen);
      ctx.stroke();
    }

    // 4. Cloud Sea Mist under the Floating Island bottom
    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    for (let x = 0; x < ww; x += 140) {
      const cx = gx + x + Math.sin(frame * 0.02 + x) * 10;
      ctx.beginPath();
      ctx.arc(cx, gy + 96, 30, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Thematic Top Turf Layer (Anchored right at groundY = 440)
    if (theme === "sanctum") {
      // Greenhouse Polished Wood Deck & Grass Borders
      ctx.fillStyle = "#7f4f24";
      ctx.fillRect(gx, gy, ww, 14);
      ctx.fillStyle = "#936639";
      ctx.fillRect(gx, gy, ww, 3);
      // Grass fringes in gaps
      ctx.fillStyle = "#52b788";
      for (let x = 10; x < ww; x += 40) {
        ctx.fillRect(gx + x, gy - 3, 15, 3);
      }
    } else if (theme === "city") {
      // Smart Agri Solar Pavement with Neon Bio-Tracers
      ctx.fillStyle = "#1b263b";
      ctx.fillRect(gx, gy, ww, 14);
      ctx.fillStyle = "#00f5d4";
      ctx.fillRect(gx, gy, ww, 3);
      // Circuit neon nodes
      ctx.fillStyle = "#70e000";
      for (let x = 25; x < ww; x += 80) {
        ctx.fillRect(gx + x, gy - 2, 8, 4);
      }
    } else if (theme === "cathedral") {
      // Golden Wheat Field Turf
      ctx.fillStyle = "#d4a373";
      ctx.fillRect(gx, gy, ww, 14);
      ctx.fillStyle = "#e9c46a";
      ctx.fillRect(gx, gy - 2, ww, 5);
      // Golden Wheat Sprouts
      ctx.fillStyle = "#f4a261";
      for (let x = 10; x < ww; x += 25) {
        const sw = Math.sin(frame * 0.08 + x) * 2;
        ctx.fillRect(gx + x + sw, gy - 6, 2, 6);
        ctx.fillRect(gx + x + sw - 1, gy - 8, 4, 3);
      }
    } else if (theme === "canyon") {
      // Terracotta Savanna Earth & Red Clay Turf
      ctx.fillStyle = "#9a031e";
      ctx.fillRect(gx, gy, ww, 14);
      ctx.fillStyle = "#e36414";
      ctx.fillRect(gx, gy - 2, ww, 5);
      // Savanna dry grass tufts
      ctx.fillStyle = "#dda15e";
      for (let x = 15; x < ww; x += 35) {
        ctx.fillRect(gx + x, gy - 5, 2, 5);
        ctx.fillRect(gx + x + 3, gy - 4, 2, 4);
      }
    } else if (theme === "cataclysm") {
      // Scorched Obsidian & Glowing Magma Fissures
      ctx.fillStyle = "#140107";
      ctx.fillRect(gx, gy, ww, 14);
      ctx.fillStyle = "#ff0055";
      ctx.fillRect(gx, gy, ww, 2);
      // Magma fissure cracks across ground
      ctx.strokeStyle = "#ff4d6d";
      ctx.lineWidth = 2;
      for (let x = 10; x < ww; x += 45) {
        const glow = Math.sin(frame * 0.08 + x) * 2;
        ctx.beginPath();
        ctx.moveTo(gx + x, gy + 2);
        ctx.lineTo(gx + x + 8, gy + 8 + glow);
        ctx.lineTo(gx + x + 18, gy + 12);
        ctx.stroke();
      }
    } else if (theme === "catacombs") {
      // Dark Root Humus & Bioluminescent Moss
      ctx.fillStyle = "#2d1810";
      ctx.fillRect(gx, gy, ww, 14);
      ctx.fillStyle = "#2ec4b6";
      ctx.fillRect(gx, gy, ww, 3);
      // Tiny glowing spore dots
      ctx.fillStyle = "#00f5d4";
      for (let x = 20; x < ww; x += 45) {
        ctx.fillRect(gx + x, gy - 2, 3, 3);
      }
    } else if (theme === "lab") {
      // High-Tech Cleanroom Floor with Biosafety Edge
      ctx.fillStyle = "#092f23";
      ctx.fillRect(gx, gy, ww, 14);
      ctx.fillStyle = "#52b788";
      ctx.fillRect(gx, gy, ww, 3);
      ctx.fillStyle = "#fee440";
      for (let x = 30; x < ww; x += 90) {
        ctx.fillRect(gx + x, gy - 1, 12, 3);
      }
    } else if (theme === "ch2_corrupted" || theme === "ch3_seasons" || theme === "ch4_pest_abyss") {
      const room = this.WORLD_MAP[this.currentRoomId] || {};
      const cLevel = room.corruptionLevel || 1;
      const chNum = room.chapter || 2;

      // Chapter & Zone-Specific Ground Crust Colors
      let soilFill = cLevel >= 7 ? "#1f091d" : "#27211d";
      let turfFill = cLevel >= 7 ? "#c026d3" : "#4d7c0f";
      let crackStroke = cLevel >= 6 ? "#ff0055" : "#a855f7";

      if (theme === "ch3_seasons") {
        const sZone = room.seasonZone || "drought";
        if (sZone === "drought") {
          soilFill = "#3b1506";
          turfFill = "#ea580c";
          crackStroke = "#fde047";
        } else if (sZone === "monsoon") {
          soilFill = "#0f172a";
          turfFill = "#0284c7";
          crackStroke = "#38bdf8";
        } else if (sZone === "frost") {
          soilFill = "#1e1b4b";
          turfFill = "#67e8f9";
          crackStroke = "#f43f5e";
        } else {
          soilFill = "#1e0924";
          turfFill = "#fb923c";
          crackStroke = "#38bdf8";
        }
      } else if (theme === "ch4_pest_abyss") {
        const pZone = room.pestZone || "chewing";
        if (pZone === "chewing") {
          soilFill = "#1c1917";
          turfFill = "#65a30d";
          crackStroke = "#eab308";
        } else if (pZone === "sucking") {
          soilFill = "#091912";
          turfFill = "#10b981";
          crackStroke = "#facc15";
        } else if (pZone === "pathogen") {
          soilFill = "#260814";
          turfFill = "#ea580c";
          crackStroke = "#c084fc";
        } else {
          soilFill = "#14020b";
          turfFill = "#e11d48";
          crackStroke = "#a3e635";
        }
      }

      ctx.fillStyle = soilFill;
      ctx.fillRect(gx, gy, ww, 14);
      ctx.fillStyle = turfFill;
      ctx.fillRect(gx, gy - 2, ww, 4);

      // Demonic Corrosion Fissures across the ground
      ctx.strokeStyle = crackStroke;
      ctx.lineWidth = 2;
      for (let x = 25; x < ww; x += 55) {
        ctx.beginPath();
        ctx.moveTo(gx + x, gy + 2);
        ctx.lineTo(gx + x + 10, gy + 10);
        ctx.lineTo(gx + x + 4, gy + 20);
        ctx.stroke();
      }

      // Withered Thorns & Mutated Grass Tufts
      ctx.fillStyle = "#3f3f46";
      for (let x = 18; x < ww; x += 34) {
        ctx.fillRect(gx + x, gy - 6, 2, 6);
        ctx.fillRect(gx + x + 4, gy - 4, 2, 4);
      }

      // Classic Arcade Right-Edge Signpost (Stages 1-9) & Left-Edge Signpost (Stages 2-10)
      if (room.nextStageId) {
        const signX = gx + ww - 135;
        if (signX > -160 && signX < 1050) {
          ctx.fillStyle = "#451a03";
          ctx.fillRect(signX + 42, gy - 54, 8, 54);
          ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
          ctx.strokeStyle = "#00f5d4";
          ctx.lineWidth = 2;
          ctx.fillRect(signX - 30, gy - 82, 150, 32);
          ctx.strokeRect(signX - 30, gy - 82, 150, 32);
          ctx.fillStyle = "#00f5d4";
          ctx.font = "bold 12px 'Prompt', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`➡️ ด่าน ${chNum}-${(room.stageNum || 1) + 1} (เดินชิดขวา)`, signX + 45, gy - 62);
        }
      } else {
        // Stage 10 End Signpost
        const signX = gx + ww - 185;
        if (signX > -200 && signX < 1050) {
          const endLabels = {
            2: "🌀 เดินชิดขวา -> ไปบทที่ 3 (เกาะฤดูกาล)",
            3: "🌀 เดินชิดขวา -> ไปบทที่ 4 (เกาะศัตรูพืช)",
            4: "👹 สุดเขตเกาะสุดท้าย (ศึกตัดสินจอมมาร)"
          };
          ctx.fillStyle = "#450a0a";
          ctx.fillRect(signX + 65, gy - 54, 8, 54);
          ctx.fillStyle = "rgba(28, 5, 18, 0.94)";
          ctx.strokeStyle = "#ff2a5f";
          ctx.lineWidth = 2;
          ctx.fillRect(signX - 35, gy - 84, 205, 34);
          ctx.strokeRect(signX - 35, gy - 84, 205, 34);
          ctx.fillStyle = "#ffd166";
          ctx.font = "bold 11px 'Prompt', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(endLabels[chNum] || "🔥 สุดเขตเกาะ (ด่าน 10/10)", signX + 67, gy - 63);
        }
      }

      if (room.prevStageId) {
        const backX = gx + 30;
        if (backX > -150 && backX < 1000) {
          ctx.fillStyle = "#451a03";
          ctx.fillRect(backX + 35, gy - 48, 6, 48);
          ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
          ctx.strokeStyle = "#94a3b8";
          ctx.lineWidth = 1.5;
          ctx.fillRect(backX - 10, gy - 72, 105, 26);
          ctx.strokeRect(backX - 10, gy - 72, 105, 26);
          ctx.fillStyle = "#cbd5e1";
          ctx.font = "bold 11px 'Prompt', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(`⬅️ ด่าน ${chNum}-${(room.stageNum || 2) - 1}`, backX + 42, gy - 55);
        }
      }
    } else {
      // Lush Organic Green Grass Turf (Default Farmland, Orchard, Herb, Rice Terraces)
      ctx.fillStyle = "#2d6a4f";
      ctx.fillRect(gx, gy, ww, 14);
      ctx.fillStyle = "#52b788";
      ctx.fillRect(gx, gy - 2, ww, 5);

      // Natural Swaying Grass Blades & Wild Flowers
      ctx.fillStyle = "#70e000";
      for (let x = 12; x < ww; x += 22) {
        const sw = Math.sin(frame * 0.07 + x) * 2;
        ctx.fillRect(gx + x + sw, gy - 5, 2, 5);
        ctx.fillRect(gx + x + 3 + sw, gy - 4, 2, 4);
      }

      // Small wildflowers (Daisy, Poppy, Lavender)
      for (let x = 28; x < ww; x += 75) {
        const fColor = (x % 3 === 0) ? "#ff70a6" : ((x % 3 === 1) ? "#fee440" : "#ffffff");
        ctx.fillStyle = fColor;
        ctx.fillRect(gx + x, gy - 7, 3, 3);
      }
    }
  }

  drawEntities() {
    const ctx = this.ctx;
    const sortedEnts = [...this.entities].sort((a, b) => (a.y + (a.height || 0)) - (b.y + (b.height || 0)));
    for (let ent of sortedEnts) {
      const rx = ent.x - this.cameraX;

      if (ent.type === "npc") {
        this.drawProceduralSprite(
          ctx, rx, ent.y, ent.width, ent.height,
          ent.gender || "farmer_m", ent.state || 'idle',
          ent.frameCount || 0, ent.facingRight !== false,
          false,
          ent.custom
        );
        // NPC nametag rendered crisp in HTML DOM by updateFloatingTags()

      } else if (ent.type === "boss") {
        const frame = this.player ? this.player.frameCount : 0;
        ctx.save();
        // The hitbox is 220x270, we scale the 48x72 sprite up to match the proportions
        ctx.translate(rx + ent.width / 2, ent.y + ent.height);
        ctx.scale(3.5, 3.5);
        if (ent.id === "boss_ch2_flora") {
          this.drawFloraArchfiendSprite(ctx, -24, -72, 48, 72, "idle", frame, false);
        } else if (ent.id === "boss_ch3_seasons") {
          this.drawSeasonArchfiendSprite(ctx, -24, -72, 48, 72, "idle", frame, false);
        } else if (ent.id === "boss_ch4_overlord") {
          this.drawOverlordFinalBossSprite(ctx, -24, -72, 48, 72, "idle", frame, false);
        } else {
          this.drawDemonSprite(ctx, -24, -72, 48, 72, "idle", frame, false);
        }
        ctx.restore();

      } else if (ent.type === "altar") {
        // Sacred Harvest Altar / Bio Shrine with wheat wreath and warm glowing lamp
        ctx.fillStyle = "#8d5b4c";
        ctx.fillRect(rx, ent.y + 15, ent.width, ent.height - 15);
        ctx.fillStyle = "#52b788";
        ctx.fillRect(rx - 4, ent.y + 10, ent.width + 8, 8);

        // Warm glowing bio lamp / flame
        const flameBob = Math.sin((this.player.frameCount || 0) * 0.15) * 3;
        ctx.fillStyle = "#ffb703";
        ctx.beginPath();
        ctx.arc(rx + ent.width / 2, ent.y + 4 + flameBob, 7, 0, Math.PI * 2);
        ctx.fill();

        // Altar nametag rendered crisp in HTML DOM by updateFloatingTags()

      } else if (ent.type === "item") {
        // Floating organic seed box / farming tool crate
        const itemBob = Math.sin((this.player.frameCount || 0) * 0.1) * 4;
        ctx.fillStyle = "#bc6c25";
        ctx.fillRect(rx, ent.y + itemBob, ent.width, ent.height);
        ctx.strokeStyle = "#dda15e";
        ctx.lineWidth = 2;
        ctx.strokeRect(rx, ent.y + itemBob, ent.width, ent.height);

        // Item nametag rendered crisp in HTML DOM by updateFloatingTags()

      } else if (ent.type === "portal") {
        // Rustic Farm Archway / Farm Gate with vines & seal
        const isBoss = (ent.id === "portal_boss");
        const isCh2Gate = (ent.id === "portal_chapter2" || ent.id === "portal_chapter3" || ent.id === "portal_chapter4");
        let isLocked = false;
        if (ent.reqMinigame && (!this.minigamesCompleted || !this.minigamesCompleted[ent.reqMinigame])) {
          isLocked = true;
        } else if (isBoss) {
          const reqs = ["ch1_1", "ch1_2", "ch1_3", "ch1_4", "ch1_5", "ch1_6", "ch1_7", "ch1_8", "ch1_9", "ch1_10"];
          if (reqs.some(k => !this.minigamesCompleted || !this.minigamesCompleted[k])) {
            isLocked = true;
          }
        }

        if (isCh2Gate) {
          const pulse = Math.sin((this.player.frameCount || 0) * 0.12) * 4;
          const gateGrad = ctx.createRadialGradient(
            rx + ent.width / 2, ent.y + ent.height / 2, 6,
            rx + ent.width / 2, ent.y + ent.height / 2, 48 + pulse
          );
          gateGrad.addColorStop(0, "#ffffff");
          gateGrad.addColorStop(0.45, "#00f5d4");
          gateGrad.addColorStop(0.8, "#9333ea");
          gateGrad.addColorStop(1, "rgba(147, 51, 234, 0)");
          ctx.fillStyle = gateGrad;
          ctx.beginPath();
          ctx.ellipse(rx + ent.width / 2, ent.y + ent.height / 2, 38 + pulse, 54 + pulse, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = "#52b788";
          ctx.lineWidth = 4;
          ctx.strokeRect(rx, ent.y, ent.width, ent.height);
        } else {
          ctx.fillStyle = isLocked ? "#2d0e14" : (isBoss ? "#b93c3c" : "#386641");
          ctx.fillRect(rx, ent.y, ent.width, ent.height);
          ctx.strokeStyle = isLocked ? "#e71d36" : (isBoss ? "#ffd166" : "#a7c957");
          ctx.lineWidth = 3;
          ctx.strokeRect(rx, ent.y, ent.width, ent.height);

          // Vine leaves decoration on arch
          ctx.fillStyle = isLocked ? "#7f1d1d" : "#52b788";
          ctx.beginPath();
          ctx.arc(rx + 6, ent.y + 10, 6, 0, Math.PI * 2);
          ctx.arc(rx + ent.width - 6, ent.y + 10, 6, 0, Math.PI * 2);
          ctx.arc(rx + ent.width / 2, ent.y + 4, 7, 0, Math.PI * 2);
          ctx.fill();

          // Render padlock on locked portal
          if (isLocked) {
            ctx.fillStyle = "rgba(231, 29, 54, 0.25)";
            ctx.fillRect(rx, ent.y, ent.width, ent.height);
            ctx.font = "22px Arial";
            ctx.textAlign = "center";
            ctx.fillText("🔒", rx + ent.width / 2, ent.y + ent.height / 2 + 8);
          }
        }

      } else if (ent.type && ent.type.startsWith("minigame")) {
        const minigameKey = ent.type.replace("minigame_", "");
        const isDone = !!(this.minigamesCompleted && this.minigamesCompleted[minigameKey]);
        const pulse = Math.sin((this.player ? this.player.frameCount : 0) * 0.1) * 3;

        // Soil research bed base + glowing frame
        ctx.fillStyle = isDone ? "#14532d" : "#6b4f35";
        ctx.fillRect(rx, ent.y, ent.width, ent.height);
        ctx.strokeStyle = isDone ? "#34d399" : "#fbbf24";
        ctx.lineWidth = 2;
        ctx.strokeRect(rx, ent.y, ent.width, ent.height);
        ctx.fillStyle = isDone ? "#10b981" : "#52b788";
        ctx.fillRect(rx, ent.y, ent.width, 6);

        // Animated hover crystal / completion beacon
        const cx = rx + ent.width / 2;
        const cy = ent.y - 12 + pulse;
        ctx.fillStyle = isDone ? "rgba(16, 185, 129, 0.25)" : "rgba(251, 191, 36, 0.2)";
        ctx.beginPath();
        ctx.arc(cx, cy, isDone ? 18 : 13, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = "20px Arial";
        ctx.textAlign = "center";
        ctx.fillText(isDone ? "✅" : (ent.icon || "🔬"), cx, cy + 7);
      }

      // Interaction prompt
      const dist = Math.abs((this.player.x + this.player.width / 2) - (ent.x + ent.width / 2));
      if (dist < 65) {
        // Prompt rendered crisp in HTML DOM by updateFloatingTags()
      }
    }
  }

  drawNotificationBanner() {
    // Handled by 100% vector-crisp HTML DOM in #hud-notification-banner
    return;
  }

  gameLoop() {
    // Dynamic Anti-Blur High-DPI Resizing
    const dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    const displayWidth = Math.floor(rect.width * dpr);
    const displayHeight = Math.floor(rect.height * dpr);

    if (this.canvas.width !== displayWidth || this.canvas.height !== displayHeight) {
      this.canvas.width = displayWidth;
      this.canvas.height = displayHeight;
      // Re-apply smooth scaling settings whenever canvas size changes
      this.ctx.imageSmoothingEnabled = true;
      this.ctx.imageSmoothingQuality = "high";
      this.ctx.font = "14px 'Prompt', sans-serif"; // fallback
    }

    // Reset transform to identity before clearing and scaling
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Calculate scale from logical (960x540) to physical display resolution
    const scaleX = displayWidth / 960;
    const scaleY = displayHeight / 540;
    this.ctx.scale(scaleX, scaleY);

    this.update();
    this.draw();
    if (this.gameState === "MAP") {
      this.drawMapUI();
    }
    if (this.isDestroyed) return;
    requestAnimationFrame(() => this.gameLoop());
  }

  destroy() {
    this.isDestroyed = true;
    if (this.quizInterval) {
      clearInterval(this.quizInterval);
      this.quizInterval = null;
    }
  }

  getActiveMapChapter() {
    if (this.mapViewChapter && [1, 2, 3, 4].includes(this.mapViewChapter)) {
      return this.mapViewChapter;
    }
    const curRoom = this.WORLD_MAP[this.currentRoomId];
    return (curRoom && curRoom.chapter) ? curRoom.chapter : 1;
  }

  toggleMapUI() {
    if (this.gameState === "MAP") {
      this.gameState = "PLAYING";
      const hudTop = document.getElementById("hud-top");
      if (hudTop) hudTop.classList.remove("hidden");
      const hudBottom = document.getElementById("hud-bottom-right");
      if (hudBottom) hudBottom.classList.remove("hidden");
    } else if (this.gameState === "PLAYING") {
      this.gameState = "MAP";
      const curRoom = this.WORLD_MAP[this.currentRoomId];
      this.mapViewChapter = (curRoom && curRoom.chapter) ? curRoom.chapter : 1;
      this.selectedMapRoomId = this.currentRoomId;
      this.mapPanX = 0;
      this.mapPanY = 0;
      const hudTop = document.getElementById("hud-top");
      if (hudTop) hudTop.classList.add("hidden");
      const hudBottom = document.getElementById("hud-bottom-right");
      if (hudBottom) hudBottom.classList.add("hidden");
      if (this.sound) this.sound.playCoin();
    }
  }

  handleMapKeyboardNav(e) {
    const activeChapter = this.getActiveMapChapter();
    const roomKeys = Object.keys(this.WORLD_MAP).filter(
      (k) => (this.WORLD_MAP[k].chapter || 1) === activeChapter
    );
    if (roomKeys.length === 0) return;
    const currIdx = Math.max(0, roomKeys.indexOf(this.selectedMapRoomId || this.currentRoomId));
    if (e.code === "ArrowRight" || e.code === "KeyD") {
      const nextIdx = (currIdx + 1) % roomKeys.length;
      this.selectedMapRoomId = roomKeys[nextIdx];
      if (this.sound) this.sound.playJump();
    } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
      const prevIdx = (currIdx - 1 + roomKeys.length) % roomKeys.length;
      this.selectedMapRoomId = roomKeys[prevIdx];
      if (this.sound) this.sound.playJump();
    } else if (e.code === "ArrowUp" || e.code === "KeyW") {
      const prevIdx = (currIdx - 2 + roomKeys.length) % roomKeys.length;
      this.selectedMapRoomId = roomKeys[prevIdx];
      if (this.sound) this.sound.playJump();
    } else if (e.code === "ArrowDown" || e.code === "KeyS") {
      const nextIdx = (currIdx + 2) % roomKeys.length;
      this.selectedMapRoomId = roomKeys[nextIdx];
      if (this.sound) this.sound.playJump();
    }
  }

  handleMapMouseDown(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = 960 / rect.width;
    const scaleY = 540 / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;
    const cw = 960;

    // Top Header Buttons
    // 1. Reset View [Key R]
    if (mouseX >= cw - 320 && mouseX <= cw - 210 && mouseY >= 12 && mouseY <= 38) {
      this.mapPanX = 0;
      this.mapPanY = 0;
      if (this.sound) this.sound.playCoin();
      return;
    }
    // 2. Toggle Sidebar [Tab]
    if (mouseX >= cw - 200 && mouseX <= cw - 90 && mouseY >= 12 && mouseY <= 38) {
      this.showMapSidebar = !this.showMapSidebar;
      if (this.sound) this.sound.playJump();
      return;
    }
    // 3. Close Map [Esc/M]
    if (mouseX >= cw - 80 && mouseX <= cw - 12 && mouseY >= 12 && mouseY <= 38) {
      this.toggleMapUI();
      return;
    }

    // 4. Chapter Switcher Tabs (Chapters 1, 2, 3, 4) at y = 48..72
    if (mouseY >= 48 && mouseY <= 72) {
      const tabRanges = [
        { ch: 1, x1: 20, x2: 140, firstRoom: "holy_chapel" },
        { ch: 2, x1: 146, x2: 268, firstRoom: "ch2_stage_1" },
        { ch: 3, x1: 274, x2: 396, firstRoom: "ch3_stage_1" },
        { ch: 4, x1: 402, x2: 530, firstRoom: "ch4_stage_1" }
      ];
      for (const tab of tabRanges) {
        if (mouseX >= tab.x1 && mouseX <= tab.x2) {
          this.mapViewChapter = tab.ch;
          this.mapPanX = 0;
          this.mapPanY = 0;
          const curRoom = this.WORLD_MAP[this.currentRoomId];
          this.selectedMapRoomId = (curRoom && (curRoom.chapter || 1) === tab.ch) ? this.currentRoomId : tab.firstRoom;
          if (this.sound) this.sound.playCoin();
          return;
        }
      }
    }

    // If Sidebar is open, check interactions on the Sidebar
    if (this.showMapSidebar) {
      const pw = 280;
      const ph = 460;
      const px = cw - pw - 16;
      const py = 46;

      // Sidebar Close Button [X]
      if (mouseX >= px + pw - 32 && mouseX <= px + pw - 6 && mouseY >= py + 6 && mouseY <= py + 32) {
        this.showMapSidebar = false;
        if (this.sound) this.sound.playShoot();
        return;
      }

      // Fast Travel button inside sidebar
      if (mouseX >= px + 16 && mouseX <= px + pw - 16 && mouseY >= py + ph - 48 && mouseY <= py + ph - 12) {
        this.fastTravelToSelectedRoom();
        return;
      }

      // If clicked inside sidebar body (not buttons), consume click without dragging
      if (mouseX >= px && mouseX <= px + pw && mouseY >= py && mouseY <= py + ph) {
        return;
      }
    }

    // Check click on Map Nodes (Filtered by Active Chapter)
    const activeChapter = this.getActiveMapChapter();
    const panX = this.mapPanX || 0;
    const panY = this.mapPanY || 0;
    for (let key in this.WORLD_MAP) {
      const room = this.WORLD_MAP[key];
      if ((room.chapter || 1) !== activeChapter) continue;
      const nodeX = room.mapX + panX;
      const nodeY = room.mapY + panY;
      if (
        mouseX >= nodeX - 47 && mouseX <= nodeX + 47 &&
        mouseY >= nodeY - 24 && mouseY <= nodeY + 24
      ) {
        const now = Date.now();
        if (this.selectedMapRoomId === key && (now - this.lastMapClickTime) < 450) {
          this.fastTravelToSelectedRoom();
        } else {
          this.selectedMapRoomId = key;
          this.showMapSidebar = true;
          if (this.sound) this.sound.playJump();
        }
        this.lastMapClickTime = now;
        this.lastMapClickNode = key;
        return;
      }
    }

    // Otherwise, start dragging the map
    this.isDraggingMap = true;
    this.mapDragStartX = mouseX - (this.mapPanX || 0);
    this.mapDragStartY = mouseY - (this.mapPanY || 0);
  }

  handleMapMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = 960 / rect.width;
    const scaleY = 540 / rect.height;
    const mouseX = (e.clientX - rect.left) * scaleX;
    const mouseY = (e.clientY - rect.top) * scaleY;

    if (this.isDraggingMap) {
      this.mapPanX = Math.max(-460, Math.min(340, mouseX - this.mapDragStartX));
      this.mapPanY = Math.max(-260, Math.min(220, mouseY - this.mapDragStartY));
      return;
    }

    // Check node hover (Filtered by Active Chapter)
    const activeChapter = this.getActiveMapChapter();
    const panX = this.mapPanX || 0;
    const panY = this.mapPanY || 0;
    for (let key in this.WORLD_MAP) {
      const room = this.WORLD_MAP[key];
      if ((room.chapter || 1) !== activeChapter) continue;
      const nodeX = room.mapX + panX;
      const nodeY = room.mapY + panY;
      if (
        mouseX >= nodeX - 47 && mouseX <= nodeX + 47 &&
        mouseY >= nodeY - 24 && mouseY <= nodeY + 24
      ) {
        if (this.selectedMapRoomId !== key) {
          this.selectedMapRoomId = key;
        }
        break;
      }
    }
  }

  handleMapMouseUp(e) {
    this.isDraggingMap = false;
  }

  handleMapWheel(e) {
    if (this.gameState !== "MAP") return;
    e.preventDefault();
    this.mapPanX = Math.max(-360, Math.min(300, (this.mapPanX || 0) - e.deltaX * 0.4));
    this.mapPanY = Math.max(-180, Math.min(180, (this.mapPanY || 0) - e.deltaY * 0.4));
  }

  handleMapClick(e) {
    // Handled in handleMapMouseDown for responsiveness
  }

  fastTravelToSelectedRoom() {
    const targetRoomId = this.selectedMapRoomId || this.currentRoomId;
    const room = this.WORLD_MAP[targetRoomId];
    const isLaterChapter = room && (room.chapter >= 2);
    if (!isLaterChapter && !this.roomsDiscovered[targetRoomId]) {
      this.showNotification("⚠️ ไม่สามารถวาร์ปได้: ยังไม่ได้สำรวจพื้นที่นี้!", "#ff5555");
      return;
    }
    this.sound.playCorrect();
    this.loadRoom(targetRoomId, 120);
    this.toggleMapUI();
    this.showNotification(`⚡ วาร์ปมายัง: ${room ? (room.nameTh || room.name) : "เกาะลอยฟ้า"}!`, "#00f5d4");
  }

  drawMapUI() {
    const ctx = this.ctx;
    const cw = 960;
    const ch = 540;
    const panX = this.mapPanX || 0;
    const panY = this.mapPanY || 0;
    const activeChapter = this.getActiveMapChapter();
    const isLaterCh = (activeChapter >= 2);

    // Chapter-specific Map Backdrop & Grid Colors
    const bgColors = {
      1: "rgba(7, 12, 24, 0.96)",
      2: "rgba(14, 6, 26, 0.96)",
      3: "rgba(22, 11, 6, 0.96)",
      4: "rgba(22, 4, 12, 0.96)"
    };
    const gridColors = {
      1: "rgba(35, 55, 95, 0.35)",
      2: "rgba(147, 51, 234, 0.22)",
      3: "rgba(249, 115, 22, 0.22)",
      4: "rgba(225, 29, 72, 0.22)"
    };
    const lineColors = {
      1: "rgba(79, 172, 254, 0.75)",
      2: "rgba(192, 132, 252, 0.8)",
      3: "rgba(251, 191, 36, 0.8)",
      4: "rgba(251, 113, 133, 0.85)"
    };

    ctx.fillStyle = bgColors[activeChapter] || bgColors[1];
    ctx.fillRect(0, 0, cw, ch);

    // Subtle coordinate grid with panning
    ctx.strokeStyle = gridColors[activeChapter] || gridColors[1];
    ctx.lineWidth = 1;
    const startX = ((panX % 40) + 40) % 40;
    for (let x = startX; x < cw; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke();
    }
    const startY = ((panY % 40) + 40) % 40;
    for (let y = startY; y < ch; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke();
    }

    // Circuit Pathways between nodes (Filtered by Active Chapter)
    for (let key in this.WORLD_MAP) {
      const room = this.WORLD_MAP[key];
      if ((room.chapter || 1) !== activeChapter) continue;
      if (room.connections) {
        for (let targetKey of room.connections) {
          const target = this.WORLD_MAP[targetKey];
          if (!target || (target.chapter || 1) !== activeChapter) continue;

          const isDisc = isLaterCh || (this.roomsDiscovered[key] && this.roomsDiscovered[targetKey]);
          const rx = room.mapX + panX;
          const ry = room.mapY + panY;
          const tx = target.mapX + panX;
          const ty = target.mapY + panY;

          ctx.beginPath();
          ctx.strokeStyle = isDisc
            ? (lineColors[activeChapter] || lineColors[1])
            : "rgba(60, 75, 100, 0.35)";
          ctx.lineWidth = isDisc ? 3 : 1.5;
          ctx.moveTo(rx, ry);

          const midX = (rx + tx) / 2;
          ctx.lineTo(midX, ry);
          ctx.lineTo(midX, ty);
          ctx.lineTo(tx, ty);
          ctx.stroke();

          // Junction energy dot
          ctx.fillStyle = isDisc ? (isLaterCh ? "#f43f5e" : "#00f5d4") : "#4a5568";
          ctx.beginPath();
          ctx.arc(midX, ry, 3, 0, Math.PI * 2);
          ctx.arc(midX, ty, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Draw Room Nodes (Filtered by Active Chapter)
    for (let key in this.WORLD_MAP) {
      const room = this.WORLD_MAP[key];
      if ((room.chapter || 1) !== activeChapter) continue;
      const isCurrent = (key === this.currentRoomId);
      const isSelected = (key === this.selectedMapRoomId);
      const isDiscovered = isLaterCh || this.roomsDiscovered[key];

      const nw = 94;
      const nh = 48;
      const nx = room.mapX + panX - nw / 2;
      const ny = room.mapY + panY - nh / 2;

      // Node Box Backdrop
      const nodeBgByCh = {
        1: isCurrent ? "#16325c" : "#0f1c33",
        2: isCurrent ? "#3b0764" : "#1e0b36",
        3: isCurrent ? "#7c2d12" : "#27150a",
        4: isCurrent ? "#881337" : "#280614"
      };
      ctx.fillStyle = isDiscovered ? (nodeBgByCh[activeChapter] || "#0f1c33") : "#0a111e";
      ctx.fillRect(nx, ny, nw, nh);

      // Node Border
      if (isCurrent) {
        const pulse = (Math.sin(this.mapAnimTimer * 4) + 1) * 0.5;
        ctx.strokeStyle = `rgba(254, 228, 64, ${0.8 + pulse * 0.2})`;
        ctx.lineWidth = 3;
      } else if (isSelected) {
        ctx.strokeStyle = "#00f5d4";
        ctx.lineWidth = 2.5;
      } else {
        ctx.strokeStyle = isDiscovered ? (room.color || "#4facfe") : "#253348";
        ctx.lineWidth = 1.5;
      }
      ctx.strokeRect(nx, ny, nw, nh);

      // Node Header Accent Bar
      ctx.fillStyle = isDiscovered ? (room.color || "#4facfe") : "#253348";
      ctx.fillRect(nx, ny, nw, 4);

      // Line 1: Icon + Short Thai Name (Fits inside 94px)
      ctx.fillStyle = isDiscovered ? (isCurrent ? "#fee440" : "#ffffff") : "#64748b";
      ctx.font = "bold 11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
      ctx.textAlign = "center";
      const icon = room.icon || "🌱";
      const labelTh = room.shortNameTh || room.nameTh || "เขตลึกลับ";
      ctx.fillText(`${icon} ${labelTh}`, room.mapX + panX, ny + 17);

      // Line 2: Short English Name
      ctx.fillStyle = isDiscovered ? (isLaterCh ? "#fde68a" : "#38bdf8") : "#3e4c5e";
      ctx.font = "9px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
      const labelEn = room.shortNameEn || room.name || "Unknown Zone";
      ctx.fillText(labelEn, room.mapX + panX, ny + 29);

      // Line 3: Feature Badges (Altars, Items, Boss)
      if (isDiscovered) {
        let badgeStr = "";
        if (room.altars && room.altars.length) badgeStr += "🕯️";
        if (room.entities && room.entities.some(e => e.type && e.type.startsWith("minigame"))) badgeStr += "🎮";
        if (room.items && room.items.length) badgeStr += "📦";
        if (room.boss && room.boss !== "-") badgeStr += "💀";
        ctx.font = "8px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
        ctx.fillText(badgeStr, room.mapX + panX, ny + 41);
      }

      // Player Location Pin
      if (isCurrent) {
        ctx.fillStyle = "#fee440";
        ctx.font = "bold 11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
        ctx.fillText("📍 YOU", room.mapX + panX, ny - 6);
      }
    }

    // RIGHT PANEL: AREA INSPECTION CARD (แผงตรวจสอบข้อมูลพื้นที่)
    // Only rendered if this.showMapSidebar is true!
    if (this.showMapSidebar) {
      const selRoom = this.WORLD_MAP[this.selectedMapRoomId || this.currentRoomId];
      if (selRoom && (selRoom.chapter || 1) === activeChapter) {
        const isDiscovered = isLaterCh || this.roomsDiscovered[selRoom.id];
        const pw = 280;
        const ph = 460;
        const px = cw - pw - 16;
        const py = 46;

        // Frosted glass card backdrop
        ctx.fillStyle = "rgba(11, 19, 36, 0.94)";
        ctx.strokeStyle = selRoom.color || "#00f5d4";
        ctx.lineWidth = 2;
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeRect(px, py, pw, ph);

        // Header Bar
        ctx.fillStyle = selRoom.color || "#4facfe";
        ctx.fillRect(px, py, pw, 44);

        // Header Title (Separate English & Thai lines to avoid any overflow)
        ctx.fillStyle = "#000000";
        ctx.font = "bold 12px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(selRoom.name, px + 12, py + 18);

        ctx.fillStyle = "#1e293b";
        ctx.font = "bold 11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
        ctx.fillText(selRoom.nameTh, px + 12, py + 34);

        // Close [X] Button on Header
        ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
        ctx.fillRect(px + pw - 28, py + 8, 22, 22);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("✕", px + pw - 17, py + 23);

        if (isDiscovered) {
          ctx.fillStyle = "#94a3b8";
          ctx.font = "10px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
          ctx.textAlign = "left";
          ctx.fillText(selRoom.subtitle, px + 12, py + 62);

          let curY = py + 84;

          // Section: Altars
          ctx.fillStyle = "#fee440";
          ctx.font = "bold 11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
          ctx.fillText("🕯️ จุดเซฟ / แท่นบูชา:", px + 12, curY);
          curY += 15;
          ctx.fillStyle = "#cbd5e1";
          ctx.font = "10px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
          (selRoom.altars || []).forEach(a => { ctx.fillText("• " + a, px + 18, curY); curY += 13; });

          // Section: NPCs
          curY += 4;
          ctx.fillStyle = "#4facfe";
          ctx.font = "bold 11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
          ctx.fillText("👤 ผู้พำนัก / NPC:", px + 12, curY);
          curY += 15;
          ctx.fillStyle = "#cbd5e1";
          ctx.font = "10px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
          (selRoom.npcs || []).forEach(n => { ctx.fillText("• " + n, px + 18, curY); curY += 13; });

          // Section: Equipment & Spells
          curY += 4;
          ctx.fillStyle = "#e71d36";
          ctx.font = "bold 11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
          ctx.fillText("⚔️ อุปกรณ์ & ทักษะ:", px + 12, curY);
          curY += 15;
          ctx.fillStyle = "#cbd5e1";
          ctx.font = "10px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
          const allEquip = [...(selRoom.equipment || []), ...(selRoom.spells || [])];
          allEquip.slice(0, 3).forEach(e => { ctx.fillText("• " + e, px + 18, curY); curY += 13; });

          // Section: Key Items
          curY += 4;
          ctx.fillStyle = "#00f5d4";
          ctx.font = "bold 11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
          ctx.fillText("📦 ไอเทม & เมล็ดพันธุ์:", px + 12, curY);
          curY += 15;
          ctx.fillStyle = "#cbd5e1";
          ctx.font = "10px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
          (selRoom.items || []).slice(0, 2).forEach(it => { ctx.fillText("• " + it, px + 18, curY); curY += 13; });

          // Section: Boss & Weather
          curY += 4;
          ctx.fillStyle = "#c084fc";
          ctx.font = "bold 11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
          ctx.fillText("🌦️ สภาพอากาศประจำโซน:", px + 12, curY);
          curY += 14;
          ctx.fillStyle = "#e9d5ff";
          ctx.font = "10px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
          const wCfg = this.getRoomWeatherConfig(selRoom);
          ctx.fillText("• " + (selRoom.weatherNameTh || wCfg.label || "-"), px + 18, curY);
          curY += 15;

          ctx.fillStyle = "#ff70a6";
          ctx.font = "bold 11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
          ctx.fillText("💀 บอสประจำเกาะ:", px + 12, curY);
          curY += 14;
          ctx.fillStyle = "#f87171";
          ctx.font = "10px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
          ctx.fillText("• " + (selRoom.boss || "-"), px + 18, curY);

          // Fast Travel Button
          const btnY = py + ph - 44;
          ctx.fillStyle = "#2a5298";
          ctx.fillRect(px + 16, btnY, pw - 32, 32);
          ctx.strokeStyle = "#00f5d4";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(px + 16, btnY, pw - 32, 32);

          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 12px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("⚡ วาร์ปด่วน [T / ดับเบิลคลิก]", px + pw / 2, btnY + 20);

        } else {
          ctx.fillStyle = "#64748b";
          ctx.font = "14px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("ยังไม่ได้สำรวจพื้นที่นี้", px + pw / 2, py + ph / 2);
        }
      }
    }

    // TOP HEADER BAR & CONTROLS (Chapter-specific Title & Subtitle)
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 17px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
    ctx.textAlign = "left";
    if (activeChapter === 2) {
      ctx.fillText("🗺️ บทที่ 2: เกาะพืชพรรณ — ธรรมชาติหยั่งแท้ (CHAPTER 2: BOTANICAL ISLAND)", 20, 26);
      ctx.fillStyle = "#c084fc";
      ctx.font = "11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
      ctx.fillText("10 ด่านสรีรวิทยาพืชพรรณที่ถูกกัดกร่อน (เมล็ด • รากแก้ว • ท่อลำเลียง • ใบ • เฟิร์น • ดอก • พืชกินแมลง • ผล • วงปี • บอสมหาพฤกษา)", 22, 41);
    } else if (activeChapter === 3) {
      ctx.fillText("🗺️ บทที่ 3: เกาะฤดูกาล — วัฏจักรวิปริต (CHAPTER 3: SEASONS ISLAND)", 20, 26);
      ctx.fillStyle = "#fbbf24";
      ctx.font = "11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
      ctx.fillText("10 ด่านภูมิอากาศวิปริต 3 โซน (คิมหันต์เพลิงแล้ง 1-3 • วัสสานะมรสุมคลั่ง 4-6 • เหมันต์เยือกแข็งมรณะ 7-9 • บอสพายุสามฤดู 10)", 22, 41);
    } else if (activeChapter === 4) {
      ctx.fillText("🗺️ บทที่ 4: เกาะแห่งศัตรูพืช — รังอสูรล้างผลาญ (CHAPTER 4: PEST ISLAND)", 20, 26);
      ctx.fillStyle = "#fb7185";
      ctx.font = "11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
      ctx.fillText("10 ด่านเกาะสุดท้าย (แมลงปากกัด 1-3 • แมลงปากดูดและไวรัส 4-6 • โรคพืชและไส้เดือนฝอย 7-9 • บัลลังก์จอมมารแห่งความไม่รู้ 10)", 22, 41);
    } else {
      ctx.fillText("🗺️ เกาะที่ 1: เกาะการเกษตร (ISLAND 1: AGRICULTURE)", 20, 26);
      ctx.fillStyle = "#52b788";
      ctx.font = "11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
      ctx.fillText("แผนที่ด่านเส้นตรง (Linear Map) • 10 ด่านพื้นฐานการเกษตร + แดนล่มสลาย (ดับเบิลคลิกที่ด่านเพื่อวาร์ป)", 22, 41);
    }

    // 4 Clickable Chapter Switcher Tabs (y = 48..72)
    const tabs = [
      { ch: 1, x: 20, w: 120, label: "🏝️ บทที่ 1: เกาะเกษตร", color: "#38bdf8", bg: "#0f172a" },
      { ch: 2, x: 146, w: 122, label: "🥀 บทที่ 2: เกาะพืชพรรณ", color: "#c084fc", bg: "#2e1065" },
      { ch: 3, x: 274, w: 122, label: "🍂 บทที่ 3: เกาะฤดูกาล", color: "#fbbf24", bg: "#451a03" },
      { ch: 4, x: 402, w: 128, label: "🐛 บทที่ 4: เกาะศัตรูพืช", color: "#fb7185", bg: "#4c0519" }
    ];
    for (const t of tabs) {
      const isAct = (activeChapter === t.ch);
      ctx.fillStyle = isAct ? t.bg : "rgba(15, 23, 42, 0.75)";
      ctx.fillRect(t.x, 48, t.w, 24);
      ctx.strokeStyle = isAct ? "#fee440" : t.color;
      ctx.lineWidth = isAct ? 2 : 1;
      ctx.strokeRect(t.x, 48, t.w, 24);
      ctx.fillStyle = isAct ? "#fee440" : "#e2e8f0";
      ctx.font = isAct ? "bold 11px 'Prompt', sans-serif" : "11px 'Prompt', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(t.label, t.x + t.w / 2, 64);
    }

    // Top Right Buttons:
    // 1. Reset View [Key R]
    ctx.fillStyle = "rgba(20, 32, 55, 0.85)";
    ctx.fillRect(cw - 320, 12, 105, 26);
    ctx.strokeStyle = "#4facfe";
    ctx.lineWidth = 1;
    ctx.strokeRect(cw - 320, 12, 105, 26);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🔄 รีเซ็ตมุม [R]", cw - 268, 29);

    // 2. Toggle Sidebar [Tab]
    ctx.fillStyle = this.showMapSidebar ? "rgba(42, 82, 152, 0.9)" : "rgba(20, 32, 55, 0.85)";
    ctx.fillRect(cw - 205, 12, 110, 26);
    ctx.strokeStyle = this.showMapSidebar ? "#fee440" : "#00f5d4";
    ctx.strokeRect(cw - 205, 12, 110, 26);
    ctx.fillStyle = this.showMapSidebar ? "#fee440" : "#00f5d4";
    ctx.font = "bold 11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
    ctx.fillText(this.showMapSidebar ? "✕ ซ่อนข้อมูล [Tab]" : "📖 ข้อมูลเกาะ [Tab]", cw - 150, 29);

    // 3. Close Map [Esc/M]
    ctx.fillStyle = "rgba(60, 20, 30, 0.85)";
    ctx.fillRect(cw - 85, 12, 70, 26);
    ctx.strokeStyle = "#e71d36";
    ctx.strokeRect(cw - 85, 12, 70, 26);
    ctx.fillStyle = "#ff8597";
    ctx.font = "bold 11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
    ctx.fillText("✕ ปิด [Esc]", cw - 50, 29);

    // BOTTOM LEGEND BAR
    ctx.fillStyle = "rgba(9, 15, 28, 0.92)";
    ctx.fillRect(16, ch - 36, cw - 32, 28);
    ctx.strokeStyle = "#2d6a4f";
    ctx.lineWidth = 1;
    ctx.strokeRect(16, ch - 36, cw - 32, 28);

    ctx.font = "11px 'Prompt', 'Kanit', 'Chakra Petch', sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("📍 คุณอยู่ที่นี่ | 🖱️ ลากเมาส์เลื่อนแมพ | 🔍 หมุนล้อเลื่อนมุมมอง | [WASD/ลูกศร] เลือกเกาะ | [Tab] ซ่อน/แสดงข้อมูล | [T/ดับเบิลคลิก] วาร์ป | [M/Esc] ปิด", 24, ch - 18);
  }



}

window.TerraQuestSuperEngine = TerraQuestSuperEngine;
