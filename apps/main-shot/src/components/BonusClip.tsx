import { useEffect, useMemo, useRef, useState } from 'react';
import { MuteButton } from '@seat/components/Corner.tsx';
import { saveCard, shareCard } from '@seat/utils/card.ts';
import { ACT_LINES, ACT_NAMES, BONUS, CAPTIONS, LEVELS } from '../data/gameData.ts';
import { BONUS_AT } from '../scene/bonus.ts';
import type { StageScene } from '../scene/stage.ts';
import { HOME, drawFrame, drawHome } from '../utils/frame.ts';
import { duck, playMusic } from '../utils/music.ts';
import { sfx } from '../utils/sound.ts';
import { PencilIcon, ShuffleIcon, SaveIcon, ShareIcon } from './icons.tsx';

/** รางวัลผ่านด่าน: คลิปถ่ายคู่สามแอ็ค แล้วเลือกหนึ่งรูปขึ้นกรอบทองบนผนังบ้าน */
export function BonusClip({ scene, level, score, onDone }: { scene: StageScene; level: number; score: number; onDone: (photos: HTMLCanvasElement[]) => void }) {
  const [step, setStep] = useState(0), [flash, setFlash] = useState(0), [count, setCount] = useState(0), [photos, setPhotos] = useState<HTMLCanvasElement[] | null>(null), skip = useRef(() => {});
  useEffect(() => {
    const bonus = scene.playBonus(BONUS[level]!.idol, BONUS[level]!.sign), { shots, hold, zoom } = BONUS_AT, got: HTMLCanvasElement[] = []; let n = 9, over = false, timer = 0; sfx.win(); void playMusic('win', 1);
    const snap = () => { got.push(scene.snapBonus(bonus, got.length)); n = 9; setCount(0); }, click = () => { duck(0.8); sfx.shutter(); setFlash(f => f + 1); };
    const finish = () => { over = true; timer = window.setTimeout(() => { sfx.ting(); setPhotos(got); }, 650); };
    skip.current = () => { if (over) return; click(); while (got.length < shots.length) snap(); finish(); };
    scene.onFrame = () => {
      if (over) return; const at = shots[got.length]!; if (bonus.t > zoom) setStep(got.length && bonus.t < shots[got.length - 1]! + hold ? got.length : got.length + 1);
      const left = Math.ceil((at - bonus.t) / 0.6); if (left <= 3 && left >= 1 && left < n) { n = left; sfx.beep(left); setCount(left); }
      if (bonus.t >= at) { click(); snap(); if (got.length === shots.length) finish(); }
    };
    return () => { clearTimeout(timer); scene.onFrame = undefined; bonus.dispose(); };
  }, [scene, level]);
  if (photos) return <FrameWall scene={scene} photos={photos} level={level} score={score} action="ดูใบประกาศ" onClose={() => onDone(photos)} />;
  return (
    <>
      <header data-inset="top" className="bonus-top"><p className="verdict chunky" role="status">ผ่านด่าน{LEVELS[level]!.name}!</p></header>
      <MuteButton className="float-mute right" />
      {count > 0 && <p key={`${step}-${count}`} className="chunky bonus-count" aria-hidden="true">{count}</p>}
      {flash > 0 && <div key={flash} className="flash" aria-hidden="true" />}
      <footer data-inset="bottom" className="bonus-line"><p>{[...BONUS[level]!.lines, ...ACT_LINES][step]}</p></footer>
      <button type="button" className="skip" onClick={() => skip.current()}>ข้าม</button>
    </>
  );
}

/** รูปที่เลือกกับข้อความที่แก้ ติดไปกับรูปชุดนั้น เปิดดูซ้ำก็ยังอยู่ */
const kept = new WeakMap<HTMLCanvasElement[], { at: number; line?: string }>();
export const chosen = (photos: HTMLCanvasElement[]) => kept.get(photos)?.at ?? 0;

/** ห้องนั่งเล่นกับกรอบทอง แก้ข้อความได้ เปิดดูซ้ำได้จากหน้าสรุป */
export function FrameWall({ scene, photos, level, score, action, onClose }: { scene: StageScene; photos: HTMLCanvasElement[]; level: number; score: number; action: string; onClose: () => void }) {
  const wall = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDialogElement>(null), blob = useRef<Blob | null>(null), [frame, setFrame] = useState<HTMLCanvasElement | null>(null), [ready, setReady] = useState(false), [note, setNote] = useState('');
  const [line, setLine] = useState(() => kept.get(photos)?.line ?? BONUS[level]!.home), [at, setAt] = useState(() => chosen(photos)), photo = photos[at]!, [thumbs] = useState(() => photos.map(p => p.toDataURL('image/jpeg', 0.8))), [room] = useState(() => scene.home(HOME.w, HOME.h)), src = useMemo(() => frame?.toDataURL('image/png'), [frame]), text = line.trim(), next = useRef(Math.floor(Math.random() * CAPTIONS.length));
  const write = (v: string) => { setLine(v); kept.set(photos, { at, line: v }); };
  const choose = (i: number) => { sfx.pose(); setAt(i); kept.set(photos, { at: i, line }); };
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(''), 2500); return () => clearTimeout(t); }, [note]);
  useEffect(() => {
    box.current?.showModal(); box.current?.querySelector<HTMLElement>('.home-go')?.focus(); let timer = 0, was = '';
    const paint = () => { const cv = wall.current, w = innerWidth, h = innerHeight; if (!cv || was === `${w}x${h}`) return; was = `${w}x${h}`; const r = Math.min(devicePixelRatio, 2); cv.width = w * r; cv.height = h * r; cv.getContext('2d')!.drawImage(scene.home(cv.width, cv.height), 0, 0); };
    const later = () => { clearTimeout(timer); timer = window.setTimeout(paint, 120); }; paint(); addEventListener('resize', later); return () => { clearTimeout(timer); removeEventListener('resize', later); };
  }, [scene]);
  useEffect(() => { let on = true; void drawFrame(photo, `ผ่านด่าน${LEVELS[level]!.name}`, `เบียดมาได้ ${score} แต้ม`).then(f => { if (on) setFrame(f); }); return () => { on = false; }; }, [photo, level, score]);
  // เตรียมไฟล์ไว้ก่อน กดแชร์แล้วไปได้ทันที พิมพ์อยู่ค่อยวาดใหม่ตอนหยุด
  useEffect(() => { if (!frame) return; let on = true; setReady(false); const timer = setTimeout(() => void drawHome(room, frame, text).then(b => { if (on) { blob.current = b; setReady(true); } }), 250); return () => { on = false; clearTimeout(timer); }; }, [frame, room, text]);
  return (
    <dialog ref={box} className="home" aria-label="รูปคู่เมนในกรอบทอง" onCancel={e => { e.preventDefault(); onClose(); }}>
      <canvas ref={wall} aria-hidden="true" />
      <div className="home-frame">{src && <img src={src} alt={`รูปเรากับเมน ${ACT_NAMES[at]} อยู่ในกรอบทองแขวนผนังบ้าน`} />}</div>
      <div className="home-side">
        <div className="home-pick" role="group" aria-label="เลือกรูปขึ้นกรอบ">{thumbs.map((t, i) => <button key={i} type="button" aria-pressed={i === at} onClick={() => choose(i)}><img src={t} alt="" /><span>{ACT_NAMES[i]}</span></button>)}</div>
        <div className="home-card">
          <label><span><PencilIcon />แตะเพื่อแก้ข้อความ</span><span className="grow" data-v={line}><textarea rows={1} maxLength={60} value={line} placeholder="พิมพ์อะไรก็ได้ หรือเว้นว่าง" onChange={e => { write(e.target.value.replace(/\n/g, ' ')); }} onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); e.currentTarget.blur(); } }} /></span></label>
          <div className="home-acts"><button type="button" onClick={() => { sfx.pose(); write(CAPTIONS[next.current++ % CAPTIONS.length]!); }}><ShuffleIcon />สุ่มคำ</button><button type="button" disabled={!ready} onClick={async () => setNote(await saveCard(blob.current!, 'กรอบทองคู่เมน.png'))}><SaveIcon />เซฟรูป</button><button type="button" disabled={!ready} onClick={async () => setNote(await shareCard(blob.current!, text, 'กรอบทองคู่เมน.png'))}><ShareIcon />แชร์</button></div>
        </div>
        <button type="button" className="home-go" onClick={onClose}>{action}</button>
        <p className="home-note" role="status">{note && <span>{note}</span>}</p>
      </div>
    </dialog>
  );
}
