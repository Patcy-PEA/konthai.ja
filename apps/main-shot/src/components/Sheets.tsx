import { useEffect, useRef, useState, type ReactNode } from 'react';
import { OUTFITS, RULES } from '../data/gameData.ts';
import type { StageScene } from '../scene/stage.ts';
import type { Save } from '../utils/save.ts';
import { sfx } from '../utils/sound.ts';
import { NAME_MAX, getNames, setNames } from '../utils/names.ts';

/** หน้าเต็มจอพื้นเข้ม แบบเดียวกับหน้ากติกาของเกมป้ายเหลือง */
function Sheet({ title, fit = false, onClose, action, children }: { title: string; /** ทุกอย่างพอดีจอเดียว ไม่ต้องเลื่อน */ fit?: boolean; onClose: () => void; action?: ReactNode; children: ReactNode }) {
  const box = useRef<HTMLDialogElement>(null); useEffect(() => { box.current?.showModal(); }, []);
  return (
    <dialog ref={box} className={fit ? 'sheet sheet-fit' : 'sheet'} aria-label={title} onClose={onClose}>
      <h2>{title}</h2>
      {children}
      <div className="sheet-acts"><button type="button" onClick={onClose}>กลับ</button>{action}</div>
    </dialog>
  );
}

export function Rules({ onClose, onPlay }: { onClose: () => void; onPlay: () => void }) {
  return (
    <Sheet title="กติกาสายติ่ง" onClose={onClose} action={<button type="button" className="yes go-btn" onClick={onPlay}>เข้าใจแล้ว เข้างาน</button>}>
      <ul className="rules">{RULES.map(([icon, head, text]) => <li key={head}><i aria-hidden="true">{icon}</i><div><b>{head}</b>{text}</div></li>)}</ul>
    </Sheet>
  );
}

/** ตั้งชื่อเมนกับชื่อวงเอง เว้นว่างคือใช้ชื่อเดิม จำไว้ในเครื่องนี้ */
export function Rename({ scene, onClose }: { scene: StageScene; onClose: () => void }) {
  const [n, setN] = useState(getNames), save = () => { setNames(n); scene.writeNames(); sfx.ting(); onClose(); };
  const field = (label: string, value: string, set: (v: string) => void) => <label key={label}>{label}<input value={value} maxLength={NAME_MAX} onChange={e => set(e.target.value)} /></label>;
  const at = (list: string[], i: number, v: string) => list.map((x, k) => (k === i ? v : x));
  return (
    <Sheet title="ตั้งชื่อเมน" onClose={onClose} action={<button type="button" className="yes go-btn" onClick={save}>บันทึก</button>}>
      <div className="rename">
        {n.duo.map((v, i) => field(`เมนคู่ คนที่ ${i + 1}`, v, x => setN({ ...n, duo: at(n.duo, i, x) })))}
        {field('ชื่อวง', n.group, x => setN({ ...n, group: x }))}
        {n.band.map((v, i) => field(`สมาชิกวง คนที่ ${i + 1}`, v, x => setN({ ...n, band: at(n.band, i, x) })))}
      </div>
    </Sheet>
  );
}

/** แลกชุดด้วยแต้มสะสม */
export function Wardrobe({ scene, save, onOutfit, onClose }: { scene: StageScene; save: Save; onOutfit: (i: number) => void; onClose: () => void }) {
  const [racks] = useState(() => scene.racksOf(OUTFITS.map(o => o.id)));
  // ชุดที่ต้องจ่ายแต้ม แตะครั้งแรกแค่ถาม แตะซ้ำถึงจะแลก
  const [ask, setAsk] = useState(-1), tap = (i: number) => { const own = save.owned.includes(i); if (!own && ask !== i) { setAsk(i); return; } setAsk(-1); if (!own) sfx.ting(); onOutfit(i); };
  return (
    <Sheet title="แต่งตัว" fit onClose={onClose}>
      <p className="points">แต้มสะสม <b>{save.points}</b> · เล่นจบเกมได้แต้มเพิ่ม</p>
      {/* เรียงถูกไปแพงเฉพาะตอนโชว์ ลำดับในข้อมูลห้ามสลับ เครื่องผู้เล่นจำชุดเป็นเลขลำดับ */}
      <ul className="racks">{OUTFITS.map((o, i) => ({ o, i })).sort((a, b) => a.o.price - b.o.price).map(({ o, i }) => { const own = save.owned.includes(i), on = save.wear === i, short = own ? 0 : Math.max(0, o.price - save.points); return (
        <li key={o.name}><button type="button" aria-pressed={on} disabled={short > 0} data-ask={ask === i} onClick={() => tap(i)}>
          <img src={racks[i]} alt="" /><b>{o.name}</b><small>{on ? 'ใส่อยู่' : own ? 'กดใส่' : short ? `ขาดอีก ${short}` : ask === i ? `แตะซ้ำ −${o.price}` : `แลก ${o.price} แต้ม`}</small>
        </button></li>); })}</ul>
    </Sheet>
  );
}
