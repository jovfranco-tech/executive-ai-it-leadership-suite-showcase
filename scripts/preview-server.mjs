import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_ROOT = path.resolve(__dirname, '..');

const MIME_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
});

const FALLBACK_HEADERS = Object.freeze({
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests",
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy':
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()'
});

/**
 * Load declarative HTTP security headers from vercel.json so local preview matches policy.
 * @param {string} rootDir
 * @returns {Record<string, string>}
 */
export function loadSecurityHeaders(rootDir = DEFAULT_ROOT) {
  const vercelPath = path.join(rootDir, 'vercel.json');
  try {
    const raw = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));
    const rules = Array.isArray(raw.headers) ? raw.headers : [];
    const globalRule = rules.find((rule) => rule && rule.source === '/(.*)');
    if (globalRule && Array.isArray(globalRule.headers)) {
      const headers = {};
      for (const entry of globalRule.headers) {
        if (entry && typeof entry.key === 'string' && typeof entry.value === 'string') {
          headers[entry.key] = entry.value;
        }
      }
      if (Object.keys(headers).length > 0) {
        return headers;
      }
    }
  } catch {
    // Use strict fallback headers.
  }
  return { ...FALLBACK_HEADERS };
}

/**
 * Resolve a request pathname strictly to an allowlisted file under public/, lib/, or assets/.
 * Returns null if the path is invalid, attempts traversal, or does not exist.
 * @param {string} rawUrlPath
 * @param {string} rootDir
 * @returns {{ status: 200, filePath: string, contentType: string } | { status: 403 | 404 }}
 */
export function resolveStaticRoute(rawUrlPath, rootDir = DEFAULT_ROOT) {
  let pathname;
  try {
    const parsed = new URL(rawUrlPath, 'http://127.0.0.1');
    pathname = decodeURIComponent(parsed.pathname);
  } catch {
    return { status: 403 };
  }

  if (
    pathname.includes('\0') ||
    pathname.includes('\\') ||
    pathname.includes('..') ||
    rawUrlPath.toLowerCase().includes('%2e')
  ) {
    return { status: 403 };
  }

  const publicDir = path.resolve(rootDir, 'public');
  const libDir = path.resolve(rootDir, 'lib');
  const assetsDir = path.resolve(rootDir, 'assets');

  let baseDir;
  let relativeFile;

  if (pathname === '/' || pathname === '/index.html') {
    baseDir = publicDir;
    relativeFile = 'index.html';
  } else if (pathname === '/styles.css' || pathname === '/app.js') {
    baseDir = publicDir;
    relativeFile = pathname.slice(1);
  } else if (pathname === '/lib/showcase-catalog.mjs') {
    baseDir = libDir;
    relativeFile = 'showcase-catalog.mjs';
  } else if (pathname.startsWith('/assets/')) {
    baseDir = assetsDir;
    relativeFile = pathname.slice('/assets/'.length);
    if (!relativeFile || relativeFile.includes('/')) {
      return { status: 404 };
    }
  } else {
    return { status: 404 };
  }

  const resolved = path.resolve(baseDir, relativeFile);
  if (!resolved.startsWith(baseDir + path.sep)) {
    return { status: 403 };
  }

  let stat;
  try {
    stat = fs.statSync(resolved);
  } catch {
    return { status: 404 };
  }

  if (!stat.isFile()) {
    return { status: 404 };
  }

  const ext = path.extname(resolved).toLowerCase();
  const contentType = MIME_TYPES[ext];
  if (!contentType) {
    return { status: 403 };
  }

  return { status: 200, filePath: resolved, contentType };
}

/**
 * Create a hardened local HTTP preview server for the showcase.
 * @param {{ rootDir?: string }} [options]
 */
export function createPreviewServer(options = {}) {
  const rootDir = options.rootDir ?? DEFAULT_ROOT;
  const securityHeaders = loadSecurityHeaders(rootDir);

  return http.createServer((req, res) => {
    const method = req.method ?? 'GET';
    const baseHeaders = {
      ...securityHeaders,
      'Cache-Control': 'no-store'
    };

    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, {
        ...baseHeaders,
        Allow: 'GET, HEAD',
        'Content-Type': 'text/plain; charset=utf-8'
      });
      res.end('Method Not Allowed');
      return;
    }

    const resolution = resolveStaticRoute(req.url ?? '/', rootDir);
    if (resolution.status !== 200) {
      res.writeHead(resolution.status, {
        ...baseHeaders,
        'Content-Type': 'text/plain; charset=utf-8'
      });
      res.end(resolution.status === 403 ? 'Forbidden' : 'Not Found');
      return;
    }

    try {
      const payload = fs.readFileSync(resolution.filePath);
      res.writeHead(200, {
        ...baseHeaders,
        'Content-Type': resolution.contentType,
        'Content-Length': String(payload.byteLength)
      });
      if (method === 'HEAD') {
        res.end();
      } else {
        res.end(payload);
      }
    } catch {
      res.writeHead(500, {
        ...baseHeaders,
        'Content-Type': 'text/plain; charset=utf-8'
      });
      res.end('Internal Server Error');
    }
  });
}

/**
 * Start the loopback HTTP server and return its bound URL plus a clean close() helper.
 * @param {{ host?: string, port?: number, rootDir?: string }} [options]
 */
export async function startPreviewServer(options = {}) {
  const host = options.host ?? '127.0.0.1';
  const port = options.port ?? 0;
  const server = createPreviewServer({ rootDir: options.rootDir });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      server.off('error', reject);
      resolve();
    });
  });

  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to determine bound loopback address.');
  }

  const baseUrl = `http://${host}:${address.port}`;
  const close = () =>
    new Promise((resolve, reject) => {
      server.close((err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });

  return { server, host, port: address.port, baseUrl, close };
}

const isDirectExecution =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectExecution) {
  const port = Number.parseInt(process.env.PORT ?? '4173', 10);
  const instance = await startPreviewServer({
    host: '127.0.0.1',
    port: Number.isFinite(port) && port >= 0 ? port : 4173
  });
  console.log(`Executive AI & IT Leadership Suite Showcase preview running at ${instance.baseUrl}`);

  const shutdown = async () => {
    await instance.close();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}
