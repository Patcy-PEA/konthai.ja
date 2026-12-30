import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// build ออกไปที่ games/moo-ping ของหน้ารวม เพราะ GitHub Pages เสิร์ฟไฟล์จาก main ตรงๆ
// @seat = ของที่ใช้ร่วมกับเกมรถไฟฟ้า (ตุ๊กตา เสียง ปุ่ม) @shot = หน้าตาจากเกมถ่ายรูป
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: { dedupe: ['react', 'react-dom'], alias: { three: at('../../vendor/three.module.js'), '@rounded': at('../../vendor/RoundedBoxGeometry.js'), '@dolls': at('../../games/yellow-tag/models.js'), '@seat': at('../seat-war/src'), '@shot': at('../main-shot/src') } },
  server: { port: 5240, fs: { allow: [at('../..')] } },
  build: { outDir: at('../../games/moo-ping'), emptyOutDir: true, chunkSizeWarningLimit: 1200 },
});
