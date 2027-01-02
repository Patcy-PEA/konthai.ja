import { useEffect, useMemo, useRef, useState } from 'react';
import { MuteButton } from '@seat/components/Corner.tsx';
import { saveCard, shareCard } from '@seat/utils/card.ts';
import { ACT_NAMES, BONUS, CAPTIONS, LEVELS, castIds } from '../data/gameData.ts';
import { BONUS_AT } from '../scene/bonus.ts';
import type { StageScene } from '../scene/stage.ts';
import { HOME, drawFrame, drawHome } from '../utils/frame.ts';
import { duck, playMusic } from '../utils/music.ts';
import { sfx } from '../utils/sound.ts';
import { memberNames } from '../utils/names.ts';
import { PencilIcon, ShuffleIcon, SaveIcon, ShareIcon } from './icons.tsx';

/** รางวัลผ่านด่าน: คลิปถ่ายคู่หนึ่งรูป แล้วขึ้นกรอบทองบนผนังบ้าน */
export function BonusClip({ scene, level, oshi, score, onDone }: { scene: StageScene; level: number; oshi: number; score: number; onDone: (photos: HTMLCanvasElement[]) => void }) {
  const [step, setStep] = useState(0), [flash, setFlash] = useState(0), [count, setCount] = useState(0), [photos, setPhotos] = useState<HTMLCanvasElement[] | null>(null), skip = useRef(() => {});
  useEffect(() => {
    const { act, sign } = BONUS[level]!, bonus = scene.playBonus(castIds(level)[oshi]!, act, sign), { shot, zoom } = BONUS_AT; let n = 9, over = false, timer = 0; sfx.win(); void playMusic('win', 1);
    const finish = () => { over = true; duck(0.8); sfx.shutter(); setFlash(f => f + 1); setCount(0); const got = [scene.snapBonus(bonus)]; timer = window.setTimeout(() => { sfx.ting(); setPhotos(got); }, 650); };
    skip.current = () => { if (!over) finish(); };
    scene.onFrame = () => {
      if (over) return; if (bonus.t > zoom) setStep(1);
      const left = Math.ceil((shot - bonus.t) / 0.6); if (left <= 3 && left >= 1 && left < n) { n = left; sfx.beep(left); setCount(left); }
      if (bonus.t >= shot) finish();
    };
    return () => { clearTimeout(timer); scene.onFrame = undefined; bonus.dispose(); };
  }, [scene, level, oshi]);
  if (photos) return <FrameWall scene={scene} photos={photos} oshi={oshi} level={level} score={score} action="ดูใบประกาศ" onClose={() => onDone(photos)} />;
  return (
    <>
      <header data-inset="top" className="bonus-top"><p className="verdict chunky" role="status">ผ่าน{LEVELS[level]!.name}!</p></header>
      <MuteButton className="float-mute right" />
      {count > 0 && <p key={`${step}-${count}`} className="chunky bonus-count" aria-hidden="true">{count}</p>}
      {flash > 0 && <div key={flash} className="flash" aria-hidden="true" />}
      <footer data-inset="bottom" className="bonus-line"><p>{BONUS[level]!.lines[step]}</p></footer>
      <button type="button" className="skip" onClick={() => skip.current()}>ข้าม</button>
    </>
  );
}

/** ข้อความที่แก้ ติดไปกับรูปนั้น เปิดดูซ้ำก็ยังอยู่ */
const kept = new WeakMap<HTMLCanvasElement[], string>();

/** ห้องนั่งเล่นกับกรอบทอง แก้ข้อความได้ เปิดดูซ้ำได้จากหน้าสรุป */
export function FrameWall({ scene, photos, level, oshi, score, action, onClose }: { scene: StageScene; photos: HTMLCanvasElement[]; level: number; oshi: number; score: number; action: string; onClose: () => void }) {
  const wall = useRef<HTMLCanvasElement>(null), box = useRef<HTMLDialogElement>(null), blob = useRef<Blob | null>(null), [frame, setFrame] = useState<HTMLCanvasElement | null>(null), [ready, setReady] = useState(false), [note, setNote] = useState('');
  const [line, setLine] = useState(() => kept.get(photos) ?? BONUS[level]!.home), photo = photos[0]!, [room] = useState(() => scene.home(HOME.w, HOME.h)), src = useMemo(() => frame?.toDataURL('image/png'), [frame]), text = line.trim(), next = useRef(Math.floor(Math.random() * CAPTIONS.length));
  const write = (v: string) => { setLine(v); kept.set(photos, v); };
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(''), 2500); return () => clearTimeout(t); }, [note]);
  useEffect(() => {
    box.current?.showModal(); box.current?.querySelector<HTMLElement>('.home-go')?.focus(); let timer = 0, was = '';
    const paint = () => { const cv = wall.current, w = innerWidth, h = innerHeight; if (!cv || was === `${w}x${h}`) return; was = `${w}x${h}`; const r = Math.min(devicePixelRatio, 2); cv.width = w * r; cv.height = h * r; cv.getContext('2d')!.drawImage(scene.home(cv.width, cv.height), 0, 0); };
    const later = () => { clearTimeout(timer); timer = window.setTimeout(paint, 120); }; paint(); addEventListener('resize', later); return () => { clearTimeout(timer); removeEventListener('resize', later); };
  }, [scene]);
  useEffect(() => { let on = true; void drawFrame(photo, `คู่${memberNames(level)[oshi]}`, `ผ่าน${LEVELS[level]!.short} · ${score} แต้ม`, level === LEVELS.length - 1).then(f => { if (on) setFrame(f); }); return () => { on = false; }; }, [photo, level, oshi, score]);
  // เตรียมไฟล์ไว้ก่อน กดแชร์แล้วไปได้ทันที พิมพ์อยู่ค่อยวาดใหม่ตอนหยุด
  useEffect(() => { if (!frame) return; let on = true; setReady(false); const timer = setTimeout(() => void drawHome(room, frame, text).then(b => { if (on) { blob.current = b; setReady(true); } }), 250); return () => { on = false; clearTimeout(timer); }; }, [frame, room, text]);
  return (
    <dialog ref={box} className="home" aria-label="รูปคู่เมนในกรอบ" onCancel={e => { e.preventDefault(); onClose(); }}>
      <canvas ref={wall} aria-hidden="true" />
      <div className="home-frame">{src && <img src={src} alt={`รูปเรากับเมน ${ACT_NAMES[BONUS[level]!.act]} อยู่ในกรอบแขวนผนังบ้าน`} />}</div>
      <div className="home-side">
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
