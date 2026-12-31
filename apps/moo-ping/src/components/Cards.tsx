// การ์ดออเดอร์: แตะการ์ดเพื่อเลือก ชิปของเพิ่มกดล่วงหน้าได้ตลอด
import type { PointerEvent, ReactNode } from 'react';
import { asset, type Kind } from '../data/gameData.ts';
import type { Extras, Heat, Topping } from '../game/engine.ts';
import { JaewIcon, RiceIcon, SauceIcon } from './icons.tsx';
import { Skewer } from './pork.tsx';

/** กดแล้วติดทันทีที่แตะ ส่วน Enter บนคีย์บอร์ดมาทาง click ที่ detail เป็น 0 */
export const act = (fn: () => void) => ({ onPointerDown: (e: PointerEvent) => { if (e.button) return; e.preventDefault(); e.stopPropagation(); fn(); }, onClick: (e: { detail: number; stopPropagation: () => void }) => { e.stopPropagation(); if (e.detail === 0) fn(); } });

export interface CardView { id: number; name: string; rider: boolean; need: Record<Kind, number>; got: { kind: Kind; heat: Heat }[]; want: Extras; bag: Extras; wait: number; sendable: boolean }
const PIC: Record<Topping, () => ReactNode> = { rice: RiceIcon, jaew: JaewIcon, sauce: SauceIcon };
export const TOPPING: Record<Topping, string> = { rice: 'ข้าวเหนียว', jaew: 'แจ่ว', sauce: 'น้ำราด' };

export function OrderCard({ card, i, selected, plain, chips, onSelect, onChip, onSend }: { card: CardView; i: number; selected: boolean; plain: boolean; chips: Topping[]; onSelect: () => void; onChip: (k: Topping) => void; onSend: () => void }) {
  const sticks = (['lean', 'fat'] as const).flatMap(kind => { const have = card.got.filter(s => s.kind === kind); return Array.from({ length: card.need[kind] }, (_, n) => ({ kind, heat: have[n]?.heat })); });
  return (
    <div className="card" data-card={i} data-on={selected} data-rider={card.rider} onPointerDown={e => { if (!e.button) onSelect(); /* จอแคบ ชิปของการ์ดที่ไม่ได้เลือกแตะแล้วเป็นการเลือกการ์ด */ }}>
      <button type="button" className="card-top" aria-pressed={selected} aria-label={`เลือกออเดอร์${card.name} ${(['lean', 'fat'] as const).filter(k => card.need[k]).map(k => `${plain ? 'หมู' : k === 'fat' ? 'หมูมัน' : 'หมูไม่มัน'} ${card.need[k]} ไม้ ได้แล้ว ${card.got.filter(s => s.kind === k).length}`).join(' ')}`} {...act(onSelect)}>
        <b>{card.rider && '🛵 '}{card.name}{card.rider && <em>×2</em>}</b>
        <span className="card-wait"><i style={{ transform: `scaleX(${card.wait})` }} /></span>
        <span className="card-pork" data-many={sticks.length > 3}>{sticks.map((s, n) => <span key={n} data-kind={s.kind} data-got={!!s.heat} aria-label={`${plain ? 'หมู' : s.kind === 'fat' ? 'หมูมัน' : 'ไม่มัน'}${s.heat ? ' ได้แล้ว' : ''}`}><Skewer kind={s.kind} heat={s.heat ?? 'good'} />{!plain && <small>{s.kind === 'fat' ? 'มัน' : 'เนื้อ'}</small>}</span>)}</span>
      </button>
      <div className="card-chips">
        {chips.map(k => { const want = Number(card.want[k]), have = Number(card.bag[k]), Icon = PIC[k], src = asset(k); return (
          <button key={k} type="button" data-chip={k} data-want={want > 0} data-ok={want > 0 && have === want} data-over={have > want} aria-pressed={have > 0} aria-label={`${TOPPING[k]} ต้องการ ${want} ใส่แล้ว ${have}`} {...act(() => onChip(k))}>
            {src ? <img src={src} alt="" /> : <Icon />}{k === 'rice' ? <small>{have}/{want}</small> : <small>{have ? '✓' : want ? 'เอา' : '-'}</small>}
          </button>); })}
      </div>
      {card.sendable && <button type="button" className="card-send" {...act(onSend)}>ส่งเลย</button>}
    </div>
  );
}
