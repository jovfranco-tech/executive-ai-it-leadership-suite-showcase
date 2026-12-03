import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

function sha256File(filePath) {
  const buffer = fs.readFileSync(filePath);
  return {
    bytes: buffer.byteLength,
    sha256: crypto.createHash('sha256').update(buffer).digest('hex')
  };
}

function copyFileEnsured(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

const staticFiles = [
  ['public/index.html', 'index.html'],
  ['public/styles.css', 'styles.css'],
  ['public/app.js', 'app.js'],
  ['lib/showcase-catalog.mjs', 'lib/showcase-catalog.mjs']
];

const manifestEntries = [];

for (const [srcRel, destRel] of staticFiles) {
  const srcAbs = path.join(ROOT, srcRel);
  const destAbs = path.join(DIST, destRel);
  if (!fs.existsSync(srcAbs)) {
    throw new Error(`Missing required source file: ${srcRel}`);
  }
  copyFileEnsured(srcAbs, destAbs);
  manifestEntries.push({ file: destRel, ...sha256File(destAbs) });
}

const assetsDir = path.join(ROOT, 'assets');
const assetFiles = fs
  .readdirSync(assetsDir)
  .filter((name) => name.endsWith('.webp'))
  .sort();

if (assetFiles.length === 0) {
  throw new Error('No .webp assets found under assets/');
}

for (const assetName of assetFiles) {
  const srcAbs = path.join(assetsDir, assetName);
  const destRel = `assets/${assetName}`;
  const destAbs = path.join(DIST, destRel);
  copyFileEnsured(srcAbs, destAbs);
  const stats = sha256File(destAbs);
  if (stats.bytes === 0) {
    throw new Error(`Empty asset detected: ${destRel}`);
  }
  manifestEntries.push({ file: destRel, ...stats });
}

// Verify zero sourcemaps in dist
const sourcemapCount = manifestEntries.filter((entry) => entry.file.endsWith('.map')).length;
if (sourcemapCount > 0) {
  throw new Error(`Unexpected sourcemaps in dist/: ${sourcemapCount}`);
}

const manifest = {
  schemaVersion: '1.0.0',
  product: 'executive-ai-it-leadership-suite-showcase',
  sourcemaps: 0,
  filesCount: manifestEntries.length,
  files: manifestEntries
};

fs.writeFileSync(
  path.join(DIST, 'build-manifest.json'),
  JSON.stringify(manifest, null, 2) + '\n',
  'utf8'
);

console.log(
  `BUILD_OK: ${manifestEntries.length} static files packaged to dist/ (sourcemaps=0, assets=${assetFiles.length}).`
);
