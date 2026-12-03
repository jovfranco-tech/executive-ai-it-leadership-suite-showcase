/**
 * Pure catalog, filtering, search, and bounded preference persistence module
 * for the Executive AI & IT Leadership Suite Showcase.
 *
 * Synthetic portfolio data only — no production backend, no live telemetry,
 * and no commercial source code.
 */

export const STORAGE_KEY = 'aloria.exec_suite_showcase.prefs.v1';
export const MAX_STORAGE_BYTES = 1024;
export const MAX_SEARCH_LENGTH = 120;

export const PILLARS = Object.freeze([
  { id: 'all', label: 'All Pillars' },
  { id: 'governance-risk', label: 'AI & Agent Governance' },
  { id: 'delivery-ops', label: 'PMO & IT Operations' },
  { id: 'value-finops', label: 'Portfolio & Hybrid FinOps' }
]);

const VALID_PILLAR_IDS = new Set(PILLARS.map((pillar) => pillar.id));

export const VIEW_MODES = Object.freeze(['grid', 'compact']);
const VALID_VIEW_MODES = new Set(VIEW_MODES);

export const ARCHITECTURE_DIAGRAM = Object.freeze({
  title: 'Executive AI & IT Leadership Suite — Operating Model Overview',
  assetPath: '/assets/suite-architecture.webp',
  repoAssetPath: 'assets/suite-architecture.webp',
  alt: 'Executive AI & IT Leadership Suite Architecture Overview',
  boundaryNotice:
    'Conceptual domain consolidation: the six public demonstrations operate independently with synthetic dataset fixtures. No shared live databases or active production telemetry pipelines are implied.'
});

export const CAPSTONE_OVERVIEW = Object.freeze({
  id: 'executive-command-center',
  title: 'Executive Command Center',
  classification: [
    'PUBLIC_COMMERCIAL_LANDING',
    'FULL_APP_PROTECTION_PENDING',
    'PRIVATE_COMMERCIAL_SOURCE',
    'INTEGRATED_COMMERCIAL_PLATFORM'
  ],
  assetPath: '/assets/executive-command-center-preview.webp',
  repoAssetPath: 'assets/executive-command-center-preview.webp',
  alt: 'Executive Command Center — Commercial Executive Interface',
  landingUrl: 'https://executive-command-center-one.vercel.app/',
  summary:
    'Commercial capstone operating model consolidating executive perspectives across AI risk, agent authority, PMO delivery, SecOps resilience, AI investment, and hybrid FinOps.',
  perspectives: Object.freeze([
    {
      role: 'CAIO / Risk Committee',
      focus: 'AI risk posture and ISO/IEC 42001-inspired governance readiness.'
    },
    {
      role: 'CIO / Operations Leadership',
      focus: 'Operational health, PMO delivery velocity, and hybrid FinOps recovery themes.'
    },
    {
      role: 'CISO / Resilience Leadership',
      focus: 'Security posture, vendor risk, and incident-readiness concepts.'
    }
  ]),
  boundaryNote:
    'Commercial source code, backend schemas, proprietary scoring heuristics, and internal operational routes remain private.'
});

export const SHOWCASE_MODULES = Object.freeze([
  Object.freeze({
    id: 'module-01-governance',
    number: 1,
    title: 'AI Governance Control Tower',
    domain: 'AI governance',
    pillar: 'governance-risk',
    pillarLabel: 'AI & Agent Governance',
    executiveQuestion:
      'Which AI initiatives require stronger controls, evidence, or human oversight?',
    businessProblem:
      'Enterprise difficulty in systematically scoring AI use-case risk, mapping controls, tracking policy exceptions, and preparing for governance audits.',
    audiences: Object.freeze(['Chief AI Officers', 'Chief Risk Officers', 'Enterprise Risk Committees']),
    capabilities: Object.freeze([
      'ISO/IEC 42001-inspired intake scoring',
      'Risk tiering & policy exception tracking',
      'Third-party vendor risk scorecards',
      'Structured evidence ledgers'
    ]),
    maturityLabel: 'Portfolio Prototype — ISO/IEC 42001-inspired functional scope',
    syntheticScope:
      'Representative synthetic data; no real tenant metrics or guaranteed statutory compliance.',
    demoUrl: 'https://ai-governance-control-tower.vercel.app/',
    assetPath: '/assets/module-01-governance.webp',
    repoAssetPath: 'assets/module-01-governance.webp',
    alt: 'AI Governance Control Tower — Executive Dashboard'
  }),
  Object.freeze({
    id: 'module-02-agent-registry',
    number: 2,
    title: 'AI Agent Governance Registry',
    domain: 'Agent governance',
    pillar: 'governance-risk',
    pillarLabel: 'AI & Agent Governance',
    executiveQuestion:
      'Who owns each agent, what can it access, and where must a human approve?',
    businessProblem:
      'Proliferation of autonomous AI agents, tool-calling permissions, and insufficient human oversight gates.',
    audiences: Object.freeze(['CISOs', 'AI Platform Architects', 'IT Governance Directors']),
    capabilities: Object.freeze([
      'Agent inventory & ownership mapping',
      'Permission boundaries & risk classification',
      'Lifecycle state transitions',
      'Human-in-the-loop escalation logs'
    ]),
    maturityLabel: 'Portfolio Prototype — Agent Risk Framework',
    syntheticScope:
      'Synthetic agent configurations and browser-local state; no live enterprise IAM enforcement.',
    demoUrl: 'https://ai-governance-registry.vercel.app/',
    assetPath: '/assets/module-02-agent-registry.webp',
    repoAssetPath: 'assets/module-02-agent-registry.webp',
    alt: 'AI Agent Governance Registry — Connected Systems Map'
  }),
  Object.freeze({
    id: 'module-03-pmo',
    number: 3,
    title: 'PMO Intelligence Suite',
    domain: 'Transformation delivery',
    pillar: 'delivery-ops',
    pillarLabel: 'PMO & IT Operations',
    executiveQuestion:
      'Which programs are drifting, blocked, or consuming capacity without progress?',
    businessProblem:
      'Fragmented visibility across predictive, agile, hybrid, and AI/ML project delivery pipelines.',
    audiences: Object.freeze(['VPs of PMO', 'Program Directors', 'Transformation Leaders']),
    capabilities: Object.freeze([
      'Milestone velocity scoring',
      'Cross-program risk indicators',
      'Delivery bottleneck identification',
      'Cross-project resource allocation views'
    ]),
    maturityLabel: 'Portfolio Demonstration — PMO Risk & Velocity',
    syntheticScope: 'Simulated project telemetry.',
    demoUrl: 'https://pmo-intelligence-suite.vercel.app/',
    assetPath: '/assets/module-03-pmo.webp',
    repoAssetPath: 'assets/module-03-pmo.webp',
    alt: 'PMO Intelligence Suite — Delivery Command Center'
  }),
  Object.freeze({
    id: 'module-04-it-operations',
    number: 4,
    title: 'IT Operations AI Copilot',
    domain: 'Technology operations',
    pillar: 'delivery-ops',
    pillarLabel: 'PMO & IT Operations',
    executiveQuestion:
      'Which incidents and resilience gaps require immediate leadership attention?',
    businessProblem:
      'Extended incident triage timelines and SecOps operational overload.',
    audiences: Object.freeze(['IT Operations Directors', 'Infrastructure Managers', 'SecOps Leads']),
    capabilities: Object.freeze([
      'Incident triage & prioritization',
      'Disaster recovery readiness visibility',
      'Executive operational briefings',
      'Context-aware resolution guidance'
    ]),
    maturityLabel: 'Portfolio Demonstration — SecOps & Incident Triage',
    syntheticScope: 'Simulated incident logs and infrastructure alerts.',
    demoUrl: 'https://it-operations-ai-copilot.vercel.app/',
    assetPath: '/assets/module-04-it-operations.webp',
    repoAssetPath: 'assets/module-04-it-operations.webp',
    alt: 'IT Operations AI Copilot — Operational Triage'
  }),
  Object.freeze({
    id: 'module-05-portfolio',
    number: 5,
    title: 'AI Portfolio Management Board',
    domain: 'AI portfolio investment',
    pillar: 'value-finops',
    pillarLabel: 'Portfolio & Hybrid FinOps',
    executiveQuestion:
      'Which AI initiatives best align investment, risk, and expected value?',
    businessProblem:
      'Misalignment between strategic enterprise goals and tactical AI initiative funding.',
    audiences: Object.freeze(['CIOs', 'Strategy Directors', 'Investment Committees']),
    capabilities: Object.freeze([
      'AI investment prioritization',
      'Value-realization tracking',
      'Strategic alignment scoring',
      'Portfolio risk-return balancing'
    ]),
    maturityLabel: 'Portfolio Demonstration — AI Portfolio Scoring',
    syntheticScope: 'Representative financial models and synthetic initiative scores.',
    demoUrl: 'https://ai-portfolio-management-board.vercel.app/',
    assetPath: '/assets/module-05-portfolio.webp',
    repoAssetPath: 'assets/module-05-portfolio.webp',
    alt: 'AI Portfolio Management Board — Investment Alignment'
  }),
  Object.freeze({
    id: 'module-06-finops',
    number: 6,
    title: 'Hybrid FinOps Command Center',
    domain: 'Hybrid infrastructure economics',
    pillar: 'value-finops',
    pillarLabel: 'Portfolio & Hybrid FinOps',
    executiveQuestion:
      'Where is recoverable waste concentrated across cloud, virtualization, and licenses?',
    businessProblem:
      'Unidentified waste across hybrid cloud, virtualization, storage, and collaboration-license footprints.',
    audiences: Object.freeze(['CIOs', 'FinOps Directors', 'Cloud Operations Leads']),
    capabilities: Object.freeze([
      'Cross-domain waste scoring',
      'Risk-adjusted recoverable savings',
      'Opportunity management workflow',
      'Execution-asset generation'
    ]),
    maturityLabel: 'Portfolio Demonstration — Hybrid Waste Intelligence',
    syntheticScope:
      'Synthetic telemetry exports and browser-local state; distinct from the private Hybrid FinOps Savings Copilot commercial product.',
    demoUrl: 'https://hybrid-finops-cc.vercel.app/dashboard',
    assetPath: '/assets/module-06-finops.webp',
    repoAssetPath: 'assets/module-06-finops.webp',
    alt: 'Hybrid FinOps Command Center — Executive Overview'
  })
]);

export const DEFAULT_PREFERENCES = Object.freeze({
  pillar: 'all',
  query: '',
  viewMode: 'grid',
  showSyntheticDetails: true
});

/**
 * Normalize raw search text to a safe, bounded string.
 * @param {unknown} rawQuery
 * @returns {string}
 */
export function sanitizeSearchQuery(rawQuery) {
  if (typeof rawQuery !== 'string') {
    return '';
  }
  return rawQuery.replace(/\s+/g, ' ').trim().slice(0, MAX_SEARCH_LENGTH);
}

/**
 * Validate and normalize preference objects into safe defaults.
 * @param {unknown} input
 * @returns {{ pillar: string, query: string, viewMode: string, showSyntheticDetails: boolean }}
 */
export function normalizePreferences(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ...DEFAULT_PREFERENCES };
  }
  const candidate = /** @type {Record<string, unknown>} */ (input);
  const pillar =
    typeof candidate.pillar === 'string' && VALID_PILLAR_IDS.has(candidate.pillar)
      ? candidate.pillar
      : DEFAULT_PREFERENCES.pillar;
  const query = sanitizeSearchQuery(candidate.query);
  const viewMode =
    typeof candidate.viewMode === 'string' && VALID_VIEW_MODES.has(candidate.viewMode)
      ? candidate.viewMode
      : DEFAULT_PREFERENCES.viewMode;
  const showSyntheticDetails =
    typeof candidate.showSyntheticDetails === 'boolean'
      ? candidate.showSyntheticDetails
      : DEFAULT_PREFERENCES.showSyntheticDetails;

  return { pillar, query, viewMode, showSyntheticDetails };
}

/**
 * Filter modules by executive pillar and case-insensitive substring query.
 * @param {readonly typeof SHOWCASE_MODULES[number][]} modules
 * @param {{ pillar?: string, query?: string }} criteria
 */
export function filterModules(modules, criteria = {}) {
  const safePillar =
    typeof criteria.pillar === 'string' && VALID_PILLAR_IDS.has(criteria.pillar)
      ? criteria.pillar
      : 'all';
  const normalizedQuery = sanitizeSearchQuery(criteria.query).toLowerCase();

  return modules.filter((mod) => {
    if (safePillar !== 'all' && mod.pillar !== safePillar) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const searchable = [
      mod.title,
      mod.domain,
      mod.pillarLabel,
      mod.executiveQuestion,
      mod.businessProblem,
      mod.maturityLabel,
      mod.syntheticScope,
      ...mod.audiences,
      ...mod.capabilities
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(normalizedQuery);
  });
}

/**
 * Summarize module counts per pillar for dashboard KPI badges.
 * @param {readonly typeof SHOWCASE_MODULES[number][]} modules
 */
export function summarizeCatalog(modules = SHOWCASE_MODULES) {
  const byPillar = {};
  for (const pillar of PILLARS) {
    byPillar[pillar.id] =
      pillar.id === 'all'
        ? modules.length
        : modules.filter((mod) => mod.pillar === pillar.id).length;
  }

  const distinctAudiences = new Set();
  let capabilityCount = 0;
  for (const mod of modules) {
    for (const audience of mod.audiences) {
      distinctAudiences.add(audience);
    }
    capabilityCount += mod.capabilities.length;
  }

  return {
    totalModules: modules.length,
    totalPillars: PILLARS.length - 1,
    totalCapabilities: capabilityCount,
    distinctAudienceCount: distinctAudiences.size,
    byPillar
  };
}

/**
 * Load bounded user preferences from a Web Storage-compatible backend with corruption recovery.
 * @param {Pick<Storage, 'getItem' | 'removeItem'> | null | undefined} storage
 * @returns {{ preferences: ReturnType<typeof normalizePreferences>, recovered: boolean }}
 */
export function loadPreferences(storage) {
  if (!storage || typeof storage.getItem !== 'function') {
    return { preferences: { ...DEFAULT_PREFERENCES }, recovered: false };
  }

  let raw = null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return { preferences: { ...DEFAULT_PREFERENCES }, recovered: true };
  }

  if (raw === null || raw === undefined) {
    return { preferences: { ...DEFAULT_PREFERENCES }, recovered: false };
  }

  if (typeof raw !== 'string' || raw.length === 0 || raw.length > MAX_STORAGE_BYTES) {
    safeRemoveItem(storage, STORAGE_KEY);
    return { preferences: { ...DEFAULT_PREFERENCES }, recovered: true };
  }

  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      safeRemoveItem(storage, STORAGE_KEY);
      return { preferences: { ...DEFAULT_PREFERENCES }, recovered: true };
    }
    const normalized = normalizePreferences(parsed);
    const hadInvalidField =
      parsed.pillar !== normalized.pillar ||
      parsed.query !== normalized.query ||
      parsed.viewMode !== normalized.viewMode ||
      parsed.showSyntheticDetails !== normalized.showSyntheticDetails;

    return { preferences: normalized, recovered: hadInvalidField };
  } catch {
    safeRemoveItem(storage, STORAGE_KEY);
    return { preferences: { ...DEFAULT_PREFERENCES }, recovered: true };
  }
}

/**
 * Persist bounded user preferences safely, enforcing MAX_STORAGE_BYTES.
 * @param {Pick<Storage, 'setItem' | 'removeItem'> | null | undefined} storage
 * @param {unknown} prefs
 * @returns {{ saved: boolean, preferences: ReturnType<typeof normalizePreferences> }}
 */
export function savePreferences(storage, prefs) {
  const normalized = normalizePreferences(prefs);
  if (!storage || typeof storage.setItem !== 'function') {
    return { saved: false, preferences: normalized };
  }

  const serialized = JSON.stringify(normalized);
  if (serialized.length > MAX_STORAGE_BYTES) {
    return { saved: false, preferences: normalized };
  }

  try {
    storage.setItem(STORAGE_KEY, serialized);
    return { saved: true, preferences: normalized };
  } catch {
    return { saved: false, preferences: normalized };
  }
}

/**
 * Reset stored preferences to defaults.
 * @param {Pick<Storage, 'removeItem'> | null | undefined} storage
 */
export function resetPreferences(storage) {
  safeRemoveItem(storage, STORAGE_KEY);
  return { ...DEFAULT_PREFERENCES };
}

/**
 * @param {Pick<Storage, 'removeItem'> | null | undefined} storage
 * @param {string} key
 */
function safeRemoveItem(storage, key) {
  try {
    if (storage && typeof storage.removeItem === 'function') {
      storage.removeItem(key);
    }
  } catch {
    // Ignore storage cleanup errors in restricted browser contexts.
  }
}
