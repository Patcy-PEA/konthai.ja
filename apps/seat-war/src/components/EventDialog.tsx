import { useEffect, useRef, type PointerEvent } from 'react';
import { EVENTS, type EventKind } from '../data/gameData.ts';

interface Props { kind: EventKind; /** เหลือกี่วิ จากทั้งหมด total */ left: number; total: number; /** เจอครั้งแรก: อธิบายยาว เวลาไม่นับ */ teach: boolean; choose: (yes: boolean) => void }

/** ป้ายอีเว้นเต็มจอ แบบเดียวกับตอนช่วยเช็ดชานม เกมหยุดรอจนกว่าจะตอบหรือหมดเวลา */
export function EventDialog({ kind, left, total, teach, choose }: Props) {
  const ref = useRef<HTMLDialogElement>(null), { icon, title, hint, how, yes, no } = EVENTS[kind];
  useEffect(() => { ref.current?.showModal(); }, []);
  // รับเฉพาะการแตะครั้งใหม่ (pointerdown) หรือคีย์บอร์ด (detail 0) นิ้วที่ค้างจากปุ่มก่อนหน้าไม่นับ
  const tap = (ok: boolean) => ({ onPointerDown: (e: PointerEvent) => { e.preventDefault(); choose(ok); }, onClick: (e: { detail: number }) => { if (e.detail === 0) choose(ok); } });
  return (
    <dialog ref={ref} className="help event-ask" aria-label={title} onCancel={e => e.preventDefault()}>
      <div className="help-box">
        <span className="event-icon" aria-hidden="true">{icon}</span>
        <h2>{title}</h2>
        <p>{teach ? how : hint}</p>
        {teach ? <em>ครั้งแรก! เวลายังไม่นับ</em> : <span className="queue-clock" data-low={left < 1.5}><i style={{ transform: `scaleX(${left / total})` }} /><b>{left.toFixed(1)} วิ</b></span>}
        <div className="call">
          <button type="button" data-yes {...tap(true)}>{yes}</button><button type="button" {...tap(false)}>{no}</button>
        </div>
      </div>
    </dialog>
  );
}
