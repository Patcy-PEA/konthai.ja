import { useEffect, useState } from 'react';
import { unlockSound } from '@seat/utils/sound.ts';
import { HubLink, MuteButton } from '@seat/components/Corner.tsx';
import { BRAND, ENDLESS_OPEN, LEVELS, MAX_SCORE, PLAY_LABEL } from '../data/gameData.ts';
import type { StageScene } from '../scene/stage.ts';
import { CALM, pickSong, playMusic } from '../utils/music.ts';
import type { Save } from '../utils/save.ts';
import { Rename, Rules, Wardrobe } from './Sheets.tsx';
import { memberNames } from '../utils/names.ts';

/** หน้าแรกเรียงแบบเกมป้ายเหลือง: เลือกงาน เป้าหมาย ปุ่มเริ่ม แล้วแถวปุ่มเล็ก */
export function StartScreen({ onIntro, onFinale, onOshi, scene, high, save, onPick, onEndless, onOutfit, onPlay, onPractice }: { onIntro: () => void; /** มีเมื่อผ่านครบทุกงานแล้ว */ onFinale?: () => void; onOshi: (i: number) => void; scene: StageScene; high: number; save: Save; onPick: (i: number) => void; onEndless: () => void; onOutfit: (i: number) => void; onPlay: () => void; onPractice: () => void }) {
  const [sheet, setSheet] = useState<'' | 'rules' | 'closet' | 'names'>('');
  const unlocked = Math.min(save.cleared, LEVELS.length - 1), at = Math.min(save.level, unlocked), level = LEVELS[at]!;
  const open = ENDLESS_OPEN && save.cleared >= LEVELS.length, endless = open && !!save.endless;
  const members = memberNames(at), oshi = Math.min(save.oshi?.[at] ?? 0, members.length - 1);
  // จอแนวนอนเตี้ย เมนูอยู่ข้างซ้าย ฉากจึงไม่ต้องหลบ
  const side = matchMedia('(orientation: landscape) and (max-height: 560px)').matches;
  useEffect(() => { scene.setView({ name: 'start' }); }, [scene]);
  // เบราว์เซอร์ให้มีเสียงได้หลังแตะครั้งแรก แตะตรงไหนก็ได้ ยกเว้นปุ่มที่พาออกจากหน้านี้
  useEffect(() => { const song = pickSong(CALM); void playMusic(song, 1.5); const first = (e: MouseEvent) => { if ((e.target as Element).closest('a, .go-btn')) return; unlockSound(); void playMusic(song, 1.5); }; addEventListener('click', first); return () => removeEventListener('click', first); }, []);
  return (
    <>
      <header data-inset="top" className="absolute inset-x-0 top-0 z-10 px-4 pt-[max(18px,env(safe-area-inset-top))] text-center">
        <h1 className="chunky title mt-3 -rotate-2"><span>{BRAND.title[0]}</span><span className="big">{BRAND.title[1]}<em>{BRAND.title[2]}</em></span></h1>
        {high > 0 && <p className="high">สูงสุด {high}/{MAX_SCORE}</p>}
      </header>
      <div data-inset={side ? undefined : 'bottom'} className="home-menu">
        <div className="stages" role="group" aria-label="เลือกงาน">{LEVELS.map((l, i) => { const lock = i > unlocked; return (
          <button key={l.name} type="button" disabled={lock} aria-pressed={!endless && i === at} aria-label={`${l.name} ความยาก ${i + 1} ดาว${lock ? ' ยังล็อกอยู่' : ''}`} data-done={i < save.cleared} onClick={() => onPick(i)}>
            <b>{lock ? '🔒' : l.short}</b><i>{'★'.repeat(i + 1)}</i>{i < save.cleared && <em aria-hidden="true">✓</em>}
          </button>); })}
          <button type="button" className="inf" disabled={!open} aria-pressed={endless} aria-label={`โหมดเล่นไปเรื่อยๆ${open ? '' : ENDLESS_OPEN ? ' ผ่านครบ 4 งานก่อนถึงจะเปิด' : ' ยังไม่เปิด'}`} onClick={onEndless}><b>{open ? '∞' : '🔒'}</b><i>{open ? 'ยาวๆ' : ENDLESS_OPEN ? '∞' : 'เร็วๆ นี้'}</i></button></div>
        {endless ? <p className="goal" aria-live="polite"><strong>∞ เบียดได้ไม่มีวันจบ</strong>ทุก 5 รูปเปลี่ยนงาน ของกวนสุ่มมา<br />หัวใจ 3 ดวง เป๊ะ 5 รูปติดได้คืน 1{(save.best ?? 0) > 0 && <small>สถิติ {save.best} รูป</small>}</p> : <p className="goal" aria-live="polite"><strong>{level.name}</strong>{level.note}<br />ได้ <b>{level.min} แต้ม</b> ผ่านงาน · หัวใจ {level.hearts} ดวง{unlocked < LEVELS.length - 1 && <small>ผ่านงานนี้ไปทีละขั้น ถึงจะปลดงานถัดไป</small>}</p>}
        {!endless && members.length > 1 && <div className="oshi" role="group" aria-label="เลือกเมนที่จะถ่ายคู่"><span>เมนของงานนี้</span>{members.map((m, i) => <button key={i} type="button" aria-pressed={i === oshi} onClick={() => onOshi(i)}>{m}</button>)}</div>}
        <button type="button" autoFocus className="go-btn" onClick={onPlay}>{PLAY_LABEL}</button>
        <div className="home-row">
          <button type="button" onClick={onPractice}>ฝึกเล่น</button>
          <button type="button" onClick={() => setSheet('rules')}>กติกา</button>
          <button type="button" onClick={() => setSheet('closet')}>แต่งตัว</button>
          <button type="button" onClick={() => setSheet('names')}>ชื่อเมน</button>
        </div>
      </div>
      <button type="button" className="intro-replay" aria-label="ดูคลิปเปิดเกม" onClick={onIntro}>▶ คลิป</button>
      {onFinale && <button type="button" className="intro-replay finale-replay" aria-label="ดูคลิปปิดงานแฟนมีต" onClick={onFinale}>▶ คลิปปิด</button>}
      <HubLink compact />
      <MuteButton className="float-mute right" />
      {sheet === 'rules' && <Rules onClose={() => setSheet('')} onPlay={onPlay} />}
      {sheet === 'names' && <Rename scene={scene} onClose={() => setSheet('')} />}
      {sheet === 'closet' && <Wardrobe scene={scene} save={save} onOutfit={onOutfit} onClose={() => setSheet('')} />}
    </>
  );
}
