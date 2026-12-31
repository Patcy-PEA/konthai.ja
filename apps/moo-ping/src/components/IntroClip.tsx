import { useCallback, useEffect, useRef, useState } from 'react';
import { MuteButton } from '@seat/components/Corner.tsx';
import { INTRO, INTRO_VIDEOS } from '../data/gameData.ts';
import { drawIntro, SHOTS, shotAt } from '../utils/introArt.ts';
import { announce, bgm, isMuted, sfx, sizzle, talkAs } from '../utils/sound.ts';
import { fonts } from '../utils/sign.ts';
import { SpatulaIcon } from './icons.tsx';

/** ป้าโผล่เมื่อ, จบเองเมื่อ, หลังโดนไล่อีกกี่วิ (คลิปรวม 5-6 วิ) */
const AUNT = 4.5, END = 5.9, AFTER = 0.75;
/** มีไฟล์ intro.mp4/webm ใน public/assets/ ไหม ถามครั้งเดียวตอนเปิดเกม (เซิร์ฟเวอร์บางตัวตอบหน้าเว็บแทน 404 เลยต้องดูชนิดไฟล์) */
export const introVideo = (async () => { for (const src of INTRO_VIDEOS) { try { const r = await fetch(src, { method: 'HEAD' }); if (r.ok && r.headers.get('content-type')?.startsWith('video/')) return src; } catch { /* ออฟไลน์ก็ใช้ภาพวาด */ } } return null; })();

export function IntroClip({ onDone }: { onDone: () => void }) {
  const [video, setVideo] = useState<string | null | undefined>(undefined), [shot, setShot] = useState(0), [aunt, setAunt] = useState<'no' | 'here' | 'shooed'>('no');
  const canvas = useRef<HTMLCanvasElement>(null), film = useRef<HTMLVideoElement>(null), done = useRef(onDone), over = useRef(false), at = useRef({ t: 0, aunt: -1, hit: -1 });
  useEffect(() => { done.current = onDone; });
  const finish = useCallback(() => { if (over.current) return; over.current = true; done.current(); }, []);
  const hit = useCallback(() => { const o = at.current; if (o.aunt < 0 || o.hit >= 0) return; o.hit = o.t; sfx.smack(); setAunt('shooed'); }, []);
  const peek = useCallback(() => { const o = at.current; if (o.aunt >= 0) return; o.aunt = o.t; setAunt('here'); sfx.alert(); talkAs('auntie', 'ขอก่อนนะ'); }, []);
  useEffect(() => { let gone = false; void introVideo.then(v => { if (!gone) setVideo(v); }); return () => { gone = true; }; }, []);
  useEffect(() => { bgm(false); const key = (e: KeyboardEvent) => { if (e.repeat) return; if (e.code === 'Space' || e.code === 'KeyF') { e.preventDefault(); hit(); } else if (e.code === 'Escape') finish(); }; addEventListener('keydown', key); return () => { removeEventListener('keydown', key); sizzle(0); }; }, [hit, finish]);
  // ภาพวาด
  useEffect(() => {
    if (video !== null) return; const cv = canvas.current!, c = cv.getContext('2d')!, calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let raf = 0, last = 0, was = -1; const o = at.current; o.t = 0; o.aunt = -1; o.hit = -1; void fonts();
    const frame = (now: number) => {
      o.t += Math.min(0.05, (now - (last || now)) / 1000); last = now;
      const dpr = Math.min(devicePixelRatio, 2), w = Math.round(cv.clientWidth * dpr), h = Math.round(cv.clientHeight * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const s = shotAt(o.t); if (s !== was) { was = s; setShot(s); if (s === 0) sizzle(6); else if (s === 1) { sizzle(1); sfx.sauce(); setTimeout(() => !over.current && sfx.sauce(), 500); } else { sizzle(4); sfx.opening(); announce(INTRO.shots[2]); } }
      if (o.t >= AUNT) peek();
      // ลดการเคลื่อนไหว: ค้างภาพกลางช็อตแทนการเลื่อน
      drawIntro(c, w, h, calm ? SHOTS[s]! + 1.2 : o.t, o.aunt < 0 ? 0 : o.t - o.aunt, o.hit < 0 ? -1 : o.t - o.hit);
      if (o.hit >= 0 ? o.t - o.hit > AFTER : o.t > END) finish(); else raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame); return () => cancelAnimationFrame(raf);
  }, [video, peek, finish]);
  // ไฟล์วิดีโอ: เล่นตามไฟล์ ป้าโผล่ช่วงท้าย
  useEffect(() => { const v = film.current; if (!video || !v) return; v.muted = isMuted(); void v.play().catch(() => { v.muted = true; void v.play().catch(() => setVideo(null)); }); }, [video]);
  const tick = () => { const v = film.current!, o = at.current; o.t = v.currentTime; if (v.duration && v.currentTime > v.duration - 1.4) peek(); if (o.hit >= 0 && v.currentTime - o.hit > AFTER) finish(); };
  return (
    <div className="intro">
      {video ? <video ref={film} src={video} playsInline onTimeUpdate={tick} onEnded={finish} onError={() => setVideo(null)} /> : <canvas ref={canvas} aria-hidden="true" />}
      <p key={aunt === 'no' ? shot : aunt} className="intro-say animate-quip" role="status">{aunt === 'here' ? INTRO.cut : aunt === 'shooed' ? INTRO.shooed : INTRO.shots[shot]}</p>
      <MuteButton className="float-mute right" />
      <button type="button" className="skip" onClick={finish}>ข้าม</button>
      {aunt === 'here' && <button type="button" className="chunk-btn intro-btn" onPointerDown={hit} onClick={hit}><SpatulaIcon />{INTRO.button}</button>}
    </div>
  );
}
