import { useCallback, useEffect, useRef, useState } from 'react';
import { MuteButton } from '@seat/components/Corner.tsx';
import { INTRO } from '../data/gameData.ts';
import type { Intro, StallScene } from '../scene/stall.ts';
import { bgm, sfx, sizzle, talkAs } from '../utils/sound.ts';
import { SpatulaIcon } from './icons.tsx';

const CUT = 1.5, END = 5, AFTER = 1.15;
/** เช้าหน้าปากซอย ป้าโผล่แซง ตบตะหลิวไล่แล้วเปิดร้าน ไม่กดก็เปิดเองใน 5 วินาที */
export function IntroClip({ scene, onDone }: { scene: StallScene; onDone: () => void }) {
  const [o] = useState<Intro>(() => ({ t: 0, hit: -1 })), [step, setStep] = useState<'early' | 'cut' | 'shooed' | 'missed'>('early'), done = useRef(onDone), over = useRef(false);
  useEffect(() => { done.current = onDone; });
  const finish = useCallback(() => { if (over.current) return; over.current = true; done.current(); }, []);
  const hit = useCallback(() => { if (o.hit >= 0 || o.t < CUT) return; o.hit = o.t; scene.shake = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1; sfx.smack(); setStep('shooed'); }, [o, scene]);
  useEffect(() => {
    scene.setView({ name: 'intro', intro: o }); bgm(true); sizzle(4); let was = 0;
    scene.onFrame = dt => { o.t += dt; if (was < CUT && o.t >= CUT) { setStep('cut'); sfx.alert(); talkAs('auntie', 'ขอก่อนนะ'); } if (o.hit < 0 && was < END - 0.7 && o.t >= END - 0.7) setStep('missed'); was = o.t; if (o.hit >= 0 ? o.t - o.hit > AFTER : o.t > END) finish(); };
    const key = (e: KeyboardEvent) => { if (e.repeat) return; if (e.code === 'Space' || e.code === 'KeyF') { e.preventDefault(); hit(); } else if (e.code === 'Escape') finish(); };
    addEventListener('keydown', key); return () => { scene.onFrame = undefined; removeEventListener('keydown', key); };
  }, [scene, o, hit, finish]);
  return (
    <>
      <header data-inset="top" className="pointer-events-none absolute inset-x-0 top-0 z-10 px-3 pt-[calc(max(12px,env(safe-area-inset-top))+56px)]"><p key={step} className="panel intro-say animate-quip" role="status">{INTRO[step]}</p></header>
      <MuteButton className="float-mute right" />
      <button type="button" className="skip" onClick={finish}>ข้าม</button>
      <div data-inset="bottom" className="absolute inset-x-0 bottom-0 z-20 grid h-[200px] place-items-center pb-[max(40px,env(safe-area-inset-bottom))] [@media(max-height:520px)]:h-[120px] [@media(max-height:520px)]:pb-3">
        {step === 'cut' && <button type="button" className="chunk-btn intro-btn" onPointerDown={hit} onClick={hit}><SpatulaIcon />{INTRO.button}</button>}
      </div>
    </>
  );
}
