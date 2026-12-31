import { useEffect, useState } from 'react';
import { unlockSound } from '@seat/utils/sound.ts';
import { HubLink, MuteButton } from '@seat/components/Corner.tsx';
import { PlayButton } from '@seat/components/PlayButton.tsx';
import { BRAND, GOAL, STAGES } from '../data/gameData.ts';
import type { StallScene } from '../scene/stall.ts';
import { bgm, sizzle } from '../utils/sound.ts';
import { Rules } from './Sheets.tsx';

export function StartScreen({ scene, high, onPlay, onPractice, onClip }: { scene: StallScene; high: number; onPlay: () => void; onPractice: () => void; onClip: () => void }) {
  const [rules, setRules] = useState(false);
  useEffect(() => { scene.setView({ name: 'start' }); sizzle(0); bgm(true); const first = (e: MouseEvent) => { if (!(e.target as Element).closest('a')) unlockSound(); }; addEventListener('click', first); return () => removeEventListener('click', first); }, [scene]);
  return (
    <>
      <header data-inset="top" className="absolute inset-x-0 top-0 z-10 px-4 pt-[max(18px,env(safe-area-inset-top))] text-center">
        <h1 className="chunky title pork-title mt-3 -rotate-2"><span>{BRAND.title[0]}</span><span className="big">{BRAND.title[1]}</span></h1>
        <p className="tagline"><i lang="en">{BRAND.tagline}</i>{high > 0 && <b>ขายดีสุด {high} บาท</b>}</p>
      </header>
      <section data-inset="bottom" className="start-acts" aria-label="เมนู">
        <p>{STAGES.length} ด่านรวด ด่านละอึดใจ ขายให้ถึง {GOAL} บาท</p>
        <div><button type="button" onClick={onPractice}>ฝึกเล่น</button><button type="button" onClick={onClip}>ดูคลิป</button><button type="button" onClick={() => setRules(true)} aria-label="วิธีเล่น">กติกา ?</button></div>
      </section>
      <HubLink compact />
      <MuteButton className="float-mute right" />
      <PlayButton onClick={onPlay}>ติดเตาเลย</PlayButton>
      {rules && <Rules go="เข้าใจแล้ว ติดเตา" onGo={onPlay} onClose={() => setRules(false)} onPractice={onPractice} />}
    </>
  );
}
