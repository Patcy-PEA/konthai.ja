import { QUEUE_TIME, RUSH_SEATS } from '../data/gameData.ts';
import { gotSeat, type Side } from '../game/queue.ts';

const SIDES: [Side, string, string][] = [[-1, 'กั้นซ้าย', 'A'], [1, 'กั้นขวา', 'D']];

/** ช่วงต่อแถว: ป้ายบอกคิว เวลารถมา และปุ่มกั้นสองข้าง แตะครึ่งจอฝั่งไหนก็กั้นฝั่งนั้น */
export function QueuePad({ rank, left, hot, locked, tap }: { rank: number; left: number; hot: Side | 0; locked: boolean; tap: (side: Side) => void }) {
  const room = RUSH_SEATS - rank;
  return (
    <>
      <div className="queue-goal" data-late={!gotSeat(rank)}>
        <span>เราคิวที่ <b key={rank} className="animate-quip">{rank}</b><small>{room > 0 ? `โดนแซงได้อีก ${room} คน` : room === 0 ? 'โดนแซงอีกคนได้ยืน!' : 'กั้นต่อเพื่อศักดิ์ศรี'}</small></span>
        <span className="queue-clock" data-low={left < 3}><i style={{ transform: `scaleX(${left / QUEUE_TIME})` }} /><b>รถมาใน {left.toFixed(1)} วิ</b></span>
      </div>
      {SIDES.map(([side, label, key]) => (
        <button key={side} type="button" aria-label={label} className="queue-half group" data-side={side} onPointerDown={e => { e.preventDefault(); tap(side); }} onClick={e => { if (e.detail === 0) tap(side); }}>
          <span className="key key-block" data-hot={hot === side} aria-disabled={locked}>
            <svg viewBox="0 0 24 24" aria-hidden="true" style={{ scale: side < 0 ? '-1 1' : undefined }}><path d="M3 9h9V4l9 8-9 8v-5H3z" fill="currentColor" /></svg>
            <b>{label}</b><kbd>{key}</kbd>
          </span>
        </button>
      ))}
    </>
  );
}
