import { useEffect, useRef, type ComponentProps } from 'react';
import { Ticket } from './Ticket.tsx';

/** ตั๋วใบเดียวกับตอนก่อนขึ้นรถ เปิดดูระหว่างเล่นได้ตาละครั้งเดียว เกมพักให้ระหว่างดู */
export function PeekTicket({ onClose, ...ticket }: ComponentProps<typeof Ticket> & { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="peek" aria-label="ตั๋วของเรา" onClose={onClose}>
      <Ticket {...ticket} />
      <button type="button" autoFocus onClick={onClose}>จำได้แล้ว (ดูได้ครั้งเดียว)</button>
    </dialog>
  );
}
