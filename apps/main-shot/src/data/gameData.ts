// ข้อความและตัวเลขทั้งหมดของเกม แก้มุก ชื่อดารา ฉายา ความยาก และช่องใส่รูปได้ที่ไฟล์นี้ไฟล์เดียว

export const BRAND = { title: ['อยากถ่ายรูปกับ', 'เมน', 'เท่านั้น!'] as const };
export const HOW_TO: { icon: 'run' | 'push' | 'pose' | 'snap'; what: string; why: string }[] = [
  { icon: 'run', what: 'วิ่งเข้าเฟรม', why: 'แทรกกลางคู่ดารา' }, { icon: 'push', what: 'เบียดป้า', why: 'ป้าบัง ผลักเลย' },
  { icon: 'pose', what: 'โพสท่า', why: 'ให้ทันชัตเตอร์' }, { icon: 'snap', what: 'แชะ!', why: '8 รูป 8 รอบ' },
];
export const PAUSE_NOTE = 'เมนยืนยิ้มค้างรออยู่';
export const HOW_NOTE = 'รูปละ 2 แต้มถึงผ่าน หัวใจหมดจบเกม';
/** ท่าไม้ตาย วนตามลำดับที่กด กวาดทุกคนที่บังออกจากเฟรม */
/** ผลักป้ากระเด็นครบกี่ครั้งได้ไม้ตายเพิ่ม, ถือได้สูงสุด, ระยะขอบคุณ staff */
export const SHOO_PER_ULT = 3, ULT_MAX = 3, THANK_REACH = 2.2;
export const THANKS = ['ขอบคุณนะคะพี่ staff 🙏', 'คนน่ารักให้เทอเลย', 'พี่ทำงานเหนื่อยมากเลยค่ะ', 'ขอบคุณค่ะ พี่ใจดีที่สุด'];
export const THANK_REPLY = ['เอ้า…แชะได้เลยน้อง', 'ปากหวาน พี่ให้ผ่าน', 'น่ารักแบบนี้พี่ไม่ไล่'];
/** ผ่านรอบต้องได้กี่แต้ม และพลาดได้กี่รูปก่อนจบเกม (ฟิลเดียวกับป้ายเหลือง ครบ 3 ครั้งจบ) */
export const PASS_MIN = 2;
/** 3 ด่าน ผ่านได้เมื่อหัวใจไม่หมดและแต้มถึงขั้นต่ำ ผ่านแล้วปลดด่านถัดไป; gang 0 ไม่มีแก๊งป้า, 1 ตามรอบ, 2 มาเร็ว */
export const LEVELS: { name: string; min: number; hearts: number; speed: number; gang: 0 | 1 | 2; /** วินาทีเพิ่มต่อรูป */ extra: number; /** รอบที่มีคนเป็นลม */ faint: number[]; /** แก๊งป้าเอาเก้าอี้มายืน */ chair: boolean; /** ตำแหน่งเมนเทียบกลางเฟรม */ stars: Record<Mode, number[]>; note: string }[] = [
  { name: 'ง่าย', min: 8, hearts: 5, speed: 0.75, gang: 0, extra: 5, faint: [], chair: false, stars: { duo: [-1.2], group: [-1.2] }, note: 'เมน 1 คน ป้าเดินช้า' },
  { name: 'กลาง', min: 15, hearts: 4, speed: 1, gang: 1, extra: 6, faint: [2, 5], chair: true, stars: { duo: [-1.35, 1.35], group: [-1.35, 1.35] }, note: 'คู่เมน มีคนเป็นลม ป้ามีเก้าอี้' },
  { name: 'ยาก', min: 19, hearts: 3, speed: 1.05, gang: 2, extra: 7, faint: [1, 4, 6], chair: true, stars: { duo: [-2.45, -1.35, 1.35, 2.45], group: [-3.2, -1.35, 1.35, 3.2] }, note: 'เมนทั้งวง แก๊งป้ามาไว' },
];
/** คลิปโบนัสตอนผ่านด่าน: เมนที่มาถ่ายคู่ คำพูดก่อนกับตอนถ่าย และคำแซวใต้กรอบบนผนังบ้าน */
export const BONUS: { idol: ActorId; /** ป้ายไฟในมือเรา */ sign: string; lines: [string, string]; home: string }[] = [
  { idol: 'duoA', sign: 'มาคนเดียว\nกลับมีรูป', lines: ['เมนเรียกถ่ายคู่! ตั้งสติ หายใจด้วย', 'มินิฮาร์ทคู่ ยิ้มค้างไว้!'], home: 'แม่ปลดรูปรับปริญญา แล้วแขวนรูปนี้แทน' },
  { idol: 'duoB', sign: 'ป้าหลบ\nเมนเรียก', lines: ['เมนเดินมาหาเอง ป้าข้างหลังเงียบกริบ', 'มินิฮาร์ทคู่ ห้ามมือสั่น!'], home: 'แขกมาบ้านถามว่าญาติเหรอ เราพยักหน้า' },
  { idol: 'band1', sign: 'ลาป่วย\nแต่หน้าใส', lines: ['ตัวท็อปของวงเรียก! ใครก็ได้หยิกที', 'มินิฮาร์ทคู่ รูปนี้อวดยันลูกบวช!'], home: 'กรอบแพงกว่าทีวี แต่ทีวีไม่มีเมนให้ดู' },
];
/** คำพูดแอ็คที่สองกับสาม และชื่อสามแอ็ค */
export const ACT_LINES = ['ชูป้ายไฟ! เมนชี้ให้ดูทั้งงาน', 'สองนิ้วคลาสสิก รุ่นแม่ก็ท่านี้'], ACT_NAMES = ['มินิฮาร์ทคู่', 'ป้ายไฟ', 'สองนิ้ว'];
/** แคปชั่นติ่งให้กดสุ่มใต้กรอบทอง: ฮา เปย์ ซึ้ง */
export const CAPTIONS = [
  'รูปเมนหมื่นรูป รูปตัวเองมีใบนี้ใบเดียว', 'แม่ปลุกไม่ตื่น แต่เมนไลฟ์ตีสามตื่นเอง', 'สูตรคูณลืมหมด วันเกิดเมนจำได้ทั้งวง', 'ตรงสเปกทุกอย่าง ติดที่คิวถ่ายรูปยาวมาก',
  'ไม่ได้เลิกเปย์ แค่พักไปหาเงินก่อน', 'บัตรคอนเป็นของนอกกาย แต่ยังไงก็ต้องได้', 'ไม่ต้องเลี้ยงข้าว กดบัตรคอนให้ทันก็พอ', 'งานไม่เคยทิ้ง แค่ลาพักร้อนมาทำหน้าที่ติ่ง',
  'วันธรรมดามีความหมาย เพราะมีเมนให้ตาม', 'ดีใจที่ได้เห็นเมนโตในแบบของตัวเอง', 'อยู่แถวไหนก็ซัพพอร์ตเสมอ',
];
/** เรียกเพื่อนติ่งได้กี่ครั้งต่อเกม */
export const FRIEND_USES = 1;
export const HELP_LINES = ['พี่ staff! มีคนเป็นลม!', 'ขอยาดมด่วนค่ะ!', 'หลบหน่อย ขอทางให้เปล!'];
export const FRIEND_LINES = ['พลังติ่ง รวมร่าง!', 'เพื่อนมา ป้าหลบ!', 'ด้อมเรามากันครบ!'];
/** ผ่านด่าน = หัวใจไม่หมด และแต้มถึงขั้นต่ำ */
export const isAlive = (level: number, totals: number[]) => totals.filter(t => t < PASS_MIN).length < LEVELS[level]!.hearts;
/** ชุดแลกด้วยแต้มสะสม (แต้มทุกตาบวกเข้ากระเป๋า) */
export const OUTFITS = [
  { id: 'crop', name: 'ครอปฟ้าใส', price: 0 }, { id: 'skirt', name: 'กระโปรงพลีต', price: 30 }, { id: 'cami', name: 'สายเดี่ยวยีนส์', price: 50 },
  { id: 'dress', name: 'เดรสลายจุด', price: 80 }, { id: 'leather', name: 'ชุดหนัง', price: 110 }, { id: 'princess', name: 'เจ้าหญิง', price: 160 }, { id: 'bride', name: 'เจ้าสาว', price: 220 },
] as const;
export type OutfitId = (typeof OUTFITS)[number]['id'];
export const SPECIALS = ['ย่อชูสองนิ้ว สะท้านด้อม!', 'ชี้ฟ้าท้าป้า!', 'ปลาดาวบังป้า!'];

// ---------- จังหวะและความยาก ----------
export type Mode = 'duo' | 'group';
/** 8 รอบ: c = จุดกลางเฟรมที่สุ่มได้ (ซ้าย กลาง ขวา), move = คู่ดาราย้ายฝั่งกลางรอบ, rivals = มากี่คน (ป้า, เลนส์ซูม, โฟโต้บอมบ์) */
export const ROUNDS: { mode: Mode; time: number; move?: boolean; rivals: 1 | 2 | 3; hazard?: boolean; /** ป้าเพิ่มอีกกี่คน */ gang?: 1 | 2; staff?: boolean }[] = [
  { mode: 'duo', time: 5, rivals: 1 }, { mode: 'duo', time: 5, rivals: 2 }, { mode: 'duo', time: 5, rivals: 3, move: true }, { mode: 'group', time: 5, rivals: 3 },
  { mode: 'duo', time: 4.8, rivals: 3, hazard: true }, { mode: 'duo', time: 4.8, rivals: 3, move: true, hazard: true, gang: 1 }, { mode: 'duo', time: 4.8, rivals: 3, hazard: true, staff: true },
  { mode: 'group', time: 4.5, rivals: 3, hazard: true, gang: 2, staff: true },
];
export const SPRINT_TIME = 5, SPRINT_TAPS = 26, SNAP_TIME = 1.7;
/** บัฟวิ่งเต็มเกจในรอบแรก */
export const SPRINT_BUFF = 0.4;

// ---------- ช่องใส่รูปแทนตุ๊กตา 3D ----------
// วางไฟล์ PNG พื้นโปร่งใสใน src/assets แล้วใส่ src เช่น  src: new URL('../assets/auntie.png', import.meta.url).href
// ช่องเรียงซ้าย→ขวา บน→ล่าง ตามลำดับใน cells, เกมเลือกช่องให้เองตามเหตุการณ์ ไม่ใส่ src = ใช้ตุ๊กตา 3D
export interface Sheet<C extends string = string> { src: string | null; cols: number; rows: number; /** ความสูงในฉาก คนปกติราว 4 */ height: number; cells: readonly C[] }
const DUO = ['idle', 'heart', 'peace', 'cool', 'left', 'right', 'shock', 'encore'] as const;
const GROUP = ['line', 'point', 'dance', 'spot', 'leanL', 'leanR', 'laugh', 'end'] as const;
const AUNTIE = ['stare', 'sign', 'lean', 'knocked', 'scold', 'shock'] as const;
const FAN = ['run1', 'run2', 'slide', 'pant', 'peace', 'heart', 'deadpan', 'camera', 'push', 'knocked', 'blocked', 'smile'] as const;
export type Cell = (typeof DUO | typeof GROUP | typeof AUNTIE | typeof FAN)[number];
const duo: Sheet = { src: null, cols: 4, rows: 2, height: 4.3, cells: DUO }, band: Sheet = { src: null, cols: 4, rows: 2, height: 4.2, cells: GROUP }, fan: Sheet = { src: null, cols: 4, rows: 3, height: 3.9, cells: FAN };
/** 512×512 ต่อช่อง (ติ่ง 384×384) ดาราแยกไฟล์ละคน เพราะต้องเว้นช่องกลางให้เราแทรก */
export const SHEETS = {
  duoA: { ...duo }, duoB: { ...duo }, band1: { ...band }, band2: { ...band }, band3: { ...band }, band4: { ...band },
  auntie: { src: null, cols: 3, rows: 2, height: 4.2, cells: AUNTIE } as Sheet, auntie2: { src: null, cols: 3, rows: 2, height: 4.2, cells: AUNTIE } as Sheet, auntie3: { src: null, cols: 3, rows: 2, height: 4.2, cells: AUNTIE } as Sheet, staff: { ...fan }, me: { ...fan }, lens: { ...fan }, bomb: { ...fan }, pal1: { ...fan }, pal2: { ...fan }, pal3: { ...fan }, faint: { ...fan },
};
export type ActorId = keyof typeof SHEETS;

// ---------- ตัวละคร (สมมติทั้งหมด) ----------
export const DUO_NAMES = [['พายุ', 'ฝนปรอย'], ['ภูเก๋า', 'เฌอปัง'], ['น้ำแข็ง', 'ไฟแช็ก']] as const;
export const BAND_NAME = 'วงไข่ดาวไม่สุก';
export const RIVALS = [{ id: 'auntie', name: 'ป้าหน้าอีเวนต์' }, { id: 'lens', name: 'ติ่งเลนส์ซูม' }, { id: 'bomb', name: 'สายโฟโต้บอมบ์' }] as const;
/** ป้ายไฟในมือป้าและในฝูงชน */
export const FAN_SIGNS = ['เมนป้า\nป้ารัก', 'ลาป่วย\nมาหาเมน', 'เมนฉัน\nใครอย่าแตะ', 'กู้มา\nดูคอน', 'แม่จ๋า\nหนูอยู่นี่', 'สามีแห่งชาติ\nของฉันคนเดียว'];
export const XL_SIGN = 'เมนของป้า\nป้ามาก่อน!';
/** ป้ายหลังเวที ตามด่าน ง่าย กลาง ยาก */
export const BACKDROP = [{ title: 'MINI EVENT', sub: 'ลานโปรโมชันหน้าห้าง' }, { title: 'FAN MEET', sub: 'กดบัตรยากกว่าหาแฟน' }, { title: 'GRAND CONCERT', sub: 'บัตรหมดใน 3 วินาที' }] as const;

// ---------- คำแซว ----------
export const INTRO_LINE = 'ป้ายไฟพร้อม ขาพร้อม แต่มารยาทไว้ทีหลัง';
export const SPRINT_LINES = ['เมนรออยู่!', 'รองเท้าหลุดช่างมัน!', 'หนี้บัตรคอนไล่หลัง!', 'ป้าแซงแล้ว!'];

/** ตามแต้ม 0-3 บรรทัดแรกของแต่ละชุดคือคำหลัก */
export const SCORE_ROASTS: Record<0 | 1 | 2 | 3, readonly string[]> = {
  3: ['สวยสับ! ลงไอจีได้โดยไม่ต้องครอปป้าออก', 'รูปนี้ตั้งเป็นจอล็อกได้ยันลูกบวช', 'เมนยิ้มให้กล้อง แต่เราจะเล่าว่ายิ้มให้เรา', 'คุ้มค่าบัตร คุ้มค่ามาม่าทั้งเดือน', 'ความกล้ากูทั้งชีวิต อยู่ในรูปนี้หมดแล้ว', 'กรุงเทพ native ของแท้ เบียดเป็น ยิ้มเป็น'],
  2: ['ติดอยู่ แต่หน้าดูลนเหมือนเพิ่งวิ่งหนี รปภ.', 'สวยแล้ว เหลือแค่ลืมโพสกับลืมหายใจ', 'ใกล้เมนขึ้นอีกนิด แต่ยังไกลกว่าการ์ด', 'ลงสตอรี่ได้ แต่ต้องใส่สติกเกอร์ช่วย'],
  1: ['ติดแค่หูซ้ายกับปลายผม แต่นับว่ามางานแล้วนะ', 'ซูมสิบเท่า เจอเราอยู่หลังกระเป๋าป้า', 'แคปชั่น: หาเราให้เจอ', 'เพื่อนถามว่าไปกับป้าคนนี้เหรอ', 'ปีชงคนอ้วน โดนเบียดจนเหลือครึ่งหน้า'],
  0: ['รูปนี้มีแต่หน้าป้ากับดารา คุณเป็นอากาศธาตุเหรอครับ?', 'หลักฐานว่ามางาน: ไม่มี', 'บัตรห้าพัน ได้รูปคู่ป้า', 'เมนถ่ายกับทุกคนแล้ว ยกเว้นคุณ', 'นี่กูอยากถ่ายรูป เหรอเนี่ย', 'ดูถูกสติปัญญากูมาก เฟรมอยู่ตรงนั้นแท้ๆ'],
};

export const DUO_ROASTS = {
  centerInsert: [
    'แทรกกลางเนียนเหมือนมีชื่ออยู่ในโผตั้งแต่แรก',
    'อ้าว คู่จิ้นกลายเป็นสามเหลี่ยมเฉยเลย',
    'โฟกัสสวยจนผู้จัดการวงยังต้องหันมามอง',
    'ประกบเนียนยิ่งกว่าสปอนเซอร์หลักของงาน',
    'พื้นที่ตรงกลางมีไว้เพื่อสิ่งนี้จริงๆ',
  ],
  blockCoStar: [
    'ถ่ายติดดาราแค่ครึ่งเดียว แฟนคลับฝั่งนั้นจะเคืองเอา',
    'บังมิดจนนึกว่าคุณคือสมาชิกคนที่ 3 ของวง',
    'หลบป้าได้ แต่ดันไปเหยียบหน้าเมนชาวบ้านแทน',
    'รูปนี้มีแต่ไหล่คนอื่นกับความมั่นใจของคุณ',
    'ขอโทษด้อมฝั่งซ้ายด้วยครับ เมื่อกี้คุณกดลบเขาออกจากเฟรม',
  ],
  fullGroup: [
    'วงมาครบแล้ว แต่หน้าคุณยังอยู่หลังป้ายไฟอยู่เลย',
    'สปอตไลต์ส่องมาทางนี้ แต่ทำไมคุณยืนมืดอยู่คนเดียว?',
    'ระวังหลุดกรอบนะ 4 คนเขายืนเรียงกันสวยแล้ว',
    'โหมดวงเต็ม = สนามรบของจริง ใครช้าโดนครอป',
    'ติดครบทั้งวง ยกเว้นตัวคุณที่เหลือแค่ปลายผม',
  ],
} as const;

/** เราพูดตอนผลักสำเร็จ */
export const PUSH_LINES: Record<'auntie' | 'lens' | 'bomb' | 'staff', readonly string[]> = {
  staff: ['ขอแชะเดียวนะคะพี่!', 'หนูมีบัตรนะคะ!'],
  auntie: ['ขอโทษนะคะป้า แต่คิวนี้หนูจองในใจ', 'ป้าคะ เมนหนู!', 'ขอทางหน่อยป้า 🙏', 'สาดไปครับสมาชิก!', 'กรุงเทพ native'],
  lens: ['ซูมไกลๆ ไปเลย!', 'เลนส์ยาว ก็ถอยหน่อย', 'คิวนี้เต็มแล้ว ✋', 'ดูถูกสติปัญญากูมาก'],
  bomb: ['เฟรมนี้ไม่รับแขก!', 'เก็บมือถือ!', 'ไปบอมบ์รูปอื่น 💣', 'สาดไปครับสมาชิก!'],
};
/** ป้าบ่นตอนโดนผลัก ออกเสียงเบาๆ เป็นบางประโยค */
export const AUNTIE_GRUMBLES = ['เด็กสมัยนี้นะ!', 'ป้ามาตั้งแต่ตีห้า!', 'เบียดป้าทำไม!', 'ไม่มีใครสอนหรือไง!', 'เมนป้าเหมือนกันนะ!'];
export const AUNTIE_IDLE = ['ป้าขอรูปเดียว 📸', 'หลบหน่อยลูก', 'ป้ายป้าใหญ่ไหม 😌'];
/** ป้าแซวตอนเราโพสท่า */
export const POSE_TEASE = ['ถ่ายรูปเก๋เว่อ!', 'ท่าปังเชียวนะหนู', 'โพสอย่างกับนางแบบ', 'สวยจนป้าหมั่นไส้', 'ท่านี้ป้าขอยืมนะ', 'เอาอีกๆ เก๋มาก', 'แม่คุณ ดาราหลบเลย', 'ชูสองนิ้วยุคไหนลูก'];
export const RIVAL_LINES = { lens: ['ขอมุมนี้ 0.5 วิ!', 'แสงได้แล้ว!'], bomb: ['เย่! ติดด้วย ✌️', 'หนึ่ง สอง บอมบ์!'], staff: ['ถอยค่ะ!', 'เลยเส้นแล้วค่ะ!', 'บอกกี่รอบแล้วคะ!', 'ห้ามแช่ค่ะ!'], guard: ['ชิดขวาครับ!', 'ห้ามวิ่งครับ!'] };
/** เราพูดตอนโพสเอง และตอนโดน staff หรือการ์ดชน */
export const MY_POSE = ['ขออนุญาตมาดเด้อ', 'กูจะเดรส', 'ความกล้ากูทั้งชีวิต'];
export const BUMPED = ['โอ๊ยตกใจหมด มากอดเค้าเลย', 'กระบะผิดเต็มๆ', 'เช็คเกลียว', 'ปีชงคนอ้วน'];
export const WHIFF = ['ผลักลม', 'ป้าไม่อยู่ตรงนั้น'];

// ---------- ฉายา (คะแนนเต็ม 33: วิ่งเต็มเกจ 1, คู่ดารา 6 รอบ รอบละ 4, วงเต็ม 2 รอบ รอบละ 3, ขอบคุณ staff 2 รอบ รอบละ 1) ----------
export const DUO_ROUNDS = ROUNDS.filter(r => r.mode === 'duo').length, GROUP_ROUNDS = ROUNDS.length - DUO_ROUNDS;
// +1 ต่อรอบที่มี staff ให้ขอบคุณ
export const MAX_SCORE = ROUNDS.reduce((n, r) => n + (r.mode === 'duo' ? 4 : 3) + ('staff' in r && r.staff ? 1 : 0), 1); // ตั้งต้น 1 = โบนัสวิ่งเต็มเกจ
export const TITLES: { min: number; name: string; stamp: string; mood: 'proud' | 'happy' | 'meh' | 'cry'; lines: readonly string[] }[] = [
  { min: 21, name: 'ตัวแม่แถวหน้า เจ้าของเฟรม', stamp: 'ติ่งของจริง', mood: 'proud', lines: ['เมนจำหน้าได้แล้ว การ์ดก็จำได้เหมือนกัน', 'ด้อมยกให้เป็นประธาน โดยไม่ได้สมัคร'] },
  { min: 17, name: 'ติ่งสู้ชีวิตแต่ยังติดกล้อง', stamp: 'ผ่านแบบหอบ', mood: 'happy', lines: ['เงินเดือนออกวันเดียว หมดที่บูธการ์ดสุ่ม', 'เสียงหายแล้ว แต่รูปได้อยู่'] },
  { min: 10, name: 'นักถ่ายติดขอบ (โฟกัสหลัง)', stamp: 'เกือบติด', mood: 'meh', lines: ['อยู่ในทุกรูป แต่ต้องวงแดงถึงจะเจอ', 'แฟนคลับตัวจริง ระยะไกล'] },
  { min: -99, name: 'ผู้ประสบภัยจากป้ายไฟป้า', stamp: 'โดนครอป', mood: 'cry', lines: ['ขอไว้อาลัยแด่ค่าบัตร กับหัวเข่าสองข้าง', 'กลับบ้านไปพร้อมรูปป้าเต็มกล้อง'] },
];
export const titleFor = (score: number) => TITLES.find(t => score >= t.min)!;
export const DEFAULT_NAME = 'ติ่งผู้กล้า', SIGNED = 'คณะกรรมการหน้าไหว้หลังหลอก', SEAL = 'ป้าเซ็น\nกำกับ';
export const SHARE = (name: string, title: string, score: number, duo: number, group: number, url: string) =>
  `อยากถ่ายรูปกับเมนเท่านั้น!\n${name} ได้ฉายา: ${title}\nคะแนน ${score}/${MAX_SCORE}\nประกบคู่สำเร็จ ${duo}/${DUO_ROUNDS} รอบ ติดเฟรมวงเต็ม ${group}/${GROUP_ROUNDS} รอบ\nมาเบียดป้ากัน ${url}`;
