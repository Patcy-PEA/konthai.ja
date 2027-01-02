import { RideGuide } from './RideGuide.tsx';
import { useEffect, useState } from 'react';
import { BRAND, HOW_TO, KARMA_NOTE, MAX_LEVEL } from '../data/gameData.ts';
import type { TrainScene } from '../scene/train.ts';
import { DoorIcon, ExitIcon, SeatIcon, SignGlyph } from './SignIcon.tsx';
import { AlbumButton } from './Album.tsx';
import { HubLink, MuteButton } from './Corner.tsx';
import { PlayButton } from './PlayButton.tsx';

const ICONS = { door: <DoorIcon />, seat: <SeatIcon />, heart: <SignGlyph help />, exit: <ExitIcon /> };

export function StartScreen({ scene, level, endless, open, best, onMode, onReset, onPlay, onLearn }: { scene: TrainScene; level: number; endless: boolean; open: boolean; best: number; onMode: (endless: boolean) => void; onReset: () => void; onPlay: () => void; onLearn: () => void }) {
  useEffect(() => { scene.setMode({ name: 'start' }); }, [scene]);
  const [guide, setGuide] = useState(false);
  return (
    <>
      <header data-inset="top" className="absolute inset-x-0 top-0 z-10 px-4 pt-[max(18px,env(safe-area-inset-top))] text-center">
        <p className="mx-auto w-max rounded-xl border-3 border-ink bg-paper px-3 py-1 leading-tight"><b className="block text-lg leading-tight font-extrabold text-violet">{BRAND.logo}</b>{BRAND.tagline}</p>
        <h1 className="chunky mt-2 -rotate-2 text-[clamp(2.7rem,14vw,5rem)] leading-[1.12] text-gold [@media(max-height:520px)]:text-[2.2rem]">
          <span className="inline-block">{BRAND.title[0]}</span><span className="inline-block text-white [--stroke:0.18em]">{BRAND.title[1]}</span>
        </h1>
        {!endless && level > 1 && <button type="button" className="album-open" onClick={onReset}>กลับไปด่าน 1</button>}
      </header>
      <section data-inset="bottom" className="how absolute" aria-label="วิธีเล่น">
        <div className="modes" role="group" aria-label="เลือกโหมด">
          <button type="button" aria-pressed={!endless} onClick={() => onMode(false)}><b>ด่าน</b><small>ด่าน {level} / {MAX_LEVEL}</small></button>
          <button type="button" aria-pressed={endless} disabled={!open} onClick={() => onMode(true)}><b>{open ? '∞ ไม่จบ' : '🔒 ∞ ไม่จบ'}</b><small>{!open ? `ผ่านครบ ${MAX_LEVEL} ด่านก่อน` : best ? `สูงสุด ${best.toLocaleString()}` : 'รับตั๋วเรื่อยๆ'}</small></button>
        </div>
        <ol>
          {HOW_TO.map(({ icon, what, why }) => <li key={what}><i className={`how-${icon}`}>{ICONS[icon]}</i><b>{what}</b><small>{why}</small></li>)}
        </ol>
        <p>{endless ? 'Karma หมดเมื่อไรจบ ลงเองก่อนก็ได้' : KARMA_NOTE}</p>
        <div className="how-links"><button type="button" className="how-more" onClick={onLearn}>ลองฝึกเล่นอีกรอบ</button><button type="button" className="how-more" onClick={() => setGuide(true)}>บนรถเจออะไร</button></div>
      </section>
      {guide && <RideGuide onClose={() => setGuide(false)} />}
      <HubLink compact />
      <MuteButton className="float-mute right say say-sound" />
      <AlbumButton className="float-mute right album-icon say say-album" icon />
      <PlayButton onClick={onPlay}>{endless ? 'เล่น ∞' : level > 1 ? `เริ่มด่าน ${level}` : 'เริ่มเลย'}</PlayButton>
    </>
  );
}
