import { useEffect, useRef, useState } from 'react';
import { LEVELS, OUTFITS } from '../data/gameData.ts';
import type { StageScene } from '../scene/stage.ts';
import type { Save } from '../utils/save.ts';
import { sfx } from '../utils/sound.ts';

/** เลือกด่าน และแลกชุดด้วยแต้มสะสม */
export function LevelDialog({ scene, save, onLevel, onOutfit, onClose }: { scene: StageScene; save: Save; onLevel: (i: number) => void; onOutfit: (i: number) => void; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null); useEffect(() => { box.current?.showModal(); }, []);
  const [racks] = useState(() => scene.racksOf(OUTFITS.map(o => o.id)));
  // ชุดที่ต้องจ่ายแต้ม แตะครั้งแรกแค่ถาม แตะซ้ำถึงจะแลก
  const [ask, setAsk] = useState(-1), tap = (i: number) => { const own = save.owned.includes(i); if (!own && ask !== i) { setAsk(i); return; } setAsk(-1); if (!own) sfx.ting(); onOutfit(i); };
  return (
    <dialog ref={box} className="viewer levels" aria-label="เลือกด่าน" onClose={onClose}>
      <h2>เลือกด่าน</h2>
      {LEVELS.map((l, i) => { const locked = i > save.cleared; return (
        <button key={l.name} type="button" className="lv" disabled={locked} onClick={() => onLevel(i)}>
          <b>{l.name}{i < save.cleared ? ' ✓' : ''}</b><small>{locked ? `ผ่านด่าน${LEVELS[i - 1]!.name}ก่อน` : l.note}</small><i>{l.min} แต้มผ่าน</i>
        </button>); })}
      <h2>แลกชุด <small>แต้มสะสม {save.points}</small></h2>
      <ul>{OUTFITS.map((o, i) => { const own = save.owned.includes(i), on = save.wear === i, short = own ? 0 : Math.max(0, o.price - save.points); return (
        <li key={o.name}><button type="button" aria-pressed={on} disabled={short > 0} data-ask={ask === i} onClick={() => tap(i)}>
          <img src={racks[i]} alt="" /><b>{o.name}</b><small>{on ? 'ใส่อยู่' : own ? 'กดใส่' : short ? `ขาดอีก ${short}` : ask === i ? `แตะซ้ำ −${o.price}` : `แลก ${o.price} แต้ม`}</small>
        </button></li>); })}</ul>
      <button type="button" className="close" onClick={onClose}>ปิด</button>
    </dialog>
  );
}
