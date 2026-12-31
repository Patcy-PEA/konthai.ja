import { useEffect, useRef, useState } from 'react';
import { TUTORIAL } from '../data/gameData.ts';
import { DoorIcon, ExitIcon, SeatIcon, SignGlyph } from './SignIcon.tsx';

const ICONS = { door: <DoorIcon />, seat: <SeatIcon />, heart: <SignGlyph help />, exit: <ExitIcon /> };

/** วิธีเล่นทีละหน้า กดข้ามได้ทุกหน้า */
export function HowTo({ done, onDone }: { done: string; onDone: () => void }) {
  const ref = useRef<HTMLDialogElement>(null), [page, setPage] = useState(0), { icon, title, lines } = TUTORIAL[page], last = page === TUTORIAL.length - 1;
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="peek" aria-label="วิธีเล่น" onCancel={e => { e.preventDefault(); onDone(); }}>
      <div className="tutorial">
        <p className="step">{page + 1} / {TUTORIAL.length}</p>
        <i className={`how-${icon}`}>{ICONS[icon]}</i>
        <h2>{title}</h2>
        <ul>{lines.map(l => <li key={l}>{l}</li>)}</ul>
      </div>
      <div className="tutorial-nav">
        <button type="button" onClick={page ? () => setPage(page - 1) : onDone}>{page ? 'ย้อน' : 'ข้าม'}</button>
        <button type="button" autoFocus className="go" onClick={last ? onDone : () => setPage(page + 1)}>{last ? done : 'ต่อไป'}</button>
      </div>
    </dialog>
  );
}
