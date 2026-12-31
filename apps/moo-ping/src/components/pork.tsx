// ภาพไม้หมูกับถาดหมูดิบ มีรูปในช่อง ASSETS ก็ใช้รูปแทนของวาด
import { asset, type Kind } from '../data/gameData.ts';
import type { Heat } from '../game/engine.ts';
import { stickUrl } from '../utils/porkArt.ts';

export function Skewer({ kind, heat = 'raw', seed = 0, className }: { kind: Kind; heat?: Heat; seed?: number; className?: string }) {
  return <img className={className} src={asset(heat === 'raw' ? (kind === 'fat' ? 'trayFat' : 'trayLean') : heat === 'burnt' ? 'porkBurnt' : 'porkGood') || stickUrl(kind, heat, seed)} alt="" draggable={false} />;
}

export const TRAY_TEXT: Record<Kind | 'plain', { name: string; hint: string }> = {
  plain: { name: 'หมูปิ้งหมักนมสด', hint: 'แตะถาด = วางลงเตา' }, lean: { name: 'หมูไม่มัน', hint: 'สุกช้า ทองนาน' }, fat: { name: 'หมูมัน', hint: 'สุกไว ไหม้ง่าย' },
};
/** ถาดสแตนเลสใส่หมูดิบเรียงกันเป็นตับ แตะแล้วไม้หนึ่งบินขึ้นเตา */
export function MeatTray({ kind, plain, picked, count, hotkey, onPick }: { kind: Kind; plain: boolean; picked: boolean; count: number; hotkey: string; onPick: (from: HTMLElement) => void }) {
  const text = TRAY_TEXT[plain ? 'plain' : kind];
  return (
    <button type="button" className="meat" data-kind={plain ? 'plain' : kind} data-picked={picked} aria-label={`${text.name} ${text.hint}`} onPointerDown={e => { if (e.button) return; e.preventDefault(); onPick(e.currentTarget); }} onClick={e => { if (e.detail === 0) onPick(e.currentTarget); }}>
      <span className="meat-pile" aria-hidden="true">{Array.from({ length: count }, (_, i) => <Skewer key={i} kind={kind} seed={i} />)}</span>
      <span className="meat-tag"><b>{text.name}</b><small>{text.hint}</small></span>
      <kbd>{hotkey}</kbd>
    </button>
  );
}
