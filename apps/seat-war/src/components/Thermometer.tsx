import { RUSH_SEATS, RUSH_TAPS } from '../data/gameData.ts';
import { gotSeat, rankFor, tapsFor } from '../game/rush.ts';

/** ปรอทวัดแรงเบียด: กดหนึ่งทีขึ้นหนึ่งขีด ขีดบนบอกว่ากดเท่านี้ได้เข้าเป็นคนที่เท่าไร */
export function Thermometer({ taps }: { taps: number }) {
  const rank = rankFor(taps), top = (n: number) => ({ bottom: `${n / RUSH_TAPS * 100}%` });
  return (
    <span className="thermo" data-pass={gotSeat(rank)} role="meter" aria-label="จำนวนครั้งที่กด" aria-valuenow={taps} aria-valuemin={0} aria-valuemax={RUSH_TAPS}>
      <span className="thermo-tube"><i style={{ transform: `scaleY(${taps / RUSH_TAPS})` }} /></span>
      <span className="thermo-scale">
        {Array.from({ length: RUSH_SEATS }, (_, i) => i + 1).map(r => <small key={r} style={top(tapsFor(r))} data-on={taps >= tapsFor(r)}><b>ที่ {r}</b> {tapsFor(r)}</small>)}
        <em style={top(Math.min(taps, tapsFor(RUSH_SEATS) - 5))} hidden={gotSeat(rank)}>ที่ {rank}</em>
      </span>
      <b className="thermo-bulb">{taps}</b>
    </span>
  );
}
