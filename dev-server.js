/**
 * Local dev server for the whole app INCLUDING the /api/questions function.
 *
 *   npm run build:web      # produce dist/
 *   npm run dev:api        # this server, on http://localhost:8090
 *
 * It reads OPENROUTER_API_KEY from .env.local (gitignored) and runs the real
 * serverless handler, so you can test AI mode end-to-end on your machine with
 * no Vercel account involved. `expo start` alone can't do this — Metro doesn't
 * serve the /api function.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 8090;
const DIST = path.resolve(__dirname, 'dist');

// --- Load .env.local / .env into process.env (no dependency) ---
function loadEnv(file) {
  let text;
  try {
    text = fs.readFileSync(path.resolve(__dirname, file), 'utf8');
  } catch (_) {
    return;
  }
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = val;
  }
}
loadEnv('.env.local');
loadEnv('.env');

const handler = require('./api/questions.js');

const MIME = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.png': 'image/png',
  '.css': 'text/css',
};

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);

    // Route /api/questions to the real serverless handler, adapting the
    // Node req/res to the { query } / res.status().json() shape it expects.
    if (url.pathname === '/api/questions') {
      const query = Object.fromEntries(url.searchParams.entries());
      const wrapped = {
        setHeader: (k, v) => res.setHeader(k, v),
        status(code) {
          res.statusCode = code;
          return this;
        },
        json(obj) {
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(obj));
        },
      };
      try {
        await handler({ method: req.method, query }, wrapped);
      } catch (err) {
        res.statusCode = 500;
        res.end(JSON.stringify({ questions: [], reason: 'handler_threw' }));
      }
      return;
    }

    // Otherwise serve the static build, with SPA fallback to index.html.
    let filePath = path.join(DIST, url.pathname === '/' ? 'index.html' : url.pathname);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST, 'index.html');
    }
    res.setHeader('Content-Type', MIME[path.extname(filePath)] || 'application/octet-stream');
    fs.createReadStream(filePath).pipe(res);
  })
  .listen(PORT, () => {
    const configured = !!process.env.OPENROUTER_API_KEY;
    console.log(`\n  Spirit & Soot dev server → http://localhost:${PORT}`);
    console.log(`  OPENROUTER_API_KEY: ${configured ? 'loaded from .env.local ✓' : 'NOT set — AI mode will show the fallback screen'}`);
    if (!fs.existsSync(DIST)) console.log('  (run `npm run build:web` first — dist/ not found)');
    console.log('');
  });
