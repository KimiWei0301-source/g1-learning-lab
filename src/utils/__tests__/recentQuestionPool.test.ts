import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearRecentPool,
  getRecentPoolIds,
  pickWithCooldown,
  RECENT_POOL_SCHEMA_VERSION,
  RECENT_POOL_STORAGE_KEY,
} from '../recentQuestionPool';
import { PROGRESS_STORAGE_KEY } from '../../storage/progressStorage';
import { VISUAL_ATLAS_STORAGE_KEY } from '../../storage/visualAtlasStorage';
import { FEYNMAN_STORAGE_KEY } from '../../storage/feynmanStorage';

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

interface MockItem {
  id: string;
}

function makePool(size: number): MockItem[] {
  return Array.from({ length: size }, (_, i) => ({ id: `q-${i + 1}` }));
}

describe('recentQuestionPool — anti-repetition cooldown engine', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    clearRecentPool();
  });

  it('guarantees 0% overlap between Round 1 and Round 2 when picking 4 from 8 (100% coverage in 2 rounds)', () => {
    const items = makePool(8);
    const rng = createSeededRng(1001);

    const r1 = pickWithCooldown('test-8-pick-4', items, 4, (it) => it.id, rng);
    const r2 = pickWithCooldown('test-8-pick-4', items, 4, (it) => it.id, rng);

    expect(r1).toHaveLength(4);
    expect(r2).toHaveLength(4);

    const ids1 = new Set(r1.map((it) => it.id));
    const ids2 = new Set(r2.map((it) => it.id));
    expect(ids1.size).toBe(4);
    expect(ids2.size).toBe(4);

    for (const id of ids1) {
      expect(ids2.has(id)).toBe(false);
    }
    expect(new Set([...ids1, ...ids2]).size).toBe(8);
  });

  it('guarantees 0 overlap in Round 1->2 and 100% coverage within 3 rounds when picking 4 from 10', () => {
    const items = makePool(10);
    const rng = createSeededRng(2002);

    const r1 = pickWithCooldown('test-10-pick-4', items, 4, (it) => it.id, rng);
    const r2 = pickWithCooldown('test-10-pick-4', items, 4, (it) => it.id, rng);
    const r3 = pickWithCooldown('test-10-pick-4', items, 4, (it) => it.id, rng);

    const ids1 = new Set(r1.map((it) => it.id));
    const ids2 = new Set(r2.map((it) => it.id));
    const ids3 = new Set(r3.map((it) => it.id));

    expect(ids1.size).toBe(4);
    expect(ids2.size).toBe(4);
    expect(ids3.size).toBe(4);

    // Round 1 and Round 2 have 0 overlap
    for (const id of ids1) {
      expect(ids2.has(id)).toBe(false);
    }

    // All 10 items covered within 3 rounds
    const allCovered = new Set([...ids1, ...ids2, ...ids3]);
    expect(allCovered.size).toBe(10);
  });

  it('guarantees 8 consecutive draws with 0 repeats when picking 1 from 8 (Silly Assistant 8 groups)', () => {
    const items = makePool(8);
    const rng = createSeededRng(3003);
    const seen: string[] = [];

    for (let i = 0; i < 8; i += 1) {
      const picked = pickWithCooldown('test-8-pick-1', items, 1, (it) => it.id, rng);
      expect(picked).toHaveLength(1);
      seen.push(picked[0].id);
    }
    expect(new Set(seen).size).toBe(8);
    expect(getRecentPoolIds('test-8-pick-1')).toHaveLength(7);

    // 9th draw wraps cleanly to the oldest item (seen[0])
    const ninth = pickWithCooldown('test-8-pick-1', items, 1, (it) => it.id, rng);
    expect(ninth[0].id).toBe(seen[0]);
  });

  it('guarantees 6 consecutive draws with 0 repeats when picking 1 from 6 (3-Step Order 6 groups)', () => {
    const items = makePool(6);
    const rng = createSeededRng(4004);
    const seen: string[] = [];

    for (let i = 0; i < 6; i += 1) {
      const picked = pickWithCooldown('test-6-pick-1', items, 1, (it) => it.id, rng);
      expect(picked).toHaveLength(1);
      seen.push(picked[0].id);
    }
    expect(new Set(seen).size).toBe(6);
    expect(getRecentPoolIds('test-6-pick-1')).toHaveLength(5);
  });

  it('handles items.length <= count, empty arrays, and independent poolKeys cleanly without hanging or duplicating', () => {
    const rng = createSeededRng(5005);
    expect(pickWithCooldown('empty-pool', [], 4, (it: MockItem) => it.id, rng)).toEqual([]);
    expect(pickWithCooldown('zero-count', makePool(5), 0, (it) => it.id, rng)).toEqual([]);

    const small = makePool(3);
    const drawn1 = pickWithCooldown('small-pool', small, 5, (it) => it.id, rng);
    const drawn2 = pickWithCooldown('small-pool', small, 5, (it) => it.id, rng);
    expect(drawn1).toHaveLength(3);
    expect(new Set(drawn1.map((x) => x.id)).size).toBe(3);
    expect(drawn2).toHaveLength(3);
    expect(new Set(drawn2.map((x) => x.id)).size).toBe(3);

    // Pool key isolation + targeted clearRecentPool(poolKey)
    pickWithCooldown('pool-alpha', makePool(6), 2, (it) => it.id, rng);
    pickWithCooldown('pool-beta', makePool(6), 2, (it) => it.id, rng);
    expect(getRecentPoolIds('pool-alpha')).toHaveLength(2);
    expect(getRecentPoolIds('pool-beta')).toHaveLength(2);

    clearRecentPool('pool-alpha');
    expect(getRecentPoolIds('pool-alpha')).toEqual([]);
    expect(getRecentPoolIds('pool-beta')).toHaveLength(2);
  });

  it('strictly isolates g1_learning_lab_recent_pool_v1 (schemaVersion: 1) and NEVER touches progress / visualAtlas / feynman keys', () => {
    const progressSeed = JSON.stringify({ schemaVersion: 1, units: { sentinel: 'keep-progress' } });
    const atlasSeed = JSON.stringify({ schemaVersion: 1, cards: { sentinel: 'keep-atlas' } });
    const feynmanSeed = JSON.stringify({ schemaVersion: 1, missions: { sentinel: 'keep-feynman' } });

    window.localStorage.setItem(PROGRESS_STORAGE_KEY, progressSeed);
    window.localStorage.setItem(VISUAL_ATLAS_STORAGE_KEY, atlasSeed);
    window.localStorage.setItem(FEYNMAN_STORAGE_KEY, feynmanSeed);

    const rng = createSeededRng(6006);
    pickWithCooldown('u6-s1-test', makePool(8), 4, (it) => it.id, rng);

    const rawRecent = window.localStorage.getItem(RECENT_POOL_STORAGE_KEY);
    expect(rawRecent).not.toBeNull();
    const parsed = JSON.parse(rawRecent!);
    expect(parsed.schemaVersion).toBe(RECENT_POOL_SCHEMA_VERSION);
    expect(parsed.pools['u6-s1-test']).toHaveLength(4);

    // Existing 3 storage keys remain byte-for-byte untouched
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe(progressSeed);
    expect(window.localStorage.getItem(VISUAL_ATLAS_STORAGE_KEY)).toBe(atlasSeed);
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).toBe(feynmanSeed);

    // Clearing recent pool also NEVER touches the existing 3 storage keys
    clearRecentPool();
    expect(window.localStorage.getItem(RECENT_POOL_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(PROGRESS_STORAGE_KEY)).toBe(progressSeed);
    expect(window.localStorage.getItem(VISUAL_ATLAS_STORAGE_KEY)).toBe(atlasSeed);
    expect(window.localStorage.getItem(FEYNMAN_STORAGE_KEY)).toBe(feynmanSeed);
  });

  it('degrades gracefully to in-memory Map when localStorage throws QuotaExceededError or contains corrupted JSON', () => {
    const items = makePool(8);
    const rng = createSeededRng(7007);

    // 1. Corrupted JSON & invalid schemaVersion should never throw
    window.localStorage.setItem(RECENT_POOL_STORAGE_KEY, '{corrupt json!!!');
    expect(() => pickWithCooldown('corrupt-pool', items, 4, (it) => it.id, rng)).not.toThrow();

    window.localStorage.setItem(
      RECENT_POOL_STORAGE_KEY,
      JSON.stringify({ schemaVersion: 999, pools: { 'ver-pool': ['q-1'] } }),
    );
    expect(getRecentPoolIds('ver-pool')).toEqual([]);

    // 2. Simulate QuotaExceededError on setItem -> seamlessly falls back to in-memory Map
    clearRecentPool();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });

    const seen: string[] = [];
    for (let i = 0; i < 8; i += 1) {
      const picked = pickWithCooldown('quota-fallback-pool', items, 1, (it) => it.id, rng);
      expect(picked).toHaveLength(1);
      seen.push(picked[0].id);
    }
    // Even under QuotaExceededError, memory Map fallback preserves 8/8 zero-repeat cooldown!
    expect(new Set(seen).size).toBe(8);

    // 3. Simulate SecurityError on both getItem & setItem
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError: storage denied');
    });
    const sec1 = pickWithCooldown('sec-fallback-pool', items, 4, (it) => it.id, rng);
    const sec2 = pickWithCooldown('sec-fallback-pool', items, 4, (it) => it.id, rng);
    const secSet1 = new Set(sec1.map((x) => x.id));
    for (const item of sec2) {
      expect(secSet1.has(item.id)).toBe(false);
    }
  });
});
