import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const FRONTEND_DIR = path.dirname(fileURLToPath(import.meta.url));
const SRC_ASSETS_IMAGES = path.resolve(FRONTEND_DIR, 'src', 'assets', 'images');
const SRC_ASSETS_ICONS = path.resolve(FRONTEND_DIR, 'src', 'assets', 'icons');
const DIST_DIR = path.resolve(FRONTEND_DIR, 'dist');

const LEGACY_HTML_ROUTES = new Set([
  '/index.html',
  '/about',
  '/about.html',
  '/books',
  '/books.html',
  '/book-details.html',
  '/gallery',
  '/gallery.html',
  '/contact',
  '/contact.html',
  '/login',
  '/login.html',
  '/register',
  '/register.html',
  '/dashboard',
  '/user-dashboard.html',
  '/loading.html'
]);

function spaRouteRewritePlugin() {
  function rewriteMiddleware(req, res, next) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return next();
    }
    const cleanPath = (req.url || '').split('?')[0];
    if (
      cleanPath.startsWith('/api') ||
      cleanPath.startsWith('/assets') ||
      cleanPath.startsWith('/src') ||
      cleanPath.startsWith('/@') ||
      cleanPath.startsWith('/node_modules')
    ) {
      return next();
    }

    if (LEGACY_HTML_ROUTES.has(cleanPath) || cleanPath.startsWith('/dashboard/')) {
      req.url = '/index.html';
    }
    return next();
  }

  return {
    name: 'spa-route-rewrite',
    configureServer(server) {
      server.middlewares.use(rewriteMiddleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewriteMiddleware);
    }
  };
}

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function serveAndBundleAssetsPlugin() {
  const mimeTypes = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.webp': 'image/webp'
  };

  function middleware(req, res, next) {
    const cleanUrl = (req.url || '').split('?')[0];
    if (!cleanUrl.startsWith('/assets/images/')) {
      return next();
    }

    let fullPath;
    if (cleanUrl.startsWith('/assets/images/logo/')) {
      const iconName = cleanUrl.replace(/^\/assets\/images\/logo\//, '');
      fullPath = path.resolve(SRC_ASSETS_ICONS, iconName);
      if (!fullPath.startsWith(SRC_ASSETS_ICONS) || !fs.existsSync(fullPath)) {
        return next();
      }
    } else {
      const relPath = cleanUrl.replace(/^\/assets\/images\//, '');
      fullPath = path.resolve(SRC_ASSETS_IMAGES, relPath);
      if (!fullPath.startsWith(SRC_ASSETS_IMAGES) || !fs.existsSync(fullPath)) {
        return next();
      }
    }

    const ext = path.extname(fullPath).toLowerCase();
    res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
    fs.createReadStream(fullPath).pipe(res);
  }

  return {
    name: 'serve-and-bundle-assets',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
    closeBundle() {
      copyDirRecursive(SRC_ASSETS_IMAGES, path.join(DIST_DIR, 'assets', 'images'));
      copyDirRecursive(SRC_ASSETS_ICONS, path.join(DIST_DIR, 'assets', 'images', 'logo'));
    }
  };
}

function createApiProxyConfig() {
  return {
    target: process.env.VITE_API_PROXY_TARGET || 'http://localhost:3000',
    changeOrigin: true,
    configure(proxy) {
      proxy.on('error', (_err, _req, res) => {
        if (res && !res.headersSent) {
          res.writeHead(503, { 'Content-Type': 'application/json' });
          res.end(
            JSON.stringify({
              success: false,
              message:
                'BookNest backend server is currently unavailable. Showing offline catalog data.'
            })
          );
        }
      });
    }
  };
}

export default defineConfig({
  plugins: [spaRouteRewritePlugin(), react(), serveAndBundleAssetsPlugin()],
  define: {
    __API_BASE_URL__: JSON.stringify(process.env.VITE_API_BASE_URL || '/api')
  },
  server: {
    port: 5173,
    proxy: {
      '/api': createApiProxyConfig()
    }
  },
  preview: {
    port: 4173,
    proxy: {
      '/api': createApiProxyConfig()
    }
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
