// ป้ายออเดอร์ลอยเหนือหัวลูกค้า (ดูอย่างเดียว) กับปุ่มของเคียงข้างล่าง ไม้สุกกับของเคียงหาออเดอร์เอง
import type { PointerEvent } from 'react';
import { asset, type Kind } from '../data/gameData.ts';
import type { Extras, Heat, Topping } from '../game/engine.ts';
import { JaewIcon, RiceIcon, SauceIcon } from './icons.tsx';
import { Skewer } from './pork.tsx';

/** กดแล้วติดทันทีที่แตะ ส่วน Enter บนคีย์บอร์ดมาทาง click ที่ detail เป็น 0 */
export const act = (fn: () => void) => ({ onPointerDown: (e: PointerEvent) => { if (e.button) return; e.preventDefault(); e.stopPropagation(); fn(); }, onClick: (e: { detail: number; stopPropagation: () => void }) => { e.stopPropagation(); if (e.detail === 0) fn(); } });

export interface CardView { id: number; doll: string; name: string; rider: boolean; need: Record<Kind, number>; got: { kind: Kind; heat: Heat }[]; want: Extras; bag: Extras; wait: number; ready: boolean }
const PIC = { rice: RiceIcon, jaew: JaewIcon, sauce: SauceIcon };
export const TOPPING: Record<Topping, string> = { rice: 'ข้าวเหนียว', jaew: 'แจ่ว', sauce: 'น้ำราด' };
const KINDS = ['rice', 'jaew', 'sauce'] as const;
function Art({ kind }: { kind: Topping }) { const Icon = PIC[kind], src = asset(kind); return src ? <img src={src} alt="" /> : <Icon />; }

export function OrderCard({ card, i, selected, plain, onServe }: { card: CardView; i: number; selected: boolean; plain: boolean; onServe: () => void }) {
  const sticks = (['lean', 'fat'] as const).flatMap(kind => { const have = card.got.filter(s => s.kind === kind); return Array.from({ length: card.need[kind] }, (_, n) => ({ kind, heat: have[n]?.heat })); });
  const wants = KINDS.filter(k => Number(card.want[k]) > 0);
  const said = [...(['lean', 'fat'] as const).filter(k => card.need[k]).map(k => `${plain ? 'หมู' : k === 'fat' ? 'หมูมัน' : 'หมูไม่มัน'} ${card.need[k]} ไม้ ได้แล้ว ${card.got.filter(s => s.kind === k).length}`), ...wants.map(k => `${TOPPING[k]}${Number(card.bag[k]) >= Number(card.want[k]) ? ' ใส่แล้ว' : ''}`)].join(' ');
  return (
    <div className="card" data-card={i} data-on={selected} data-rider={card.rider} data-ready={card.ready} role="group" aria-label={`ออเดอร์${card.name} ${said}`}>
      <b>{card.rider && '🛵 '}{card.name}{card.rider && <em>×2</em>}</b>
      <span className="card-wait"><i style={{ transform: `scaleX(${card.wait})` }} /></span>
      <span className="card-pork" data-many={sticks.length > 3}>{sticks.map((s, n) => <span key={n} data-kind={s.kind} data-got={!!s.heat}><Skewer kind={s.kind} heat={s.heat ?? 'good'} />{!plain && <small>{s.kind === 'fat' ? 'มัน' : 'เนื้อ'}</small>}</span>)}</span>
      {card.ready ? <button type="button" className="card-serve" aria-label={`เสิร์ฟ${card.name}`} {...act(onServe)}>เสิร์ฟ!</button> : wants.length > 0 && <span className="card-wants">{wants.map(k => { const want = Number(card.want[k]), have = Number(card.bag[k]); return <span key={k} data-ok={have >= want}><Art kind={k} /><small>{have >= want ? '✓' : k === 'rice' && want > 1 ? `${have}/${want}` : ''}</small></span>; })}</span>}
    </div>
  );
}

/** ปุ่มของเคียงอันใหญ่ เลขมุมปุ่ม = ยังมีกี่ออเดอร์ที่ขาดอันนี้ */
export function SideButtons({ kinds, cards, onAdd }: { kinds: Topping[]; cards: CardView[]; onAdd: (k: Topping) => void }) {
  return (
    <div className="deck-row sides">
      {kinds.map(k => { const need = cards.reduce((n, c) => n + Math.max(0, Number(c.want[k]) - Number(c.bag[k])), 0); return (
        <button key={k} type="button" data-chip={k} data-want={need > 0} aria-label={`ใส่${TOPPING[k]}${need ? ` ยังขาด ${need}` : ''}`} {...act(() => onAdd(k))}><Art kind={k} /><b>{TOPPING[k]}</b>{need > 0 && <i>{need}</i>}</button>); })}
    </div>
  );
}
