// การ์ดก่อนเข้าด่านกับหน้ากติกา หน้าตาการเปิดทีละขั้นแบบเกมป้ายเหลือง
import { useEffect, useRef, useState } from 'react';
import { BRIEFS, RULES, STAGES } from '../data/gameData.ts';
import { sfx } from '../utils/sound.ts';

/** กล่องเต็มจอ ใช้ dialog ให้ล็อกโฟกัสเอง Esc = ปิด */
function Sheet({ label, className, onClose, children }: { label: string; className: string; onClose: () => void; children: React.ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = box.current!; if (!d.open) d.showModal(); }, []);
  return <dialog ref={box} className={className} aria-label={label} onCancel={e => { e.preventDefault(); onClose(); }}>{children}</dialog>;
}

/** done = เพิ่งสอนจบ โชว์ครบทุกขั้นเลย ไม่ต้องกดทีละอันซ้ำ */
export function Brief({ stage, done = false, onGo, onBack }: { stage: number; done?: boolean; onGo: () => void; onBack: () => void }) {
  const steps = BRIEFS[stage]!, lv = STAGES[stage]!, [step, setStep] = useState(done ? steps.length : 1);
  const next = () => { if (step >= steps.length) return onGo(); sfx.rice(); setStep(step + 1); };
  return (
    <Sheet label={`ด่าน ${stage + 1}`} className="brief" onClose={onBack}>
      {done && <p className="brief-done">🎉 สอนจบแล้ว! พร้อมเปิดร้านจริง</p>}
      <h2>ด่าน {stage + 1}: {lv.name}</h2>
      <ol aria-live="polite">{steps.map(([icon, what, then], i) => <li key={what} data-on={i < step}><i aria-hidden="true">{icon}</i><b>{what}</b><span>{then}</span></li>)}</ol>
      {stage === 0 && <p className="brief-goal">5 ด่าน ต้องขายถึงเป้าของด่านถึงได้ไปต่อ</p>}
      <button type="button" autoFocus className="chunk-btn brief-go" onClick={next}>{step < steps.length ? `ต่อไป ${step}/${steps.length}` : stage ? 'ลองกดดู!' : 'ลุย!'}</button>
      <button type="button" className="brief-back" onClick={onBack}>ออกจากร้าน</button>
    </Sheet>
  );
}

export function Rules({ go, onGo, onPractice, onClose }: { go: string; onGo: () => void; onPractice: () => void; onClose: () => void }) {
  return (
    <Sheet label="กติกา" className="brief rules" onClose={onClose}>
      <h2>กติกาหน้าเตา</h2>
      <ul>{RULES.map(([icon, what, why]) => <li key={what}><i aria-hidden="true">{icon}</i><div><b>{what}</b>{why}</div></li>)}</ul>
      <button type="button" autoFocus className="chunk-btn brief-go" onClick={onGo}>{go}</button>
      <div className="brief-acts"><button type="button" onClick={onPractice}>ฝึกเล่น 5 ขั้น</button><button type="button" onClick={onClose}>กลับ</button></div>
    </Sheet>
  );
}
