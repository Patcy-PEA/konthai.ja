// บอตเล่นศึกชิงเบาะผ่านปุ่มจริง: เปิด games/seat-war/?dev กดเริ่ม แล้วโหลดไฟล์นี้  window.botMode = 'good' | 'glue'
(() => {
  const tap = name => { const b = [...document.querySelectorAll('footer button')].find(b => b.textContent.includes(name)); b?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); };
  clearInterval(window.bot);
  window.bot = setInterval(() => {
    const g = window.seatGame; if (!g || g.over || window.botMode === 'off') return;
    if (g.offer && !g.offer.decoy && g.offer.t > 0.4) tap('พุ่งนั่ง'); else if (window.botMode !== 'glue' && g.visit?.real && g.visit.t > 0.9) tap('ลุกให้');
  }, 50);
})();
