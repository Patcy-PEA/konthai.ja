/** หัวใจแดง = ลุกให้, Zz ม่วง = หลับใส่ได้ ใช้ทั้งบนหัวคนและบนปุ่ม */
export function SignGlyph({ help }: { help: boolean }) {
  return (
    <span className={`grid size-9 place-items-center rounded-full text-white ${help ? 'bg-red' : 'bg-violet'}`}>
      {help ? <svg viewBox="0 0 24 24" className="size-6 fill-white" aria-hidden="true"><path d="M12 21C5 15.5 2 12 2 8.2 2 5.200 4.300 3 7 3c2 0 3.800 1 5 3 1.200-2 3-3 5-3 2.700 0 5 2.200 5 5.200 0 3.800-3 7.300-10 12.800z" /></svg> : <b className="text-lg leading-none font-extrabold" aria-hidden="true">Zz</b>}
    </span>
  );
}

/** ป้ายบนหัวคนที่เดินมา ขอบรอบนอกคือเวลาที่เหลือ */
export function SignBadge({ help, timer }: { help: boolean; timer?: boolean }) {
  return (
    <span className="grid size-13 flex-none place-items-center rounded-full border-3 border-ink" role="img" aria-label={help ? 'ควรลุกให้' : 'หลับใส่ได้'} style={{ background: timer ? 'conic-gradient(var(--color-gold) calc(var(--v,1)*1turn),#fff 0)' : 'var(--color-gold)' }}>
      <SignGlyph help={help} />
    </span>
  );
}

export const SeatIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.500h10a2 2 0 0 1 2 2V13H5V5.500a2 2 0 0 1 2-2z" fill="#ff86b3" stroke="#17323b" strokeWidth="2" /><path d="M3.500 13h17v4h-17zM6 17v4M18 17v4" fill="#ff86b3" stroke="#17323b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
export const ExitIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h9v18H4z" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" /><path d="M10 12h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
/** ประตูเปิดกับลูกศรเบียดเข้า */
export const DoorIcon = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h5v18H3zM16 3h5v18h-5z" fill="#79bfe0" stroke="#17323b" strokeWidth="2" strokeLinejoin="round" /><path d="M12 20V7m-3.500 3.500L12 7l3.500 3.500" fill="none" stroke="#d4141c" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>;
export const TicketIcon = () => <svg viewBox="0 0 24 24" className="size-7 fill-current" aria-hidden="true"><path d="M2 6h20v4a2 2 0 0 0 0 4v4H2v-4a2 2 0 0 0 0-4zm13 1.500v2h1.500v-2zm0 3.500v2h1.500v-2zm0 3.500v2h1.500v-2z" /></svg>;
