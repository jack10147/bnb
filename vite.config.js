import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

// Офлайн: после сборки кладёт в dist/sw.js service worker со списком всех файлов оболочки (sw/sw.template.js).
function swPlugin() {
  let outDir, root;
  const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
  return {
    name: 'bnb-sw',
    apply: 'build',
    configResolved(c) { root = c.root; outDir = resolve(c.root, c.build.outDir); },
    closeBundle() {
      const files = walk(outDir).map((f) => relative(outDir, f).split('\\').join('/'))
        .filter((f) => f !== 'sw.js' && f !== '.nojekyll').sort();
      const h = createHash('sha1');
      files.forEach((f) => { h.update(f); h.update(readFileSync(join(outDir, f))); });
      const version = h.digest('hex').slice(0, 10);
      const precache = ['', ...files];
      const tpl = readFileSync(resolve(root, 'sw', 'sw.template.js'), 'utf8');
      writeFileSync(join(outDir, 'sw.js'), tpl.replaceAll('__VERSION__', version).replace('__PRECACHE__', JSON.stringify(precache)));
    },
  };
}

// GitHub Pages: сайт живёт по адресу https://<user>.github.io/bnb/ (репозиторий переименован из winter-arc в bnb)
// По умолчанию base = '/bnb/' (абсолютные пути к ассетам под подпапкой репозитория).
// Для другого хостинга/подпапки: VITE_BASE=./ npm run build  (относительные пути — работают где угодно)
// или VITE_BASE=/ npm run build (корень домена). В dev-режиме всегда '/'.
export default defineConfig(({ command, isPreview }) => ({
  plugins: [react(), swPlugin()],
  define:{__RPG_ASSETS__:JSON.stringify(existsSync(resolve('public/sport/rpg'))?readdirSync(resolve('public/sport/rpg')).filter(f=>/\.(webp|png|jpe?g|gif|mp4|webm)$/i.test(f)).map(f=>'sport/rpg/'+f):[])},
  build: { chunkSizeWarningLimit: 700, rollupOptions: { output: { manualChunks: { recharts: ['recharts'], react: ['react', 'react-dom'] } } } },
  base: command === 'serve' && !isPreview ? '/' : process.env.VITE_BASE || '/bnb/',
}));
