// ทุกอย่างที่ปรับได้โดยไม่ต้องแตะโค้ดเกม: ด่าน บาลานซ์ คำแซว ฉายา และช่องใส่รูป
export const BRAND = { title: ['ป้าอย่าแซง', 'โมโหหิวส์'], tagline: 'No subtitles needed.' } as const;

/** ช่องใส่รูปแทนของวาด: วางไฟล์ใน public/assets/ แล้วใส่ชื่อไฟล์ เช่น 'sign.png' (ว่าง = ใช้ของที่วาดไว้) ขนาดแนะนำอยู่ใน public/assets/README.md */
export const ASSETS = { sign: '', grill: '', porkRaw: '', porkGood: '', porkBurnt: '', rice: '', jaew: '', sauce: '', auntie: '' };
export type AssetId = keyof typeof ASSETS;
/** ถ้ารูปป้าเป็น sprite sheet แถวเดียว บอกจำนวนเฟรมตรงนี้ */
export const AUNTIE_SHEET = { height: 4.4, frames: 1, fps: 6 };
export const asset = (id: AssetId) => (ASSETS[id] ? `./assets/${ASSETS[id]}` : '');

export interface Level {
  name: string; note: string; /** วินาที */ time: number; /** ยอดขายขั้นต่ำ (บาท) */ min: number;
  fat: boolean; jaew: boolean; sauce: boolean; sticks: [number, number]; rice: number; /** วินาทีที่คนหน้าแถวทนรอ */ patience: number; /** ไฟแรงกี่เท่า */ heat: number;
  /** ป้าแซงคิว: มาครั้งแรก, ห่างกัน, ต้องไล่กี่ที, ยืนนานแค่ไหนก่อนคว้าของ */ cut: { first: number; gap: number; hits: number; nerve: number };
}
export const LEVELS: readonly Level[] = [
  { name: 'เช้าตรู่ปากซอย', note: 'หมูปิ้งกับข้าวเหนียว ซ้อมมือก่อน', time: 60, min: 110, fat: false, jaew: false, sauce: false, sticks: [1, 2], rice: 1, patience: 24, heat: 1, cut: { first: 15, gap: 20, hits: 1, nerve: 5 } },
  { name: 'พนักงานรีบ', note: 'มีหมูมัน ไหม้ไวกว่าเดิม', time: 65, min: 140, fat: true, jaew: false, sauce: false, sticks: [1, 3], rice: 1, patience: 21, heat: 1.05, cut: { first: 12, gap: 16, hits: 1, nerve: 4.5 } },
  { name: 'ชั่วโมงเร่งด่วน', note: 'เพิ่มแจ่ว ป้าถี่ ไล่สองที', time: 70, min: 160, fat: true, jaew: true, sauce: false, sticks: [2, 4], rice: 1, patience: 23, heat: 1.1, cut: { first: 9, gap: 13, hits: 2, nerve: 4.4 } },
  { name: 'แถวยาวถึงปากซอย', note: 'เพิ่มน้ำราด สั่งหลายถุง ป้าหน้ามึน', time: 75, min: 170, fat: true, jaew: true, sauce: true, sticks: [2, 5], rice: 2, patience: 30, heat: 1.1, cut: { first: 9, gap: 12.5, hits: 3, nerve: 5 } },
];

/** ความสุกของหนึ่งด้าน: ถึง 1 = สุก เกิน BURN = ไหม้, COOK = วินาทีต่อด้าน */
export const BURN = 1.75, COOK = { lean: 3.4, fat: 2.6 };
export const SLOTS = 6, TRAY = 8;
/** เงิน (บาท) และความเดือดของฟิวส์ (เต็ม 100 = ฟิวส์ขาด) */
export const PRICE = { stick: 5, rice: 5, tip: 4, combo: 2, comboMax: 6, shoo: 3 };
export const FUSE = { raw: 16, burnt: 18, missing: 11, extra: 5, leave: 26, steal: 24, perfect: -14, shoo: -4 };

export const HOW_TO = [
  { icon: 'grill', what: 'วางบนเตา', why: 'แตะถาดหมู' }, { icon: 'flip', what: 'พลิก', why: 'แตะไม้ ตอนเขียว' }, { icon: 'bag', what: 'ยก แล้วเสิร์ฟ', why: 'ให้ตรงที่สั่ง' }, { icon: 'shoo', what: 'ไล่ป้า', why: 'ก่อนโดนคว้า' },
] as const;
export const HOW_NOTE = 'ฟิวส์เต็มเมื่อไร ขาดเมื่อนั้น';
export const PAUSE_NOTE = 'เตาหรี่ไฟไว้ให้แล้ว';

/** ลูกค้าในแถว ชื่อโมเดลจากเกมป้ายเหลืองกับรถไฟฟ้า */
export const CUSTOMERS = ['office', 'nurse', 'uni', 'engineer', 'worker', 'genz', 'mom', 'student', 'runner', 'lung', 'guard', 'farang', 'kid', 'grandma', 'streamer', 'chef'] as const;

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
} as const;
export type LineKey = keyof typeof LINES;
export const DENY = { auntie: 'ป้าขวางอยู่ ไล่ก่อน!', short: 'หมูในถาดยังไม่พอ', empty: 'รอลูกค้าเดินมาก่อน', full: 'เตาเต็มแล้ว', tray: 'ถาดพักเต็มแล้ว', clean: 'ยังไม่มีไม้ไหม้ เก่งมาก', good: 'ไม้นี้สุกพอดี เก็บไว้เสิร์ฟ' } as const;
export const INTRO = { early: 'หน้าปากซอย 5.50 น. คนต่อแถวเรียบร้อย...', cut: 'เดี๋ยว! ป้าแซงคิว!!', button: 'ตบตะหลิวไล่คิว!', shooed: 'สาดไปครับสมาชิก! เปิดร้าน!', missed: 'ป้าเนียนไปแล้ว... เปิดร้านก็ได้' } as const;

// ---------- ฉายา ----------
export interface Stats { score: number; served: number; perfect: number; goodSticks: number; rawSticks: number; burntSticks: number; shooed: number; stolen: number; left: number; bestCombo: number; binned: number; blown: boolean; passed: boolean }
export interface Title { id: string; name: string; line: string; mood: 'proud' | 'happy' | 'meh' | 'cry'; when: (s: Stats) => boolean }
/** ไล่จากบนลงล่าง ตรงข้อไหนก่อนได้ฉายานั้น */
export const TITLES: readonly Title[] = [
  { id: 'coal', name: 'เจ้าของเหมืองถ่าน', line: 'ลูกค้าซื้อไปก่อไฟต่อได้เลย', mood: 'cry', when: s => s.burntSticks + s.binned >= 7 },
  { id: 'farm', name: 'ฟาร์มหมูเปิด', line: 'หมูบางตัวเดินกลับบ้านเองได้', mood: 'cry', when: s => s.rawSticks >= 4 },
  { id: 'sponsor', name: 'สปอนเซอร์แก๊งป้า', line: 'ป้าอิ่ม ลูกค้าอด เราอ่อนโยน', mood: 'meh', when: s => s.stolen >= 3 },
  { id: 'fuse', name: 'ฟิวส์ขาดตั้งแต่ตีห้า', line: 'ไฟซอยดับ แต่อารมณ์ยังลุก', mood: 'cry', when: s => s.blown },
  { id: 'ghost', name: 'ร้านนี้ผีเช่าแผง', line: 'เตาร้อน แต่ยอดเย็นเจี๊ยบ', mood: 'cry', when: s => s.served <= 2 },
  { id: 'legend', name: 'ตำนานหมูปิ้งปากซอย', line: 'ลูกค้าย้ายบ้านตามร้าน', mood: 'proud', when: s => s.passed && s.bestCombo >= 8 && s.left === 0 },
  { id: 'police', name: 'สารวัตรคิว', line: 'แถวตรงกว่าสายไฟในซอย', mood: 'proud', when: s => s.shooed >= 5 && s.stolen === 0 },
  { id: 'chef', name: 'เชฟหมูปิ้งมือทอง', line: 'พลิกแม่นกว่าพลิกชีวิต', mood: 'proud', when: s => s.passed && s.perfect === s.served },
  { id: 'rich', name: 'แม่ค้าผ่อนบ้านหมด', line: 'ยอดดีจนสรรพากรแวะมาชิม', mood: 'happy', when: s => s.passed },
  { id: 'slow', name: 'สายชิล ลูกค้าไม่ชิล', line: 'หมูสุกพอดี ลูกค้าไปพอดี', mood: 'meh', when: s => s.left >= 2 },
  { id: 'trainee', name: 'แม่ค้าฝึกงานวันแรก', line: 'พรุ่งนี้ตีสี่ครึ่ง หุงข้าวเหนียวใหม่', mood: 'meh', when: () => true },
];
export const titleFor = (s: Stats) => TITLES.find(t => t.when(s))!;
export const COMMENTS = { pass: ['พรุ่งนี้เอาแบบเดิม 20 ไม้', 'อร่อยจนป้ายอมต่อแถว', 'ร้านนี้ต้องลับ อย่าไปบอกใคร'], fail: ['หิวกว่าก่อนมาซื้ออีก', 'ให้ห้าดาว ดาวบนท้องฟ้านะ', 'ไปซื้อไส้กรอกก็ได้'], blown: ['ฟิวส์ขาดทั้งซอย ตามช่างไฟด่วน', 'โมโหหิวส์ของจริง ไม่ใช่สแตนด์อิน'] } as const;
export const SHARE = (s: Stats, title: string, level: string, url: string) => `ป้าอย่าแซง โมโหหิวส์\nด่าน${level}: ขายได้ ${s.score} บาท\nฉายา "${title}"\nเสิร์ฟ ${s.goodSticks + s.rawSticks + s.burntSticks} ไม้ ไล่ป้า ${s.shooed} คน\nมาแก้มือให้หน่อย ${url}`;
