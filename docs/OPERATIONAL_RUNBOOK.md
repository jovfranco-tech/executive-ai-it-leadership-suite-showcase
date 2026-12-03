# Operational Runbook — Executive AI & IT Leadership Suite Showcase

## 1. Purpose & Honest Scope Boundary

`executive-ai-it-leadership-suite-showcase` is a **public static portfolio showcase** and **zero-dependency local interactive architecture preview** for the Executive AI & IT Leadership Suite.

- **Included in scope**:
  - Static architecture overview UI (`public/index.html`, `public/styles.css`, `public/app.js`).
  - Pure ESM showcase catalog, filtering, search, and bounded `localStorage` preference persistence with corruption recovery (`lib/showcase-catalog.mjs`).
  - Visual portfolio assets (`assets/*.webp`).
  - Hardened loopback static preview server (`scripts/preview-server.mjs`), deterministic static bundler (`scripts/build.mjs`), static/security linter (`scripts/lint.mjs`), runtime smoke runner (`scripts/smoke.mjs`), and `node:test` verification suites (`tests/*.test.mjs`).
- **Explicitly excluded (Non-Claims)**:
  - No live production backend, shared database, streaming telemetry pipeline, or active enterprise IAM integration.
  - No commercial capstone source code or SaaS billing (`dim_g_status: NOT_APPLICABLE_BY_PRODUCT_MODEL`).
  - No third-party compliance certification claim (`technical_gold_is_not_third_party_certification: true`).
  - No automatic cloud deployments (`vercel.json` enforces `"git": { "deploymentEnabled": false }`).

---

## 2. Prerequisites

- **Runtime**: Node.js `>= 20.0.0`.
- **Dependencies**: `0` production dependencies and `0` development dependencies (`npm install` is unnecessary; `prod_vulns = 0`).

---

## 3. Standard Local Commands

| Command | Purpose | Expected Result |
| :--- | :--- | :--- |
| `npm run lint` | Syntax check (`node --check`), unsafe DOM sink scan, CSP HTML validation, JSON guardrail validation, and secret scan | `LINT_OK` (exit code `0`) |
| `npm run build` | Package deterministic static bundle into `dist/` with `build-manifest.json` SHA-256 digests and `0` sourcemaps | `BUILD_OK` (exit code `0`) |
| `npm test` | Execute all `tests/*.test.mjs` automated verification suites via built-in `node --test` | All tests passing, `0` failed |
| `npm run smoke` | Start ephemeral loopback HTTP server (`127.0.0.1:0`), validate HTTP `200` + security headers across all routes and assets, verify path-traversal blocking, and shut down cleanly | `SMOKE_OK` (exit code `0`) |
| `npm run verify` | Full end-to-end verification (`lint` + `build` + `test` + `smoke`) | Exit code `0` |
| `npm run preview` | Launch local loopback preview at `http://127.0.0.1:4173` (override via `PORT`) | Serves showcase until `SIGINT`/`SIGTERM` |

---

## 4. Security Controls & Guardrails

1. **Zero-Deployment Guardrail**:
   - `vercel.json` declares `"git": { "deploymentEnabled": false }`.
   - Production or hosted deployment requires explicit owner authorization (`promotion_policy.production_deploy_requires_explicit_authorization: true` in [ALORIA_PRODUCT_STATE.yaml](../ALORIA_PRODUCT_STATE.yaml)).
2. **HTTP Security Headers** (declared in `vercel.json` and enforced identically by `scripts/preview-server.mjs`):
   - `Content-Security-Policy`: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests`
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()`
3. **XSS & Injection Defense**:
   - All dynamic rendering in `public/app.js` uses `document.createElement()` and `.textContent` exclusively (zero `.innerHTML`, `.outerHTML`, `insertAdjacentHTML`, `document.write`, `eval`, or `new Function`).
   - External URLs are validated to require the `https:` protocol before binding to anchor `href` attributes.
   - `public/index.html` contains zero inline `<script>`, inline `style`, or inline `on*` event attributes.
4. **Bounded Client Storage & Corruption Recovery**:
   - `lib/showcase-catalog.mjs` bounds persisted `localStorage` payloads to `1024` bytes (`MAX_STORAGE_BYTES`) and search strings to `120` characters (`MAX_SEARCH_LENGTH`).
   - Invalid JSON, wrong field types, unknown pillars, oversized payloads, or storage access exceptions trigger automatic recovery to safe defaults and surface a clear UI notice.
5. **Loopback Server Containment**:
   - `scripts/preview-server.mjs` binds exclusively to `127.0.0.1`, restricts HTTP methods to `GET` and `HEAD`, allows only explicitly mapped routes under `public/`, `lib/showcase-catalog.mjs`, and `assets/`, and rejects path traversal (`..`, `%2e`, backslashes, null bytes) with `403`.

---

## 5. Verification Matrix

The automated test suite under `tests/` validates:

- `tests/showcase-catalog.test.mjs`: Catalog integrity, pillar filtering, case-insensitive search, literal handling of XSS-like search inputs, KPI summarization, bounded `localStorage` persistence, and corruption recovery.
- `tests/assets-and-links.test.mjs`: Presence, non-zero byte size, and RIFF/WEBP header integrity of all `assets/*.webp` files, plus relative Markdown link and image integrity across `README.md` and `docs/`.
- `tests/governance-and-security.test.mjs`: `ALORIA_PRODUCT_STATE.yaml` schema and honest non-claims contract, `vercel.json` zero-deployment guardrail and strict HTTP security headers, XSS-safe static code checks, and repository-wide secret scan (`0` secrets).
- `tests/runtime-preview-smoke.test.mjs`: Ephemeral loopback HTTP server runtime verification (`200` on `/`, `/styles.css`, `/app.js`, `/lib/showcase-catalog.mjs`, and all `/assets/*.webp`, security headers, `403`/`404` traversal/unknown path checks, `405` method restriction, and guaranteed cleanup in `finally`).

---

## 6. Troubleshooting

- **Port already in use during `npm run preview`**: Run `PORT=4174 npm run preview` (or `$env:PORT=4174; npm run preview` in PowerShell).
- **Corrupted browser state**: Click **Reset Filters** in the showcase UI or clear `aloria.exec_suite_showcase.prefs.v1` in browser `localStorage`; the app also self-recovers automatically on load.
- **Broken asset or Markdown link detected by `npm test`**: Inspect the failing test output to locate the exact file and relative path, restore the target file, and re-run `npm run verify`.
