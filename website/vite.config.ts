import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

function showroomAssetsDevPlugin() {
  return {
    name: 'showroom-static-assets',
    configureServer(server: {
      middlewares: {
        use: (
          handler: (
            req: { url?: string },
            res: {
              statusCode: number;
              setHeader: (name: string, value: string) => void;
              end: (body?: string | Buffer) => void;
            },
            next: () => void,
          ) => void,
        ) => void;
      };
    }) {
      server.middlewares.use(async (req, res, next) => {
        const rawUrl = (req.url || '/').split('?')[0];
        if (rawUrl === '/style.css') {
          res.setHeader('Content-Type', 'text/css; charset=utf-8');
          res.end(fs.readFileSync(path.join(repoRoot, 'scripts', 'site', 'style.css')));
          return;
        }
        const iconTypes: Record<string, string> = {
          '/logo.svg': 'image/svg+xml',
          '/favicon.ico': 'image/x-icon',
          '/favicon-32.png': 'image/png',
          '/apple-touch-icon.png': 'image/png',
          '/icon-512.png': 'image/png',
        };
        if (iconTypes[rawUrl]) {
          res.setHeader('Content-Type', iconTypes[rawUrl]);
          res.end(fs.readFileSync(path.join(repoRoot, 'assets', rawUrl.slice(1))));
          return;
        }
        if (rawUrl === '/skills-index.json') {
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(fs.readFileSync(path.join(repoRoot, 'skills-index.json')));
          return;
        }
        if (rawUrl.startsWith('/fonts/')) {
          const fontName = path.basename(rawUrl);
          const fontPath = path.join(repoRoot, 'assets', 'fonts', fontName);
          if (fs.existsSync(fontPath)) {
            res.setHeader('Content-Type', 'font/woff2');
            res.end(fs.readFileSync(fontPath));
            return;
          }
        }
        if (rawUrl.startsWith('/studies/') && rawUrl.endsWith('.svg')) {
          const category = rawUrl.slice('/studies/'.length, -'.svg'.length);
          const studiesModuleUrl = `${pathToFileURL(path.join(repoRoot, 'scripts', 'site', 'studies.mjs')).href}?t=${Date.now()}`;
          const { studySvg } = (await import(studiesModuleUrl)) as {
            studySvg: (cat: string) => string;
          };
          res.setHeader('Content-Type', 'image/svg+xml');
          res.end(studySvg(category));
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), showroomAssetsDevPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    cssMinify: false,
    target: 'es2022',
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      input: path.resolve(__dirname, 'src/main.tsx'),
      output: {
        entryFileNames: 'assets/showroom.js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
        manualChunks(id) {
          if (id.includes('node_modules/three/')) {
            return 'three-core';
          }
          if (
            id.includes('node_modules/@react-three/') ||
            id.includes('node_modules/three-stdlib/') ||
            id.includes('node_modules/maath/') ||
            id.includes('node_modules/suspend-react/') ||
            id.includes('node_modules/troika-')
          ) {
            return 'r3f-vendor';
          }
          if (id.includes('node_modules/gsap/') || id.includes('node_modules/motion/') || id.includes('node_modules/framer-motion/')) {
            return 'motion-vendor';
          }
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/') || id.includes('node_modules/scheduler/')) {
            return 'react-vendor';
          }
          return undefined;
        },
      },
    },
  },
});
