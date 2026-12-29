// ขับเกมในเบราว์เซอร์ด้วยเหตุการณ์นิ้วจริง: เปิดเกมด้วย ?dev แล้วโหลดไฟล์นี้
const wait = ms => new Promise(r => setTimeout(r, ms));
const view = document.getElementById('view');
view.setPointerCapture = () => {};
const send = (type, i) => { const [x, y] = Array.isArray(i) ? i : dev.project(i); view.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 7, bubbles: true, button: 0 })); };
window.T = {
  wait, send,
  async tap(i) { send('pointerdown', i); await wait(40); send('pointerup', i); },
  async lure(a, b, hold = 0, drag = 60) { send('pointerdown', a); if (hold) await wait(hold); else for (let i = 0; i < 300 && dev.g.holding && dev.g.timing() < 1; i++) await wait(12); send('pointermove', b); await wait(drag); send('pointerup', b); },
  ready: () => dev.g.slots.filter(s => s.state === 'ready' && !dev.g.catOn(s.i) && dev.g.bully?.slot !== s.i && !(dev.g.needy?.id === 'fake' && s.i % 3 === dev.g.needy.col)).map(s => s.i),
  async play(o = {}) {
    while (!dev.g.over) {
      if (o.bell) { dev.g.ding(); dev.g.point(); } dev.g.pull();
      const l = T.ready(); if (l.length < 2 || dev.g.lock > 0) { await wait(80); continue; }
      const to = l[Math.floor(Math.random() * l.length)];
      const from = l.filter(i => i !== to).sort((a, b) => Math.abs(b % 3 - to % 3) - Math.abs(a % 3 - to % 3))[0];
      await T.lure(from, to, o.hold ?? 0); await wait(350); const m = T.ready(); if (m.length) await T.tap(m[0]); await wait(o.think ?? 500);
    }
    return { win: dev.g.win, score: dev.g.score, left: dev.g.timeLeft, ...dev.g.stats };
  },
};
