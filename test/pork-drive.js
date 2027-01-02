// บอตเล่นเกมหมูปิ้งผ่านปุ่มจริงบนหน้าจอ: เปิดเกมด้วย ?dev เริ่มเล่นแล้วสั่ง bot(400) หรือ bot(400, { noShoo: true })
window.tap=e=>e&&e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,button:0}));
window.bot=(ms=400,opt={})=>{clearInterval(window.bi);window.bi=setInterval(()=>{const g=window.pork,Q=s=>document.querySelector(s),A=s=>[...document.querySelectorAll(s)];
 if(Q('.brief-go'))return Q('.brief-go').click();
 if(!g||g.phase!=='play')return;
 const go=Q('.card-serve');if(go)return tap(go);
 if(g.cutter&&!opt.noShoo)return tap(Q('.do-shoo'));
 if(g.guest&&Q('.rest button[data-done="good"]'))return tap(Q('.guest'));
 // ของบนการ์ดก่อน: ชิปที่ยังไม่ครบตามออเดอร์
 const chip=Q('.card [data-chip][data-want="true"][data-ok="false"][data-over="false"]');if(chip)return tap(chip);
 const need=(c,k)=>c.need[k]-c.got.filter(s=>s.kind===k).length,pick=k=>g.cards.findIndex(c=>need(c,k)>0);
 const rest=g.tray.findIndex(s=>pick(s.kind)>=0);if(rest>=0){g.select(pick(g.tray[rest].kind));return tap(A('.rest button')[rest]);}
 const cells=A('.cell'),hot=cells.findIndex(c=>['good','warn','burnt'].includes(c.dataset.state));
 if(hot>=0){const s=g.slots[hot],i=s?pick(s.kind):-1;if(i>=0)g.select(i);return tap(cells[hot]);}
 if(g.slots.includes(null)){const trays=A('.meat');for(const[n,k]of['lean','fat'].entries()){const want=g.cards.reduce((a,c)=>a+Math.max(0,need(c,k)),0),have=[...g.slots,...g.tray].filter(s=>s&&s.kind===k).length;if(want>have&&trays[n])return tap(trays[n]);}}
},ms)};
