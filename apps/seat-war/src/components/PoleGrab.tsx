import { useEffect, useState } from 'react';

/** รถจะเบรก: เสาเลื่อนไปมา แตะให้โดนทีเดียวก่อนเวลาหมด ไม่ทันคือหกล้ม (ป้ายบนรถเป็นคนเตือน) */
export function PoleGrab({ left, teach, hold }: { /** เหลือกี่วิ */ left: number; teach: boolean; hold: (on: boolean) => void }) {
  const [held, setHeld] = useState(false);
  const grab = () => { setHeld(true); hold(true); };
  useEffect(() => () => hold(false), []);
  return (
    <button type="button" className="pole" data-held={held} aria-label="จับเสา"
      onPointerDown={e => { e.preventDefault(); grab(); }} onClick={e => { if (e.detail === 0) grab(); }} onContextMenu={e => e.preventDefault()}>
      <span>{held ? 'จับแน่น!' : teach ? 'แตะเสา!' : `กดเลย ${left.toFixed(1)}`}</span>
    </button>
  );
}
