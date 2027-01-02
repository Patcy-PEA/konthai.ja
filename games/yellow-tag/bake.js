// รวมชิ้นนิ่งที่อยู่ใต้ parent เดียวกันเป็นก้อนใหญ่ ลดจำนวนครั้งสั่งวาดต่อเฟรม
// import จาก path ตรง (ไม่ใช่ 'three') เพื่อให้เทสใน node รันได้ ใน vite/เบราว์เซอร์เป็นไฟล์เดียวกับ 'three'
import * as THREE from '../../vendor/three.module.js';

// สีเก็บไว้ที่จุดยอดได้เฉพาะวัสดุทึบเรียบๆ ที่เหลือ (มีลาย โปร่ง เรืองแสง) รวมเฉพาะชิ้นที่ใช้วัสดุตัวเดียวกัน
const plain = m => m.type === 'MeshStandardMaterial' && !m.transparent && !m.map && !m.flatShading && m.emissive.getHex() === 0;

/** keep = ชิ้นที่ต้องขยับหรือซ่อนเองทีหลัง ถ้าจะเปลี่ยนสีวัสดุทีหลังให้ส่ง recolor = false */
export function bake(parent, recolor = true, keep = new Set()) {
  const groups = new Map(), flat = m => recolor && plain(m);
  for (const m of parent.children) {
    if (!m.isMesh || m.isInstancedMesh || m.children.length || !m.visible || keep.has(m) || Array.isArray(m.material)) continue;
    const x = m.material, key = `${flat(x) ? `${x.roughness}/${x.metalness}/${x.side}` : x.uuid}/${m.castShadow}${m.receiveShadow}`;
    groups.set(key, [...(groups.get(key) ?? []), m]);
  }
  for (const list of groups.values()) {
    if (list.length < 2) continue;
    const first = list[0], base = first.material, paint = flat(base), names = paint ? ['position', 'normal', 'color'] : ['position', 'normal', 'uv'];
    const data = Object.fromEntries(names.map(n => [n, []])), index = []; let from = 0;
    for (const m of list) {
      m.updateMatrix(); const g = m.geometry.clone().applyMatrix4(m.matrix), count = g.getAttribute('position').count;
      for (const n of names) if (n !== 'color') for (const v of g.getAttribute(n).array) data[n].push(v);
      if (paint) { const c = m.material.color; for (let i = 0; i < count; i++) data.color.push(c.r, c.g, c.b); }
      // ของที่ไม่มี index ใส่เลขเรียงให้ ของที่มีอยู่แล้วเลื่อนเลขต่อจากชิ้นก่อน (ไม่แตกจุดยอด กินแรมน้อย)
      if (g.index) for (const i of g.index.array) index.push(i + from); else for (let i = 0; i < count; i++) index.push(i + from);
      from += count; g.dispose();
    }
    const all = new THREE.BufferGeometry(); all.setIndex(index);
    for (const n of names) all.setAttribute(n, new THREE.Float32BufferAttribute(data[n], n === 'uv' ? 2 : 3));
    const material = paint ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: base.roughness, metalness: base.metalness, side: base.side }) : base;
    const one = new THREE.Mesh(all, material); one.castShadow = first.castShadow; one.receiveShadow = first.receiveShadow; parent.remove(...list); parent.add(one);
  }
}
