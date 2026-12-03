import {
  ARCHITECTURE_DIAGRAM,
  CAPSTONE_OVERVIEW,
  PILLARS,
  SHOWCASE_MODULES,
  filterModules,
  loadPreferences,
  resetPreferences,
  sanitizeSearchQuery,
  savePreferences,
  summarizeCatalog
} from '/lib/showcase-catalog.mjs';

/**
 * Validate that external URLs use https: before attaching to anchors.
 * @param {string} url
 * @returns {string}
 */
function safeExternalHref(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    // Fall through to safe hash.
  }
  return '#';
}

/**
 * Remove all children from an element without touching HTML parsers.
 * @param {Element} node
 */
function clearChildren(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

/**
 * Create an element with optional className and textContent.
 * @param {string} tag
 * @param {string} [className]
 * @param {string} [text]
 */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (typeof text === 'string') {
    node.textContent = text;
  }
  return node;
}

function getStorageSafe() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function initShowcase() {
  const storage = getStorageSafe();
  const loaded = loadPreferences(storage);
  let state = { ...loaded.preferences };

  const kpiStrip = document.getElementById('kpi-strip');
  const architectureCaption = document.getElementById('architecture-caption');
  const searchInput = document.getElementById('module-search');
  const pillarContainer = document.getElementById('pillar-filters');
  const viewGridBtn = document.getElementById('view-grid-btn');
  const viewCompactBtn = document.getElementById('view-compact-btn');
  const toggleSynthetic = document.getElementById('toggle-synthetic');
  const resetPrefsBtn = document.getElementById('reset-prefs-btn');
  const emptyResetBtn = document.getElementById('empty-reset-btn');
  const resultsSummary = document.getElementById('results-summary');
  const recoveryNotice = document.getElementById('recovery-notice');
  const modulesContainer = document.getElementById('modules-container');
  const emptyState = document.getElementById('empty-state');
  const capstoneSummary = document.getElementById('capstone-summary');
  const capstoneBadges = document.getElementById('capstone-badges');
  const capstonePerspectives = document.getElementById('capstone-perspectives');
  const capstoneBoundary = document.getElementById('capstone-boundary');
  const capstoneLink = document.getElementById('capstone-link');

  if (
    !kpiStrip ||
    !architectureCaption ||
    !searchInput ||
    !pillarContainer ||
    !viewGridBtn ||
    !viewCompactBtn ||
    !toggleSynthetic ||
    !resetPrefsBtn ||
    !emptyResetBtn ||
    !resultsSummary ||
    !recoveryNotice ||
    !modulesContainer ||
    !emptyState ||
    !capstoneSummary ||
    !capstoneBadges ||
    !capstonePerspectives ||
    !capstoneBoundary ||
    !capstoneLink
  ) {
    return;
  }

  const summary = summarizeCatalog(SHOWCASE_MODULES);

  function renderKpis() {
    clearChildren(kpiStrip);
    const items = [
      { value: String(summary.totalModules), label: 'Public Portfolio Demonstrations' },
      { value: String(summary.totalPillars), label: 'Executive Decision Pillars' },
      { value: String(summary.totalCapabilities), label: 'Documented Showcase Capabilities' },
      { value: String(summary.distinctAudienceCount), label: 'Target Executive Roles' }
    ];
    for (const item of items) {
      const card = el('div', 'kpi-card');
      card.appendChild(el('span', 'kpi-value', item.value));
      card.appendChild(el('span', 'kpi-label', item.label));
      kpiStrip.appendChild(card);
    }
  }

  function renderArchitectureAndCapstone() {
    architectureCaption.textContent = ARCHITECTURE_DIAGRAM.boundaryNotice;
    capstoneSummary.textContent = CAPSTONE_OVERVIEW.summary;
    capstoneBoundary.textContent = CAPSTONE_OVERVIEW.boundaryNote;
    capstoneLink.setAttribute('href', safeExternalHref(CAPSTONE_OVERVIEW.landingUrl));

    clearChildren(capstoneBadges);
    for (const tag of CAPSTONE_OVERVIEW.classification) {
      capstoneBadges.appendChild(el('span', 'badge badge-neutral', tag));
    }

    clearChildren(capstonePerspectives);
    for (const perspective of CAPSTONE_OVERVIEW.perspectives) {
      const li = el('li');
      const strong = el('strong', '', `${perspective.role}: `);
      li.appendChild(strong);
      li.appendChild(document.createTextNode(perspective.focus));
      capstonePerspectives.appendChild(li);
    }
  }

  function renderPillarTabs() {
    clearChildren(pillarContainer);
    for (const pillar of PILLARS) {
      const count = summary.byPillar[pillar.id] ?? 0;
      const btn = el('button', 'pillar-tab', `${pillar.label} (${count})`);
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(state.pillar === pillar.id));
      btn.dataset.pillarId = pillar.id;
      btn.addEventListener('click', () => {
        state = { ...state, pillar: pillar.id };
        persistAndRender();
      });
      pillarContainer.appendChild(btn);
    }
  }

  function buildModuleCard(mod) {
    const article = el('article', 'module-card');

    const media = el('div', 'module-media');
    const img = document.createElement('img');
    img.src = mod.assetPath;
    img.alt = mod.alt;
    img.width = 800;
    img.height = 450;
    img.loading = 'lazy';
    media.appendChild(img);
    article.appendChild(media);

    const body = el('div', 'module-body');

    const meta = el('div', 'module-meta');
    meta.appendChild(el('span', 'badge badge-primary', `Module ${mod.number} · ${mod.pillarLabel}`));
    meta.appendChild(el('span', 'badge badge-neutral', mod.domain));
    body.appendChild(meta);

    body.appendChild(el('h3', 'module-title', mod.title));
    body.appendChild(el('p', 'module-question', mod.executiveQuestion));
    body.appendChild(el('p', 'module-problem', mod.businessProblem));

    const capList = el('ul', 'capability-list');
    for (const capability of mod.capabilities) {
      capList.appendChild(el('li', '', capability));
    }
    body.appendChild(capList);

    const audienceRow = el('div', 'audience-row');
    for (const audience of mod.audiences) {
      audienceRow.appendChild(el('span', 'audience-chip', audience));
    }
    body.appendChild(audienceRow);

    if (state.showSyntheticDetails) {
      const syntheticBox = el('div', 'synthetic-box');
      syntheticBox.appendChild(el('strong', '', `${mod.maturityLabel}: `));
      syntheticBox.appendChild(document.createTextNode(mod.syntheticScope));
      body.appendChild(syntheticBox);
    }

    const actions = el('div', 'module-actions');
    const link = el('a', 'btn btn-secondary', 'Open Public Demo');
    link.setAttribute('href', safeExternalHref(mod.demoUrl));
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
    actions.appendChild(link);
    body.appendChild(actions);

    article.appendChild(body);
    return article;
  }

  function syncControls() {
    searchInput.value = state.query;
    viewGridBtn.setAttribute('aria-pressed', String(state.viewMode === 'grid'));
    viewCompactBtn.setAttribute('aria-pressed', String(state.viewMode === 'compact'));
    toggleSynthetic.checked = Boolean(state.showSyntheticDetails);
    modulesContainer.classList.toggle('is-compact', state.viewMode === 'compact');
  }

  function renderModules() {
    const filtered = filterModules(SHOWCASE_MODULES, {
      pillar: state.pillar,
      query: state.query
    });

    clearChildren(modulesContainer);
    for (const mod of filtered) {
      modulesContainer.appendChild(buildModuleCard(mod));
    }

    const activePillar = PILLARS.find((p) => p.id === state.pillar)?.label ?? 'All Pillars';
    const querySuffix = state.query ? ` matching "${state.query}"` : '';
    resultsSummary.textContent = `Showing ${filtered.length} of ${SHOWCASE_MODULES.length} modules in ${activePillar}${querySuffix}.`;

    emptyState.hidden = filtered.length > 0;
  }

  function persistAndRender() {
    const saved = savePreferences(storage, state);
    state = saved.preferences;
    syncControls();
    renderPillarTabs();
    renderModules();
  }

  if (loaded.recovered) {
    recoveryNotice.hidden = false;
    recoveryNotice.textContent =
      'Saved display preferences were corrupted or out of bounds and have been safely restored to defaults.';
  }

  searchInput.addEventListener('input', (event) => {
    const target = /** @type {HTMLInputElement} */ (event.target);
    state = { ...state, query: sanitizeSearchQuery(target.value) };
    const saved = savePreferences(storage, state);
    state = saved.preferences;
    renderModules();
  });

  viewGridBtn.addEventListener('click', () => {
    state = { ...state, viewMode: 'grid' };
    persistAndRender();
  });

  viewCompactBtn.addEventListener('click', () => {
    state = { ...state, viewMode: 'compact' };
    persistAndRender();
  });

  toggleSynthetic.addEventListener('change', () => {
    state = { ...state, showSyntheticDetails: toggleSynthetic.checked };
    persistAndRender();
  });

  function handleReset() {
    state = resetPreferences(storage);
    recoveryNotice.hidden = true;
    syncControls();
    renderPillarTabs();
    renderModules();
  }

  resetPrefsBtn.addEventListener('click', handleReset);
  emptyResetBtn.addEventListener('click', handleReset);

  renderKpis();
  renderArchitectureAndCapstone();
  syncControls();
  renderPillarTabs();
  renderModules();
}

initShowcase();
