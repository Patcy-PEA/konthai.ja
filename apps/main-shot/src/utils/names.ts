// ชื่อเมนกับชื่อวง แก้ได้ในเกม จำไว้ในเครื่องนี้เท่านั้น
import { BAND_MEMBERS, BAND_NAME, DUO_NAMES, LEVELS } from '../data/gameData.ts';

const KEY = 'mainshot:names';
export const NAME_MAX = 14;
export interface Names { duo: string[]; band: string[]; group: string }
export const DEFAULT_NAMES: Names = { duo: [...DUO_NAMES[0]], band: [...BAND_MEMBERS], group: BAND_NAME };

/** เว้นว่างกลับเป็นชื่อเดิม ยาวเกินตัดทิ้ง */
export function cleanNames(n: Partial<Names>): Names {
  const one = (v: unknown, d: string) => (typeof v === 'string' && [...v.trim()].slice(0, NAME_MAX).join('').trim()) || d;
  return { duo: DEFAULT_NAMES.duo.map((d, i) => one(n.duo?.[i], d)), band: DEFAULT_NAMES.band.map((d, i) => one(n.band?.[i], d)), group: one(n.group, DEFAULT_NAMES.group) };
}
export function getNames(): Names { try { return cleanNames(JSON.parse(localStorage.getItem(KEY) ?? '{}')); } catch { return DEFAULT_NAMES; } }
export function setNames(n: Names) { const clean = cleanNames(n); try { localStorage.setItem(KEY, JSON.stringify(clean)); } catch { /* เก็บไม่ได้ก็ใช้ชื่อเดิม */ } return clean; }
/** ชื่อเมนของงานนั้น เรียงตามตำแหน่งบนเวที: 1 คน คู่ หรือทั้งวง */
export function memberNames(level: number) { const n = getNames(), count = LEVELS[level]!.stars.duo.length; return count > 2 ? n.band : n.duo.slice(0, count); }
/** เติมชื่อลงในคำบรรยายคลิปเปิด */
export const withNames = (text: string) => { const n = getNames(); return text.replace('{duo}', n.duo.join(' × ')).replace('{group}', n.group); };
