import { useState } from 'react';
import { EXIT_WINDOW, POINTS, REASONS, ENDLESS_STEPS, TICKET_COLOR, TICKET_STEPS, type Story } from '../data/gameData.ts';

/** ตั๋วก่อนขึ้นรถ: เรื่องของตานี้ + สถานีปลายทาง */
const KEYS = Object.keys(POINTS) as (keyof typeof POINTS)[], GAIN = KEYS.filter(k => POINTS[k].score > 0), LOSE = KEYS.filter(k => POINTS[k].score < 0 && k !== 'overshoot' && k !== 'wrongStop');

export function Ticket({ story, from, dest, arrive, target, car, level, endless }: { endless?: boolean; level: number; car: number; story: Story; from: string; dest: string; arrive: string; target: number }) {
  const [back, setBack] = useState(false);
  return (
    <section data-inset="bottom" className="ticket absolute bottom-[calc(max(26px,env(safe-area-inset-bottom))+88px)] left-1/2 w-[min(90vw,430px)] -translate-x-1/2 animate-quip">
      <div className="ticket-top bg-paper">
        <header className="flex items-center justify-between gap-3 px-5 py-2 text-white" style={{ background: TICKET_COLOR[story.kind] }}>
          <div><p className="text-sm leading-tight">ตั๋วเที่ยวเดียว ห้ามหลับเลย</p><h2 className="text-2xl leading-tight font-extrabold">{endless ? 'นั่งยาว ∞' : story.title}</h2></div>
          <span className="barcode h-11 w-20 flex-none rounded-sm" aria-hidden="true" />
        </header>
        <div className="px-5 pt-2.5 pb-4">
          <p className="flex justify-between leading-snug"><b className="font-extrabold">{endless ? 'โหมด ∞' : `ด่าน ${level}`}</b><span>ตู้ {car}</span><span>ที่นั่ง <b className="font-extrabold">แย่งเอาเอง</b></span></p>
          <dl className="mt-2 grid grid-cols-[auto_1fr] items-baseline gap-x-3 leading-tight">
            <dt>จาก</dt><dd className="m-0 text-lg font-extrabold">{from}</dd>
            <dt>ลงที่</dt><dd data-circle={!endless && level === 1} className="dest m-0 my-0.5 justify-self-start rounded-lg bg-gold px-2.5 pt-1 text-[clamp(1.6rem,7.500vw,1.95rem)] leading-snug font-extrabold whitespace-nowrap text-ink">{dest}</dd>
          </dl>
          {endless ? null : level === 1 ? (
            // ด่านแรก: คนอ่านตั๋วแล้วลืมว่าลงไหน เลยวงชื่อสถานีแล้วโยงลูกศรมาบอกตรงนั้นเลย
            <div className="remember">
              <svg viewBox="0 0 48 40" aria-hidden="true"><path d="M44 36C24 36 12 26 12 6M4 14l8-10 9 9" /></svg>
              <p><b>จำชื่อนี้ไว้!</b>ต้องลงสถานีนี้</p>
            </div>
          ) : (
            <div className="mt-2 grid grid-cols-3 divide-x-3 divide-dashed divide-ink/25 text-center leading-tight">
              {[['ออก', story.clock], ['ถึงราว', arrive], ['รถจอดแค่', `${EXIT_WINDOW} วิ`]].map(([k, v]) => <p key={k}><small className="block text-sm">{k}</small><b className="text-xl font-extrabold tabular-nums">{v}</b></p>)}
            </div>
          )}
        </div>
      </div>
      <div className="ticket-stub max-h-[33dvh] overflow-y-auto bg-paper">
      {back ? (
        <div className="grid grid-cols-2 gap-x-4 px-4 py-2.5 text-[0.95rem] leading-tight">
          {[GAIN, LOSE].map((keys, i) => (
            <dl key={i} className="m-0">
              <dt className={`mb-1 text-lg font-extrabold ${i ? 'text-red' : 'text-violet'}`}>{i ? 'เสียแต้ม' : 'ได้แต้ม'}</dt>
              {keys.map(k => <dd key={k} className="m-0 border-t-2 border-ink/10 py-1"><span className="flex justify-between gap-1">{REASONS[k]}<b className={`font-extrabold ${i ? 'text-red' : ''}`}>{i ? '−' : '+'}{Math.abs(POINTS[k].score)}</b></span>{POINTS[k].karma !== 0 && <small className="text-[13px]">Karma {POINTS[k].karma > 0 ? '+' : '−'}{Math.abs(POINTS[k].karma)}</small>}</dd>)}
            </dl>
          ))}
        </div>
      ) : (
        <>
          <p className="px-5 pt-3 text-center text-lg leading-snug">{endless ? 'สถิติ ∞' : 'ต้องได้'} <b className="text-2xl font-extrabold" style={{ color: TICKET_COLOR[story.kind] }}>{target.toLocaleString()}</b> แต้ม</p>
          <ol className="m-0 mx-auto w-max max-w-full list-none px-4 pt-1 pb-2 text-[0.95rem] leading-snug">
            {(endless ? ENDLESS_STEPS : TICKET_STEPS(dest, level)).map((s, i) => <li key={s} className="flex items-baseline gap-2"><b className="grid size-5 flex-none place-content-center rounded-full bg-ink text-xs font-extrabold text-white">{i + 1}</b>{s}</li>)}
          </ol>
        </>
      )}
      <button type="button" onClick={() => setBack(!back)} className="sticky bottom-0 min-h-11 w-full border-t-4 border-ink bg-gold font-extrabold">{back ? 'กลับไปดูตั๋ว' : 'พลิกดูตารางแต้ม'}</button>
      </div>
    </section>
  );
}
