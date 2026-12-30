// ข้อความและตัวเลขทั้งหมดของเกม แก้มุก ชื่อสถานี ฉายา คะแนน และรูปตัวละครได้ที่ไฟล์นี้ไฟล์เดียว

export const BRAND = { logo: 'konthai.ja', tagline: 'No subtitles needed.', title: ['ศึกชิงเบาะ', 'รถไฟฟ้า'] as const };

/** กติกาย่อหน้าแรก */
/** กติกาหน้าแรก: 4 ขั้นตามลำดับที่เล่นจริง */
export const HOW_TO: { icon: 'door' | 'seat' | 'heart' | 'exit'; what: string; why: string }[] = [
  { icon: 'door', what: 'กันคนแซงคิว', why: 'กั้นซ้าย ขวา' }, { icon: 'seat', what: 'แย่งเบาะ', why: 'ว่างปุ๊บพุ่ง' },
  { icon: 'heart', what: 'ลุกให้', why: 'คนมีหัวใจแดง' }, { icon: 'exit', what: 'ลงให้ถูก', why: 'ดูชื่อบนป้าย' },
];
export const KARMA_NOTE = 'ไม่ลุก Karma ลด หมดเมื่อไรโดนไล่ลง';

/** ด่าน: ผ่านแล้วไปไกลขึ้นทีละสถานี ด่าน 1 นั่ง 4 สถานี ด่าน 5 ครบ 8 สถานี และทุกอย่างไวขึ้นด่านละ 4% */
export const MAX_LEVEL = 5;
export const destFor = (level: number) => 2 + level;
export const hurryFor = (level: number) => 1 - (level - 1) * 0.04;
/** เลยสุดสายไปโผล่ที่ไหน */
export const DEPOT = 'โรงจอดรถ';

/** ต่อแถวขึ้นรถ: กี่คิวแรกถึงได้นั่งเลย, เรามาถึงเป็นคิวที่เท่าไร (โดนแซงหนึ่งคนถอยหนึ่งคิว), ต้องกั้นกี่วิกว่ารถจะมา */
export const RUSH_SEATS = 5, QUEUE_FIRST = 3, QUEUE_TIME = 14, QUEUE_START = -QUEUE_TIME;

/** เบาะแดงของคนพิการ คนท้อง (นับจากซ้าย 0-5) นั่งได้ แต่คนกลุ่มนี้มาหาบ่อยกว่า และไม่ลุกโดนหนัก */
export const RED_SEATS = [5];
export const RED_SIGN = 'คนท้อง\nคนพิการ';

export const STATION_TIME = 20; // วิต่อสถานี

export const SLEEP_TIP = 'เนียนหลับตอนยังไม่มีใครมายืนตรงหน้า Karma จะไม่ลด แต่จะมองไม่เห็นป้าย';
/** รถจอด ประตูเปิดให้ลงกี่วิแรกของแต่ละสถานี */
export const EXIT_WINDOW = 7;
/** เสียงประกาศ "สถานีต่อไป" ดังวินาทีที่เท่าไรหลังรถจอด */
export const NEXT_AT = 14;

export interface Station {
  code: string;
  /** ตัวประกอบที่ยืนในโบกี้สถานีนี้ (ชื่อจาก EXTRAS) */
  crowd: string[];
  name: string;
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
  { name: 'หมอชิดเกินไป', code: 'H1', crowd: ['engineer', 'nurse', 'chef'], joke: 'พุ่งเลย! 🏃', seatTime: 3.6, seatGap: 1.3, decoySeat: 0, visitGap: 3.4, fakeVisit: 0.5, react: 3.5, caught: 0.3, glance: 0.04 },
  { name: 'สะพานควายล้ม', code: 'H2', crowd: ['farang', 'chef', 'engineer'], joke: 'ระวังเบาะมีของจอง', seatTime: 3.3, seatGap: 1.3, decoySeat: 0.5, visitGap: 3.2, fakeVisit: 0.5, react: 3.5, caught: 0.35, glance: 0.05 },
  { name: 'สยามสแควรอ', code: 'H3', crowd: ['genz', 'farang', 'nurse'], joke: 'นั่งต่อหรือลุกให้?', seatTime: 3.1, seatGap: 1.2, decoySeat: 0.25, visitGap: 2.2, fakeVisit: 0.15, react: 3.4, caught: 0.45, glance: 0.07 },
  { name: 'อโศกเศร้า', code: 'H4', crowd: ['chef', 'nurse', 'genz'], joke: 'หลอกให้ลุกเก่งมาก', seatTime: 2.9, seatGap: 1.1, decoySeat: 0.3, visitGap: 2, fakeVisit: 0.45, react: 3.1, caught: 0.55, glance: 0.1 },
  { name: 'ท่าพระเจ้าช่วย', code: 'H5', crowd: ['farang', 'genz', 'engineer'], joke: 'คิ้วกระตุกนะเรา 👀', seatTime: 2.7, seatGap: 1.1, decoySeat: 0.3, visitGap: 1.8, fakeVisit: 0.35, react: 2.8, caught: 0.95, glance: 0.3 },
  { name: 'หลักสองใจ', code: 'H6', crowd: ['nurse', 'engineer', 'farang'], joke: 'อย่าพังตอนท้าย!', seatTime: 2.4, seatGap: 0.9, decoySeat: 0.4, visitGap: 1.4, fakeVisit: 0.4, react: 2.5, caught: 0.8, glance: 0.2 },
  { name: 'บางซื่อบื้อ', code: 'H7', crowd: ['nurse', 'engineer', 'farang'], joke: 'ใกล้แล้ว สู้ๆ ✊', seatTime: 2.4, seatGap: 0.9, decoySeat: 0.4, visitGap: 1.4, fakeVisit: 0.4, react: 2.5, caught: 0.8, glance: 0.2 },
  { name: 'สุดสายปลายฝัน', code: 'H8', crowd: ['chef', 'genz', 'nurse'], joke: 'สุดสายแล้ว! 🎉', seatTime: 2.3, seatGap: 0.9, decoySeat: 0.4, visitGap: 1.4, fakeVisit: 0.4, react: 2.4, caught: 0.8, glance: 0.2 },
];

export const FAST_DASH = 0.8;   // พุ่งไวกว่านี้ได้โบนัส
export const COMBO_STEP = 0.25; // ลุกให้ติดกันครั้งที่ 2 ×1.25, ครั้งที่ 3 ×1.5 ...
export const COMBO_MAX = 2;
export const CALM_EVERY = 2;    // ยืนเกาะเสาสงบๆ ครบกี่วิได้แต้มหนึ่งครั้ง

/** เกณฑ์ผ่านด่าน: ลงถูกสถานี และแต้มถึงเป้า (ยิ่งปลายทางไกล เป้ายิ่งสูง) */
export const targetFor = (dest: number) => dest * 700;

export const TIRED_AFTER = 10;  // ยืนติดกันเกินกี่วิแล้วเมื่อย แทนที่จะได้แต้มยืนชิลจะโดนลบ
export const WARM_SEAT = 3;     // ลุกเองก่อนนั่งครบกี่วิ โดนริบแต้มพุ่งนั่ง

export const POINTS = {
  warn: { score: 150, karma: 10 },
  noWarn: { score: -80, karma: -5 },
  /** เหตุช่วงหลัง: ช่วยทัน +100 ไม่ช่วยหรือทำไม่ทัน -100 */
  tea: { score: 100, karma: 10 }, noTea: { score: -100, karma: -5 }, call: { score: 100, karma: 10 }, noCall: { score: -100, karma: -5 },
  rush: { score: 150, karma: 0 }, // คูณตามคิว: คิวที่ 3 x3 คิวที่ 5 x1
  seat: { score: 200, karma: -2 },
  fastSeat: { score: 260, karma: -2 },
  sitting: { score: 15, karma: -2 },
  yield: { score: 180, karma: 20 },
  noYield: { score: -150, karma: -25 },
  redSeat: { score: -300, karma: -45 },
  caught: { score: -250, karma: -35 },
  fakeYield: { score: -60, karma: -5 },
  decoySeat: { score: -120, karma: -15 },
  calm: { score: 25, karma: 5 },
  tired: { score: -40, karma: 0 },
  dodge: { score: 60, karma: 0 },
  coldSeat: { score: -260, karma: -5 },
  exit: { score: 500, karma: 0 },
} as const;

/** เหตุผลสั้นๆ ที่เด้งคู่กับแต้ม และใช้ในตารางแต้มบนตั๋ว */
export const REASONS: Record<keyof typeof POINTS, string> = {
  tea: 'เช็ดน้ำหก', noTea: 'น้ำเลอะตู้', call: 'แจ้งพนักงาน', noCall: 'ไม่แจ้งเหตุ',
  warn: 'เตือนตัวป่วน', noWarn: 'ปล่อยให้ป่วน', rush: 'รักษาคิวไว้ได้', seat: 'พุ่งนั่ง', fastSeat: 'พุ่งไวใน 0.8 วิ', sitting: 'นั่งต่อทุกวิ', yield: 'ลุกให้', exit: 'ลงถูกสถานี', dodge: 'หลับใส่ถูกคน', calm: 'ยืนชิล',
  noYield: 'ไม่ลุกให้', redSeat: 'ไม่ลุกเบาะแดง', caught: 'หลับโป๊ะ', fakeYield: 'ลุกผิดคน', decoySeat: 'เบาะมีของจอง', tired: 'ยืนจนเมื่อย', coldSeat: 'ลุกเร็วไป',
};

// สั้นไว้ อ่านทันในแวบเดียว บางอันเป็นอิโมจิล้วนก็ได้ (อิโมจิไม่ถูกอ่านออกเสียง)
export const LINES = {
  noYield: ['ก้นติดกาวเหรอ', 'ใจดำ!', '🙄', 'หูหนวกชั่วคราว?', '👀👀👀', 'ไม่เห็นคนยืนเหรอ'],
  redSeat: ['นั่งทับสิทธิ์คนอื่น!', 'เบาะแดงนะ! 😡'],
  fakeSleepCaught: ['ตุ๊กตาทองเข้าแล้ว 🏆', 'กรนไม่เนียน!', 'เห็นนะว่าลืมตา', '🤨'],
  badSeatGrab: ['ของเขาจองไว้!', 'รีบไปไหน', 'มารยาท!', '😤'],
  yieldSuccess: ['หล่อมาก! 👍', 'คนดีศรีขบวน', '🥹', 'ใจดีจัง'],
  warn: ['ขอบคุณครับ'],
  noWarn: ['ไม่มีใครเตือนเลย?', '🫣'],
  rush: ['กั้นคิวเก่ง!', 'ต่อแถวแล้วได้ดี', 'เบาะยังเย็นอยู่เลย 😌'],
  rushLate: ['ต่อก่อน แต่ได้ยืน', 'เหลือแต่ราว', '😭'],
  seat: ['นิ่มมม 😌'],
  fastSeat: ['ไวกว่าแสง ⚡', 'รองเท้าหลุด! 👟'],
  sitting: ['😌', 'เบาะเริ่มอุ่น'],
  fakeYield: ['เขาไม่ได้ขอ 😅'],
  calm: ['ชิลๆ 😎', 'ใครขับรถนะ?'],
  exit: ['ลงทัน! 🎉'],
  tired: ['เข่าสั่นแล้ว', '🥵'],
  coldSeat: ['ลุกแล้วเหรอ?'],
  dodge: ['หลับถูกคน 😴', 'เนียน!'],
  tea: ['ขอบคุณมากค่ะ 🥹', 'วิ้งเลย ✨'],
  noTea: ['เหนียวทั้งตู้เลย', 'รองเท้าติดพื้น! 👟'],
  call: ['พนักงานมาแล้ว! 👮', 'โทรไวมาก 👍'],
  noCall: ['ไม่มีใครแจ้งเหรอ', '😱'],
  // จังหวะอื่นๆ ที่ไม่มีคะแนน
  missedSeat: ['ช้าไปก้าวเดียว', '💨'],
  noSeat: ['พุ่งใส่ใคร?'],
  standUp: ['เข้มแข็งมาก 💪'],
  needSeat: ['ต้องได้นั่งก่อน'],
  sleptThrough: ['เนียนมาก 😴'],
  brake: ['เบรกหัวทิ่ม! 😵', 'ไหลทั้งแถว!'],
  overslept: ['หลับจริงเฉย 😴'],
  nearMiss: ['เฉียด! 😱', 'แค่สวนราง'],
};

export const KICKED_LINE = 'ทั้งโบกี้พร้อมใจกันส่งคุณลงป้ายแบบไม่ต้องรอรถจอด';

export type TitleId = 'kicked' | 'wrong' | 'missed' | 'actor' | 'glue' | 'citizen' | 'king' | 'pole';
export const TITLES: Record<TitleId, { name: string; line: string }> = {
  kicked: { name: 'โดนเชิญลงสถานีหน้า', line: KICKED_LINE },
  wrong: { name: 'ลงผิด ชีวิตเปลี่ยน', line: 'มั่นใจมาก แต่ผิดสถานี' },
  missed: { name: 'ผู้โดยสารตลอดสาย', line: 'นั่งเพลินจนเลยป้าย ไปโผล่อีกจังหวัด' },
  actor: { name: 'ยอดนักแสดงสายงีบ', line: 'หลับเก่งทุกสถานี ยกเว้นสถานีที่ไม่มีใครมอง' },
  glue: { name: 'ราชาเบาะกาว / ตำนานสายตาพิฆาต', line: 'โดนมองแรงจนเบาะละลาย แต่ก้นยังอยู่ที่เดิม' },
  citizen: { name: 'พลเมืองดีศรี BTS', line: 'ลุกไวจนคุณยายยังตกใจ' },
  king: { name: 'ราชาเบาะนุ่ม', line: 'นั่งนานจนเบาะจำก้นได้' },
  pole: { name: 'ผู้พิทักษ์เสาเหล็ก', line: 'ไม่แย่งใคร ไม่ยุ่งกับใคร มีแค่เสากับเรา' },
};

/** ความเห็นนายสถานีท้ายใบตั๋ว สุ่มจากชุดของฉายาที่ได้ ยาวได้ราว 3 บรรทัด */
export const MASTER: Record<TitleId, string[]> = {
  kicked: ['ปี๊ดดดด! ถอยหลังครับถอยหลัง หน้าคุ้นขนาดนี้ นึกว่าย้ายบ้านมาอยู่บนรถ', 'ขบวนรถล่าช้าเล็กน้อย เพราะจอดส่งคุณคนเดียว เตรียมข้ออ้างบอกหัวหน้าไว้ได้เลย', 'รถไฟฟ้ากลัวคนไม่แตะบัตร เพราะเดี๋ยวจะกั้น ส่วนคุณแตะแล้ว ก็ยังอยากกั้น'],
  wrong: ['สถานีต่อไป... สถานีที่เท่าไหร่แล้วไม่รู้ รู้แต่เงินในบัตรใกล้หมดแล้วครับ', 'โปรดระวังช่องว่างระหว่างชานชาลากับรถ ส่วนช่องว่างระหว่างเรากับสถานีที่ถูก เดินเอาครับ', 'วันไหนรีบ รถจะมาช้าเป็นพิเศษ วันไหนไม่รีบ มาจอดรอตั้งแต่ยังไม่เดินลงบันได'],
  missed: ['รถไฟฟ้าขยับทีละนิด เดี๋ยวก็ถึงปลายทาง เงินในบัญชีขยับทีละนิด เดี๋ยวก็หมดเดือน', 'สายที่ขี้เหงาที่สุดคือสายสีเหลือง เพราะต้องรอ ส่วนคุณไม่รอ เลยป้ายไปเลย', 'ค่าตั๋วไป-กลับแพงกว่าข้าวกลางวันอีก 1 มื้อ แล้วนี่ต้องนั่งย้อนกลับอีกรอบ'],
  actor: ['โปรดระวังช่องว่างระหว่างเรากับเขา ระวังไปก็เติมไม่เต็ม หลับหนีก็ไม่เต็มครับ', 'ไม่อนุญาตให้นำทุเรียน ความทรงจำกับแฟนเก่า และการแสดงระดับนี้ เข้ามาในระบบครับ'],
  glue: ['โปรดเอื้อเฟื้อที่นั่งแก่เด็ก คนท้อง คนชรา และคนที่เพิ่งโดนเทมาหมาดๆ ด้วยครับ คุณไม่ใช่สักข้อ', 'ปี๊ดดดด! ลุกครับลุก นั่งนานขนาดนี้ นึกว่าย้ายบ้านหนีหนี้'],
  citizen: ['ทำไมคนขึ้นรถไฟฟ้าถึงหน้าตาดี เพราะทุกคนต้องผ่านประตู แต่คุณดีตั้งแต่ยังไม่แตะบัตร', 'โปรดเอื้อเฟื้อที่นั่งแก่คนที่เพิ่งโดนเทมาหมาดๆ ด้วยครับ เช่น นายสถานีคนนี้'],
  king: ['ไม่มีอะไรไวไปกว่ามือของคนไทย ตอนประตูรถไฟฟ้าเปิดแล้วเห็นที่นั่งว่าง 1 ที่', 'สถานีที่คนรวยเยอะที่สุดคือพร้อมพงษ์ เพราะพร้อมเปย์ จริงๆ คือพร้อมพังตอนสิ้นเดือน', 'ค่าตั๋วไป-กลับแพงกว่าข้าวกลางวันอีก 1 มื้อ นั่งให้คุ้มครับ เข้าใจ'],
  pole: ['ตอนเช้าเบียดจนตัวแบน พอลงสถานีได้ แขนขายาวขึ้นอีก 5 เซนเพราะเกร็ง', 'ผู้โดยสารโปรดเดินชิดด้านในครับ ด้านในยังว่าง เหมือนใจนายสถานีตอนนี้เลย', 'วิ่งสับตีนแตกมาถึงหน้าประตู แล้วประตูปิดใส่ พร้อมสบตาคนข้างในแบบนิ่งๆ ผมเห็นหมดครับ'],
};
/** ประกาศกวนๆ ตอนรถออกจากสถานี สุ่มลำดับทุกตา เสียงผู้หญิงอ่านให้ฟังด้วย เว้นไว้ให้พูดจบใน 10 วิ (ถึง NEXT_AT) */
export const ANNOUNCE_AT = 4;
export const ANNOUNCE = [
  'สถานีต่อไป... สถานีออฟฟิศ โปรดระวังความเครียดและเดดไลน์หนีบหัวใจ',
  'โปรดจับราวให้มั่นคง เหมือนที่ใจเราพยายามประคองสติไม่ให้ลาออก',
  'ระวังช่องว่างระหว่างขบวนรถกับชานชาลา แต่ระวังยิ่งกว่าคือช่องว่างระหว่างเงินเดือนกับค่าครองชีพ',
  'ประตูฝั่งซ้ายกำลังจะเปิด... ส่วนไฟในการทำงานปิดไปตั้งแต่เมื่อวาน',
  'โปรดนำสัมภาระของท่านติดตัวไปด้วย ยกเว้นความแค้นเรื่องงาน กรุณาทิ้งไว้ในขบวนรถ',
  'ขออภัยในความไม่สะดวก ขณะนี้สมองของพนักงานกำลังขัดข้องชั่วคราว เนื่องจากโอทีไม่เข้า',
  'สถานีต่อไป... สถานีวันศุกร์ (แต่ความจริงเพิ่งวันจันทร์) โปรดตั้งสติก่อนก้าวออกจากขบวนรถ',
  'โปรดระวังช่องว่างระหว่างเรากับเขา ระวังไปก็เติมไม่เต็มค่ะ',
  'กรุณาชิดใน ด้านในยังว่าง เหมือนใจนายสถานีตอนนี้เลยค่ะ',
  'โปรดเอื้อเฟื้อที่นั่ง แก่คนที่เพิ่งโดนเทมาหมาดๆ ด้วยค่ะ',
  'ห้ามนำทุเรียน และความทรงจำกับแฟนเก่า ขึ้นรถไฟฟ้าค่ะ',
  'ประตูปิดแล้วค่ะ ใครวิ่งไม่ทัน ถือว่าได้ออกกำลังกาย',
  'กระเป๋าใบใหญ่ขนาดนี้ นึกว่าย้ายบ้านหนีหนี้ค่ะ',
  'ขบวนรถล่าช้าเล็กน้อย เตรียมข้ออ้างบอกหัวหน้าไว้ได้เลยค่ะ',
];

// ---------- ตัวละคร ----------
// ช่องเปลี่ยนรูป: วางไฟล์ใน src/assets แล้วใส่ sprite เกมจะใช้รูปนั้นแทนตัว 3D ทันที เช่น
//   { doll: 'student', sprite: { src: new URL('../assets/me.png', import.meta.url).href, height: 5 } }
// sprite sheet แนวนอน ใส่ frames (จำนวนช่อง) และ fps เพิ่ม; height คือความสูงในฉาก (คนยืนสูงราว 5)
export interface Sprite { src: string; height: number; frames?: number; fps?: number }
export interface Character { doll: string; scale?: number; sprite?: Sprite }

export const PLAYER: Character = { doll: 'student' };
export const RIDERS: (Character & { call?: string; act?: 'hang' })[] = [{ doll: 'creator' }, { doll: 'rider' }, { doll: 'gossip' }, { doll: 'lung' }, { doll: 'vendor', scale: 0.92 }, { doll: 'bully', scale: 0.95 }, { doll: 'auntie', scale: 0.95 }, { doll: 'office' }, { doll: 'auntie2', scale: 0.95 }, { doll: 'lung2' }, { doll: 'gossip2' },
  { doll: 'superstar', call: 'ซุปตาร์มาแล้ว ✨' }, { doll: 'runner', call: 'ข้ามหัวละนะ!', act: 'hang' }];
/** คู่แข่งสายเด่น (ลำดับใน RIDERS) โผล่มาแย่งบ่อยกว่าคนอื่น */
export const STAR_RIVALS = [11, 12], STAR_CHANCE = 0.4;

export interface VisitorKind extends Character { say: string[] }
/** คนที่ต้องลุกให้ */
export const PRIORITY: VisitorKind[] = [
  { doll: 'grandma', scale: 0.9, say: ['ยายขอนั่งหน่อยลูก', 'เข่ายายไม่ค่อยดีเลย'] },
  { doll: 'uncle', scale: 0.95, say: ['ตายืนมาตั้งแต่ต้นสาย', 'ขอตาพักขาหน่อย'] },
  { doll: 'mom', say: ['ลูกหลับพอดีเลยค่ะ', 'อุ้มจนแขนล้าแล้ว'] },
  { doll: 'kid', scale: 0.66, say: ['หนูเกาะเสาไม่ถึง', 'หนูเมื่อยแล้วครับ'] },
  { doll: 'crutch', say: ['ขาเดี้ยงอยู่ครับพี่', 'ขอวางไม้ค้ำหน่อยครับ'] },
  { doll: 'pregnant', say: ['ท้องแปดเดือนแล้วค่ะ', 'ลูกเตะจนยืนไม่ไหว'] },
];
/** ใครบ้าง (ลำดับใน PRIORITY) ที่เดินมาทวงเบาะแดง */
export const RED_GROUP = [2, 4, 5];
/** คำสาปส่งจากทั้งโบกี้ ตอนไม่ลุกจากเบาะแดง */
export const CURSES = ['ใจดำ!', 'โห่ววว', 'บาปกรรม!', 'อัดคลิปแล้วนะ', 'ขอให้เน็ตหลุด', 'ขอให้ชานมไม่หวาน', 'ลุกสิลุก!', 'ขอให้ฝนตกตอนตากผ้า'];
/** ตัวลวง ไม่ต้องลุก */
export const FAKES: VisitorKind[] = [
  { doll: 'backpacker', say: ['ขอจัดกระเป๋าแป๊บ', 'หาตั๋วไม่เจอ อยู่ไหนนะ'] },
  { doll: 'runner', say: ['ยืดเส้นเฉยๆ ครับ', 'เดี๋ยวก็ลงแล้วครับ'] },
  { doll: 'boss', say: ['ชั้นจะดูป้ายสถานี', 'สัญญาณมือถือตรงนี้ดี'] },
  { doll: 'guard', say: ['ผมเดินตรวจเฉยๆ', 'ตามสบายครับ'] },
];
export type DecoyId = 'bag' | 'umbrella' | 'shopping';
export const DECOYS: DecoyId[] = ['bag', 'umbrella', 'shopping'];

export const SHARE = (title: string, score: number, dest: string, yields: number, scolded: number, url: string) =>
  `ศึกชิงเบาะรถไฟฟ้า\nฉายา: ${title}\nคะแนน ${score.toLocaleString('th-TH')}\nจะไป ${dest}\nลุกให้ ${yields} ครั้ง โดนด่า ${scolded} ครั้ง\nมาแย่งเบาะกัน ${url}`;

/** มุกบนจอทีวีในโบกี้ วนทุก 5 วิ ขึ้นบรรทัดใหม่ด้วย \n */
export const TV_JOKES = ['ขบวนนี้ไม่เลี้ยวกลับ\nเหมือนใจเขา', 'โปรดเอื้อเฟื้อ\nแก่คนตื่นเช้า', 'วันนี้รถไม่ติด\nแต่คนติดประตู', 'สถานีถัดไป\nคือถัดไปอีกที', 'ลืมร่มวันนี้\nฝนตกพรุ่งนี้', 'เงินเดือนออก\nรถออก ไวพอกัน', 'รถคันนี้\nไม่มีคนขับ\nไม่มีคนด่า', 'ใครทำรองเท้าหล่น\nมารับข้างเดียว'];
/** สติกเกอร์เตือน 3 แผ่นข้างหน้าต่าง */
export const WALL_STICKERS = ['ห้ามกิน\nทุเรียน', 'ห้ามหลับ\nซบไหล่\nคนแปลกหน้า', 'ห้ามเปิด\nลำโพง\nคุยกับแฟน'];
/** ป้ายบนชานชาลาตอนอ่านตั๋ว: ชื่อสถานี ป้ายเสาซ้ายขวา และไฟวิ่งเหนือประตูรถ */
export const PLATFORM_SIGNS = { name: STATIONS[0].name, pillars: ['ยืนหลังเส้นเหลือง\nใจอยู่บนเบาะแล้ว', 'ให้คนในออกก่อน\n(ในฝัน)'], led: `เหลือ ${RUSH_SEATS} ที่นั่ง` };

/** แชมป์แซงคิวที่คลิปเปิดแนะนำตัว [ตุ๊กตา, ชื่อ, คำประจำตัว] เตรียมไว้ 6 คน โชว์ตาละคน แล้วคนนั้นมาแซงคิวเราเป็นคนแรก ตัวเลขแชมป์สุ่มใหม่ */
export const CHAMPS: [string, string, string][] = [
  ['superstar', 'พระเอกซุปตาร์', 'ยิ้มทีเดียว คนหลีกทางทั้งขบวน'], ['runner', 'นักโหนเหรียญทอง', 'ไม่เคยแตะพื้นรถ'], ['backpacker', 'ลูกทัวร์หลงกรุ๊ป', 'กรุ๊ปเดียวกัน 40 คน'],
  ['lung', 'ลุงพุงนำ', 'เอาพุงเข้าก่อน ตัวค่อยตาม'], ['rider', 'พี่วินสายปาด', 'ปาดซ้ายตั้งแต่บันไดเลื่อน'], ['auntie', 'ป้าโรลม้วนผม', 'ใช้ถุงตลาดจองที่'],
];

/** ลำดับคลิปเปิดก่อนเริ่มกั้น: [เริ่มวินาทีที่, คำบรรยาย] ช่องว่าง = คำแนะนำตัวแชมป์ของตานั้น */
export const INTRO_AT = QUEUE_START - 2.3, INTRO_END = QUEUE_START - 1;
export const CLIP: [number, string][] = [[QUEUE_START - 4.2, 'เราก็ต่อแถวของเราดีๆ'], [INTRO_AT, ''], [INTRO_END, 'มาแล้ว! กั้นซ้าย กั้นขวา อย่าให้แซง']];

/** ขาประจำสายแซงคิว มาพร้อมข้ออ้าง (แชมป์ประจำตามาแทรกเป็นคนแรก) */
export const CUTTERS: (Character & { say: string[] })[] = [
  { doll: 'auntie', scale: 0.95, say: ['ป้าต่อตั้งแต่เมื่อวาน', 'ถุงป้ามาก่อน 🛍️', 'ป้าแค่ถามทาง'] },
  { doll: 'auntie2', scale: 0.95, say: ['เพื่อนป้าจองไว้', 'ป้าตัวนิดเดียว', 'ขอแป๊บเดียว'] },
  { doll: 'backpacker', say: ['ไกด์ให้ตามธง 🚩', 'มากัน 40 คน'] },
  { doll: 'gossip', say: ['เจ๊คุยสายอยู่ 📱', 'อ้าว นี่แถวเหรอ'] },
  { doll: 'gossip2', say: ['ข้างหน้านั่นลูกเจ๊', 'เจ๊ดูป้ายเฉยๆ'] },
];
/** ข้ออ้างของแชมป์ที่ไม่ได้อยู่ใน CUTTERS */
export const CHAMP_SAY = ['แชมป์มา หลบหน่อย', 'คิวคืออะไร 🤷', '😏'];
export const QUEUE_LINES = {
  block: ['ท้ายแถวโน่น!', 'คิวครับคิว!', 'ไม่ผ่าน! ✋', 'ผมก็รีบ', '🙅', 'มาอีกแล้ว!'],
  slip: ['โดนแซง!', 'หายไปหนึ่งคิว', 'แซงเนียนมาก'], whiff: ['กั้นลม', 'กั้นใครครับ'], rude: 'คนท้อง ให้เขาไปก่อน!', pass: 'ใจหล่อมาก!',
};
export const POSTERS = ['หาย! เบาะนั่ง\nเจอแล้วโทรกลับ', 'รักกันจริง\nต้องลุกให้นั่ง', 'รับสมัคร\nคนจองที่'];

/** วินาทีที่มีรถขบวนอื่นวิ่งสวนเฉียดหน้าต่าง */
export const PASSING_AT = [31, 71, 104];

// ---------- เนื้อเรื่อง ----------
/** สุ่มไม่ซ้ำเรื่องเดิมติดกัน เพิ่มเรื่องใหม่ต่อท้ายได้เลย */
/** สีหัวตั๋วและใบสรุปตามประเภทเรื่อง: ความรัก ชมพู / งาน น้ำเงิน / อื่นๆ เขียว */
export const TICKET_COLOR = { love: '#c92d6e', work: '#1f5fc4', other: '#2f8a1d' };
export interface Story { clock: string; title: string; kind: keyof typeof TICKET_COLOR; win: string; missed: string; wrong: string; kicked: string }
export const STORIES: Story[] = [
  { clock: '07:42', title: 'วันสัมภาษณ์งาน', kind: 'work', win: 'ถึงก่อนนัด 3 นาที กรรมการชมว่าดูสู้ชีวิตดี', missed: 'โทรไปบอกว่ารถติด ทั้งที่มารถไฟฟ้า', wrong: 'เดินเข้าตึกผิด ได้งานเป็น รปภ. แทน', kicked: 'กรรมการสัมภาษณ์ดันนั่งอยู่ขบวนเดียวกัน' },
  { clock: '17:55', title: 'เดตแรก', kind: 'love', win: 'ถึงจริงแล้ว ส่วนเขาเพิ่งอาบน้ำ', missed: 'บอกว่าใกล้ถึงมา 40 นาที เขาเชื่อแค่ 5 นาทีแรก', wrong: 'ลงมาไม่เจอเขา เจอแต่แฟนเก่า', kicked: 'คลิปโดนไล่ลงถึงมือเขาก่อนเราไปถึง' },
  { clock: '08:20', title: 'แม่สั่งซื้อหมูปิ้ง', kind: 'other', win: 'ได้หมูปิ้ง 20 ไม้ แม่ถามว่าข้าวเหนียวล่ะ', missed: 'ร้านปิดแล้ว ต้องกลับไปสู้หน้าแม่', wrong: 'ซื้อหมูปิ้งผิดร้าน แม่รู้ตั้งแต่ไม้แรก', kicked: 'ป้าในโบกี้รู้จักแม่ แม่รู้เรื่องก่อนเราถึงบ้าน' },
];

/** ตัวประกอบยืนในโบกี้ ใครขึ้นสถานีไหนดูที่ crowd ใน STATIONS ไม่มีผลกับเกม */
/** ตัวป่วน: โผล่สถานีละคน กดปุ่ม "เตือน" ให้ทันใน PRANK_TIME วิ */
export const PRANK_AT = 10, PRANK_TIME = 6;
export interface Prank extends Character { act: 'hang' | 'dance' | 'plank' | 'sprint'; say: string; warn: string; sorry: string }
export const PRANKS: Prank[] = [
  { doll: 'uni', act: 'hang', say: 'ท่านี้ได้เกรด A!', warn: 'นั่นราวจับ!', sorry: 'ขอโทษครับ 🙏' },
  { doll: 'streamer', act: 'dance', say: 'Yo! ไลฟ์อยู่ 🎵', warn: 'ปิดลำโพงหน่อย!', sorry: 'Sorry ครับแม่' },
  { doll: 'uni', act: 'plank', say: 'ขอนอนแป๊บ 😴', warn: 'ตื่น! นี่ทางเดิน', sorry: 'ถึงหอแล้วเหรอ' },
  { doll: 'streamer', act: 'sprint', say: 'แข่งกับรถไฟ! 🏃', warn: 'ก็ถึงพร้อมกัน!', sorry: 'Oh no จริงด้วย' },
];

/** เหตุช่วงหลัง เริ่มตั้งแต่สถานีลำดับที่ HELP_FROM (0 = สถานีแรก) มาแทนตัวป่วน ต้องกดไปช่วยใน HELP_TIME วิ แล้วเล่นมินิเกมให้ทัน */
export const HELP_FROM = 3, HELP_TIME = 6, WIPE_TIME = 7, CALL_TIME = 5;
export type HelpKind = 'tea' | 'broken' | 'fight';
/** act = คำบนปุ่ม, who = [ตุ๊กตา, คำพูด] คนแรกพูดก่อน คนสองเถียงกลับ */
/** น้ำที่สาวออฟฟิศทำหก ด่าน 2 เป็นต้นไปเปลี่ยนเมนูด่านละอย่าง (ด่าน 1 ลงก่อนเจอเหตุ) */
export interface Drink { name: string; emoji: string; color: string; bit: string; /** มีไข่มุก */ pearls?: boolean }
export const DRINKS: Drink[] = [
  { name: 'ชานมไข่มุก', emoji: '🧋', color: '#c98f5a', bit: '#3a2015', pearls: true },
  { name: 'ชาเขียวปั่น', emoji: '🍵', color: '#8fbf4d', bit: '#5d8a2a' },
  { name: 'โกโก้เข้มๆ', emoji: '🍫', color: '#7a4a32', bit: '#4a2a1c' },
  { name: 'นมชมพู', emoji: '🍓', color: '#f49ac1', bit: '#d4578c' },
];
export const drinkFor = (level: number) => DRINKS[Math.max(0, level - 2) % DRINKS.length];
export const HELPS: Record<HelpKind, { act: string; who: [string, string][] }> = {
  tea: { act: 'ไปช่วยเช็ด!', who: [['worker', 'ว้าย! ชานมหก 🧋']] },
  broken: { act: 'แจ้งพนักงาน!', who: [['lung2', 'แอร์พัง! ร้อน 🥵']] },
  fight: { act: 'แจ้งพนักงาน!', who: [['auntie2', 'เหยียบเท้าฉันทำไม! 😡'], ['gossip2', 'เท้าเธอมาอยู่ใต้ฉันเอง!']] },
};
/** ปุ่มบนเครื่องแจ้งเหตุ: ข้อถูกของแต่ละเหตุ กับข้อกวนที่สุ่มมาปน */
export const CALLS = { broken: 'แอร์พัง ❄️', fight: 'ป้าทะเลาะกัน 👵', silly: ['สั่งชานม 1 แก้ว 🧋', 'ขอเพลงช้า 🎵', 'เบาะไม่นุ่ม 💺', 'แค่เหงา 🥺', 'รหัสไวไฟอะไร 📶'] };

export const EXTRAS: (Character & { act: 'phone' | 'sleep' | 'gaze' })[] = [
  { doll: 'genz', act: 'phone' }, { doll: 'farang', act: 'gaze' }, { doll: 'chef', act: 'sleep' }, { doll: 'nurse', act: 'sleep' }, { doll: 'engineer', act: 'gaze' },
];

