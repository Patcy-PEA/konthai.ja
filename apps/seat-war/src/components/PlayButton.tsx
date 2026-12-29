/** ปุ่มเริ่ม/เล่นใหม่ อยู่ตำแหน่งเดียวกันทั้งหน้าแรกและหน้าสรุป */
export function PlayButton({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" autoFocus onClick={onClick} data-inset="bottom"
      className="chunk-btn absolute bottom-[max(26px,env(safe-area-inset-bottom))] left-1/2 z-20 w-[min(86vw,340px)] -translate-x-1/2 bg-gold py-3 text-2xl active:!translate-x-[-50%] [@media(max-height:520px)]:right-3 [@media(max-height:520px)]:left-auto [@media(max-height:520px)]:w-[300px] [@media(max-height:520px)]:translate-x-0 [@media(max-height:520px)]:active:!translate-x-0">
      {children}
    </button>
  );
}
