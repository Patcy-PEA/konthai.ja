import { useEffect, useRef, useState } from 'react';
import { MASTER, SHARE, STATIONS, TITLES } from '../data/gameData.ts';
import type { TrainScene } from '../scene/train.ts';
import { drawCard, PHOTO, saveCard, shareCard } from '../utils/card.ts';
import type { Result } from './GameBoard.tsx';
import { HubLink } from './Corner.tsx';
import { PlayButton } from './PlayButton.tsx';

async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.append(t); t.select();
    const ok = document.execCommand('copy'); t.remove(); return ok;
  }
}

const STAMP: Partial<Record<Result['title'], string>> = { kicked: 'โดนไล่ลง', wrong: 'ลงผิด', missed: 'เลยป้าย' };

export function ResultScreen({ scene, result, high, record, onPlay }: { scene: TrainScene; result: Result; high: number; record: boolean; onPlay: () => void }) {
  const [card, setCard] = useState<{ blob: Blob; url: string } | null>(null), [note, setNote] = useState<{ at: number; text: string }>({ at: -1, text: '' }), title = TITLES[result.title];
  const passed = !STAMP[result.title] && result.score >= result.target, stamp = STAMP[result.title] ?? (passed ? 'ผ่านด่าน' : 'แต้มไม่ถึง');
  const big = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let url = '', gone = false; scene.setMode({ name: 'result', title: result.title });
    void drawCard({ name: title.name, line: title.line, stamp, passed, score: result.score, target: result.target, record, high, route: 'ศึกชิงเบาะรถไฟฟ้า', color: result.color, mission: result.mission, status: passed ? 'สำเร็จ!' : STAMP[result.title] ? 'พัง!' : 'เกือบรอด', ending: result.ending, comment: MASTER[result.title][Math.floor(Math.random() * MASTER[result.title].length)], photo: scene.shoot(PHOTO.w, PHOTO.h),
      rows: [['ต้นทาง', STATIONS[0].name], ['ต้องลงที่', result.dest], ['จบจริงที่', result.at], ['ลุกให้', `${result.yields} ครั้ง`], ['เตือนตัวป่วน', `${result.warns} ครั้ง`], ['โดนด่า', `${result.scolded} ครั้ง`]] })
      .then(blob => { if (gone) return; url = URL.createObjectURL(blob); setCard({ blob, url }); });
    return () => { gone = true; if (url) URL.revokeObjectURL(url); };
  // วาดครั้งเดียวตอนจบตา
  }, [scene, result]); // eslint-disable-line
  const text = SHARE(title.name, result.score, result.dest, result.yields, result.scolded, location.origin + location.pathname);
  const acts: [string, () => Promise<string>][] = [['เซฟรูป', () => saveCard(card!.blob)], ['แชร์รูป', () => shareCard(card!.blob, text)], ['ก๊อปข้อความ', async () => (await copy(text) ? 'ก๊อปแล้ว' : 'ก๊อปไม่ได้')]];
  return (
    <div className="absolute inset-0 bg-[#3a1761b3]">
      <section className="result absolute">
        {card && <button type="button" className="result-zoom" aria-label="ขยายใบสรุป" onClick={() => big.current?.showModal()}><img src={card.url} width={1080} height={1800} className="result-card" alt={`ใบเตือนผู้โดยสาร ฉายา ${title.name} คะแนน ${result.score} ${stamp}`} /><span aria-hidden="true">แตะดูใบใหญ่</span></button>}
        <div className="flex w-full gap-2">
          {acts.map(([name, fn], i) => <button key={name} type="button" disabled={!card} onClick={async () => { const t = await fn(); setNote({ at: i, text: t }); setTimeout(() => setNote(n => (n.at === i ? { at: -1, text: '' } : n)), 2200); }} className="min-h-12 flex-1 rounded-xl border-3 border-ink bg-paper px-1 leading-tight font-extrabold whitespace-nowrap active:translate-y-0.5">{note.at === i ? note.text : name}</button>)}
        </div>
      </section>
      <HubLink />
      <dialog ref={big} className="big-card" aria-label="ใบสรุปขนาดใหญ่" onClick={() => big.current?.close()}>
        {card && <img src={card.url} width={1080} height={1800} alt={`ใบเตือนผู้โดยสาร ฉายา ${title.name} คะแนน ${result.score} ${stamp}`} />}
        <button type="button" autoFocus>ปิด</button>
      </dialog>
      <PlayButton onClick={onPlay}>แก้มืออีกที</PlayButton>
    </div>
  );
}
