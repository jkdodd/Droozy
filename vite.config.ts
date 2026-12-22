import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {spawnSync} from 'child_process';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: './',
    plugins: [
      react(),
      tailwindcss(),
      // Copies only actively referenced src/assets/images files into dist/
      // (without deleting unused originals from src/assets/images) and drops
      // chat attachment screenshots from dist/assets/aistudio so GitHub Pages
      // stays lean and fast.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const rootDir = import.meta.dirname;
          const distDir = path.resolve(rootDir, 'dist');
          const srcImages = path.resolve(rootDir, 'src/assets/images');
          const distImages = path.resolve(distDir, 'src/assets/images');
          const rendererFile = path.resolve(rootDir, 'src/utils/specimenRenderer.ts');

          if (fs.existsSync(distDir) && fs.existsSync(srcImages) && fs.existsSync(rendererFile)) {
            const rendererSource = fs.readFileSync(rendererFile, 'utf8');
            const activeFiles = new Set(
              Array.from(
                rendererSource.matchAll(/\/src\/assets\/images\/([a-zA-Z0-9_.-]+)/g),
                (m) => m[1]
              )
            );
            const hasConvert =
              spawnSync('convert', ['-version'], {stdio: 'ignore'}).status === 0;

            fs.mkdirSync(distImages, {recursive: true});
            for (const filename of activeFiles) {
              const from = path.join(srcImages, filename);
              const to = path.join(distImages, filename);
              if (!fs.existsSync(from)) continue;

              if (hasConvert && filename.toLowerCase().endsWith('.jpg')) {
                const maxDim = filename.startsWith('chip_sheet_')
                  ? '560x560>'
                  : filename.startsWith('chip_')
                    ? '280x280>'
                    : filename.includes('_sheet_')
                      ? '1280x1280>'
                      : '680x680>';
                const res = spawnSync(
                  'convert',
                  [
                    from,
                    '-strip',
                    '-resize',
                    maxDim,
                    '-quality',
                    '84',
                    '-sampling-factor',
                    '4:2:0',
                    '-interlace',
                    'Plane',
                    to,
                  ],
                  {stdio: 'ignore'}
                );
                if (res.status === 0) continue;
              }

              fs.copyFileSync(from, to);
            }
          }

          const distAistudio = path.resolve(distDir, 'assets/aistudio');
          if (fs.existsSync(distAistudio)) {
            fs.rmSync(distAistudio, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
