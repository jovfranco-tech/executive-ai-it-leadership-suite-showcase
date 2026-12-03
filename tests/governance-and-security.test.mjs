import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function walkTextFiles(dirPath) {
  const results = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === 'dist') {
      continue;
    }
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkTextFiles(full));
    } else if (/\.(js|mjs|json|html|css|md|yaml|yml|txt)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

describe('Governance Contract, Zero-Deployment Guardrail & Security Boundaries', () => {
  it('validates ALORIA_PRODUCT_STATE.yaml schema and honest non-claims contract', () => {
    const yamlPath = path.join(ROOT, 'ALORIA_PRODUCT_STATE.yaml');
    const content = fs.readFileSync(yamlPath, 'utf8');

    const requiredEntries = [
      'schema_version: "1.0"',
      'product: "Executive AI & IT Leadership Suite Showcase"',
      'repository: "jovfranco-tech/executive-ai-it-leadership-suite-showcase"',
      'canonical_branch: "main"',
      'canonical_main_status: "COMPLETE_LOCAL_SCOPE_VERIFIED"',
      'classification: "SHOWCASE_CANONICAL"',
      'dim_g_status: "NOT_APPLICABLE_BY_PRODUCT_MODEL"',
      'is_commercial_target: false',
      'vercel_git_deployment_enabled: false',
      'main_is_not_production_claim: true',
      'technical_gold_is_not_third_party_certification: true',
      'commercial_proof_is_separate: true',
      'synthetic_data_only: true',
      'preserve_non_claims: true',
      'production_deploy_requires_explicit_authorization: true'
    ];

    for (const expected of requiredEntries) {
      assert.ok(
        content.includes(expected),
        `ALORIA_PRODUCT_STATE.yaml missing required contract entry: ${expected}`
      );
    }
  });

  it('validates vercel.json zero-deployment guardrail and strict HTTP security headers', () => {
    const vercelPath = path.join(ROOT, 'vercel.json');
    const vercel = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));

    assert.equal(vercel?.git?.deploymentEnabled, false, 'git.deploymentEnabled must be false');
    assert.ok(Array.isArray(vercel.headers), 'vercel.json must define headers array');

    const globalRule = vercel.headers.find((h) => h.source === '/(.*)');
    assert.ok(globalRule, 'vercel.json must contain a /(.*) global header rule');

    const headerMap = new Map(globalRule.headers.map((h) => [h.key, h.value]));
    const csp = headerMap.get('Content-Security-Policy') ?? '';
    assert.ok(csp.includes("default-src 'self'"), 'CSP must enforce default-src self');
    assert.ok(csp.includes("script-src 'self'"), 'CSP must enforce script-src self');
    assert.ok(csp.includes("object-src 'none'"), 'CSP must block object-src');
    assert.ok(csp.includes("frame-ancestors 'none'"), 'CSP must block frame-ancestors');
    assert.ok(!csp.includes('unsafe-inline'), 'CSP must not allow unsafe-inline');
    assert.ok(!csp.includes('unsafe-eval'), 'CSP must not allow unsafe-eval');

    assert.equal(headerMap.get('X-Content-Type-Options'), 'nosniff');
    assert.equal(headerMap.get('X-Frame-Options'), 'DENY');
    assert.ok((headerMap.get('Referrer-Policy') ?? '').length > 0);
    assert.ok((headerMap.get('Permissions-Policy') ?? '').includes('camera=()'));
  });

  it('verifies zero-production-dependency package.json and zero GitHub Actions workflows', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    assert.equal(Object.keys(pkg.dependencies ?? {}).length, 0);
    assert.equal(Object.keys(pkg.devDependencies ?? {}).length, 0);
    for (const scriptName of ['build', 'lint', 'test', 'smoke', 'verify']) {
      assert.equal(typeof pkg.scripts?.[scriptName], 'string', `Missing npm script: ${scriptName}`);
    }

    assert.equal(
      fs.existsSync(path.join(ROOT, '.github', 'workflows')),
      false,
      'No .github/workflows directory should be added'
    );
  });

  it('verifies strict XSS-safe DOM rendering and CSP compliance in public/ and lib/', () => {
    const appJs = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
    const catalogMjs = fs.readFileSync(path.join(ROOT, 'lib', 'showcase-catalog.mjs'), 'utf8');
    const html = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');

    for (const [label, source] of [
      ['public/app.js', appJs],
      ['lib/showcase-catalog.mjs', catalogMjs]
    ]) {
      assert.equal(/\.innerHTML\b/.test(source), false, `${label} must not use innerHTML`);
      assert.equal(/\.outerHTML\b/.test(source), false, `${label} must not use outerHTML`);
      assert.equal(/insertAdjacentHTML/.test(source), false, `${label} must not use insertAdjacentHTML`);
      assert.equal(/\bdocument\.write\s*\(/.test(source), false, `${label} must not use document.write`);
      assert.equal(/\beval\s*\(/.test(source), false, `${label} must not use eval`);
      assert.equal(/\bnew\s+Function\s*\(/.test(source), false, `${label} must not use new Function`);
    }

    assert.ok(appJs.includes('.textContent'), 'public/app.js must use safe .textContent rendering');
    assert.equal(/<script(?![^>]*\bsrc=)[^>]*>/i.test(html), false, 'index.html must not contain inline scripts');
    assert.equal(/\son[a-z]+\s*=/i.test(html), false, 'index.html must not contain inline event handlers');
    assert.equal(/\sstyle\s*=/i.test(html), false, 'index.html must not contain inline styles');
  });

  it('performs repository-wide secret scan and verifies 0 secrets found', () => {
    const secretPatterns = [
      { name: 'GitHub Token', regex: /\bgh[pousr]_[A-Za-z0-9]{20,}\b/ },
      { name: 'OpenAI/Anthropic Key', regex: /\bsk-[A-Za-z0-9_-]{20,}\b/ },
      { name: 'AWS Key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
      { name: 'Private Key', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
      { name: 'Vercel Token', regex: /\bvercel_[A-Za-z0-9]{20,}\b/ },
      { name: 'Bearer Token Literal', regex: /Authorization:\s*Bearer\s+[A-Za-z0-9._-]{20,}/i }
    ];

    const files = walkTextFiles(ROOT);
    const findings = [];
    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      for (const pattern of secretPatterns) {
        if (pattern.regex.test(text)) {
          findings.push(`${pattern.name} in ${path.relative(ROOT, file)}`);
        }
      }
    }

    assert.deepEqual(findings, [], `Secrets detected: ${findings.join('; ')}`);
  });
});
