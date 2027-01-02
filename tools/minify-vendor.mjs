// บีบ three.js ใน vendor/ (ป้ายเหลืองโหลดไฟล์พวกนี้ตรงๆ) รันซ้ำหลังอัปเดต three: node tools/minify-vendor.mjs
// ใช้ตัวบีบที่มากับ vite ในแอป จึงต้อง npm install ใน apps/seat-war ก่อน
import { readFileSync, writeFileSync } from 'node:fs';
import { minify } from '../apps/seat-war/node_modules/rolldown/dist/utils-index.mjs';

for (const name of ['three.core.js', 'three.module.js']) {
  const file = new URL(`../vendor/${name}`, import.meta.url), src = readFileSync(file, 'utf8');
  const license = src.match(/^\/\*\*[\s\S]*?\*\/\n/)?.[0] ?? '';
  const { code, errors } = await minify(name, src, { module: true });
  if (errors?.length) throw new Error(errors[0].message);
  writeFileSync(file, license + code.replace(license, ''));
}
