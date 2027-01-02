// จำไว้ในเครื่อง: ยอดสูงสุด เคยสอนเล่นแล้วหรือยัง และเคยเห็นการ์ดของด่านไหนแล้ว
const BEST = 'mooping_best', TUTORIAL = 'mooping_hasSeenTutorial', SEEN = 'mooping_seenStages';
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* เก็บไม่ได้ก็เล่นต่อ */ } };
export const bestScore = () => Number(get(BEST)) || 0;
export const saveBest = (n: number) => set(BEST, String(n));
export const hasSeenTutorial = () => get(TUTORIAL) === '1';
export const markTutorial = () => set(TUTORIAL, '1');
export const seenStage = (i: number) => (get(SEEN) ?? '').split(',').includes(String(i));
export const markStage = (i: number) => { if (!seenStage(i)) set(SEEN, [...(get(SEEN) ?? '').split(',').filter(Boolean), String(i)].join(',')); };
/** ด่านไกลสุดที่เคยไปถึง (0 = ด่าน 1) เลือกเริ่มจากด่านพวกนี้ได้ */
export const reachedStage = () => Math.max(0, ...(get(SEEN) ?? '').split(',').map(Number).filter(n => n > 0 && n < 5));
const ENDLESS = 'mooping_endless';
export const bestEndless = () => Number(get(ENDLESS)) || 0;
export const saveEndless = (n: number) => set(ENDLESS, String(n));
