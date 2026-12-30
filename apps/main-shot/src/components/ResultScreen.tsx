import { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { HubLink, MuteButton } from '@seat/components/Corner.tsx';
import { saveCard } from '@seat/utils/card.ts';
import { DEFAULT_NAME, SHARE, TITLES, titleFor } from '../data/gameData.ts';
import { bestShot, duoWins, groupWins } from '../game/engine.ts';
import type { StageScene } from '../scene/stage.ts';
import type { CertInfo } from '../utils/certificate.ts';
import { playMusic } from '../utils/music.ts';
import { sfx } from '../utils/sound.ts';
import { CertificateCard } from './CertificateCard.tsx';
import type { Result, Snap } from './GameBoard.tsx';

const NAME_KEY = 'mainshot:name';
async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; }
}

export function ResultScreen({ scene, result, record, onPlay }: { scene: StageScene; result: Result; record: boolean; onPlay: () => void }) {
  const { score, snaps } = result, [name, setName] = useState(() => localStorage.getItem(NAME_KEY) ?? ''), [note, setNote] = useState(''), blob = useRef<Blob | null>(null), [ready, setReady] = useState(false);
  const title = titleFor(score), shots = snaps.map(s => s.shot), duo = duoWins(shots), group = groupWins(shots);
  // ถ่ายหน้าและสุ่มเลขที่ครั้งเดียวต่อตา แก้ชื่อแล้วไม่เปลี่ยน
  const [fixed] = useState(() => { const best = snaps[shots.indexOf(bestShot(shots))]; return { photo: best.photo, caption: best.line, face: scene.face(title.mood), line: title.lines[Math.floor(Math.random() * title.lines.length)] }; });
  const shown = name.trim() || DEFAULT_NAME, info = useMemo<CertInfo>(() => ({ ...fixed, name: shown, title: title.name, stamp: title.stamp, score, record, duo, group }), [fixed, shown, title, score, record, duo, group]);
  const got = useCallback((b: Blob) => { blob.current = b; setReady(true); }, []); 
  // แต้มถึงฉายาครึ่งบนนับว่าชนะ ได้เพลงแฮปปี้ ไม่ถึงได้เพลงเศร้า
  useEffect(() => { const won = score >= TITLES[1]!.min; if (won) sfx.win(); else sfx.lose(); void playMusic(won ? 'win' : 'sad', won ? 1 : 2); }, [score]);
  const tell = (t: string) => { setNote(t); setTimeout(() => setNote(n => (n === t ? '' : n)), 2200); };
  return (
    <div className="end cert-end">
      <MuteButton className="float-mute right" />
      <CertificateCard info={info} onReady={got} />
      <div className="cert-side">
        <label className="cert-name">ชื่อบนใบประกาศ<input value={name} maxLength={24} placeholder={DEFAULT_NAME} onChange={e => { setName(e.target.value); localStorage.setItem(NAME_KEY, e.target.value); }} /></label>
        <button type="button" className="tag" onClick={onPlay}>แก้มืออีกที</button>
        <div className="cert-acts">
          <button type="button" className="plain" disabled={!ready} onClick={async () => tell(await saveCard(blob.current!, 'ใบประกาศสายติ่ง.png'))}>ดาวน์โหลดใบประกาศ (PNG)</button>
          <button type="button" className="plain" onClick={async () => tell((await copy(SHARE(shown, title.name, score, duo, group, location.origin + location.pathname))) ? 'คัดลอกแล้ว' : 'คัดลอกไม่ได้')}>คัดลอกผลลัพธ์ไปแชร์</button>
        </div>
        <p className="cert-note" role="status">{note}</p>
        <h2>ครบ 8 รูป</h2>
        <ul className="shots">{snaps.map((s, i) => <Thumb key={i} snap={s} n={i + 1} />)}</ul>
        <HubLink />
      </div>
    </div>
  );
}

function Thumb({ snap, n }: { snap: Snap; n: number }) {
  const [src] = useState(() => snap.photo.toDataURL('image/jpeg', 0.8));
  return <li><img src={src} alt={`รูปที่ ${n} ได้ ${snap.shot.total} แต้ม`} /><b data-score={snap.shot.total === 0 ? 0 : snap.shot.base}>+{snap.shot.total}</b><small>{snap.line}</small></li>;
}
