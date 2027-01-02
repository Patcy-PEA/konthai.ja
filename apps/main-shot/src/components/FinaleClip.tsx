import { useEffect, useRef, useState } from 'react';
import { sfx, unlockSound } from '@seat/utils/sound.ts';
import { FINALE_LINES, FINALE_TIME, LEVELS, type ActorId, castIds } from '../data/gameData.ts';
import { cheer } from '../utils/crowd.ts';
import { memberNames } from '../utils/names.ts';
import { playMusic } from '../utils/music.ts';
import type { StageScene } from '../scene/stage.ts';

/** คลิปปิดหลังผ่านงานสุดท้าย แบบงานแฟนมีต: ต่อคิว ขึ้นเวที จับมือเมน ถ่ายรูปเดี่ยว กระดาษโปรย */
export function FinaleClip({ scene, oshi, onDone }: { scene: StageScene; oshi: number; onDone: () => void }) {
  const [line, setLine] = useState(0), done = useRef(onDone), last = LEVELS.length - 1, idol: ActorId = castIds(last)[oshi]!, name = memberNames(last)[oshi]!;
  done.current = onDone;
  useEffect(() => {
    void playMusic('win', 0.5); scene.setView({ name: 'finale', idol }); scene.measure();
    const hush = cheer(99, 0), timers = FINALE_LINES.map(([at], i) => setTimeout(() => setLine(i), at * 1000));
    timers.push(setTimeout(() => sfx.ting(3), 7000), setTimeout(() => { sfx.pok(); sfx.win(); }, 13000), setTimeout(() => done.current(), FINALE_TIME * 1000));
    return () => { timers.forEach(clearTimeout); hush(); };
  }, [scene, idol]);
  return (
    <>
      <p key={line} className="intro-line chunky" role="status">{FINALE_LINES[line]![1].replaceAll('{oshi}', name)}</p>
      <button type="button" className="intro-skip" onClick={() => { unlockSound(); onDone(); }}>ข้าม</button>
    </>
  );
}
