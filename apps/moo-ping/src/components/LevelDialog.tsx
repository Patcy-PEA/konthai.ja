import { useEffect, useRef } from 'react';
import { LEVELS } from '../data/gameData.ts';
import type { Save } from '../utils/save.ts';

export function LevelDialog({ save, onLevel, onClose }: { save: Save; onLevel: (i: number) => void; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null), next = Math.min(save.cleared, LEVELS.length - 1);
  useEffect(() => { box.current?.showModal(); box.current?.querySelector<HTMLElement>('[data-next="true"]')?.focus(); }, []);
  return (
    <dialog ref={box} className="viewer levels" aria-label="เลือกด่าน" onClose={onClose}>
      <h2>เลือกด่าน</h2>
      {LEVELS.map((l, i) => { const locked = i > save.cleared; return (
        <button key={l.name} type="button" className="lv pork-lv" data-next={i === next} disabled={locked} onClick={() => onLevel(i)}>
          <b>{i + 1}. {l.name}{i < save.cleared ? ' ✓' : ''}</b><i>{l.min} บาทผ่าน</i><small>{locked ? `ผ่านด่าน ${i} ก่อน` : l.note}{save.best[i] ? ` (เคยขายได้ ${save.best[i]})` : ''}</small>
        </button>); })}
      <button type="button" className="close" onClick={onClose}>ปิด</button>
    </dialog>
  );
}
