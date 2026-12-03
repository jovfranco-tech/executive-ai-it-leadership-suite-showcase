import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const errors = [];

function walkFiles(dirPath, predicate) {
  const results = [];
  if (!fs.existsSync(dirPath)) {
    return results;
  }
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === 'dist') {
      continue;
    }
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, predicate));
    } else if (!predicate || predicate(full)) {
      results.push(full);
    }
  }
  return results;
}

// 1. Syntax check all JS/MJS files via node --check
const jsFiles = walkFiles(ROOT, (f) => f.endsWith('.js') || f.endsWith('.mjs'));
for (const file of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (err) {
    errors.push(`Syntax error in ${path.relative(ROOT, file)}: ${err.message}`);
  }
}

// 2. Enforce zero unsafe DOM / eval sinks in runtime code (public/ and lib/)
const unsafePatterns = [
  { name: 'innerHTML', regex: /\.innerHTML\b/ },
  { name: 'outerHTML', regex: /\.outerHTML\b/ },
  { name: 'insertAdjacentHTML', regex: /\.insertAdjacentHTML\s*\(/ },
  { name: 'document.write', regex: /\bdocument\.write\s*\(/ },
  { name: 'eval', regex: /\beval\s*\(/ },
  { name: 'new Function', regex: /\bnew\s+Function\s*\(/ }
];

for (const dirName of ['public', 'lib']) {
  const runtimeFiles = walkFiles(path.join(ROOT, dirName), (f) => /\.(js|mjs|html)$/.test(f));
  for (const file of runtimeFiles) {
    const content = fs.readFileSync(file, 'utf8');
    for (const check of unsafePatterns) {
      if (check.regex.test(content)) {
        errors.push(`Unsafe sink (${check.name}) detected in ${path.relative(ROOT, file)}`);
      }
    }
  }
}

// 3. Enforce strict CSP compatibility in public/index.html (no inline script/style/handlers)
const htmlPath = path.join(ROOT, 'public', 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(html)) {
  errors.push('Inline <script> tag detected in public/index.html');
}
if (/\son[a-z]+\s*=/i.test(html)) {
  errors.push('Inline on* event handler detected in public/index.html');
}
if (/\sstyle\s*=/i.test(html)) {
  errors.push('Inline style attribute detected in public/index.html');
}

// 4. Validate JSON configs & zero production dependencies
for (const jsonName of ['package.json', 'vercel.json']) {
  const full = path.join(ROOT, jsonName);
  try {
    const parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
    if (jsonName === 'package.json') {
      const depCount = Object.keys(parsed.dependencies ?? {}).length;
      if (depCount > 0) {
        errors.push(`package.json must have 0 production dependencies (found ${depCount})`);
      }
    }
    if (jsonName === 'vercel.json') {
      if (parsed?.git?.deploymentEnabled !== false) {
        errors.push('vercel.json must enforce git.deploymentEnabled === false');
      }
    }
  } catch (err) {
    errors.push(`Invalid JSON in ${jsonName}: ${err.message}`);
  }
}

// 5. Secret pattern scan across tracked text files
const secretPatterns = [
  { name: 'GitHub PAT', regex: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/ },
  { name: 'OpenAI/Anthropic Key', regex: /\bsk-[A-Za-z0-9_-]{20,}\b/ },
  { name: 'AWS Access Key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: 'Private Key Block', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { name: 'Vercel Token', regex: /\bvercel_[A-Za-z0-9]{20,}\b/ }
];

const textFiles = walkFiles(ROOT, (f) =>
  /\.(js|mjs|json|html|css|md|yaml|yml|txt)$/.test(f)
);
for (const file of textFiles) {
  const content = fs.readFileSync(file, 'utf8');
  for (const pattern of secretPatterns) {
    if (pattern.regex.test(content)) {
      errors.push(`Potential secret (${pattern.name}) found in ${path.relative(ROOT, file)}`);
    }
  }
}

if (errors.length > 0) {
  for (const message of errors) {
    console.error(`LINT_FAIL: ${message}`);
  }
  process.exit(1);
}

console.log(
  `LINT_OK: ${jsFiles.length} JS/MJS files syntax-checked, 0 unsafe DOM sinks, CSP-clean HTML, 0 secrets.`
);
