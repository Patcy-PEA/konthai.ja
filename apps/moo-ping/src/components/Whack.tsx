// มินิเกมคั่นด่าน: ตบตะหลิวไล่ป้า 10 วินาที ใช้หน้าตัวละครเดียวกับในฉาก
import { useEffect, useRef, useState } from 'react';
import { createWhack, WHACK } from '../game/whack.ts';
import type { StallScene } from '../scene/stall.ts';
import { sfx } from '../utils/sound.ts';
import { act } from './Cards.tsx';

export function Whack({ scene, paused, onDone }: { scene: StallScene; paused: boolean; onDone: (bonus: number) => void }) {
  const [game] = useState(() => createWhack()), [faces] = useState(() => scene.portraits([...WHACK.aunts, ...WHACK.customers])), [, redraw] = useState(0), held = useRef(paused);
  useEffect(() => { held.current = paused; }, [paused]);
  useEffect(() => {
    let raf = 0, last = 0;
    const step = (now: number) => { const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; if (!held.current) game.tick(dt); redraw(now); if (!game.done) raf = requestAnimationFrame(step); else sfx.win(); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [game]);
  const hit = (i: number) => { const who = game.hit(i); if (who === 'aunt') sfx.smack(); else if (who) sfx.bong(); else sfx.whiff(); redraw(performance.now()); };
  return (
    <div className="whack" role="dialog" aria-label="ตบตะหลิวไล่ป้า">
      <h2>ตบตะหลิวไล่ป้า!</h2>
      <p className="whack-how">แตะป้าให้ทัน +{WHACK.pay}฿ · อย่าโดนลูกค้า −{WHACK.cost}฿</p>
      <p className="whack-score" aria-live="polite"><b>{Math.ceil(game.left)}</b> วินาที · โบนัส <b>{game.bonus()}฿</b></p>
      <div className="whack-grid">
        {game.cells.map((c, i) => (
          <button key={i} type="button" className="hole" disabled={game.done} aria-label={c ? (c.aunt ? 'ป้าแซงคิว ตบเลย' : 'ลูกค้า อย่าตบ') : `ช่อง ${i + 1} ว่าง`} {...act(() => hit(i))}>
            {c && <img key={c.id} src={faces[c.doll]} alt="" data-hit={c.hit} data-aunt={c.aunt} />}
            {c?.hit && <em data-aunt={c.aunt}>{c.aunt ? `เพียะ! +${WHACK.pay}` : `−${WHACK.cost}`}</em>}
          </button>))}
      </div>
      {game.done && <div className="whack-end"><p>ตบป้าได้ {game.hits} ที{game.wrong > 0 && ` · โดนลูกค้า ${game.wrong} ที`}</p><button type="button" autoFocus className="chunk-btn" onClick={() => onDone(game.bonus())}>รับ {game.bonus()}฿ ไปต่อ</button></div>}
    </div>
  );
}
