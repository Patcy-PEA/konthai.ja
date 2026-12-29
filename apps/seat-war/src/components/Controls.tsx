import type { PointerEvent } from 'react';
import { ExitIcon, SeatIcon, SignGlyph } from './SignIcon.tsx';

/** กดแล้วทำทันทีตอนนิ้วแตะ และยังกดด้วยคีย์บอร์ด/โปรแกรมอ่านจอได้ */
const act = (fn: () => void) => ({ onPointerDown: (e: PointerEvent) => { e.preventDefault(); fn(); }, onClick: (e: { detail: number }) => { if (e.detail === 0) fn(); } });

interface Props {
  seated: boolean; asleep: boolean; offer: boolean; visitor: boolean; doors: boolean; prank: boolean;
  dash: () => void; warn: () => void; yieldSeat: () => void; getOff: () => void; sleepDown: () => void; sleepUp: () => void; sleepToggle: () => void;
}

/** แผงปุ่ม: ปุ่มที่ใช้ได้ตอนนี้นูนมีสี ปุ่มที่ยังใช้ไม่ได้ยุบสีเทา ถึงจังหวะจะมีวงทองกะพริบ */
export function Controls({ seated, asleep, offer, visitor, doors, prank, warn, dash, yieldSeat, getOff, sleepDown, sleepUp, sleepToggle }: Props) {
  return (
    <div className="deck">
      <button type="button" hidden={!doors} {...act(getOff)} aria-label="ลงรถที่นี่" className="key key-exit key-off">
        <ExitIcon />
        <kbd>F</kbd>
      </button>
      <button type="button" hidden={!prank} {...act(warn)} className="key key-exit key-warn" data-hot="true">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l9 5V4L8 9z" fill="currentColor" /><path d="M20 9c1.500 2 1.500 4 0 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
        <b>{seated ? 'ลุกไปเตือน!' : 'เตือนตัวป่วน!'}</b><kbd>F</kbd>
      </button>
      <div className="keys">
        <button type="button" {...act(dash)} aria-disabled={seated} data-hot={offer && !seated} className="key key-dash">
          <i className="glyph"><SeatIcon /></i>
          <span><b>พุ่งนั่ง</b><small>เห็นเบาะว่าง</small></span><kbd>A</kbd>
        </button>
        <button type="button" {...act(yieldSeat)} aria-disabled={!seated} data-hot={seated && visitor} className="key key-yield">
          <i className="glyph"><SignGlyph help /></i><span><b>ลุกให้</b><small>เจอหัวใจแดง</small></span><kbd>S</kbd>
        </button>
        <button type="button" aria-disabled={!seated} aria-pressed={asleep} data-down={asleep} data-hot={seated && visitor && !asleep} className="key key-sleep"
          onPointerDown={e => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); sleepDown(); }} onPointerUp={sleepUp} onPointerCancel={sleepUp} onClick={e => { if (e.detail === 0) sleepToggle(); }} onContextMenu={e => e.preventDefault()}>
          <i className="glyph"><SignGlyph help={false} /></i><span><b>{asleep ? 'คร่อก…' : 'เนียนหลับ'}</b><small>{asleep ? 'แตะเพื่อตื่น' : 'ก่อนมีคนมา'}</small></span><kbd>D</kbd>
        </button>
      </div>
    </div>
  );
}
