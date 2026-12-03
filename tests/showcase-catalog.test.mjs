import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ARCHITECTURE_DIAGRAM,
  CAPSTONE_OVERVIEW,
  DEFAULT_PREFERENCES,
  MAX_SEARCH_LENGTH,
  MAX_STORAGE_BYTES,
  PILLARS,
  SHOWCASE_MODULES,
  STORAGE_KEY,
  filterModules,
  loadPreferences,
  normalizePreferences,
  resetPreferences,
  sanitizeSearchQuery,
  savePreferences,
  summarizeCatalog
} from '../lib/showcase-catalog.mjs';

function createMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => {
      map.set(key, String(value));
    },
    removeItem: (key) => {
      map.delete(key);
    },
    dump: () => Object.fromEntries(map.entries())
  };
}

describe('Executive Showcase Catalog & Filtering', () => {
  it('defines all six public portfolio demonstrations with complete metadata', () => {
    assert.equal(SHOWCASE_MODULES.length, 6);
    const numbers = SHOWCASE_MODULES.map((m) => m.number);
    assert.deepEqual(numbers, [1, 2, 3, 4, 5, 6]);

    for (const mod of SHOWCASE_MODULES) {
      assert.ok(mod.id.startsWith('module-0'));
      assert.ok(mod.title.length > 0);
      assert.ok(mod.executiveQuestion.endsWith('?'));
      assert.ok(mod.capabilities.length >= 4);
      assert.ok(mod.audiences.length >= 3);
      assert.ok(mod.demoUrl.startsWith('https://'));
      assert.ok(mod.assetPath.startsWith('/assets/'));
      assert.ok(mod.repoAssetPath.startsWith('assets/'));
    }

    assert.equal(ARCHITECTURE_DIAGRAM.repoAssetPath, 'assets/suite-architecture.webp');
    assert.equal(CAPSTONE_OVERVIEW.repoAssetPath, 'assets/executive-command-center-preview.webp');
    assert.equal(CAPSTONE_OVERVIEW.perspectives.length, 3);
  });

  it('summarizes KPI counts accurately across all executive pillars', () => {
    const summary = summarizeCatalog(SHOWCASE_MODULES);
    assert.equal(summary.totalModules, 6);
    assert.equal(summary.totalPillars, 3);
    assert.equal(summary.byPillar.all, 6);
    assert.equal(summary.byPillar['governance-risk'], 2);
    assert.equal(summary.byPillar['delivery-ops'], 2);
    assert.equal(summary.byPillar['value-finops'], 2);
    assert.equal(summary.totalCapabilities, 24);
    assert.ok(summary.distinctAudienceCount >= 12);
    assert.equal(PILLARS.length, 4);
  });

  it('filters by executive pillar and falls back safely on unknown pillar ids', () => {
    const governance = filterModules(SHOWCASE_MODULES, { pillar: 'governance-risk' });
    assert.equal(governance.length, 2);
    assert.deepEqual(
      governance.map((m) => m.number),
      [1, 2]
    );

    const delivery = filterModules(SHOWCASE_MODULES, { pillar: 'delivery-ops' });
    assert.deepEqual(
      delivery.map((m) => m.number),
      [3, 4]
    );

    const finops = filterModules(SHOWCASE_MODULES, { pillar: 'value-finops' });
    assert.deepEqual(
      finops.map((m) => m.number),
      [5, 6]
    );

    const invalid = filterModules(SHOWCASE_MODULES, { pillar: 'non-existent-pillar' });
    assert.equal(invalid.length, 6);
  });

  it('filters case-insensitively across titles, capabilities, audiences, and synthetic scope', () => {
    const isoMatches = filterModules(SHOWCASE_MODULES, { query: '  ISO/IEC   42001 ' });
    assert.equal(isoMatches.length, 1);
    assert.equal(isoMatches[0].id, 'module-01-governance');

    const cioMatches = filterModules(SHOWCASE_MODULES, { query: 'CIOs' });
    assert.equal(cioMatches.length, 2);

    const combined = filterModules(SHOWCASE_MODULES, {
      pillar: 'value-finops',
      query: 'waste'
    });
    assert.equal(combined.length, 1);
    assert.equal(combined[0].id, 'module-06-finops');

    // XSS-like input is treated purely as literal substring search (0 matches, no errors)
    const xssQuery = '<img src=x onerror=alert(1)>';
    assert.deepEqual(filterModules(SHOWCASE_MODULES, { query: xssQuery }), []);
  });

  it('sanitizes and bounds search queries cleanly', () => {
    assert.equal(sanitizeSearchQuery(null), '');
    assert.equal(sanitizeSearchQuery(12345), '');
    assert.equal(sanitizeSearchQuery('  cloud   finops \t '), 'cloud finops');
    const huge = 'a'.repeat(MAX_SEARCH_LENGTH + 50);
    assert.equal(sanitizeSearchQuery(huge).length, MAX_SEARCH_LENGTH);
  });
});

describe('Bounded localStorage Preference Persistence & Corruption Recovery', () => {
  it('saves, loads, and resets valid preferences cleanly', () => {
    const storage = createMemoryStorage();
    const saveResult = savePreferences(storage, {
      pillar: 'delivery-ops',
      query: 'SecOps',
      viewMode: 'compact',
      showSyntheticDetails: false
    });

    assert.equal(saveResult.saved, true);
    const loaded = loadPreferences(storage);
    assert.equal(loaded.recovered, false);
    assert.deepEqual(loaded.preferences, {
      pillar: 'delivery-ops',
      query: 'SecOps',
      viewMode: 'compact',
      showSyntheticDetails: false
    });

    const reset = resetPreferences(storage);
    assert.deepEqual(reset, DEFAULT_PREFERENCES);
    assert.equal(storage.getItem(STORAGE_KEY), null);
  });

  it('recovers cleanly from malformed JSON, oversized payloads, and invalid schemas', () => {
    // 1. Malformed JSON
    const brokenJson = createMemoryStorage({ [STORAGE_KEY]: '{not-valid-json' });
    const res1 = loadPreferences(brokenJson);
    assert.equal(res1.recovered, true);
    assert.deepEqual(res1.preferences, DEFAULT_PREFERENCES);
    assert.equal(brokenJson.getItem(STORAGE_KEY), null);

    // 2. Oversized payload exceeding MAX_STORAGE_BYTES
    const oversized = createMemoryStorage({
      [STORAGE_KEY]: JSON.stringify({ query: 'x'.repeat(MAX_STORAGE_BYTES + 100) })
    });
    const res2 = loadPreferences(oversized);
    assert.equal(res2.recovered, true);
    assert.deepEqual(res2.preferences, DEFAULT_PREFERENCES);
    assert.equal(oversized.getItem(STORAGE_KEY), null);

    // 3. Array instead of object
    const arrayPayload = createMemoryStorage({ [STORAGE_KEY]: '["invalid"]' });
    const res3 = loadPreferences(arrayPayload);
    assert.equal(res3.recovered, true);
    assert.deepEqual(res3.preferences, DEFAULT_PREFERENCES);

    // 4. Partially corrupted fields (unknown pillar, wrong types)
    const partial = createMemoryStorage({
      [STORAGE_KEY]: JSON.stringify({
        pillar: 'rogue-pillar',
        query: '  FinOps ',
        viewMode: 'broken-mode',
        showSyntheticDetails: 'yes'
      })
    });
    const res4 = loadPreferences(partial);
    assert.equal(res4.recovered, true);
    assert.deepEqual(res4.preferences, {
      pillar: 'all',
      query: 'FinOps',
      viewMode: 'grid',
      showSyntheticDetails: true
    });
  });

  it('handles storage exceptions gracefully without crashing', () => {
    const throwingStorage = {
      getItem() {
        throw new Error('SecurityError: storage blocked');
      },
      setItem() {
        throw new Error('QuotaExceededError');
      },
      removeItem() {
        throw new Error('SecurityError');
      }
    };

    const loaded = loadPreferences(throwingStorage);
    assert.equal(loaded.recovered, true);
    assert.deepEqual(loaded.preferences, DEFAULT_PREFERENCES);

    const saved = savePreferences(throwingStorage, { pillar: 'governance-risk' });
    assert.equal(saved.saved, false);
    assert.equal(saved.preferences.pillar, 'governance-risk');

    assert.deepEqual(normalizePreferences(null), DEFAULT_PREFERENCES);
  });
});
