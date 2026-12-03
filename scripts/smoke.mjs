import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startPreviewServer } from './preview-server.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const assetRoutes = fs
  .readdirSync(path.join(ROOT, 'assets'))
  .filter((name) => name.endsWith('.webp'))
  .sort()
  .map((name) => `/assets/${name}`);

const expectedRoutes = [
  '/',
  '/styles.css',
  '/app.js',
  '/lib/showcase-catalog.mjs',
  ...assetRoutes
];

const instance = await startPreviewServer({ host: '127.0.0.1', port: 0, rootDir: ROOT });

try {
  for (const route of expectedRoutes) {
    const response = await fetch(`${instance.baseUrl}${route}`);
    assert.equal(response.status, 200, `Expected HTTP 200 for ${route}, got ${response.status}`);
    const body = await response.arrayBuffer();
    assert.ok(body.byteLength > 0, `Expected non-empty response body for ${route}`);

    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('x-frame-options'), 'DENY');
    assert.ok(response.headers.get('content-security-policy')?.includes("default-src 'self'"));
    assert.ok(response.headers.get('referrer-policy'));
    assert.ok(response.headers.get('permissions-policy'));
  }

  // Verify path traversal is blocked
  const traversalRes = await fetch(`${instance.baseUrl}/assets/..%2fpackage.json`);
  assert.ok(
    traversalRes.status === 403 || traversalRes.status === 404,
    `Expected 403/404 for traversal probe, got ${traversalRes.status}`
  );

  console.log(
    `SMOKE_OK: ${expectedRoutes.length} routes returned HTTP 200 with strict security headers on ${instance.baseUrl}; traversal blocked.`
  );
} finally {
  await instance.close();
}
