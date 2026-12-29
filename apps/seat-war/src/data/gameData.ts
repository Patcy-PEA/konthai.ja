// ข้อความและตัวเลขทั้งหมดของเกม แก้มุก ชื่อสถานี ฉายา คะแนน และรูปตัวละครได้ที่ไฟล์นี้ไฟล์เดียว

export const BRAND = { logo: 'thai.only', tagline: 'No subtitles needed.', title: ['ศึกชิงเบาะ', 'รถไฟฟ้า'] as const };

/** กติกาย่อหน้าแรก */
export const HOW_TO = [['พุ่งนั่ง', 'เบาะว่าง ไม่มีของจอง'], ['ลุกให้', 'คนแก่ เด็ก คนเจ็บ'], ['Karma', 'คือความเกรงใจ หมดแล้วโดนเชิญลง'], ['อยู่ให้ครบ 60 วิ', 'แล้วรับฉายา']];

export const STATION_TIME = 10; // วิต่อสถานี

export interface Station {
  name: string;
  led: string;
  joke: string;
  /** เบาะว่างรอกี่วิก่อนโดนคนอื่นแย่ง */
  seatTime: number;
  /** พักกี่วิก่อนเบาะถัดไปว่าง */
  seatGap: number;
  /** โอกาสที่เบาะว่างเป็นเบาะลวงตา 0-1 */
  decoySeat: number;
  /** พักกี่วิระหว่างคนเดินเข้ามาหา ตอนเรานั่งอยู่ */
  visitGap: number;
  /** โอกาสที่คนเดินมาเป็นตัวลวง 0-1 */
  fakeVisit: number;
  /** ต้องลุกให้ภายในกี่วิ */
  react: number;
  /** โอกาสโดนจับได้ ถ้าหลับใส่คนที่ยืนรอ 0-1 */
  caught: number;
  /** โอกาสโดนจับได้ต่อทุก 1 วิที่แกล้งหลับ 0-1 */
  glance: number;
}

export const STATIONS: Station[] = [
  { name: 'หมอชิดเกินไป', led: 'เบียดจนหน้าแนบกระจก', joke: 'ประตูเปิดปุ๊บ รีบพุ่งก่อนคนอื่นจะตื่น', seatTime: 3.6, seatGap: 1.3, decoySeat: 0, visitGap: 3.4, fakeVisit: 1, react: 3.5, caught: 0.3, glance: 0.04 },
  { name: 'สะพานควายล้ม', led: 'ระวังของจองล่องหน', joke: 'เห็นเบาะว่างอย่าเพิ่งดีใจ อาจมีร่มเฝ้าอยู่', seatTime: 3.3, seatGap: 1.3, decoySeat: 0.5, visitGap: 3.2, fakeVisit: 1, react: 3.5, caught: 0.35, glance: 0.05 },
  { name: 'สยามสแควรอ', led: 'จอดนานจนลืมว่ามาทำอะไร', joke: 'เตรียมนิ้วให้พร้อม จะนั่งต่อหรือจะลุกให้?', seatTime: 3.1, seatGap: 1.2, decoySeat: 0.25, visitGap: 2.2, fakeVisit: 0.15, react: 3.4, caught: 0.45, glance: 0.07 },
  { name: 'อโศกเศร้า', led: 'สายตาทั้งโบกี้กำลังสแกนกรรม', joke: 'หลอกให้ลุกเก่งมากแม่', seatTime: 2.9, seatGap: 1.1, decoySeat: 0.3, visitGap: 2, fakeVisit: 0.45, react: 3.1, caught: 0.55, glance: 0.1 },
  { name: 'ท่าพระเจ้าช่วย', led: 'แกล้งหลับตอนนี้โป๊ะแน่นอน', joke: 'หลับตาพริ้มเชียว พอมีคนเดินมาคิ้วกระตุก', seatTime: 2.7, seatGap: 1.1, decoySeat: 0.3, visitGap: 1.8, fakeVisit: 0.35, react: 2.8, caught: 0.95, glance: 0.3 },
  { name: 'หลักสองใจ', led: 'สถานีวัด Karma ขั้นสุดท้าย', joke: 'อีก 10 วิ อย่าเพิ่งพังตอนท้ายเกม!', seatTime: 2.4, seatGap: 0.9, decoySeat: 0.4, visitGap: 1.4, fakeVisit: 0.4, react: 2.5, caught: 0.8, glance: 0.2 },
];

export const FAST_DASH = 0.8;   // พุ่งไวกว่านี้ได้โบนัส
export const COMBO_STEP = 0.25; // ลุกให้ติดกันครั้งที่ 2 ×1.25, ครั้งที่ 3 ×1.5 ...
export const COMBO_MAX = 2;
export const CALM_EVERY = 2;    // ยืนเกาะเสาสงบๆ ครบกี่วิได้แต้มหนึ่งครั้ง

export const POINTS = {
  seat: { score: 100, karma: -2 },
  fastSeat: { score: 130, karma: -2 },
  sitting: { score: 15, karma: -3 },
  yield: { score: 180, karma: 20 },
  noYield: { score: -150, karma: -25 },
  caught: { score: -250, karma: -35 },
  fakeYield: { score: -60, karma: -5 },
  decoySeat: { score: -120, karma: -15 },
  calm: { score: 25, karma: 5 },
} as const;

export const LINES = {
  noYield: ['เบาะนี้ทากาวตราช้างไว้เหรอครับ?', 'หลับลึกจนวิญญาณออกจากร่างไปแล้วมั้ง', 'สงสัยกลัวเบาะหายไปกับสายลม ดูแลดีเกินเบอร์', 'สายตาทั้งโบกี้กำลังสแกนกรรมคุณอยู่ครับ', 'ยินดีด้วย คุณปลดล็อกสกิลหูหนวกชั่วคราว', 'นั่งแน่นยิ่งกว่าคนจ่ายค่าตั๋วเหมารายปี'],
  fakeSleepCaught: ['ออสการ์ต้องเข้าแล้ว... แต่เข้าคุกความเกรงใจ', 'หลับตาพริ้มเชียว พอประตูเปิดปุ๊บตาสว่างปั๊บ', 'บทนี้ซ้อมมาดี แต่หน้าไม่ให้เลยครับ', 'แกล้งหลับเก่ง แต่กรนไม่เนียนนะ'],
  badSeatGrab: ['รีบขนาดนี้กลัวรถไฟหนีไปแต่งงานเหรอ?', 'สไลด์เข้าเบาะเหมือนจะไปกู้ระเบิด', 'วางกระเป๋าจองซะนึกว่าโฉนดที่ดิน', 'มารยาทอยู่สถานีไหน บอกที เดี๋ยวลงไปตาม'],
  yieldSuccess: ['อ้าว ลุกได้ด้วยเหรอ นึกว่าติดสตั๊น', 'พลเมืองดีศรีขบวน คะแนนความเท่พุ่ง!', 'ยอมใจ ยอมรับความจริงได้ไวกว่าที่คิด'],
  seat: ['สไลด์เข้าเบาะนิ่มเหมือนแมวตกโซฟา'],
  fastSeat: ['ความเร็วแสงระดับส่งอาหารทันเวลา', 'พุ่งไวจนรองเท้าหลุดอยู่กลางโบกี้'],
  sitting: ['เบาะนี้เริ่มอุ่นจนคนข้างๆ มองแรง'],
  fakeYield: ['ขยันเกินเบอร์ เขาแค่จัดกระเป๋าครับ'],
  calm: ['สายชิลผู้รอดพ้นทุกดราม่าในขบวน', 'มองไปหน้ารถ ไม่มีคนขับ... งั้นใครขับ'],
  // จังหวะอื่นๆ ที่ไม่มีคะแนน
  missedSeat: ['ช้าไปก้าวเดียว เบาะมีเจ้าของแล้ว', 'คนนั้นเขาพุ่งมาตั้งแต่สถานีที่แล้ว'],
  noSeat: ['ยังไม่มีเบาะว่าง พุ่งใส่ใครครับ'],
  standUp: ['ลุกเองก็ได้ เข้มแข็งมาก'],
  needSeat: ['ต้องได้นั่งก่อน ถึงจะแกล้งหลับได้'],
  sleptThrough: ['เนียนมาก เขาเดินไปหาเบาะอื่นแล้ว'],
  brake: ['เบรกหัวทิ่ม ไหลตกเบาะกันทั้งแถว', 'เบรกแรงมาก จะด่าคนขับก็ไม่มีคนขับ'],
  overslept: ['หลับลึกจนเลยสถานี ตื่นมาเจออีกจังหวัด', 'แกล้งหลับจนหลับจริง เลยบ้านไปแล้ว'],
  nearMiss: ['นึกว่าจะชนกัน ที่แท้เขาแค่สวนราง', 'เฉียดขนาดนี้ เกือบได้ทักทายคนขบวนนู้น'],
};

export const KICKED_LINE = 'ทั้งโบกี้พร้อมใจกันส่งคุณลงป้ายแบบไม่ต้องรอรถจอด';

export type TitleId = 'kicked' | 'actor' | 'glue' | 'citizen' | 'king' | 'pole';
export const TITLES: Record<TitleId, { name: string; line: string }> = {
  kicked: { name: 'โดนเชิญลงสถานีหน้า', line: KICKED_LINE },
  actor: { name: 'ยอดนักแสดงสายงีบ', line: 'หลับเก่งทุกสถานี ยกเว้นสถานีที่ไม่มีใครมอง' },
  glue: { name: 'ราชาเบาะกาว / ตำนานสายตาพิฆาต', line: 'โดนมองแรงจนเบาะละลาย แต่ก้นยังอยู่ที่เดิม' },
  citizen: { name: 'พลเมืองดีศรี BTS', line: 'ลุกไวจนคุณยายยังตกใจ' },
  king: { name: 'ราชาเบาะนุ่ม', line: 'นั่งนานจนเบาะจำก้นได้' },
  pole: { name: 'ผู้พิทักษ์เสาเหล็ก', line: 'ไม่แย่งใคร ไม่ยุ่งกับใคร มีแค่เสากับเรา' },
};

// ---------- ตัวละคร ----------
// ช่องเปลี่ยนรูป: วางไฟล์ใน src/assets แล้วใส่ sprite เกมจะใช้รูปนั้นแทนตัว 3D ทันที เช่น
//   { doll: 'student', sprite: { src: new URL('../assets/me.png', import.meta.url).href, height: 5 } }
// sprite sheet แนวนอน ใส่ frames (จำนวนช่อง) และ fps เพิ่ม; height คือความสูงในฉาก (คนยืนสูงราว 5)
export interface Sprite { src: string; height: number; frames?: number; fps?: number }
export interface Character { doll: string; scale?: number; sprite?: Sprite }

export const PLAYER: Character = { doll: 'student' };
export const RIDERS: Character[] = [{ doll: 'creator' }, { doll: 'rider' }, { doll: 'gossip' }, { doll: 'lung' }, { doll: 'vendor', scale: 0.92 }, { doll: 'bully', scale: 0.95 }];

export interface VisitorKind extends Character { say: string[] }
/** คนที่ต้องลุกให้ */
export const PRIORITY: VisitorKind[] = [
  { doll: 'grandma', scale: 0.9, say: ['ยายขอนั่งหน่อยลูก', 'เข่ายายไม่ค่อยดีเลย'] },
  { doll: 'uncle', scale: 0.95, say: ['ตายืนมาตั้งแต่ต้นสาย', 'ขอตาพักขาหน่อย'] },
  { doll: 'mom', say: ['ลูกหลับพอดีเลยค่ะ', 'อุ้มจนแขนล้าแล้ว'] },
  { doll: 'kid', scale: 0.66, say: ['หนูเกาะเสาไม่ถึง', 'หนูเมื่อยแล้วครับ'] },
  { doll: 'crutch', say: ['ขาเดี้ยงอยู่ครับพี่', 'ขอวางไม้ค้ำหน่อยครับ'] },
];
/** ตัวลวง ไม่ต้องลุก */
export const FAKES: VisitorKind[] = [
  { doll: 'backpacker', say: ['ขอจัดกระเป๋าแป๊บ', 'หาตั๋วไม่เจอ อยู่ไหนนะ'] },
  { doll: 'runner', say: ['ยืดเส้นเฉยๆ ครับ', 'เดี๋ยวก็ลงแล้วครับ'] },
  { doll: 'boss', say: ['ชั้นจะดูป้ายสถานี', 'สัญญาณมือถือตรงนี้ดี'] },
  { doll: 'guard', say: ['ผมเดินตรวจเฉยๆ', 'ตามสบายครับ'] },
];
export type DecoyId = 'bag' | 'umbrella' | 'shopping';
export const DECOYS: DecoyId[] = ['bag', 'umbrella', 'shopping'];

export const SHARE = (title: string, score: number, yields: number, scolded: number, url: string) =>
  `ศึกชิงเบาะรถไฟฟ้า\nฉายา: ${title}\nคะแนน ${score.toLocaleString('th-TH')}\nลุกให้ ${yields} ครั้ง โดนด่า ${scolded} ครั้ง\nมาแย่งเบาะกัน ${url}`;

/** มุกบนจอทีวีในโบกี้ วนทุก 5 วิ ขึ้นบรรทัดใหม่ด้วย \n */
export const TV_JOKES = ['ขบวนนี้ไม่เลี้ยวกลับ\nเหมือนใจเขา', 'โปรดเอื้อเฟื้อ\nแก่คนตื่นเช้า', 'วันนี้รถไม่ติด\nแต่คนติดประตู', 'สถานีถัดไป\nคือถัดไปอีกที', 'ลืมร่มวันนี้\nฝนตกพรุ่งนี้', 'เงินเดือนออก\nรถออก ไวพอกัน', 'รถคันนี้\nไม่มีคนขับ\nไม่มีคนด่า', 'ใครทำรองเท้าหล่น\nมารับข้างเดียว'];
/** สติกเกอร์เตือน 3 แผ่นข้างหน้าต่าง */
export const WALL_STICKERS = ['ห้ามกิน\nทุเรียน', 'ห้ามหลับ\nซบไหล่\nคนแปลกหน้า', 'ห้ามเปิด\nลำโพง\nคุยกับแฟน'];
/** วินาทีที่มีรถขบวนอื่นวิ่งสวนเฉียดหน้าต่าง */
export const PASSING_AT = [15.5, 35.5, 55];
