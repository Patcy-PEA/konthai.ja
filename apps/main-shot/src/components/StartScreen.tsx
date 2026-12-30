import { useEffect } from 'react';
import { unlockSound } from '@seat/utils/sound.ts';
import { HubLink, MuteButton } from '@seat/components/Corner.tsx';
import { PlayButton } from '@seat/components/PlayButton.tsx';
import { BRAND, HOW_NOTE, HOW_TO, MAX_SCORE } from '../data/gameData.ts';
import type { StageScene } from '../scene/stage.ts';
import { CALM, pickSong, playMusic } from '../utils/music.ts';
import { PoseIcon, PushIcon, RunIcon, SnapIcon } from './icons.tsx';

const ICONS = { run: <RunIcon />, push: <PushIcon />, pose: <PoseIcon />, snap: <SnapIcon /> };

export function StartScreen({ scene, high, onPlay }: { scene: StageScene; high: number; onPlay: () => void }) {
  useEffect(() => { scene.setView({ name: 'start' }); }, [scene]);
  // เบราว์เซอร์ให้มีเสียงได้หลังแตะครั้งแรก แตะตรงไหนก็ได้ ยกเว้นปุ่มที่พาออกจากหน้านี้
  useEffect(() => { const song = pickSong(CALM); void playMusic(song, 1.5); const first = (e: MouseEvent) => { if ((e.target as Element).closest('a, .chunk-btn')) return; unlockSound(); void playMusic(song, 1.5); }; addEventListener('click', first); return () => removeEventListener('click', first); }, []);
  return (
    <>
      <header data-inset="top" className="absolute inset-x-0 top-0 z-10 px-4 pt-[max(18px,env(safe-area-inset-top))] text-center">
        <p className="mx-auto w-max rounded-xl border-3 border-ink bg-paper px-3 py-1 leading-tight"><b className="block text-lg leading-tight font-extrabold text-violet">{BRAND.logo}</b>{BRAND.tagline}</p>
        <h1 className="chunky title mt-3 -rotate-2"><span>{BRAND.title[0]}</span><span className="big">{BRAND.title[1]}<em>{BRAND.title[2]}</em></span></h1>
        {high > 0 && <p className="high">สูงสุด {high}/{MAX_SCORE}</p>}
      </header>
      <section data-inset="bottom" className="how absolute" aria-label="วิธีเล่น">
        <ol>{HOW_TO.map(({ icon, what, why }) => <li key={what}><i className={`how-${icon}`}>{ICONS[icon]}</i><b>{what}</b><small>{why}</small></li>)}</ol>
        <p className="text-balance">{HOW_NOTE}</p>
      </section>
      <HubLink compact />
      <MuteButton className="float-mute right" />
      <PlayButton onClick={onPlay}>เริ่มวิ่งเลย</PlayButton>
    </>
  );
}
