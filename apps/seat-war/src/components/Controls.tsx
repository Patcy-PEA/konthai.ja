import type { PointerEvent } from 'react';
import { HELPS, type HelpKind } from '../data/gameData.ts';
import { ExitIcon, SeatIcon, SignGlyph } from './SignIcon.tsx';

/** กดแล้วทำทันทีตอนนิ้วแตะ และยังกดด้วยคีย์บอร์ด/โปรแกรมอ่านจอได้ */
const act = (fn: () => void) => ({ onPointerDown: (e: PointerEvent) => { e.preventDefault(); fn(); }, onClick: (e: { detail: number }) => { if (e.detail === 0) fn(); } });

interface Props {
  seated: boolean; asleep: boolean; offer: boolean; visitor: boolean; doors: boolean; prank: boolean; help: HelpKind | null; goHelp: () => void;
  dash: () => void; warn: () => void; yieldSeat: () => void; getOff: () => void; sleepDown: () => void; sleepUp: () => void; sleepToggle: () => void;
}

/** แผงปุ่ม: ปุ่มที่ใช้ได้ตอนนี้นูนมีสี ปุ่มที่ยังใช้ไม่ได้ยุบสีเทา ถึงจังหวะจะมีวงทองกะพริบ */
export function Controls({ seated, asleep, offer, visitor, doors, prank, help, goHelp, warn, dash, yieldSeat, getOff, sleepDown, sleepUp, sleepToggle }: Props) {
  return (
    <div className="deck">
      <button type="button" hidden={!doors} {...act(getOff)} aria-label="ลงรถที่นี่" className="key key-exit key-off">
        <ExitIcon />
        <kbd>F</kbd>
      </button>
      <button type="button" hidden={!prank} {...act(warn)} aria-label={seated ? 'ลุกไปเตือนตัวป่วน' : 'เตือนตัวป่วน'} className="key key-exit key-off key-warn key-word" data-hot="true">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500 22.500 21h-21z" fill="none" stroke="currentColor" strokeWidth="2.600" strokeLinejoin="round" /><path d="M12 9v5.500M12 17.200v.6" stroke="currentColor" strokeWidth="2.800" strokeLinecap="round" /></svg><b>เตือน</b><kbd>F</kbd>
      </button>
      <button type="button" hidden={!help} {...act(goHelp)} aria-label={help ? HELPS[help].act : ''} className={`key key-exit key-off key-warn ${help === 'tea' ? 'key-word' : ''}`} data-hot="true">
        {help === 'tea' ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1.500 13h-9zM4.500 8h15M12 8l2-6h3" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinejoin="round" strokeLinecap="round" /></svg>
          : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.600 10.800a15 15 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.25 11 11 0 0 0 3.600.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1 11 11 0 0 0 .6 3.600 1 1 0 0 1-.25 1z" fill="currentColor" /></svg>}{help === 'tea' && <b>ช่วย</b>}<kbd>F</kbd>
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
