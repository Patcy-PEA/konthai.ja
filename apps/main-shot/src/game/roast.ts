import { DUO_ROASTS, SCORE_ROASTS } from '../data/gameData.ts';
import type { Shot } from './engine.ts';

/** เลือกคำแซวให้ตรงกับสิ่งที่เกิดในรูป ไม่ซ้ำกับรูปก่อนๆ ถ้ายังมีคำเหลือ */
export function roastFor(s: Shot, used: Set<string>, rng: () => number = Math.random) {
  const G = DUO_ROASTS.fullGroup; let from: readonly string[] = SCORE_ROASTS[s.base];
  if (s.penalty) from = DUO_ROASTS.blockCoStar;
  else if (s.bonus) from = s.base === 3 && rng() < 0.4 ? SCORE_ROASTS[3] : DUO_ROASTS.centerInsert;
  else if (s.mode === 'group' && s.base < 3) from = s.fault === 'hidden' ? [G[0], G[3]] : s.fault === 'dark' ? [G[1]] : s.fault === 'out' ? [G[2], G[3]] : s.fault === 'partial' ? [G[4], G[0]] : SCORE_ROASTS[s.base];
  // โดนบังมิดโดยคนอื่นที่ไม่ใช่ป้า หรือหลุดเฟรมเอง ไม่ต้องโทษป้า
  if (from === SCORE_ROASTS[0] && s.by !== 'auntie') from = SCORE_ROASTS[0].filter(l => !l.includes('ป้า'));
  if (from === SCORE_ROASTS[1] && s.by !== 'auntie') from = SCORE_ROASTS[1].filter(l => !l.includes('ป้า'));
  const fresh = from.filter(l => !used.has(l)), pool = fresh.length ? fresh : from, line = pool[Math.floor(rng() * pool.length)]; used.add(line); return line;
}
