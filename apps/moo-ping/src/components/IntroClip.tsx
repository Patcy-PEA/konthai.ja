import { useCallback, useEffect, useRef, useState } from 'react';
import { MuteButton } from '@seat/components/Corner.tsx';
import { INTRO, INTRO_VIDEOS, introBeat, introShot } from '../data/gameData.ts';
import type { StallScene } from '../scene/stall.ts';
import { bgm, isMuted, sfx, sizzle, talkAs } from '../utils/sound.ts';
import { SpatulaIcon } from './icons.tsx';

/** หลังโดนตบอีกกี่วิจบคลิป */
const AFTER = 1.1;
/** มีไฟล์ intro.mp4/webm ใน public/assets/ ไหม ถามครั้งเดียวตอนเปิดเกม (เซิร์ฟเวอร์บางตัวตอบหน้าเว็บแทน 404 เลยต้องดูชนิดไฟล์) */
export const introVideo = (async () => { for (const src of INTRO_VIDEOS) { try { const r = await fetch(src, { method: 'HEAD' }); if (r.ok && r.headers.get('content-type')?.startsWith('video/')) return src; } catch { /* ออฟไลน์ก็ใช้ภาพวาด */ } } return null; })();

export function IntroClip({ scene, onDone }: { scene: StallScene; onDone: () => void }) {
  const [video, setVideo] = useState<string | null | undefined>(undefined), [beat, setBeat] = useState(0), [line, setLine] = useState(-1), [shot, setShot] = useState<ReturnType<typeof introShot>>(null), [crowd, setCrowd] = useState(false), [aunt, setAunt] = useState<'no' | 'here' | 'shooed'>('no');
  const film = useRef<HTMLVideoElement>(null), done = useRef(onDone), over = useRef(false), at = useRef({ t: 0, hit: -1, aunt: false, calm: matchMedia('(prefers-reduced-motion: reduce)').matches });
  useEffect(() => { done.current = onDone; });
  const finish = useCallback(() => { if (over.current) return; over.current = true; done.current(); }, []);
  const hit = useCallback(() => { const o = at.current; if (!o.aunt || o.hit >= 0) return; o.hit = o.t; sfx.smack(); setAunt('shooed'); }, []);
  const peek = useCallback(() => { const o = at.current; if (o.aunt) return; o.aunt = true; setAunt('here'); sfx.alert(); talkAs('auntie', INTRO.shots[2]); }, []);
  useEffect(() => { let gone = false; void introVideo.then(v => { if (!gone) setVideo(v); }); return () => { gone = true; }; }, []);
  useEffect(() => { bgm(false); const key = (e: KeyboardEvent) => { if (e.repeat) return; if (e.code === 'Space' || e.code === 'KeyF') { e.preventDefault(); hit(); } else if (e.code === 'Escape') finish(); }; addEventListener('keydown', key); return () => { removeEventListener('keydown', key); sizzle(0); }; }, [hit, finish]);
  // ฉาก 3D: ตัวละครในเกมเล่นตามเวลาใน at
  useEffect(() => {
    if (video !== null) return; let raf = 0, last = 0, was = -1, said = -1, yelled = false; const o = at.current; o.t = 0; o.hit = -1; o.aunt = false; scene.setView({ name: 'intro', film: o });
    const frame = (now: number) => {
      o.t += Math.min(0.05, (now - (last || now)) / 1000); last = now;
      const b = introBeat(o.t); if (b !== was) { was = b; setBeat(b); if (b === 0) sizzle(6); else if (b === 1) { sizzle(1); sfx.sauce(); setTimeout(() => !over.current && sfx.sauce(), 500); } else if (b === 2) { sizzle(3); peek(); } else sizzle(8); }
      const next = INTRO.duel.reduce((n, l, i) => (o.t >= l.at ? i : n), -1); if (next !== said && o.hit < 0) { said = next; setLine(next); const l = INTRO.duel[next]!; talkAs(l.aunt ? 'auntie' : 'seller', l.line); }
      setShot(introShot(o.t));
      if (o.t >= INTRO.crowd.at && o.t < INTRO.at[3] && !yelled) { yelled = true; setCrowd(true); sfx.alert(); talkAs('uncle', INTRO.crowd.line); }
      if (o.t >= INTRO.auto) hit();
      if (o.hit >= 0 && o.t - o.hit > AFTER) finish(); else raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [video, scene, peek, hit, finish]);
  // ไฟล์วิดีโอ: เล่นตามไฟล์ ป้าโผล่ช่วงท้าย
  useEffect(() => { const v = film.current; if (!video || !v) return; v.muted = isMuted(); void v.play().catch(() => { v.muted = true; void v.play().catch(() => setVideo(null)); }); }, [video]);
  const tick = () => { const v = film.current!, o = at.current; o.t = v.currentTime; if (v.duration && v.currentTime > v.duration - 1.4) peek(); if (o.hit >= 0 && v.currentTime - o.hit > AFTER) finish(); };
  const duel = !video && aunt === 'here' && line >= 0 ? INTRO.duel[line]! : null;
  return (
    <div className="intro" data-duel={!video && beat === 3 && aunt === 'here'} data-two={!video && shot === 'wide' && aunt === 'here'}>
      {video && <video ref={film} src={video} playsInline onTimeUpdate={tick} onEnded={finish} onError={() => setVideo(null)} />}
      <p key={aunt === 'shooed' ? 'out' : `${beat}-${line}-${crowd}`} className="intro-say animate-quip" role="status" data-aunt={duel?.aunt}>
        {aunt === 'shooed' ? INTRO.shooed : duel ? <><b>{duel.aunt ? INTRO.who.aunt : INTRO.who.me}</b>{duel.line}</> : crowd && beat === 2 ? <><b>{INTRO.crowd.who}</b>{INTRO.crowd.line}</> : aunt === 'here' ? <><b>{INTRO.who.aunt}</b>{INTRO.shots[2]}</> : INTRO.shots[beat]}
      </p>
      {!video && shot === 'wide' && aunt === 'here' && <span className="intro-vs" aria-hidden="true">VS</span>}
      <MuteButton className="float-mute right" />
      <button type="button" className="skip" onClick={finish}>ข้าม</button>
      {aunt === 'here' && <button type="button" className="chunk-btn intro-btn" onPointerDown={hit} onClick={hit}><SpatulaIcon />{INTRO.button}</button>}
    </div>
  );
}
