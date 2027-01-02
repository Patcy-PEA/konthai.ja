import { EXIT_WINDOW, STATIONS } from '../data/gameData.ts';

/** ป้ายเส้นทางในโบกี้: จอดอยู่บอกชื่อสถานีนี้ รถวิ่งแล้วบอกสถานีต่อไป */
/** dest = ใส่เฉพาะด่านแรก ให้ป้ายช่วยจำว่าตั๋วลงที่ไหน */
export function RouteSign({ station, into, asleep, dest, doors, brake, ride }: { /** โหมด ∞: ตั๋วใบปัจจุบัน ลงสถานีไหน อีกกี่ป้าย */ ride?: { to: number; left: number }; brake?: number; station: number; into: number; asleep: boolean; dest?: number; doors: boolean }) {
  const here = into < EXIT_WINDOW, name = STATIONS[here ? station : (station + 1) % STATIONS.length].name;
  const arrived = !asleep && doors && station === dest;
  return (
    <div className="overflow-hidden rounded-xl border-4 border-ink bg-[#f3fbf6] [@media(max-height:520px)]:w-[46%]">
      <ol className="flex px-1 pt-1.5" aria-hidden="true">
        {STATIONS.map((s, i) => {
          // วงแดงที่จุดต้องลง (∞ และด่านแรก) ∞ รถวน จุดที่อยู่หลังเราจึงยังไม่นับว่าผ่าน
          const goal = i === (ride?.to ?? dest), at = i === station, past = i < station && !goal;
          return (
            <li key={s.name} className="relative flex flex-1 flex-col items-center">
              {i < STATIONS.length - 1 && <span className={`absolute top-[9px] left-1/2 h-3 w-full ${past ? 'bg-[#5fb848]' : 'bg-[#c9ced8]'}`} style={{ backgroundImage: 'repeating-linear-gradient(115deg,#ffffff80 0 4px,#0000 4px 10px)' }} />}
              <b data-goal={goal || undefined} className={`z-10 grid size-[30px] place-content-center rounded-full border-3 text-[13px] max-[400px]:size-[28px] max-[400px]:text-[12px] leading-none font-extrabold ${at ? 'scale-110 border-ink bg-[#ff9a1f] text-ink' : past ? 'border-[#5fb848] bg-[#3f9a2b] text-white' : 'border-[#c9ced8] bg-white text-[#5d6675]'}`}>{s.code}</b>
              <span className={`hidden h-5 text-sm leading-tight whitespace-nowrap sm:block [@media(max-height:520px)]:hidden ${at ? 'font-extrabold text-[#b85600]' : ''}`}>{past ? s.name : at ? s.name : ''}</span>
            </li>
          );
        })}
      </ol>
      {brake ? <p className="brake-sign" role="alert"><b>🚨 รถจะเบรก! จับเสาเร็ว</b><i style={{ transform: `scaleX(${brake})` }} /></p> : <p className={`mt-1 grid h-11 place-items-center px-2 whitespace-nowrap ${asleep ? 'bg-[#2a2338] text-white/70' : here ? 'bg-[#ff9a1f] text-ink' : 'bg-violet text-white'}`} role="status">
        {asleep ? <span className="text-lg leading-none">หลับอยู่ มองไม่เห็นป้าย</span> : <span key={name + here} className="flex animate-quip items-baseline gap-2 leading-none"><small className="text-base">{!here ? 'สถานีต่อไป' : station ? 'ถึงแล้ว' : 'สถานี'}</small><b className="text-[1.55rem] font-extrabold">{name}</b></span>}
      </p>}
      {ride && (
        <p className={`border-t-3 border-ink px-2 py-0.5 text-center text-sm leading-tight font-extrabold ${ride.left === 0 && doors && !asleep ? 'bg-[#2f8a1d] text-white' : 'bg-gold'}`}>
          {ride.left === 0 && doors && !asleep ? 'ถึงแล้ว! กดปุ่มเขียวลงเลย' : <>🎫 ลง {STATIONS[ride.to].name}{ride.left > 0 && ` · อีก ${ride.left} สถานี`}</>}
        </p>
      )}
      {dest !== undefined && (
        <p className={`border-t-3 border-ink px-2 py-0.5 text-center text-sm leading-tight font-extrabold ${arrived ? 'bg-[#2f8a1d] text-white' : 'bg-gold'}`}>
          {arrived ? 'ถึงแล้ว! กดปุ่มเขียวลงรถเลย' : <>ตั๋วเรา ลง {STATIONS[dest].name}{dest > station && ` · อีก ${dest - station} สถานี`}</>}
        </p>
      )}
    </div>
  );
}
