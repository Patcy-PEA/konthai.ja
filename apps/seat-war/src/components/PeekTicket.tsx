import { useEffect, useRef, type ComponentProps } from 'react';
import { Ticket } from './Ticket.tsx';

/** ตั๋วใบเดียวกับตอนก่อนขึ้นรถ เปิดดูระหว่างเล่นได้จำกัดครั้ง เกมพักให้ระหว่างดู */
export function PeekTicket({ onClose, left, ...ticket }: ComponentProps<typeof Ticket> & { onClose: () => void; /** ดูได้อีกกี่ครั้ง */ left: number }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="peek" aria-label="ตั๋วของเรา" onClose={onClose}>
      <Ticket {...ticket} />
      <button type="button" autoFocus onClick={onClose}>{left ? `จำได้แล้ว (ดูได้อีก ${left} ครั้ง)` : 'จำได้แล้ว (ครั้งสุดท้าย)'}</button>
    </dialog>
  );
}
