import { useEffect, useRef, useState } from 'react';
import { HubLink, MuteButton } from '@seat/components/Corner.tsx';
import { saveCard, shareCard } from '@seat/utils/card.ts';
import { COMMENTS, LEVELS, SHARE, titleFor, type Stats } from '../data/gameData.ts';
import type { StallScene } from '../scene/stall.ts';
import { CARD, drawCard } from '../utils/card.ts';
import { bgm, sfx } from '../utils/sound.ts';
import { CopyIcon, SaveIcon, ShareIcon } from './icons.tsx';

const FILE = 'บิลหมูปิ้ง.png';
async function copy(text: string) { try { await navigator.clipboard.writeText(text); return true; } catch { const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; } }
export function ResultScreen({ scene, stats, level, high, record, onPlay, onNext, onLevels }: { scene: StallScene; stats: Stats; level: number; high: number; record: boolean; onPlay: () => void; onNext: () => void; onLevels: () => void }) {
  const lv = LEVELS[level]!, last = level === LEVELS.length - 1, title = titleFor(stats), [note, setNote] = useState(''), [url, setUrl] = useState(''), blob = useRef<Blob | null>(null);
  const [info] = useState(() => { const pool = stats.blown ? COMMENTS.blown : stats.passed ? COMMENTS.pass : COMMENTS.fail; return { stats, title: title.name, line: title.line, comment: pool[Math.floor(Math.random() * pool.length)]!, level: lv.name, min: lv.min, high, record, photo: scene.photo(title.mood) }; });
  useEffect(() => { let gone = false, made = ''; void drawCard(info).then(b => { if (gone) return; blob.current = b; made = URL.createObjectURL(b); setUrl(made); }); return () => { gone = true; if (made) setTimeout(() => URL.revokeObjectURL(made), 1500); }; }, [info]);
  useEffect(() => { if (stats.passed) sfx.win(); else sfx.lose(); const t = setTimeout(() => bgm(true), 1600); return () => clearTimeout(t); }, [stats]);
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(''), 2500); return () => clearTimeout(t); }, [note]);
  const text = SHARE(stats, title.name, lv.name, location.origin + location.pathname);
  return (
    <div className="end cert-end">
      <MuteButton className="float-mute right" />
      <div className="cert-main">
        <p className="verdict chunky" data-pass={stats.passed} role="status">{stats.passed ? `ผ่านด่าน ${level + 1}!` : stats.blown ? 'ฟิวส์ขาด ไม่ผ่าน' : `ไม่ผ่าน ขาดอีก ${lv.min - stats.score} บาท`}</p>
        {url ? <img className="cert pork-card" src={url} width={CARD.w} height={CARD.h} alt={`บิลสรุป ฉายา ${title.name} ขายได้ ${stats.score} บาท ไล่ป้า ${stats.shooed} คน`} /> : <div className="cert pork-card cert-wait" />}
      </div>
      <div className="cert-side">
        <button type="button" className="tag" onClick={stats.passed && !last ? onNext : onPlay}>{!stats.passed ? 'แก้มืออีกที' : last ? 'เปิดเตาอีกรอบ' : 'ไปด่านต่อไป'}</button>
        <div className="tools pork-tools">
          <button type="button" disabled={!url} onClick={async () => setNote(await shareCard(blob.current!, text, FILE))}><ShareIcon />แชร์</button>
          <button type="button" disabled={!url} onClick={async () => setNote(await saveCard(blob.current!, FILE))}><SaveIcon />เซฟรูป</button>
          <button type="button" onClick={async () => setNote((await copy(text)) ? 'คัดลอกแล้ว' : 'คัดลอกไม่ได้')}><CopyIcon />ก๊อปผล</button>
        </div>
        <div className="pork-more">{stats.passed && !last && <button type="button" onClick={onPlay}>แก้มืออีกที</button>}<button type="button" onClick={onLevels}>เลือกด่าน</button></div>
        <p className="cert-note" role="status">{note}</p>
        <HubLink />
      </div>
    </div>
  );
}
