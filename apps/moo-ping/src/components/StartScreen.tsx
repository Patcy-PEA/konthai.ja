import { useEffect, useState } from 'react';
import { unlockSound } from '@seat/utils/sound.ts';
import { HubLink, MuteButton } from '@seat/components/Corner.tsx';
import { PlayButton } from '@seat/components/PlayButton.tsx';
import type { Mode } from '../App.tsx';
import { BRAND, STAGES } from '../data/gameData.ts';
import type { StallScene } from '../scene/stall.ts';
import { bgm, sizzle } from '../utils/sound.ts';
import { Rules } from './Sheets.tsx';

interface Props { scene: StallScene; high: number; long: number; pick: Mode; reached: number; onPick: (m: Mode) => void; onPlay: () => void; onPractice: () => void; onClip: () => void }

export function StartScreen({ scene, high, long, pick, reached, onPick, onPlay, onPractice, onClip }: Props) {
  const [rules, setRules] = useState(false);
  useEffect(() => { scene.setView({ name: 'start' }); sizzle(0); bgm(true); const first = (e: MouseEvent) => { if (!(e.target as Element).closest('a')) unlockSound(); }; addEventListener('click', first); return () => removeEventListener('click', first); }, [scene]);
  return (
    <>
      <header data-inset="top" className="absolute inset-x-0 top-0 z-10 px-4 pt-[max(18px,env(safe-area-inset-top))] text-center">
        <h1 className="chunky title pork-title mt-3 -rotate-2"><span>{BRAND.title[0]}</span><span className="big">{BRAND.title[1]}</span></h1>
        <p className="tagline"><i lang="en">{BRAND.tagline}</i>{high > 0 && <b>ขายดีสุด {high} บาท</b>}</p>
      </header>
      <section data-inset="bottom" className="start-acts" aria-label="เมนู">
        <p aria-live="polite">{pick === 'endless' ? `เล่นไปเรื่อยๆ ยิ่งนานยิ่งเดือด${long ? ` · ดีสุด ${long} บาท` : ''}` : `ด่าน ${pick + 1}/${STAGES.length} ${STAGES[pick]!.name} · เป้า ${STAGES[pick]!.goal} บาท`}</p>
        <div className="stages" role="group" aria-label="เลือกด่าน">
          {STAGES.map((lv, i) => <button key={lv.name} type="button" disabled={i > reached} aria-pressed={pick === i} aria-label={`ด่าน ${i + 1} ${lv.name}${i > reached ? ' ยังไม่ปลดล็อก' : ''}`} onClick={() => onPick(i)}>{i > reached ? '🔒' : i + 1}</button>)}
          <button type="button" className="endless" aria-pressed={pick === 'endless'} aria-label="เล่นไปเรื่อยๆ" onClick={() => onPick('endless')}>∞</button>
        </div>
        <div><button type="button" onClick={onPractice}>ฝึกเล่น</button><button type="button" onClick={onClip}>ดูคลิป</button><button type="button" onClick={() => setRules(true)} aria-label="วิธีเล่น">กติกา ?</button></div>
      </section>
      <HubLink compact />
      <MuteButton className="float-mute right" />
      <PlayButton onClick={onPlay}>ติดเตาเลย</PlayButton>
      {rules && <Rules go="เข้าใจแล้ว ติดเตา" onGo={onPlay} onClose={() => setRules(false)} onPractice={onPractice} />}
    </>
  );
}
