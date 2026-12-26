import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function loadDotEnvFile(filename) {
  const filePath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(filePath)) return;

  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;

    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function attachResponseHelpers(res) {
  if (typeof res.status !== 'function') {
    res.status = (code) => {
      res.statusCode = code;
      return res;
    };
  }
  if (typeof res.json !== 'function') {
    res.json = (payload) => {
      if (!res.getHeader('Content-Type')) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
      }
      res.end(JSON.stringify(payload));
      return res;
    };
  }
  return res;
}

// Dev-only plugin so /api/contact and /api/health run inside `npm run dev`
// (Vercel runs api/*.js natively as Serverless Functions in production).
function localApiDevPlugin() {
  return {
    name: 'local-api-dev-middleware',
    apply: 'serve',
    configureServer(server) {
      loadDotEnvFile('.env.local');
      loadDotEnvFile('.env');

      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url || '').split('?')[0];
        if (pathname !== '/api/contact' && pathname !== '/api/health') {
          return next();
        }

        try {
          attachResponseHelpers(res);
          const relPath = pathname === '/api/contact' ? 'api/contact.js' : 'api/health.js';
          const moduleUrl = pathToFileURL(path.resolve(process.cwd(), relPath)).href;
          const handlerModule = await import(moduleUrl);
          await handlerModule.default(req, res);
        } catch (error) {
          console.error('[local-api-dev]', error);
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.end(JSON.stringify({ ok: false, error: 'Local API handler error.' }));
          }
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [tailwindcss(), react(), localApiDevPlugin()],
  build: {
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'motion-vendor': ['framer-motion'],
          'icons-vendor': ['lucide-react', 'react-icons'],
        },
      },
    },
  },
  server: {
    host: true,
    port: 5173,
    open: false,
    watch: {
      ignored: [
        '**/website demo image/**',
        '**/Certificates/**',
        '**/Companylogo/**',
        '**/public/images/**',
      ],
    },
  },
});
