import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  ARCHITECTURE_DIAGRAM,
  CAPSTONE_OVERVIEW,
  SHOWCASE_MODULES
} from '../lib/showcase-catalog.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function collectActiveMarkdownFiles(rootDir) {
  const files = [];
  for (const top of ['README.md', 'SECURITY.md']) {
    const abs = path.join(rootDir, top);
    if (fs.existsSync(abs)) {
      files.push(abs);
    }
  }

  function walkDocs(dir) {
    if (!fs.existsSync(dir)) {
      return;
    }
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = path.relative(rootDir, full).replace(/\\/g, '/');
      // Verbatim archived copies from historical branches are preserved untouched
      if (rel.startsWith('docs/history/') && rel.includes('/files/')) {
        continue;
      }
      if (entry.isDirectory()) {
        walkDocs(full);
      } else if (entry.name.endsWith('.md')) {
        files.push(full);
      }
    }
  }

  walkDocs(path.join(rootDir, 'docs'));
  return files;
}

function extractRelativeTargets(markdown) {
  const targets = [];
  // Strip fenced code blocks to avoid false positives on code snippets
  const withoutFences = markdown.replace(/```[\s\S]*?```/g, '');

  // Markdown links & images: [text](target) or ![alt](target)
  const mdLinkRegex = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  for (const match of withoutFences.matchAll(mdLinkRegex)) {
    targets.push(match[1]);
  }

  // HTML img src="..." or a href="..."
  const htmlAttrRegex = /\b(?:src|href)="([^"]+)"/g;
  for (const match of withoutFences.matchAll(htmlAttrRegex)) {
    targets.push(match[1]);
  }

  return targets.filter((target) => {
    if (!target || target.startsWith('#')) return false;
    if (/^(?:https?:|mailto:|tel:|data:)/i.test(target)) return false;
    return true;
  });
}

describe('Asset Integrity & Markdown Relative Link Integrity', () => {
  it('verifies every asset in assets/ exists, is non-zero, and has valid RIFF/WEBP magic bytes', () => {
    const assetsDir = path.join(ROOT, 'assets');
    const files = fs.readdirSync(assetsDir).filter((name) => !name.startsWith('.'));
    assert.ok(files.length >= 8, `Expected at least 8 assets, found ${files.length}`);

    for (const name of files) {
      const full = path.join(assetsDir, name);
      const stat = fs.statSync(full);
      assert.ok(stat.isFile(), `${name} must be a regular file`);
      assert.ok(stat.size > 1024, `${name} must be non-empty (>1KB), got ${stat.size} bytes`);

      if (name.endsWith('.webp')) {
        const header = fs.readFileSync(full).subarray(0, 12);
        assert.equal(header.subarray(0, 4).toString('ascii'), 'RIFF', `${name} missing RIFF header`);
        assert.equal(header.subarray(8, 12).toString('ascii'), 'WEBP', `${name} missing WEBP signature`);
      }
    }
  });

  it('verifies every catalog module, architecture diagram, and capstone asset resolves on disk', () => {
    const expectedRepoAssets = [
      ARCHITECTURE_DIAGRAM.repoAssetPath,
      CAPSTONE_OVERVIEW.repoAssetPath,
      ...SHOWCASE_MODULES.map((m) => m.repoAssetPath)
    ];

    for (const relPath of expectedRepoAssets) {
      const absPath = path.join(ROOT, relPath);
      assert.ok(fs.existsSync(absPath), `Catalog asset missing on disk: ${relPath}`);
      assert.ok(fs.statSync(absPath).size > 0, `Catalog asset empty on disk: ${relPath}`);
    }
  });

  it('verifies all Markdown relative links and image paths across README.md, SECURITY.md, and docs/ resolve cleanly', () => {
    const mdFiles = collectActiveMarkdownFiles(ROOT);
    assert.ok(mdFiles.length >= 4, `Expected at least 4 active markdown files, found ${mdFiles.length}`);

    const broken = [];
    for (const mdFile of mdFiles) {
      const content = fs.readFileSync(mdFile, 'utf8');
      const targets = extractRelativeTargets(content);
      for (const rawTarget of targets) {
        const cleanTarget = rawTarget.split('#')[0].split('?')[0];
        if (!cleanTarget) continue;
        const resolved = path.resolve(path.dirname(mdFile), cleanTarget);
        if (!fs.existsSync(resolved)) {
          broken.push(`${path.relative(ROOT, mdFile)} -> ${rawTarget}`);
        }
      }
    }

    assert.deepEqual(broken, [], `Broken relative Markdown links found: ${broken.join(', ')}`);
  });
});
