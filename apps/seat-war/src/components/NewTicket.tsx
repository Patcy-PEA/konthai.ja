import { STATIONS } from '../data/gameData.ts';

/** ∞: ตั๋วใบใหม่ลอยขึ้นมาให้ดูแป๊บเดียว กดทะลุได้ */
export function NewTicket({ to, left }: { to: number; left: number }) {
  return (
    <div className="new-ticket" role="status">
      <div>
        <p className="nt-head">ตั๋วใบใหม่<i className="barcode" aria-hidden="true" /></p>
        <p className="nt-body"><small>ลงที่</small><b>{STATIONS[to].name}</b><em>↑ จำชื่อนี้ไว้!</em></p>
        <p className="nt-stub"><span>สถานี <b>{STATIONS[to].code}</b></span><span>อีก <b>{left}</b> สถานี</span></p>
      </div>
    </div>
  );
}
