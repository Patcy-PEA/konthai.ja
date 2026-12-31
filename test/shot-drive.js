// บอตเล่นเกมถ่ายรูปกับเมนผ่านปุ่มจริง: เปิดเกมด้วย ?dev กดเริ่ม แล้วโหลดไฟล์นี้
(() => {
  const held = new Set(), key = (t, code) => dispatchEvent(new KeyboardEvent(t, { code })), set = (code, on) => { if (on === held.has(code)) return; on ? held.add(code) : held.delete(code); key(on ? 'keydown' : 'keyup', code); };
  window.botOff = clearInterval; window.bot = setInterval(() => {
    const g = window.shotGame; if (!g || g.phase === 'done') return ['KeyA', 'KeyD', 'KeyW', 'KeyS'].forEach(k => set(k, false));
    const x = g.mode() === 'group' && g.left < 2.2 ? g.beam : g.c, dx = x - g.me.x, dz = 0.7 - g.me.z; set('KeyD', dx > 0.2); set('KeyA', dx < -0.2); set('KeyS', dz > 0.2); set('KeyW', dz < -0.2);
    if (g.phase !== 'count') return; if (g.rivals.some(r => r.on && r.stun <= 0 && Math.hypot(r.x - g.me.x, r.z - g.me.z) < 1.8)) key('keydown', 'Space'); if (g.left < 1.1 && (g.me.posing <= 0 || g.poseNow() !== g.want)) key('keydown', 'KeyE');
  }, 120);
})();
