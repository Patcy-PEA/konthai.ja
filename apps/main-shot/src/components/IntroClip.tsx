import { useEffect, useRef, useState } from 'react';
import { unlockSound } from '@seat/utils/sound.ts';
import { INTRO_LINES, INTRO_TIME } from '../data/gameData.ts';
import { playMusic } from '../utils/music.ts';
import type { StageScene } from '../scene/stage.ts';

/** คลิปเปิดเกม ฉาก 3D เล่นเอง คำบรรยายเปลี่ยนตามเวลา กดข้ามได้
 *  auto = กดมาจากปุ่มในเกม เปิดเสียงได้เลย ส่วนตอนเปิดเกมครั้งแรกต้องให้แตะก่อน เบราว์เซอร์ถึงยอมให้มีเพลง */
export function IntroClip({ scene, auto, onDone }: { scene: StageScene; auto: boolean; onDone: () => void }) {
  const [line, setLine] = useState(0), [on, setOn] = useState(auto), done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!on) return;
    void playMusic('playA', 0.3); scene.setView({ name: 'intro' }); scene.measure();
    const timers = INTRO_LINES.map(([at], i) => setTimeout(() => setLine(i), at * 1000));
    timers.push(setTimeout(() => done.current(), INTRO_TIME * 1000));
    return () => timers.forEach(clearTimeout);
  }, [scene, on]);
  return (
    <>
      {on ? <p key={line} className="intro-line chunky" role="status">{INTRO_LINES[line]![1]}</p>
        : <button type="button" autoFocus className="intro-go" onClick={() => { unlockSound(); setOn(true); }}>▶ แตะดูคลิป</button>}
      <button type="button" className="intro-skip" onClick={() => { unlockSound(); onDone(); }}>ข้าม</button>
    </>
  );
}
