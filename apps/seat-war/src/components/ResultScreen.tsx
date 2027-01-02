import { useEffect, useState } from 'react';
import { MASTER, MAX_LEVEL, SHARE, STATIONS, TITLES } from '../data/gameData.ts';
import { cleared } from '../game/engine.ts';
import type { TrainScene } from '../scene/train.ts';
import { drawCard, PHOTO, saveCard, shareCard } from '../utils/card.ts';
import type { Result } from './GameBoard.tsx';
import { keepCard } from '../utils/album.ts';
import { AlbumButton } from './Album.tsx';
import { HubLink } from './Corner.tsx';

async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.append(t); t.select();
    const ok = document.execCommand('copy'); t.remove(); return ok;
  }
}

const STAMP: Partial<Record<Result['title'], string>> = { kicked: 'โดนไล่ลง', wrong: 'ลงผิด', missed: 'เลยป้าย' };

export function ResultScreen({ scene, result, high, record, onPlay, onHome, onEndless }: { onHome: () => void; onEndless: () => void; scene: TrainScene; result: Result; high: number; record: boolean; onPlay: () => void }) {
  const [card, setCard] = useState<{ blob: Blob; url: string } | null>(null), [note, setNote] = useState<{ at: number; text: string }>({ at: -1, text: '' }), title = TITLES[result.title];
  const inf = result.stops !== undefined, passed = inf ? result.title !== 'kicked' : cleared(result.title, result.score, result.target), stamp = STAMP[result.title] ?? (inf ? `∞ ${result.stops} ป้าย` : passed ? 'ผ่านด่าน' : 'แต้มไม่ถึง');
  useEffect(() => {
    let url = '', gone = false; scene.setMode({ name: 'result', title: result.title });
    void drawCard({ name: title.name, line: title.line, stamp, passed, score: result.score, target: result.target, record, high, route: 'ศึกชิงเบาะรถไฟฟ้า', color: result.color, mission: result.mission, status: passed ? 'สำเร็จ!' : STAMP[result.title] ? 'พัง!' : 'เกือบรอด', ending: result.ending, comment: MASTER[result.title][Math.floor(Math.random() * MASTER[result.title].length)], photo: scene.shoot(PHOTO.w, PHOTO.h),
      rows: [inf ? ['โหมด', `∞ ลงถูก ${result.tickets} ใบ`] : ['ด่าน', `${result.level} จาก ${STATIONS[0].name}`], ['ต้องลงที่', result.dest], ['จบจริงที่', result.at], ['ลุกให้', `${result.yields} ครั้ง`], ['เตือนตัวป่วน', `${result.warns} ครั้ง`], ['โดนด่า', `${result.scolded} ครั้ง`]] })
      .then(blob => { if (gone) return; url = URL.createObjectURL(blob); setCard({ blob, url }); void keepCard(blob).catch(() => {}); });
    return () => { gone = true; if (url) URL.revokeObjectURL(url); };
  // วาดครั้งเดียวตอนจบตา
  }, [scene, result]); // eslint-disable-line
  const text = SHARE(title.name, result.score, result.dest, result.yields, result.scolded, location.origin + location.pathname);
  const acts: [string, () => Promise<string>][] = [['แชร์', () => shareCard(card!.blob, text)], ['เซฟ', () => saveCard(card!.blob)], ['ก๊อปข้อความ', async () => (await copy(text) ? 'ก๊อปแล้ว' : 'ก๊อปไม่ได้')]];
  // จัดหน้าต่างแบบเดียวกับจอจบกะของเกมป้ายเหลือง
  return (
    <div className="end">
      {card ? <img src={card.url} width={1080} height={1800} className="result-card" alt={`ใบเตือนผู้โดยสาร ฉายา ${title.name} คะแนน ${result.score} ${stamp}`} /> : <div className="flex-1" />}
      <div className="acts">
        {!inf && passed && result.level >= MAX_LEVEL ? <button type="button" autoFocus className="tag" onClick={onEndless}>ปลดล็อก ∞ เล่นเลย</button>
          : <button type="button" autoFocus className="tag" onClick={onPlay}>{inf ? 'เล่น ∞ อีกรอบ' : !passed ? 'แก้มืออีกที' : `ไปด่าน ${result.level + 1}`}</button>}
        <button type="button" className="plain" onClick={onHome}>เปลี่ยนโหมด</button>
        <hr />
        {acts.map(([name, fn], i) => <button key={name} type="button" className="plain" disabled={!card} onClick={async () => { const t = await fn(); setNote({ at: i, text: t }); setTimeout(() => setNote(n => (n.at === i ? { at: -1, text: '' } : n)), 2200); }}>{note.at === i ? note.text : name}</button>)}
      </div>
      <HubLink />
      <AlbumButton className="hub old-tickets" icon />
    </div>
  );
}
