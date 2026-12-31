import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { CALLS, CALL_TIME, WIPE_TIME, type Drink, type HelpKind } from '../data/gameData.ts';
import { sfx } from '../utils/sound.ts';

/** มินิเกมตอนลุกไปช่วย: เช็ดชานม หรือกดแจ้งพนักงานให้ถูกเรื่อง จบแล้วเรียก onDone ครั้งเดียว */
export function HelpGame({ kind, drink, onDone }: { drink: Drink; kind: HelpKind; onDone: (ok: boolean) => void }) {
  const total = kind === 'tea' ? WIPE_TIME : CALL_TIME, [left, setLeft] = useState(total), [end, setEnd] = useState<null | boolean>(null), over = useRef(false), box = useRef<HTMLDialogElement>(null);
  const done = useRef(onDone); useEffect(() => { done.current = onDone; });
  const finish = (ok: boolean) => { if (over.current) return; over.current = true; setEnd(ok); if (ok) sfx.ting(5); else sfx.bong(); setTimeout(() => done.current(ok), 850); };
  useEffect(() => { box.current?.showModal(); }, []);
  useEffect(() => {
    // นับเฉพาะตอนเปิดแท็บอยู่
    let last = performance.now(), rest = total; const id = setInterval(() => { const now = performance.now(); if (!document.hidden) rest -= Math.min(0.25, (now - last) / 1000); last = now; if (over.current) return; setLeft(Math.max(0, rest)); if (rest <= 0) finish(false); }, 80);
    return () => clearInterval(id);
  }, [total]);
  return (
    <dialog ref={box} className="help" aria-label={kind === 'tea' ? `เช็ด${drink.name}` : 'แจ้งพนักงาน'} onCancel={e => e.preventDefault()}>
      <div className="help-box">
        <h2>{kind === 'tea' ? `เช็ด${drink.name}! ${drink.emoji}` : 'แจ้งเรื่องอะไรคะ? 📞'}</h2>
        <span className="queue-clock" data-low={left < 2}><i style={{ transform: `scaleX(${left / total})` }} /><b>{left.toFixed(1)} วิ</b></span>
        {kind === 'tea' ? <Wipe drink={drink} onClean={() => finish(true)} /> : <Call kind={kind} onPick={finish} />}
        {end !== null && <p className="chunky help-end animate-stamp" role="alert">{end ? (kind === 'tea' ? 'วิ้ง! ✨' : 'รับเรื่องแล้วค่ะ') : 'ไม่ทัน! 😭'}</p>}
      </div>
    </dialog>
  );
}

const W = 320, H = 240, R = 34;
/** ถูผ้าบนคราบ: ลบสีออกจาก canvas แล้วนับว่าเหลือเท่าไร  คีย์บอร์ดใช้ลูกศร */
function Wipe({ drink, onClean }: { drink: Drink; onClean: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null), rag = useRef<HTMLSpanElement>(null), at = useRef({ x: W / 2, y: H - 20 }), start = useRef(1), [dirt, setDirt] = useState(100), clean = useRef(onClean);
  useEffect(() => { clean.current = onClean; });
  const count = () => { const d = cv.current!.getContext('2d')!.getImageData(0, 0, W, H).data; let n = 0; for (let i = 3; i < d.length; i += 64) if (d[i] > 90) n++; return n; };
  useEffect(() => {
    const c = cv.current!.getContext('2d', { willReadFrequently: true })!; c.clearRect(0, 0, W, H); c.fillStyle = drink.color;
    const blob = (x: number, y: number, r: number) => { c.beginPath(); c.ellipse(x, y, r * 1.25, r, 0, 0, 7); c.fill(); };
    blob(W / 2, H / 2, 86); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + Math.random() * 0.4; blob(W / 2 + Math.cos(a) * (92 + Math.random() * 26), H / 2 + Math.sin(a) * (66 + Math.random() * 20), 24 + Math.random() * 16); }
    c.fillStyle = drink.bit; for (let i = 0; i < 22; i++) { c.beginPath(); c.arc(W / 2 + (Math.random() - 0.5) * 230, H / 2 + (Math.random() - 0.5) * 150, drink.pearls ? 9 : 4 + Math.random() * 4, 0, 7); c.fill(); }
    start.current = count();
  }, []);
  const rub = (x: number, y: number) => {
    const c = cv.current!.getContext('2d')!, p = at.current; c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; c.lineWidth = R * 2; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(x, y); c.stroke();
    at.current = { x, y }; if (rag.current) { rag.current.style.left = `${x / W * 100}%`; rag.current.style.top = `${y / H * 100}%`; }
    const rest = Math.round(count() / start.current * 100); setDirt(rest); if (rest <= 4) clean.current();
  };
  const point = (e: PointerEvent) => { const b = cv.current!.getBoundingClientRect(); return { x: (e.clientX - b.left) / b.width * W, y: (e.clientY - b.top) / b.height * H }; };
  useEffect(() => {
    const go: Record<string, [number, number]> = { ArrowLeft: [-28, 0], ArrowRight: [28, 0], ArrowUp: [0, -28], ArrowDown: [0, 28] };
    const key = (e: KeyboardEvent) => { const d = go[e.key]; if (!d) return; e.preventDefault(); const p = at.current; rub(Math.max(0, Math.min(W, p.x + d[0])), Math.max(0, Math.min(H, p.y + d[1]))); };
    addEventListener('keydown', key); return () => removeEventListener('keydown', key);
  }, []);
  return (
    <div className="wipe" onPointerDown={e => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); at.current = point(e); rub(at.current.x, at.current.y); }} onPointerMove={e => { if (!e.buttons) return; const p = point(e); rub(p.x, p.y); }}>
      <canvas ref={cv} width={W} height={H} /><span ref={rag} className="rag" aria-hidden="true" style={{ left: '50%', top: '90%' }} />
      <b className="dirt">{dirt > 4 ? `เหลือ ${dirt}%` : 'เกลี้ยง!'}</b>
    </div>
  );
}

function Call({ kind, onPick }: { kind: 'broken' | 'fight'; onPick: (ok: boolean) => void }) {
  const [list] = useState(() => { const mix = <T,>(a: T[]) => a.map(v => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v), other = kind === 'broken' ? CALLS.fight : CALLS.broken; return mix([CALLS[kind], other, ...mix(CALLS.silly).slice(0, 2)]); });
  const [picked, setPicked] = useState('');
  // หน้านี้เด้งขึ้นมาใต้นิ้วที่เพิ่งกดปุ่มแจ้ง พอยกนิ้วมือถือจะนับเป็นกดตัวเลือกด้วย จึงรับเฉพาะนิ้วที่เริ่มแตะบนตัวเลือกเอง (detail 0 = คีย์บอร์ด)
  const down = useRef('');
  return <div className="call">{list.map(t => <button key={t} type="button" disabled={!!picked} data-pick={picked === t} onPointerDown={() => { down.current = t; }} onClick={e => { if (e.detail !== 0 && down.current !== t) return; setPicked(t); onPick(t === CALLS[kind]); }}>{t}</button>)}</div>;
}
