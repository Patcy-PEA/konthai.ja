// เพลงประกอบ ตัดท่อนวนไว้แล้วด้วย tools/music.py เล่นทีละเพลงและเบากว่าเสียงในเกม
import { mixer } from '@seat/utils/sound.ts';
import loops from '../assets/music/loops.json';
import chill from '../assets/music/chill.m4a';
import playA from '../assets/music/play-a.m4a';
import sad from '../assets/music/sad.m4a';
import jeju from '../assets/music/jeju.m4a';
import playC from '../assets/music/play-c.m4a';
import rain from '../assets/music/rain.m4a';
import playB from '../assets/music/play-b.m4a';
import sprint from '../assets/music/sprint.m4a';
import win from '../assets/music/win.m4a';

const SONGS = { chill, sprint, playA, playB, playC, win, sad, jeju, rain };
export type Song = keyof typeof SONGS;
const FILES: Record<Song, keyof typeof loops> = { chill: 'chill', sprint: 'sprint', playA: 'play-a', playB: 'play-b', playC: 'play-c', jeju: 'jeju', rain: 'rain', win: 'win', sad: 'sad' };
/** ความดังเพลง และตอนหลบให้เสียงพูดหรือเสียงแชะ */
const VOLUME = 0.42, LOW = 0.14, SKIP = 0.1;

/** หน้าเริ่มกับระหว่างเล่นสุ่มจากกลุ่ม จะได้ไม่จำเจ */
export const CALM: readonly Song[] = ['chill', 'jeju', 'rain'], PLAY: readonly Song[] = ['playA', 'playB', 'playC'];
export const pickSong = (songs: readonly Song[]) => songs[Math.floor(Math.random() * songs.length)]!;

const ready = new Map<Song, Promise<AudioBuffer>>();
let want: Song | null = null, now: { song: Song; src: AudioBufferSourceNode; fade: GainNode } | null = null, level: GainNode | undefined, held = false, timer = 0;

function load(ac: AudioContext, song: Song) {
  let p = ready.get(song);
  if (!p) { p = fetch(SONGS[song]).then(r => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)); p.catch(() => ready.delete(song)); ready.set(song, p); }
  return p;
}
const glide = (g: GainNode, to: number, sec: number) => g.gain.setTargetAtTime(to, g.context.currentTime, sec / 3);
function drop(sec: number) { if (!now) return; glide(now.fade, 0, sec); now.src.stop(now.src.context.currentTime + sec * 2); now = null; }

/** เปลี่ยนเพลงแบบจางเข้าหากัน โหลดไม่ได้ก็เล่นเกมต่อแบบไม่มีเพลง */
export async function playMusic(song: Song | null, fadeIn = 0.5) {
  want = song; held = false; clearTimeout(timer); const m = mixer(); if (!m) return;
  level ??= (() => { const g = m.ac.createGain(); g.connect(m.master); return g; })(); glide(level, VOLUME, 0.3);
  if (now?.song === song) return; drop(0.4); if (!song) return;
  try {
    const buffer = await load(m.ac, song); if (want !== song || now) return;
    const src = m.ac.createBufferSource(), fade = m.ac.createGain(); src.buffer = buffer; src.loop = true;
    // ท้ายไฟล์มีหัวเพลงซ้ำ 0.3 วิ ข้ามช่องเงียบที่ตัวบีบไฟล์เติมได้
    src.loopStart = SKIP; src.loopEnd = loops[FILES[song]] + SKIP; fade.gain.value = 0; src.connect(fade).connect(level); src.start(0, SKIP); glide(fade, 1, fadeIn); now = { song, src, fade };
  } catch { /* เงียบไว้ */ }
}
/** เตรียมเพลงถัดไปไว้ก่อน จะได้เข้าทันจังหวะ */
export const warmMusic = (...songs: Song[]) => { const m = mixer(); if (m) songs.forEach(s => void load(m.ac, s).catch(() => {})); };
/** เบาเพลงชั่วครู่ ให้เสียงพูดกับเสียงแชะชัด */
export function duck(sec: number) { if (!level || held) return; glide(level, LOW, 0.12); clearTimeout(timer); timer = window.setTimeout(() => { if (level && !held) glide(level, VOLUME, 0.5); }, sec * 1000); }
/** พักเกม เพลงเงียบ */
export function holdMusic(on: boolean) { held = on; clearTimeout(timer); if (level) glide(level, on ? 0 : VOLUME, 0.2); }
/** ดูสถานะตอนทดสอบ */
export const musicState = () => ({ want, now: now?.song ?? null, level: level?.gain.value ?? null, held });
