import { useCallback, useMemo, useRef, useState, useEffect } from 'react';
import { HubLink, MuteButton } from '@seat/components/Corner.tsx';
import { saveCard, shareCard } from '@seat/utils/card.ts';
import { DEFAULT_NAME, LEVELS, isAlive, SHARE, titleFor } from '../data/gameData.ts';
import { bestShot, duoWins, groupWins } from '../game/engine.ts';
import type { StageScene } from '../scene/stage.ts';
import type { CertInfo } from '../utils/certificate.ts';
import { playMusic } from '../utils/music.ts';
import { sfx } from '../utils/sound.ts';
import { FrameWall } from './BonusClip.tsx';
import { memberNames } from '../utils/names.ts';
import { CertificateCard } from './CertificateCard.tsx';
import { CopyIcon, HangerIcon, PhotosIcon, SaveIcon, ShareIcon } from './icons.tsx';
import type { Result, Snap } from './GameBoard.tsx';

const NAME_KEY = 'mainshot:name';
async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok; }
}

export function ResultScreen({ scene, result, level, oshi, points, record, framed, onPlay, onNext, onHome }: { scene: StageScene; result: Result; level: number; oshi: number; points: number; record: boolean; /** รูปคู่เมนจากคลิปโบนัส */ framed?: HTMLCanvasElement[]; onPlay: () => void; onNext: () => void; onHome: () => void }) {
  const { score, snaps } = result, [name, setName] = useState(() => localStorage.getItem(NAME_KEY) ?? ''), [note, setNote] = useState(''), blob = useRef<Blob | null>(null), [ready, setReady] = useState(false), [view, setView] = useState<number | null>(null), [wall, setWall] = useState(false), [thumbs] = useState(() => framed?.map(p => p.toDataURL('image/jpeg', 0.8)));
  const title = titleFor(score), shots = snaps.map(s => s.shot), duo = duoWins(shots), group = groupWins(shots);
  const alive = isAlive(level, shots.map(s => s.total)), lv = LEVELS[level]!, cleared = alive && score >= lv.min;
  // ถ่ายหน้าและสุ่มเลขที่ครั้งเดียวต่อตา แก้ชื่อแล้วไม่เปลี่ยน
  const [fixed] = useState(() => { const best = snaps[shots.indexOf(bestShot(shots))]; return { photo: best.photo, caption: best.line, face: scene.face(title.mood), line: title.lines[Math.floor(Math.random() * title.lines.length)] }; });
  const shown = name.trim() || DEFAULT_NAME, info = useMemo<CertInfo>(() => ({ ...fixed, idol: memberNames(level)[oshi]!, name: shown, title: title.name, stamp: title.stamp, score, record, duo, group }), [fixed, shown, title, score, record, duo, group]);
  const got = useCallback((b: Blob) => { blob.current = b; setReady(true); }, []); 
  // ผ่านด่านได้เพลงแฮปปี้ หัวใจหมดได้เพลงเศร้า
  useEffect(() => { if (!cleared) sfx.lose(); else if (!framed) sfx.win(); void playMusic(cleared ? 'win' : 'sad', cleared ? 1 : 2); }, [cleared, framed]);
  const tell = (t: string) => { setNote(t); setTimeout(() => setNote(n => (n === t ? '' : n)), 2200); };
  return (
    <div className="end cert-end">
      <MuteButton className="float-mute right" />
      <div className="cert-main">
      <p className="verdict chunky" data-pass={cleared} role="status">{cleared ? `ผ่าน${lv.name}!` : alive ? `ไม่ผ่าน ต้องได้ ${lv.min} แต้ม` : 'ไม่ผ่าน หัวใจหมด'}</p>
      <CertificateCard info={info} onReady={got} />
      </div>
      <div className="cert-side">
        <button type="button" className="tag" onClick={cleared && level < LEVELS.length - 1 ? onNext : onPlay}>{!cleared ? 'แก้มืออีกที' : level < LEVELS.length - 1 ? 'ไปงานต่อไป' : 'เล่นอีกรอบ'}</button>
        <label className="cert-name">ชื่อบนใบประกาศ<input value={name} maxLength={24} placeholder={DEFAULT_NAME} onChange={e => { setName(e.target.value); localStorage.setItem(NAME_KEY, e.target.value); }} /></label>
        <button type="button" className="closet" onClick={onHome}><HangerIcon /><span><b>หน้าหลัก / แต่งตัว</b><small>ได้ +{score} รวมมี {points} แต้ม</small></span></button>
        <div className="tools">
          <button type="button" onClick={() => setView(shots.indexOf(bestShot(shots)))}><PhotosIcon />ดูรูป {snaps.length} ใบ</button>
          <button type="button" disabled={!ready} onClick={async () => tell(await shareCard(blob.current!, SHARE(shown, title.name, score, duo, group, location.origin + location.pathname), 'ใบประกาศสายติ่ง.png'))}><ShareIcon />แชร์ใบ</button>
          <button type="button" disabled={!ready} onClick={async () => tell(await saveCard(blob.current!, 'ใบประกาศสายติ่ง.png'))}><SaveIcon />เซฟใบ</button>
          <button type="button" onClick={async () => tell((await copy(SHARE(shown, title.name, score, duo, group, location.origin + location.pathname))) ? 'คัดลอกแล้ว' : 'คัดลอกไม่ได้')}><CopyIcon />ก๊อปผล</button>
        </div>
        {framed && thumbs && <button type="button" className="closet framed" onClick={() => setWall(true)}><img src={thumbs[0]} alt="" /><span><b>รูปคู่{memberNames(level)[oshi]}ในกรอบ</b><small>แตะดู แก้ข้อความ หรือแชร์</small></span></button>}
        <p className="cert-note" role="status">{note}</p>
        <h2>ถ่ายได้ {snaps.length} รูป</h2>
        <ul className="shots">{snaps.map((s, i) => <Thumb key={i} snap={s} n={i + 1} onOpen={() => setView(i)} />)}</ul>
        <HubLink />
      </div>
      {wall && framed && <FrameWall scene={scene} photos={framed} oshi={oshi} level={level} score={score} action="กลับ" onClose={() => setWall(false)} />}
      {view !== null && <Viewer snaps={snaps} at={view} go={setView} />}
    </div>
  );
}

/** ดูรูปใหญ่ทีละใบ เลื่อนซ้ายขวา และเซฟเป็นไฟล์ได้ */
function Viewer({ snaps, at, go }: { snaps: Snap[]; at: number; go: (i: number | null) => void }) {
  const box = useRef<HTMLDialogElement>(null), snap = snaps[at]!, step = (d: number) => go((at + d + snaps.length) % snaps.length), [note, setNote] = useState('');
  useEffect(() => { box.current?.showModal(); }, []);
  const save = () => snap.photo.toBlob(async b => { if (b) setNote(await saveCard(b, `รูปคู่เมน-${at + 1}.png`)); }, 'image/png');
  const share = () => snap.photo.toBlob(async b => { if (b) setNote(await shareCard(b, snap.line, `รูปคู่เมน-${at + 1}.png`)); }, 'image/png');
  return (
    <dialog ref={box} className="viewer" aria-label={`รูปที่ ${at + 1} จาก ${snaps.length}`} onClose={() => go(null)} onKeyDown={e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); }}>
      <img src={snap.photo.toDataURL('image/jpeg', 0.92)} alt={`รูปที่ ${at + 1} ได้ ${snap.shot.total} แต้ม`} />
      <p><b>รูปที่ {at + 1}/{snaps.length} · +{snap.shot.total}</b>{snap.line}</p>
      <div><button type="button" aria-label="รูปก่อนหน้า" onClick={() => { setNote(''); step(-1); }}>‹</button><button type="button" onClick={save}>เซฟรูปนี้</button><button type="button" onClick={share}>แชร์</button><button type="button" aria-label="รูปถัดไป" onClick={() => { setNote(''); step(1); }}>›</button></div>
      <button type="button" className="close" onClick={() => go(null)}>ปิด</button>
      <p role="status">{note}</p>
    </dialog>
  );
}

function Thumb({ snap, n, onOpen }: { snap: Snap; n: number; onOpen: () => void }) {
  const [src] = useState(() => snap.photo.toDataURL('image/jpeg', 0.8));
  return <li><button type="button" onClick={onOpen}><img src={src} alt={`ดูรูปที่ ${n} ได้ ${snap.shot.total} แต้ม`} /></button><b data-score={snap.shot.total === 0 ? 0 : snap.shot.base}>+{snap.shot.total}</b><small>{snap.line}</small></li>;
}
