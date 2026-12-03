# Security & Responsible Disclosure Policy

## Overview
This repository (`executive-ai-it-leadership-suite-showcase`) is a public static portfolio showcase with a zero-dependency local interactive architecture preview presenting the capabilities, boundaries, and executive positioning of the **Executive AI & IT Leadership Suite**.

## Scope & Disclosures
- **No Production Backend or Secrets**: This repository contains no production backend services, proprietary commercial algorithms, private API keys, backend database schemas, or cloud environment configurations.
- **Strict Static Hardening**: The local preview (`public/`, `lib/showcase-catalog.mjs`, `scripts/preview-server.mjs`) enforces strict CSP (`default-src 'self'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, allowlisted loopback file serving, XSS-safe DOM rendering (`.textContent` only), and zero production npm dependencies.
- **Zero Auto-Deployment Guardrail**: `vercel.json` explicitly sets `"git": { "deploymentEnabled": false }` so commits and merges do not trigger unintended cloud deployments.
- **Synthetic Data**: All visual screenshots, module metadata, and architectural diagrams reflect representative, synthetic portfolio data. No personal, client, customer, employer, or active credential data is included.
- **Commercial Boundaries**: Commercial source code remains private and proprietary. Access may be governed by separate contractual or confidentiality agreements.

## Vulnerability Reporting
If you discover any security vulnerabilities or unintentional disclosures, please report them through:
- **Official Contact Mechanism**: [https://www.jovanfranco.com](https://www.jovanfranco.com)
- **GitHub**: Private Vulnerability Reporting (when enabled on this repository).
