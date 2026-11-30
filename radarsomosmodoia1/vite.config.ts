import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

function copyStaticAssetsPlugin(): Plugin {
  return {
    name: 'copy-static-assets',
    closeBundle() {
      const rootDir = __dirname;
      const distDir = path.resolve(rootDir, 'dist');

      const assetsSrc = path.resolve(rootDir, 'assets');
      const assetsDest = path.resolve(distDir, 'assets');
      if (fs.existsSync(assetsSrc)) {
        fs.cpSync(assetsSrc, assetsDest, { recursive: true, force: true });
      }

      for (const file of ['_headers', '_redirects', 'robots.txt']) {
        const src = path.resolve(rootDir, file);
        const dest = path.resolve(distDir, file);
        if (fs.existsSync(src)) {
          fs.copyFileSync(src, dest);
        }
      }
    },
  };
}

function mpaDevRewritePlugin(): Plugin {
  return {
    name: 'mpa-dev-rewrite',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = (req.url || '').split('?')[0];
        if (url === '/privacidad') {
          req.url = '/privacidad.html';
        } else if (
          url === '/login' ||
          url.startsWith('/login/') ||
          url === '/app' ||
          url.startsWith('/app/')
        ) {
          req.url = '/app.html';
        }
        next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), mpaDevRewritePlugin(), copyStaticAssetsPlugin()],
  publicDir: false,
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        app: path.resolve(__dirname, 'app.html'),
        privacidad: path.resolve(__dirname, 'privacidad.html'),
        notfound: path.resolve(__dirname, '404.html'),
      },
    },
  },
});
