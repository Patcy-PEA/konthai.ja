// ทุกอย่างที่ปรับได้โดยไม่ต้องแตะโค้ดเกม: ด่าน บาลานซ์ คำแซว ฉายา การ์ดสอน และช่องใส่รูป
export const BRAND = { title: ['ป้าอย่าแซง', 'โมโหหิวส์'], tagline: 'No subtitles needed.' } as const;

/** ช่องใส่รูปแทนของวาด: วางไฟล์ใน public/assets/ แล้วใส่ชื่อไฟล์ เช่น 'sign.png' (ว่าง = ใช้ของที่วาดไว้) ขนาดแนะนำอยู่ใน public/assets/README.md */
export const ASSETS = { sign: '', grill: '', porkRaw: '', porkGood: '', porkBurnt: '', trayLean: '', trayFat: '', rice: '', jaew: '', sauce: '', auntie: '' };
export type AssetId = keyof typeof ASSETS;
/** ถ้ารูปป้าเป็น sprite sheet แถวเดียว บอกจำนวนเฟรมตรงนี้ */
export const AUNTIE_SHEET = { height: 4.4, frames: 1, fps: 6 };
export const asset = (id: AssetId) => (ASSETS[id] ? `./assets/${ASSETS[id]}` : '');
/** คลิปเปิดร้าน: แค่วาง intro.mp4 หรือ intro.webm ใน public/assets/ ไม่ต้องแก้โค้ด */
export const INTRO_VIDEOS = ['./assets/intro.mp4', './assets/intro.webm'] as const;

export type Kind = 'lean' | 'fat';
/** เวลาปิ้ง (วินาที): ดิบ แล้วเรืองทอง แล้วสั่นควันดำ WARN วิ แล้วไหม้ plain = ด่านที่ยังไม่แยกมัน */
export const COOK = { plain: { raw: 4, gold: 4.5 }, lean: { raw: 4.4, gold: 5.2 }, fat: { raw: 3.6, gold: 3.8 } };
export const WARN = 2.2;
/** ดิบเกินสัดส่วนนี้ของเวลาสุกถึงจะคีบได้ (กันแตะพลาดตอนเพิ่งวาง) คีบแล้วเสิร์ฟคือโดนแซว */
export const HALF = 0.6;

export interface Stage {
  name: string; /** ของใหม่ของด่าน */ news: string; time: number; slots: number; /** ออเดอร์บนจอพร้อมกัน */ cards: number;
  fat: boolean; jaew: boolean; sauce: boolean; rider: boolean; sticks: [number, number]; rice: number; /** วินาทีที่ลูกค้าทนรอ */ patience: number;
  /** ป้าแซงคิว: มาครั้งแรก, คูลดาวน์ระหว่างรอบ, ต้องไล่กี่ที, ยืนนานแค่ไหนก่อนคว้าของ */ cut: { first: number; gap: number; hits: number; nerve: number } | null;
}
export const STAGES: readonly Stage[] = [
  { name: 'เช้าตรู่ปากซอย', news: 'หมูปิ้ง + ข้าวเหนียว', time: 22, slots: 4, cards: 2, fat: false, jaew: false, sauce: false, rider: false, sticks: [1, 2], rice: 1, patience: 22, cut: null },
  { name: 'พนักงานรีบ', news: 'เตา 6 ช่อง หมูมัน/ไม่มัน และแจ่ว', time: 23, slots: 6, cards: 3, fat: true, jaew: true, sauce: false, rider: false, sticks: [1, 2], rice: 1, patience: 22, cut: null },
  { name: 'ชั่วโมงเร่งด่วน', news: 'ป้าแซงคิวมาแล้ว', time: 24, slots: 6, cards: 3, fat: true, jaew: true, sauce: false, rider: false, sticks: [1, 3], rice: 1, patience: 21, cut: { first: 5, gap: 9, hits: 1, nerve: 4.5 } },
  { name: 'แถวยาวถึงหน้าปากซอย', news: 'น้ำราดเพิ่ม ออเดอร์ครบเครื่อง', time: 24, slots: 6, cards: 3, fat: true, jaew: true, sauce: true, rider: false, sticks: [2, 3], rice: 2, patience: 23, cut: { first: 6, gap: 8.5, hits: 2, nerve: 5 } },
  { name: 'ไรเดอร์เหมาเตา', news: 'ออเดอร์เหมา จ่ายสองเท่า', time: 25, slots: 6, cards: 3, fat: true, jaew: true, sauce: true, rider: true, sticks: [1, 2], rice: 2, patience: 23, cut: { first: 9, gap: 10, hits: 2, nerve: 5 } },
];
/** ไรเดอร์: สั่งหมูชนิดละกี่ไม้ รอได้นานแค่ไหน เว้นกี่วิถึงมีคันใหม่ */
export const RIDER = { each: [2, 3] as [number, number], patience: 22, again: 6, pays: 2 };

export const TRAY = 8;
/** เงิน (บาท) และความเดือดของฟิวส์ (เต็ม 100 = ฟิวส์ขาด) */
export const PRICE = { stick: 5, rice: 5, tip: 4, combo: 2, comboMax: 6, shoo: 3, treat: 8, /** บุญหนุนหลังใส่บาตร บวกให้ออเดอร์ถัดไป */ bless: 10 };
export const FUSE = { raw: 9, missing: 7, extra: 3, leave: 17, steal: 15, burnt: 2, perfect: -14, shoo: -5, monk: -25, stray: -8 };
/** ยอดขั้นต่ำของทั้งรอบ (บาท) */
export const GOAL = 300;

/** แขกขาจร มาทีละราย: มาครั้งแรกเมื่อเล่นไปกี่วิ เว้นกี่วิ และรออยู่นานแค่ไหน */
export const GUESTS = { order: ['monk', 'dog', 'cat'] as const, first: 9, gap: [10, 14] as [number, number], stay: 7 };
export type GuestKind = (typeof GUESTS.order)[number];
export const GUEST_TEXT: Record<GuestKind, { come: string; button: string; thanks: string; left: string }> = {
  monk: { come: 'พระบิณฑบาตเดินผ่าน', button: '🙏 ใส่บาตร', thanks: 'สาธุ ใจเย็นลงเยอะ', left: '' },
  dog: { come: 'หมาจรมานั่งมองตาละห้อย', button: '🐕 ให้หมาชิม', thanks: 'หมากระดิกหางให้ห้าดาว', left: 'หมาน้อยใจ เดินคอตกไปแล้ว' },
  cat: { come: 'แมวจรย่องมาข้างเตา', button: '🐈 ให้แมวชิม', thanks: 'แมวรับไปแบบไม่ขอบคุณ', left: 'แมวจัดให้ตัวเองแล้ว!' },
};

export const PAUSE_NOTE = 'เตาหรี่ไฟไว้ให้แล้ว';

/** เสียงแซวจากคนเดินผ่าน [ใครพูด, โมเดลสำหรับเสียง, ประโยค] */
export const HECKLES: readonly [string, string, string][] = [
  ['พี่วิน', 'worker', 'กลิ่นลอยถึงวินเลยเจ๊ ติดไว้สามไม้ได้ปะ'],
  ['นักวิ่ง', 'runner', 'วิ่งมาสิบโล มาแพ้กลิ่นตรงนี้'],
  ['น้องนักเรียน', 'kid', 'ครูครับ ผมสายเพราะควันหมู'],
  ['ร้านกาแฟข้างๆ', 'genz', 'ควันเจ๊เข้าลาเต้หนูแล้วนะคะ'],
  ['ลุงอ่านข่าว', 'lung', 'สมัยลุงไม้ละสลึง ข้าวแถมอีกห่อ'],
  ['พี่ออฟฟิศ', 'office', 'ไดเอทพรุ่งนี้ละกัน วันนี้เอาก่อน'],
  ['พี่ยาม', 'guard', 'ฝากตอกบัตรที ขอดมอีกแป๊บ'],
  ['คุณยาย', 'grandma', 'พัดแรงๆ หน่อยลูก ยายยังไม่ได้กลิ่น'],
  ['คนถูกหวยกิน', 'streamer', 'งวดนี้กินหมูปลอบใจอีกแล้ว'],
  ['แม่ค้าผัก', 'mom', 'แลกคะน้ากำนึงกับหมูสองไม้มั้ยเจ๊'],
];
export const TRUCK = { who: 'รถพุ่มพวง', line: 'กับข้าวจ้า กับข้าว~ ผักสดๆ ปลาทูแม่กลอง', first: 6, gap: 26 };

/** ลูกค้าในแถว ชื่อโมเดลจากเกมป้ายเหลืองกับรถไฟฟ้า */
export const CUSTOMERS = ['office', 'nurse', 'uni', 'engineer', 'worker', 'genz', 'mom', 'student', 'lung', 'guard', 'farang', 'kid', 'grandma', 'streamer', 'chef'] as const;
export const NAMES: Record<string, string> = { office: 'พี่ออฟฟิศ', nurse: 'พยาบาลเวรดึก', uni: 'น้องมหาลัย', engineer: 'นายช่าง', worker: 'พี่โรงงาน', genz: 'น้องเจนซี', mom: 'คุณแม่', student: 'น้องนักเรียน', lung: 'ลุงข้างบ้าน', guard: 'พี่ยาม', farang: 'ฝรั่งหิว', kid: 'น้องหนู', grandma: 'คุณยาย', streamer: 'ยูทูบเบอร์', chef: 'เชฟคู่แข่ง', runner: 'ไรเดอร์' };
export const RIDER_DOLL = 'runner';

// ---------- การ์ดก่อนเข้าด่าน: [รูป, ทำอะไร, แล้วเกิดอะไร] เปิดทีละขั้นแบบเกมป้ายเหลือง ----------
export const BRIEFS: readonly (readonly [string, string, string])[][] = [
  [['🍢', 'แตะถาดหมู', 'ไม้ลงไปนอนบนเตา'], ['✨', 'รอเกจเรืองทอง แล้วแตะ', 'หมูวิ่งเข้าออเดอร์ที่เลือก'], ['🍚', 'กดข้าวเหนียวบนการ์ด', 'ครบเมื่อไร ส่งถุงเอง']],
  [['🥓', 'หมูมัน สุกไว', 'ทองแป๊บเดียว ไหม้ง่าย'], ['🥩', 'หมูไม่มัน สุกช้า', 'ใจเย็น ทองอยู่นาน'], ['🌶️', 'แจ่วมาแล้ว', 'เขาขอก็กดบนการ์ด']],
  [['👵', 'ป้าแซงคิว', 'มีเตือนก่อนถึงหน้าเตา'], ['🥄', 'กด “ไล่ป้า”', 'เชิญไปหางแถว +3 บาท'], ['👜', 'ช้าไป', 'ป้าคว้าหมูไป 2 ไม้']],
  [['🍯', 'ราดน้ำราดเพิ่ม', 'กดชิปน้ำราดบนการ์ด'], ['🍚', 'ข้าวเหนียวสองห่อ', 'แตะชิปสองที'], ['👵', 'ป้าหน้ามึน', 'ต้องไล่สองที']],
  [['🛵', 'ไรเดอร์เหมาเตา', 'ออเดอร์ใหญ่ จับเวลา'], ['🔥', 'วางหมูให้เต็มเตา', 'เลือกการ์ดไรเดอร์ไว้ก่อน'], ['💰', 'ส่งทันก่อนเขายกเลิก', 'ได้เงินสองเท่า']],
];
export const RULES: readonly [string, string, string][] = [
  ['🍢', 'วาง', 'แตะถาดหมู หรือช่องว่างบนเตา'],
  ['✨', 'คีบ', 'รอเกจทอง แตะเก็บเข้าออเดอร์ที่เลือก ถ้าเต็มจะพักถาด'],
  ['💨', 'สั่นควันดำ', 'ยังคีบทัน ปล่อยเกิน 2.2 วิ ดำเกรียม แตะทิ้งลงถัง'],
  ['🧾', 'การ์ดลูกค้า', 'กดข้าวเหนียว แจ่ว น้ำราด ล่วงหน้าได้ ครบแล้วส่งเอง'],
  ['👵', 'ป้าแซงคิว', 'ตั้งแต่ด่าน 3 กด “ไล่ป้า” ก่อนโดนคว้า'],
  ['🙏', 'แขกขาจร', 'แบ่งหมูสุกหนึ่งไม้ พระ: โมโหลด ออเดอร์หน้า +10฿ · หมาแมว: +8฿'],
  ['😤', 'โมโหหิวส์', 'ฟิวส์เต็มเมื่อไร ร้านปิดเมื่อนั้น'],
];

// ---------- คำแซว ----------
export const LINES = {
  raw: ['หมูยังร้องอู๊ดอยู่เลยแม่ค้า จะให้หนูจูงกลับบ้านเหรอ?', 'นี่หมูหรือซากอ้อย เคี้ยวไม่ขาด!', 'ดูถูกสติปัญญากูมาก นี่มันหมูสด', 'ซาชิมิหมูเหรอพี่ ใจเย็น', 'เช็คเกลียว! หมูยังกระดิกอยู่'],
  burnt: ['ดำกว่าอนาคตก็ไม้หมูปิ้งนี่แหละ ขูดเขม่าออกก่อนไหม?', 'ถ่านหุงต้มปลอมตัวมาเหรอแม่ค้า?', 'กระบะผิดเต็มๆ อันนี้ก็ไหม้เต็มๆ', 'ขอหมูปิ้ง ไม่ได้ขอไส้ดินสอ', 'หมอฟันฝากขอบคุณล่วงหน้า'],
  noRice: ['หมูเปล่าล้วนๆ แบบนี้เหมือนกินลมชมวิวซอย', 'ข้าวเหนียวล่ะ หรือให้ไปนึ่งเอง?', 'กินหมูไม่มีข้าว เหมือนมีแฟนไม่มีเวลา'],
  noJaew: ['แจ่วไม่มา ชีวิตจืดเลยพี่', 'ลืมแจ่ว = ลืมกัน จำไว้', 'หมูเปล่าล้วนๆ แบบนี้เหมือนกินลมชมวิวซอย'],
  noSauce: ['น้ำราดล่ะแม่ค้า แห้งกว่ากระเป๋าตังค์อีก', 'ขอฉ่ำๆ ได้แห้งๆ เหมือนแชตเขาเลย'],
  extra: ['ไม่ได้สั่งอันนี้ แต่ก็เอา', 'แถมเกินไปไหม กลัวคิดตังค์', 'สั่งอย่าง ได้อีกอย่าง เหมือนตอนสมัครงาน'],
  good: ['คนน่ารักให้เทอเลย', 'หอมทะลุแมสก์!', 'อร่อยจนลืมว่าสาย', 'ไม้นี้ความดันขึ้นก็ยอม', 'กูจะเดรสมากินร้านนี้ทุกเช้า', 'กรุงเทพ native ต้องร้านนี้'],
  soaked: ['ฉ่ำจนถุงหิ้วแทบขาด สายน้ำราดต้องกราบ', 'ท่วมถุงแล้วพี่ ยิ้มแห้งแต่หมูไม่แห้ง'],
  wait: ['รถเมล์จะมาแล้วนะพี่', 'ท้องร้องดังกว่าเตาแล้ว', 'สายแล้ว หัวหน้าทักมาแล้ว', 'หิวจนเริ่มเคี้ยวปากตัวเอง', 'โมโหหิวส์แล้วนะ!'],
  leave: ['ไม่รอละ ไปกินลมแทน', 'ลาก่อน ข้าวเช้าของฉัน', 'ปีชงคนหิว ไปละ!', 'ไปต่อแถวเซียมซียังไวกว่า'],
  /** ป้าเดินมาแทรก */
  cut: ['ขออนุญาตมาดเด้อ ป้ารีบ', 'ป้าสั่งไว้แล้ว เมื่อชาติก่อน', 'ไม้เดียวเองลูก ขอก่อนนะ', 'ป้าไม่ได้แซง คิวมันถอยเอง', 'หลานป้ารออยู่ที่รถ', 'ป้ายืนตรงนี้ตั้งแต่ซอยยังไม่มีไฟ'],
  /** ไล่แล้วยังไม่ไป */
  stubborn: ['หา? ว่าไงนะ ป้าหูตึง', 'ป้าขายที่ให้ตลาดนี้นะ', 'แป๊บเดียวเอง ใจร้อนจัง', 'เด็กสมัยนี้...'],
  /** ไล่สำเร็จ (เราพูด) */
  shoo: ['เชิญป้าที่หางแถวค่ะ คิวนี้เขาจองตั้งแต่ไก่โห่', 'สาดไปครับสมาชิก! หางแถวโน่น', 'หางแถวอยู่ทางโน้นค่ะ เดินออกกำลังไปในตัว', 'ความกล้ากูทั้งชีวิต ใช้ไล่ป้าหมดแล้ว'],
  /** ป้าคว้าของไปได้ */
  steal: ['ขอบใจจ้ะ ไม่ต้องทอน', 'ได้แล้วๆ ไปก่อนนะลูก', 'อร่อยเชียว เดี๋ยวมาใหม่'],
  robbed: ['ป้าเอาไปแล้ว! โมโหหิวส์!', 'โอ๊ยตกใจหมด มากอดเค้าเลย'],
  /** ปุ่มไล่ตอนไม่มีป้า */
  whiff: ['ไล่ลมเหรอ ลมไม่แซงนะ', 'ป้ายังไม่มา ซ้อมไว้ก่อน'],
  /** ไรเดอร์โผล่มา */
  rider: ['ลูกค้าสั่ง 20 นาทีแล้วพี่ ผมยังไม่ได้ของ', 'เหมาเตาครับ ออฟฟิศประชุมกันทั้งชั้น'],
  riderGood: ['ห้าดาวครับพี่ เดี๋ยวแอบจิ้มระหว่างทาง', 'ไวกว่าไฟเขียว ขอบคุณครับ'],
  riderLeave: ['กดยกเลิกงานนะครับ เจอกันชาติหน้า', 'ระบบเด้งงานใหม่แล้ว บายครับ'],
} as const;
export type LineKey = keyof typeof LINES;
export const DENY = { auntie: 'ป้าขวางอยู่ ไล่ก่อน!', short: 'หมูยังไม่ครบ', full: 'เตาเต็มแล้ว', tray: 'ถาดพักเต็มแล้ว', clean: 'ยังไม่มีของต้องทิ้ง เก่งมาก', tooraw: 'ใจเย็น ยังดิบอยู่', nofit: 'ออเดอร์นี้ไม่ต้องการไม้นี้', nofood: 'ยังไม่มีหมูสุกให้แบ่ง' } as const;
export const INTRO = {
  shots: ['หมูปิ้งเตาถ่าน หอมไปถึงหน้าปากซอย', 'ราดฉ่ำๆ ไม่หวงน้ำราด', 'ฉ่า-ซ่า-ปิ๊ง! รับแล้วอย่าลืมจ่ายนะจ๊ะ'],
  cut: 'เดี๋ยว! ป้าแซงคิว!!', button: 'ตบตะหลิวไล่คิว!', shooed: 'สาดไปครับสมาชิก! เปิดร้าน!',
} as const;

// ---------- ฉายา ----------
export interface Stats { score: number; served: number; perfect: number; goodSticks: number; rawSticks: number; burntSticks: number; shooed: number; stolen: number; left: number; bestCombo: number; binned: number; blown: boolean; /** ผ่านมากี่ด่าน */ stage: number; riders: number; /** ใส่บาตรกับเลี้ยงหมาแมวกี่ครั้ง */ treated: number; passed: boolean }
export interface Title { id: string; name: string; line: string; mood: 'proud' | 'happy' | 'meh' | 'cry'; when: (s: Stats) => boolean }
/** ไล่จากบนลงล่าง ตรงข้อไหนก่อนได้ฉายานั้น */
export const TITLES: readonly Title[] = [
  { id: 'coal', name: 'เจ้าของเหมืองถ่าน', line: 'ลูกค้าซื้อไปก่อไฟต่อได้เลย', mood: 'cry', when: s => s.burntSticks + s.binned >= 7 },
  { id: 'farm', name: 'ฟาร์มหมูเปิด', line: 'หมูบางตัวเดินกลับบ้านเองได้', mood: 'cry', when: s => s.rawSticks >= 4 },
  { id: 'sponsor', name: 'สปอนเซอร์แก๊งป้า', line: 'ป้าอิ่ม ลูกค้าอด เราอ่อนโยน', mood: 'meh', when: s => s.stolen >= 3 },
  { id: 'fuse', name: 'ฟิวส์ขาดตั้งแต่ตีห้า', line: 'ไฟซอยดับ แต่อารมณ์ยังลุก', mood: 'cry', when: s => s.blown },
  { id: 'ghost', name: 'ร้านนี้ผีเช่าแผง', line: 'เตาร้อน แต่ยอดเย็นเจี๊ยบ', mood: 'cry', when: s => s.served <= 4 },
  { id: 'legend', name: 'ตำนานหมูปิ้งปากซอย', line: 'ลูกค้าย้ายบ้านตามร้าน', mood: 'proud', when: s => s.passed && s.bestCombo >= 12 && s.left === 0 },
  { id: 'police', name: 'สารวัตรคิว', line: 'แถวตรงกว่าสายไฟในซอย', mood: 'proud', when: s => s.shooed >= 4 && s.stolen === 0 },
  { id: 'chef', name: 'เชฟหมูปิ้งมือทอง', line: 'คีบแม่นกว่าคีบอนาคต', mood: 'proud', when: s => s.passed && s.perfect === s.served },
  { id: 'rich', name: 'แม่ค้าผ่อนบ้านหมด', line: 'ยอดดีจนสรรพากรแวะมาชิม', mood: 'happy', when: s => s.passed },
  { id: 'slow', name: 'สายชิล ลูกค้าไม่ชิล', line: 'หมูสุกพอดี ลูกค้าไปพอดี', mood: 'meh', when: s => s.left >= 3 },
  { id: 'trainee', name: 'แม่ค้าฝึกงานวันแรก', line: 'พรุ่งนี้ตีสี่ครึ่ง หุงข้าวเหนียวใหม่', mood: 'meh', when: () => true },
];
export const titleFor = (s: Stats) => TITLES.find(t => t.when(s))!;
export const COMMENTS = { pass: ['พรุ่งนี้เอาแบบเดิม 20 ไม้', 'อร่อยจนป้ายอมต่อแถว', 'ร้านนี้ต้องลับ อย่าไปบอกใคร'], fail: ['หิวกว่าก่อนมาซื้ออีก', 'ให้ห้าดาว ดาวบนท้องฟ้านะ', 'ไปซื้อไส้กรอกก็ได้'], blown: ['ฟิวส์ขาดทั้งซอย ตามช่างไฟด่วน', 'โมโหหิวส์ของจริง ไม่ใช่สแตนด์อิน'] } as const;
export const SHARE = (s: Stats, title: string, url: string) => `ป้าอย่าแซง โมโหหิวส์\nขายได้ ${s.score} บาท ผ่าน ${s.stage}/${STAGES.length} ด่าน\nฉายา "${title}"\nเสิร์ฟ ${s.goodSticks + s.rawSticks + s.burntSticks} ไม้ ไล่ป้า ${s.shooed} คน\nมาแก้มือให้หน่อย ${url}`;
