import { useEffect, useState, type PointerEvent } from 'react';
import { EVENTS, HELPS, type EventKind, type HelpKind } from '../data/gameData.ts';
import { ExitIcon, SeatIcon, SignGlyph } from './SignIcon.tsx';

/** กดแล้วทำทันทีตอนนิ้วแตะ และยังกดด้วยคีย์บอร์ด/โปรแกรมอ่านจอได้ */
const act = (fn: () => void) => ({ onPointerDown: (e: PointerEvent) => { e.preventDefault(); fn(); }, onClick: (e: { detail: number }) => { if (e.detail === 0) fn(); } });

/** เต้นเรียกเฉพาะครั้งแรกที่เครื่องนี้เจอปุ่มนั้น ครั้งต่อไปขึ้นเงียบๆ */
function useFirstTime(on: boolean, key: string) {
  const [first, setFirst] = useState(false);
  useEffect(() => { if (!on) return; setFirst(!localStorage.getItem(key)); return () => localStorage.setItem(key, '1'); }, [on, key]);
  return first;
}

interface Props {
  seated: boolean; asleep: boolean; offer: boolean; blocked: boolean; event: EventKind | null; crowd: number; choose: (yes: boolean) => void; hold: (on: boolean) => void; visitor: boolean; doors: boolean; prank: boolean; help: HelpKind | null; helpLeft: number; goHelp: () => void;
  dash: () => void; warn: () => void; yieldSeat: () => void; getOff: () => void; sleepDown: () => void; sleepUp: () => void; sleepToggle: () => void;
}

/** แผงปุ่ม: ปุ่มที่ใช้ได้ตอนนี้นูนมีสี ปุ่มที่ยังใช้ไม่ได้ยุบสีเทา ถึงจังหวะจะมีวงทองกะพริบ */
export function Controls({ seated, asleep, offer, blocked, event, crowd, choose, hold, visitor, doors, prank, help, helpLeft, goHelp, warn, dash, yieldSeat, getOff, sleepDown, sleepUp, sleepToggle }: Props) {
  const newWarn = useFirstTime(prank, 'seatwar:seen-warn'), newHelp = useFirstTime(!!help, 'seatwar:seen-help');
  return (
    <div className="deck">
      <button type="button" hidden={!doors} {...act(getOff)} aria-label={crowd ? 'ขอทางลงรถ' : 'ลงรถที่นี่'} className="key key-exit key-off key-say">
        <ExitIcon />
        <b>{crowd ? `ขอทาง ${crowd}` : 'ลงสถานี'}</b>
        <kbd>F</kbd>
      </button>
      <button type="button" hidden={!prank} {...act(warn)} aria-label={seated ? 'ลุกไปเตือนตัวป่วน' : 'เตือนตัวป่วน'} className="key key-exit key-warn key-help" data-hot={newWarn}>
        <b><span aria-hidden="true">⚠️</span> กดเตือน!</b><kbd>F</kbd>
      </button>
      {/* เหตุช่วงหลังคนมองข้ามง่าย: ปุ่มใหญ่กลางจอ มีคำว่าเกิดอะไร ให้กด และเหลือกี่วิ */}
      <button type="button" hidden={!help} {...act(goHelp)} aria-label={help ? HELPS[help].act : ''} className="key key-exit key-warn key-help" data-hot={newHelp}>
        {help && <><b><span aria-hidden="true">{help === 'tea' ? '🧽' : '📞'}</span> {HELPS[help].act}</b><small aria-hidden="true">{helpLeft} วิ</small></>}<kbd>F</kbd>
      </button>
      {event && (
        <div className="event-card" role="group" aria-label={EVENTS[event].title}>
          <b>{EVENTS[event].title}</b>
          <i key={event} data-brake={event === 'brake'} aria-hidden="true" />
          <div>
            {event === 'brake' ? (
              <button type="button" data-yes onPointerDown={e => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); hold(true); }} onPointerUp={() => hold(false)} onPointerCancel={() => hold(false)} onContextMenu={e => e.preventDefault()}>{EVENTS.brake.yes}</button>
            ) : (
              <><button type="button" data-yes {...act(() => choose(true))}>{EVENTS[event].yes}</button><button type="button" {...act(() => choose(false))}>{EVENTS[event].no}</button></>
            )}
          </div>
        </div>
      )}
      <div className="keys">
        <button type="button" {...act(dash)} aria-disabled={seated} data-hot={offer && !seated} className="key key-dash">
          <i className="glyph"><SeatIcon /></i>
          <span>{blocked && !seated ? <><b>🙏 ขอทาง</b><small>มีคนบังเบาะ</small></> : <><b>พุ่งนั่ง</b><small>เห็นเบาะว่าง</small></>}</span><kbd>A</kbd>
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
