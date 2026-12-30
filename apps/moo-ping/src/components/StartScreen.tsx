import { useEffect } from 'react';
import { unlockSound } from '@seat/utils/sound.ts';
import { HubLink, MuteButton } from '@seat/components/Corner.tsx';
import { PlayButton } from '@seat/components/PlayButton.tsx';
import { BRAND, HOW_NOTE, HOW_TO } from '../data/gameData.ts';
import type { StallScene } from '../scene/stall.ts';
import { bgm, sizzle } from '../utils/sound.ts';
import { BagIcon, FlipIcon, GrillIcon, SpatulaIcon } from './icons.tsx';

const ICONS = { grill: <GrillIcon />, flip: <FlipIcon />, bag: <BagIcon />, shoo: <SpatulaIcon /> };
export function StartScreen({ scene, high, onPlay }: { scene: StallScene; high: number; onPlay: () => void }) {
  useEffect(() => { scene.setView({ name: 'start' }); sizzle(0); bgm(true); const first = (e: MouseEvent) => { if (!(e.target as Element).closest('a')) unlockSound(); }; addEventListener('click', first); return () => removeEventListener('click', first); }, [scene]);
  return (
    <>
      <header data-inset="top" className="absolute inset-x-0 top-0 z-10 px-4 pt-[max(18px,env(safe-area-inset-top))] text-center">
        <h1 className="chunky title pork-title mt-3 -rotate-2"><span>{BRAND.title[0]}</span><span className="big">{BRAND.title[1]}</span></h1>
        <p className="tagline"><i lang="en">{BRAND.tagline}</i>{high > 0 && <b>ขายดีสุด {high} บาท</b>}</p>
      </header>
      <section data-inset="bottom" className="how pork-how absolute" aria-label="วิธีเล่น">
        <ol>{HOW_TO.map(({ icon, what, why }) => <li key={what}><i className={`how-${icon}`}>{ICONS[icon]}</i><b>{what}</b><small>{why}</small></li>)}</ol>
        <p className="text-balance">{HOW_NOTE}</p>
      </section>
      <HubLink compact />
      <MuteButton className="float-mute right" />
      <PlayButton onClick={onPlay}>ติดเตาเลย</PlayButton>
    </>
  );
}
