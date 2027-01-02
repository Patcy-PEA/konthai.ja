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

/** กระเป๋าตังค์หล่น: ไถลไปมาบนพื้น แตะทีเดียวคือเก็บคืน */
export function DropGrab({ left, hold }: { left: number; hold: (on: boolean) => void }) {
  return (
    <button type="button" className="drop" aria-label="เก็บกระเป๋าคืน" onPointerDown={e => { e.preventDefault(); hold(true); }} onClick={e => { if (e.detail === 0) hold(true); }} onContextMenu={e => e.preventDefault()}>
      <i aria-hidden="true">👛</i><span>กระเป๋าหล่น! {left.toFixed(1)}</span>
    </button>
  );
}
