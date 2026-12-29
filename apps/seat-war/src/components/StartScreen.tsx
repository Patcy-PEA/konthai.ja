import { useEffect } from 'react';
import { BRAND, HOW_TO } from '../data/gameData.ts';
import type { TrainScene } from '../scene/train.ts';
import { PlayButton } from './PlayButton.tsx';

export function StartScreen({ scene, onPlay }: { scene: TrainScene; onPlay: () => void }) {
  useEffect(() => { scene.setMode({ name: 'start' }); }, [scene]);
  return (
    <>
      <header data-inset="top" className="absolute inset-x-0 top-0 z-10 px-4 pt-[max(18px,env(safe-area-inset-top))] text-center">
        <p className="mx-auto w-max rounded-xl border-3 border-ink bg-paper px-3 py-1 leading-tight"><b className="block text-lg leading-tight font-extrabold text-violet">{BRAND.logo}</b>{BRAND.tagline}</p>
        <h1 className="chunky mt-2 -rotate-2 text-[clamp(2.7rem,14vw,5rem)] leading-[1.12] text-gold [@media(max-height:520px)]:text-[2.2rem]">
          <span className="inline-block">{BRAND.title[0]}</span><span className="inline-block text-white [--stroke:0.18em]">{BRAND.title[1]}</span>
        </h1>
      </header>
      <ul data-inset="bottom" className="absolute bottom-[calc(max(26px,env(safe-area-inset-bottom))+78px)] left-1/2 z-10 w-max max-w-[94vw] -translate-x-1/2 rounded-2xl border-4 border-ink bg-paper px-4 py-2 leading-snug [@media(max-height:520px)]:hidden">
        {HOW_TO.map(([what, why]) => <li key={what}><b className="font-extrabold text-violet">{what}</b> {why}</li>)}
      </ul>
      <PlayButton onClick={onPlay}>เริ่มเลย</PlayButton>
    </>
  );
}
