import { useEffect, useRef } from 'react';

interface Props { /** บรรทัดกวนใต้หัวข้อ */ note?: string; facts: string[]; onResume: () => void; onRestart: () => void; onQuit: () => void; /** โหมด ∞: จบรอบแล้วเก็บแต้ม */ onFinish?: () => void }

/** ป้ายพักเกมแบบเดียวกับเกมป้ายเหลือง ใช้ dialog ให้ล็อกโฟกัสและปิดด้วย Esc ได้เอง */
export function PauseDialog({ note = 'รถไฟจอดรอ (มั้ง)', facts, onResume, onRestart, onQuit, onFinish }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="pause" aria-label="พักเกม" onClose={onResume}>
      <div className="pause-sign">
        <h2>พักแป๊บ<small>{note}</small></h2>
        <p>{facts.map(f => <b key={f}>{f}</b>)}</p>
        <button type="button" autoFocus className="pause-resume" onClick={onResume}>เล่นต่อ</button>
        {onFinish && <button type="button" className="pause-finish" onClick={onFinish}>จบ เก็บแต้ม</button>}
        <div><button type="button" onClick={onRestart}>เริ่มใหม่</button><button type="button" className="pause-quit" onClick={onQuit}>ออกจากเกม</button></div>
        <small>ออกหรือเริ่มใหม่ ตานี้ไม่นับคะแนน</small>
      </div>
    </dialog>
  );
}
