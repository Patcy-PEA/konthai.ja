import { LESSON, type LessonKey } from '../data/gameData.ts';

const KEYS = Object.keys(LESSON) as LessonKey[];

/** ป้ายสอนด้านบน บอกทีละอย่างว่าตอนนี้ต้องทำอะไร กดข้ามได้ตลอด */
export function Coach({ at, onSkip }: { at: LessonKey; onSkip: () => void }) {
  const [head, sub] = LESSON[at];
  return (
    <div className={at === 'ticket' ? 'lesson-coach slim' : 'lesson-coach'}>
      <p><small>สอนเล่น {KEYS.indexOf(at) + 1}/{KEYS.length}</small><button type="button" onClick={onSkip}>ข้าม ⏭</button></p>
      {/* ขั้นตั๋วบอกบนตัวตั๋วเอง คนไม่มองกรอบด้านบน */}
      {at !== 'ticket' && <div key={at} className="animate-quip" role="status"><b>{head}</b><span>{sub}</span></div>}
    </div>
  );
}
