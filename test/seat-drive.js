// บอตเล่นศึกชิงเบาะผ่านปุ่มจริง: เปิด games/seat-war/?dev กดเริ่ม แล้วโหลดไฟล์นี้  window.botMode = 'good' | 'glue'
(() => {
  const tap = name => { const b = [...document.querySelectorAll('footer button')].find(b => b.textContent.includes(name)); b?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); };
  clearInterval(window.bot);
  window.bot = setInterval(() => {
    if (window.botMode !== 'off' && window.botMode !== 'slow') document.querySelector('.key-block[data-hot="true"]')?.closest('button').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    const g = window.seatGame; if (!g || g.over || window.botMode === 'off') return;
    if (g.event && !g.event.done && (g.event.t > 0.6 || g.event.teach)) { const k = g.event.kind; if (k === 'brake' || k === 'drop') g.hold(true); else if (k === 'lean') g.hold(!(g.event.held > 0.6)); else if (k === 'door') g.choose(false); else g.choose(k !== 'kid'); }
    if (g.doorsOpen && g.station === g.dest && g.time % 24 > 3) { tap(g.crowd ? 'ขอทาง' : 'ลงสถานี'); return; }
    if (g.prank && !g.prank.done && g.prank.t > 2.2 && window.botMode === 'good') g.warn();
    if (g.help?.state === 'ask' && window.botMode === 'good') g.goHelp(); if (g.help?.state === 'busy') { g.helped(true); return; }
    if (g.offer && !g.offer.decoy && g.offer.t > 0.4) tap(g.offer.blocked ? 'ขอทาง' : 'พุ่งนั่ง'); else if (window.botMode !== 'glue' && g.visit?.real && g.visit.t > 0.9) tap('ลุกให้');
  }, 50);
})();
