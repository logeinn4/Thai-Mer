// Tiny static server for local development. No dependencies.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const port = Number(process.env.PORT) || 5173;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
};

createServer(async (req, res) => {
  // Spotify only accepts sign-ins from 127.0.0.1, so keep everyone on that address.
  if (/^localhost(:|$)/i.test(req.headers.host ?? '')) {
    res.writeHead(302, { Location: `http://127.0.0.1:${port}${req.url}` }).end();
    return;
  }
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const file = resolve(join(root, path.endsWith('/') ? `${path}index.html` : path));
    const inside = file.startsWith(root + sep);
    const hidden = file.slice(root.length).split(sep).some((part) => part.startsWith('.'));
    if (!inside || hidden) throw new Error('not found');
    const body = await readFile(file);
    res.writeHead(200, {
      'Content-Type': types[extname(file)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
      // YouTube refuses to play (error 153) if the page hides its origin.
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`Thai-Mer is running at http://127.0.0.1:${port}`));
