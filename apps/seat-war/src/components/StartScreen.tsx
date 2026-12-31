import { useEffect, useState } from 'react';
import { HowTo } from './HowTo.tsx';
import { BRAND, HOW_TO, KARMA_NOTE } from '../data/gameData.ts';
import type { TrainScene } from '../scene/train.ts';
import { DoorIcon, ExitIcon, SeatIcon, SignGlyph } from './SignIcon.tsx';
import { AlbumButton } from './Album.tsx';
import { HubLink, MuteButton } from './Corner.tsx';
import { PlayButton } from './PlayButton.tsx';

const SEEN_KEY = 'seatwar:howto';
const ICONS = { door: <DoorIcon />, seat: <SeatIcon />, heart: <SignGlyph help />, exit: <ExitIcon /> };

export function StartScreen({ scene, level, onReset, onPlay }: { scene: TrainScene; level: number; onReset: () => void; onPlay: () => void }) {
  useEffect(() => { scene.setMode({ name: 'start' }); }, [scene]);
  // play = กดเริ่มครั้งแรก, read = กดเปิดอ่านเอง
  const [howTo, setHowTo] = useState<'' | 'play' | 'read'>('');
  const start = () => (localStorage.getItem(SEEN_KEY) ? onPlay() : setHowTo('play'));
  const close = () => { localStorage.setItem(SEEN_KEY, '1'); setHowTo(''); if (howTo === 'play') onPlay(); };
  return (
    <>
      <header data-inset="top" className="absolute inset-x-0 top-0 z-10 px-4 pt-[max(18px,env(safe-area-inset-top))] text-center">
        <p className="mx-auto w-max rounded-xl border-3 border-ink bg-paper px-3 py-1 leading-tight"><b className="block text-lg leading-tight font-extrabold text-violet">{BRAND.logo}</b>{BRAND.tagline}</p>
        <h1 className="chunky mt-2 -rotate-2 text-[clamp(2.7rem,14vw,5rem)] leading-[1.12] text-gold [@media(max-height:520px)]:text-[2.2rem]">
          <span className="inline-block">{BRAND.title[0]}</span><span className="inline-block text-white [--stroke:0.18em]">{BRAND.title[1]}</span>
        </h1>
        {level > 1 && <button type="button" className="album-open" onClick={onReset}>กลับไปด่าน 1</button>}
      </header>
      <section data-inset="bottom" className="how absolute" aria-label="วิธีเล่น">
        <ol>
          {HOW_TO.map(({ icon, what, why }) => <li key={what}><i className={`how-${icon}`}>{ICONS[icon]}</i><b>{what}</b><small>{why}</small></li>)}
        </ol>
        <p>{KARMA_NOTE}</p>
        <button type="button" className="how-more" onClick={() => setHowTo('read')}>ดูวิธีเล่นแบบละเอียด</button>
      </section>
      <HubLink compact />
      <MuteButton className="float-mute right" />
      <AlbumButton className="float-mute right album-icon" icon />
      <PlayButton onClick={start}>{level > 1 ? `เริ่มด่าน ${level}` : 'เริ่มเลย'}</PlayButton>
      {howTo && <HowTo done={howTo === 'play' ? 'เล่นเลย' : 'เข้าใจแล้ว'} onDone={close} />}
    </>
  );
}
