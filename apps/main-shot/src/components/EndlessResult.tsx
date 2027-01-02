import { useEffect, useState } from 'react';
import { MuteButton } from '@seat/components/Corner.tsx';
import { saveCard, shareCard } from '@seat/utils/card.ts';
import { CARD_POINTS, endlessTitle } from '../data/gameData.ts';
import { bestShot } from '../game/engine.ts';
import { playMusic } from '../utils/music.ts';
import { sfx } from '../utils/sound.ts';
import type { Result } from './GameBoard.tsx';

/** จบโหมด ∞: จำนวนรูปที่รอดมาได้ ฉายา รูปเด็ด และแต้มชุด */
export function EndlessResult({ result, best, record, points, onPlay, onHome }: { result: Result; best: number; record: boolean; points: number; onPlay: () => void; onHome: () => void }) {
  const [top] = useState(() => result.snaps[result.snaps.map(s => s.shot).indexOf(bestShot(result.snaps.map(s => s.shot)))]!), [src] = useState(() => top.photo.toDataURL('image/jpeg', 0.9)), [note, setNote] = useState('');
  const title = endlessTitle(result.rounds), got = result.score + result.cards * CARD_POINTS, text = `เบียดป้าโหมด ∞ ถ่ายได้ ${result.rounds} รูป ฉายา "${title}" ${location.origin + location.pathname}`;
  useEffect(() => { if (record) sfx.win(); else sfx.lose(); void playMusic(record ? 'win' : 'sad', 1); }, [record]);
  const out = (fn: typeof saveCard | typeof shareCard) => top.photo.toBlob(async b => { if (b) setNote(await (fn === shareCard ? shareCard(b, text, 'รูปคู่เมน.png') : saveCard(b, 'รูปคู่เมน.png'))); }, 'image/png');
  return (
    <div className="end endless-end">
      <MuteButton className="float-mute right" />
      <p className="verdict chunky" data-pass={record} role="status">{record ? 'สถิติใหม่!' : 'หัวใจหมดแล้ว'}</p>
      <p className="endless-count"><b>{result.rounds}</b> รูป<small>สถิติสูงสุด {best} รูป</small></p>
      <p className="endless-title">{title}</p>
      <img src={src} alt="รูปที่ได้แต้มสูงสุด" />
      <p className="endless-score">ได้ {result.score} แต้ม · โฟโต้การ์ด {result.cards} ใบ · แต้มแต่งตัว +{got} รวมมี {points}</p>
      <button type="button" className="go-btn" onClick={onPlay}>เล่นอีกครั้ง</button>
      <div><button type="button" onClick={() => out(shareCard)}>แชร์</button><button type="button" onClick={() => out(saveCard)}>เซฟรูป</button><button type="button" onClick={onHome}>หน้าหลัก</button></div>
      <p role="status">{note}</p>
    </div>
  );
}
