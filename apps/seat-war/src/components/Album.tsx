import { useEffect, useRef, useState } from 'react';
import { readCards } from '../utils/album.ts';
import { TicketIcon } from './SignIcon.tsx';
import { saveCard } from '../utils/card.ts';

function Album({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), [cards] = useState(readCards), [open, setOpen] = useState<string | null>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  const save = async (url: string) => { await saveCard(await (await fetch(url)).blob()); };
  return (
    <dialog ref={ref} className="album" aria-label="ตั๋วเก่าของเรา" onClose={onClose}>
      <h2>ตั๋วเก่าของเรา</h2>
      {open ? <img className="album-big" src={open} alt="ตั๋วเก่าใบที่เลือก" />
        : cards.length ? <ul>{cards.map((c, i) => <li key={i}><button type="button" onClick={() => setOpen(c)} aria-label={`เปิดตั๋วใบที่ ${i + 1}`}><img src={c} alt="" /></button></li>)}</ul>
          : <p>ยังไม่มีตั๋วเก่า เล่นจบสักตาก่อน</p>}
      <div className="album-acts">
        {open && <button type="button" onClick={() => save(open)}>เซฟ</button>}
        {open && <button type="button" onClick={() => setOpen(null)}>ดูทั้งหมด</button>}
        <button type="button" autoFocus onClick={onClose}>ปิด</button>
      </div>
    </dialog>
  );
}

export function AlbumButton({ className, icon = false }: { className: string; /** โชว์แค่รูปตั๋ว */ icon?: boolean }) {
  const [on, setOn] = useState(false);
  return (<><button type="button" className={className} aria-label="ตั๋วเก่า" onClick={() => setOn(true)}>{icon ? <TicketIcon /> : 'ตั๋วเก่า'}</button>{on && <Album onClose={() => setOn(false)} />}</>);
}
