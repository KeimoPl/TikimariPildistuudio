import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const assets = [
  'logo.png', 'company-logo.png', 'video-border.png',
  ...Array.from({ length: 6 }, (_, index) => `rating-${index}.svg`),
];

export default defineConfig({
  base: './',
  build: { rollupOptions: { input: 'studio.html' } },
  plugins: [{
    name: 'studio-assets',
    closeBundle() {
      for (const asset of assets) copyFileSync(asset, `dist/${asset}`);
      const oldPage = readFileSync('old.html', 'utf8').replace("location.href='index.html'", "location.href='studio.html'");
      writeFileSync('dist/old.html', oldPage);
    },
  }],
});
