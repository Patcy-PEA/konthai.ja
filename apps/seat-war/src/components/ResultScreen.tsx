import { useEffect, useState } from 'react';
import { SHARE, TITLES } from '../data/gameData.ts';
import type { TrainScene } from '../scene/train.ts';
import type { Result } from './GameBoard.tsx';
import { PlayButton } from './PlayButton.tsx';

async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.append(t); t.select();
    const ok = document.execCommand('copy'); t.remove(); return ok;
  }
}

export function ResultScreen({ scene, result, high, record, onPlay }: { scene: TrainScene; result: Result; high: number; record: boolean; onPlay: () => void }) {
  const [copied, setCopied] = useState<boolean | null>(null), title = TITLES[result.title];
  useEffect(() => { scene.setMode({ name: 'result', title: result.title }); }, [scene, result]);
  const share = async () => setCopied(await copy(SHARE(title.name, result.score, result.yields, result.scolded, location.origin + location.pathname)));
  return (
    <>
      <section data-inset="bottom" className="absolute bottom-[calc(max(26px,env(safe-area-inset-bottom))+84px)] left-1/2 z-10 w-[min(94vw,460px)] -translate-x-1/2 text-center" aria-live="polite">
        <div className="animate-stamp rounded-3xl border-4 border-ink bg-paper px-4 pt-3 pb-4 shadow-[0_7px_0_var(--color-ink)]">
          <h1 className={`text-[clamp(1.6rem,7.4vw,2.2rem)] leading-tight font-extrabold text-balance ${result.title === 'kicked' ? 'text-red' : 'text-violet'}`}>{title.name}</h1>
          <p className="leading-snug text-balance">{title.line}</p>
          <p className="mt-2 text-5xl leading-none font-extrabold tabular-nums">{result.score.toLocaleString()}</p>
          <p className="mt-1">{record ? <b className="rounded bg-gold px-2 font-extrabold">สถิติใหม่ของคุณ!</b> : <>สูงสุด {high.toLocaleString()}</>}</p>
          <p className="mt-2 flex justify-center gap-5 border-t-3 border-dashed border-ink/25 pt-2"><span>ลุกให้ <b className="font-extrabold">{result.yields}</b> ครั้ง</span><span>โดนด่า <b className="font-extrabold">{result.scolded}</b> ครั้ง</span></p>
          <button type="button" onClick={share} className="mt-3 min-h-11 w-full rounded-xl border-3 border-ink bg-white font-extrabold active:translate-y-0.5">{copied === null ? 'คัดลอกผลลัพธ์ไปแชร์' : copied ? 'คัดลอกแล้ว ไปแปะได้เลย' : 'คัดลอกไม่ได้ ลองแคปหน้าจอแทน'}</button>
        </div>
      </section>
      <a href="../../" className="absolute top-[max(12px,env(safe-area-inset-top))] left-3 z-10 grid min-h-11 place-items-center rounded-xl border-3 border-ink bg-paper px-3 font-extrabold no-underline">เกมอื่น</a>
      <PlayButton onClick={onPlay}>แก้มืออีกที</PlayButton>
    </>
  );
}
