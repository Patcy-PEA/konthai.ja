// บอตเล่นเกมหมูปิ้งผ่านปุ่มจริงบนหน้าจอ: เปิดเกมด้วย ?dev เริ่มเล่นแล้วสั่ง bot(400) หรือ bot(400, { noShoo: true })
window.tap=e=>e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,button:0}));
window.bot=(ms=400,opt={})=>{clearInterval(window.bi);window.bi=setInterval(()=>{const g=window.pork;if(!g||g.phase==='done')return;const Q=s=>document.querySelector(s),S=i=>document.querySelectorAll('.stock button')[i];
 if(g.cutter&&!opt.noShoo)return tap(Q('.do-shoo'));
 const o=g.front().order;const c=[...document.querySelectorAll('.cell')];
 for(let i=0;i<6;i++){const s=g.slots[i];if(s&&s.cook[s.down]>=1.05)return tap(c[i]);}
 const b=g.bag,names=[...document.querySelectorAll('.stock button')],by=t=>names.find(x=>x.textContent.includes(t));
 if(b.rice<o.rice)return tap(by('ข้าว'));if(o.jaew&&!b.jaew)return tap(by('แจ่ว'));if(o.sauce&&!b.sauce)return tap(by('น้ำราด'));
 if(g.enough()&&g.front().walk<=0)return tap(Q('.do-serve'));
 const free=g.slots.findIndex(x=>!x);if(free>=0){const need=f=>g.queue.slice(0,2).reduce((a,c)=>a+(f?c.order.fat:c.order.lean),0)-g.slots.filter(s=>s&&s.fat===f).length-g.tray.filter(s=>s.fat===f).length;if(need(false)>0)return tap(Q('.raw-meat'));if(need(true)>0)return tap(Q('.raw-fat'));}
},ms)};
