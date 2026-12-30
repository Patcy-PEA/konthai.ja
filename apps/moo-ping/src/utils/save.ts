// จำไว้ในเครื่อง: ผ่านกี่ด่าน เลือกด่านไหน ยอดสูงสุดของแต่ละด่าน
import { LEVELS } from '../data/gameData.ts';
const KEY = 'mooping:save';
export interface Save { cleared: number; level: number; best: number[] }
export function load(): Save { try { const s = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Save>, cleared = Math.max(0, Math.min(LEVELS.length, Number(s.cleared) || 0)); return { cleared, level: Math.max(0, Math.min(LEVELS.length - 1, cleared, Number(s.level) || 0)), best: LEVELS.map((_, i) => Number(s.best?.[i]) || 0) }; } catch { return { cleared: 0, level: 0, best: LEVELS.map(() => 0) }; } }
export function store(s: Save) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* เก็บไม่ได้ก็เล่นต่อ */ } return s; }
