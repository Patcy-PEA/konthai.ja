import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// build ออกไปที่ games/seat-war ของหน้ารวม เพราะ GitHub Pages เสิร์ฟไฟล์จาก main ตรงๆ
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { three: at('../../vendor/three.module.js'), '@rounded': at('../../vendor/RoundedBoxGeometry.js'), '@dolls': at('../../games/yellow-tag/models.js') } },
  server: { port: 5220, fs: { allow: [at('../..')] } },
  build: { outDir: at('../../games/seat-war'), emptyOutDir: true, chunkSizeWarningLimit: 1200 },
});
