import { useEffect, useRef } from 'react';
import { TICKET_COLOR, type Story } from '../data/gameData.ts';

/** ตั๋วย่อ เปิดดูระหว่างเล่นได้ตาละครั้งเดียว เกมพักให้ระหว่างดู */
export function PeekTicket({ story, dest, arrive, target, onClose }: { story: Story; dest: string; arrive: string; target: number; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="pause" aria-label="ตั๋วของเรา" onClose={onClose}>
      <div className="peek">
        <h2 style={{ background: TICKET_COLOR[story.kind] }}>{story.title}</h2>
        <p>ลงที่<b>{dest}</b>ถึงราว {arrive} น. ต้องได้ {target.toLocaleString()} แต้ม</p>
        <small>จำให้ดี ดูได้ครั้งเดียว</small>
        <button type="button" autoFocus onClick={onClose}>จำได้แล้ว</button>
      </div>
    </dialog>
  );
}
