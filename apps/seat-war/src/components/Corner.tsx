import { useState } from 'react';
import { isMuted, toggleMute, unlockSound } from '../utils/sound.ts';

export function MuteButton({ className }: { className: string }) {
  const [muted, setMuted] = useState(isMuted);
  return (
    <button type="button" aria-label={muted ? 'เปิดเสียง' : 'ปิดเสียง'} aria-pressed={muted} onClick={() => { unlockSound(); setMuted(toggleMute()); }} className={className}>
      <svg viewBox="0 0 24 24" className="size-6 fill-ink" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" /><path className="fill-none stroke-ink stroke-2" d={muted ? 'M16 9l5 6M21 9l-5 6' : 'M16 8.5q3 3.5 0 7M18.5 6q5 6 0 12'} /></svg>
    </button>
  );
}

/** ปุ่มกลับหน้ารวมเกม หน้าตาเดียวกับของเกมป้ายเหลือง, compact = เหลือแต่ไอคอน */
export function HubLink({ compact = false }: { compact?: boolean }) {
  return (
    <a href="../../" aria-label="กลับหน้ารวมเกม" className={compact ? 'hub hub-compact' : 'hub'}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /></svg>{!compact && 'เกมอื่น'}
    </a>
  );
}
