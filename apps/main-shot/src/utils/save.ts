// ของที่จำไว้ในเครื่อง: แต้มสะสม ชุดที่มี ด่านที่ผ่าน
import { OUTFITS } from '../data/gameData.ts';

const KEY = 'mainshot:save';
export interface Save { points: number; owned: number[]; wear: number; /** ผ่านมาแล้วกี่ด่าน */ cleared: number; level: number; /** เมนที่เลือกของแต่ละงาน */ oshi?: number[]; /** เลือกโหมด ∞ อยู่ และถ่ายได้มากสุดกี่รูป */ endless?: boolean; best?: number }
const FRESH: Save = { points: 0, owned: [0], wear: 0, cleared: 0, level: 0 };
export function load(): Save { try { const s = { ...FRESH, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } as Save; return OUTFITS[s.wear] ? s : { ...s, wear: 0 }; } catch { return FRESH; } }
export function store(s: Save) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* เก็บไม่ได้ก็เล่นต่อ */ } return s; }
/** ซื้อถ้ายังไม่มีและแต้มพอ แล้วใส่เลย */
export function pickOutfit(s: Save, i: number): Save {
  const o = OUTFITS[i]!; if (s.owned.includes(i)) return { ...s, wear: i };
  return s.points < o.price ? s : { ...s, points: s.points - o.price, owned: [...s.owned, i], wear: i };
}
