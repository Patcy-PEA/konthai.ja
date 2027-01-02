import { useEffect, useRef } from 'react';
import { RIDE_GUIDE } from '../data/gameData.ts';

/** อธิบายก่อนเล่น: ของที่จะเจอบนรถ บรรทัดละอย่าง ขึ้นเองครั้งแรก และเปิดซ้ำได้จากหน้าแรก */
export function RideGuide({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="help ride-guide" aria-label="บนรถจะเจออะไร" onClose={onClose}>
      <div className="help-box">
        <h2>บนรถจะเจออะไร</h2>
        <ul>
          {RIDE_GUIDE.map(([icon, what, how]) => <li key={what}><span aria-hidden="true">{icon}</span><p><b>{what}</b>{how}</p></li>)}
        </ul>
        <button type="button" autoFocus onClick={onClose}>เข้าใจแล้ว</button>
      </div>
    </dialog>
  );
}
