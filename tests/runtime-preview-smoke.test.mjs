import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { startPreviewServer } from '../scripts/preview-server.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

describe('Live Local Loopback HTTP Preview Runtime Smoke', () => {
  it('serves /, /styles.css, /app.js, /lib/showcase-catalog.mjs, and all assets with HTTP 200 and strict security headers', async () => {
    const instance = await startPreviewServer({ host: '127.0.0.1', port: 0, rootDir: ROOT });

    try {
      const rootRes = await fetch(`${instance.baseUrl}/`);
      assert.equal(rootRes.status, 200);
      assert.match(rootRes.headers.get('content-type') ?? '', /text\/html/);
      const html = await rootRes.text();
      assert.ok(html.includes('Executive AI &amp; IT Leadership Suite'));
      assert.ok(html.includes('/assets/suite-architecture.webp'));
      assert.ok(html.includes('<script type="module" src="/app.js"></script>'));

      // Security headers verification
      assert.equal(rootRes.headers.get('x-content-type-options'), 'nosniff');
      assert.equal(rootRes.headers.get('x-frame-options'), 'DENY');
      assert.ok((rootRes.headers.get('content-security-policy') ?? '').includes("default-src 'self'"));
      assert.ok((rootRes.headers.get('referrer-policy') ?? '').includes('strict-origin'));
      assert.ok((rootRes.headers.get('permissions-policy') ?? '').includes('camera=()'));

      // CSS & JS modules
      for (const [route, expectedMime] of [
        ['/styles.css', /text\/css/],
        ['/app.js', /application\/javascript/],
        ['/lib/showcase-catalog.mjs', /application\/javascript/]
      ]) {
        const res = await fetch(`${instance.baseUrl}${route}`);
        assert.equal(res.status, 200, `Expected 200 on ${route}`);
        assert.match(res.headers.get('content-type') ?? '', expectedMime);
        const text = await res.text();
        assert.ok(text.length > 100, `Expected substantial payload on ${route}`);
      }

      // All .webp assets
      const webpFiles = fs
        .readdirSync(path.join(ROOT, 'assets'))
        .filter((name) => name.endsWith('.webp'))
        .sort();
      assert.equal(webpFiles.length, 8);

      for (const assetName of webpFiles) {
        const res = await fetch(`${instance.baseUrl}/assets/${assetName}`);
        assert.equal(res.status, 200, `Expected 200 on /assets/${assetName}`);
        assert.equal(res.headers.get('content-type'), 'image/webp');
        const bytes = await res.arrayBuffer();
        assert.ok(bytes.byteLength > 1024, `Asset /assets/${assetName} should be >1KB`);
      }

      // HEAD request supported
      const headRes = await fetch(`${instance.baseUrl}/`, { method: 'HEAD' });
      assert.equal(headRes.status, 200);
    } finally {
      await instance.close();
    }
  });

  it('rejects path traversal, unknown routes, and non-GET/HEAD methods cleanly', async () => {
    const instance = await startPreviewServer({ host: '127.0.0.1', port: 0, rootDir: ROOT });

    try {
      for (const badPath of [
        '/../ALORIA_PRODUCT_STATE.yaml',
        '/assets/..%2fpackage.json',
        '/assets/..\\vercel.json',
        '/package.json',
        '/ALORIA_PRODUCT_STATE.yaml',
        '/non-existent-route'
      ]) {
        const res = await fetch(`${instance.baseUrl}${badPath}`);
        assert.ok(
          res.status === 403 || res.status === 404,
          `Expected 403 or 404 for ${badPath}, got ${res.status}`
        );
        assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
        assert.equal(res.headers.get('x-frame-options'), 'DENY');
      }

      const postRes = await fetch(`${instance.baseUrl}/`, { method: 'POST' });
      assert.equal(postRes.status, 405);
      assert.equal(postRes.headers.get('allow'), 'GET, HEAD');
    } finally {
      await instance.close();
    }
  });
});
