/**
 * Pure TypeScript shared anti-repetition cooldown question picker.
 * ZERO React dependencies.
 *
 * Storage isolation:
 * - Exclusively uses `g1_learning_lab_recent_pool_v1` (schemaVersion: 1).
 * - NEVER touches `g1_learning_lab_progress_v1`, `g1_learning_lab_visual_atlas_v1`,
 *   or `g1_learning_lab_feynman_v1`.
 * - Automatically falls back to an in-memory Map whenever `localStorage` is unavailable,
 *   full (QuotaExceededError), blocked, or holds corrupted JSON.
 */

export type PoolRng = () => number;

export const RECENT_POOL_STORAGE_KEY = 'g1_learning_lab_recent_pool_v1';
export const RECENT_POOL_SCHEMA_VERSION = 1 as const;

export interface RecentQuestionPoolPayload {
  schemaVersion: typeof RECENT_POOL_SCHEMA_VERSION;
  pools: Record<string, string[]>;
}

const memoryFallback = new Map<string, string[]>();
let memoryFallbackActive = false;

function getSafeLocalStorage(): Storage | null {
  try {
    if (typeof globalThis === 'undefined' || !('localStorage' in globalThis)) {
      return null;
    }
    const storage = globalThis.localStorage;
    if (
      !storage ||
      typeof storage.getItem !== 'function' ||
      typeof storage.setItem !== 'function' ||
      typeof storage.removeItem !== 'function'
    ) {
      return null;
    }
    return storage;
  } catch {
    return null;
  }
}

function cloneMemoryPools(): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const [key, ids] of memoryFallback.entries()) {
    out[key] = [...ids];
  }
  return out;
}

function syncMemoryPools(pools: Record<string, string[]>): void {
  memoryFallback.clear();
  for (const [key, ids] of Object.entries(pools)) {
    memoryFallback.set(key, [...ids]);
  }
}

function sanitizePoolsPayload(raw: unknown): Record<string, string[]> {
  if (!raw || typeof raw !== 'object') return {};
  const record = raw as Record<string, unknown>;
  if (record.schemaVersion !== RECENT_POOL_SCHEMA_VERSION) {
    return {};
  }
  const rawPools = record.pools;
  if (!rawPools || typeof rawPools !== 'object') {
    return {};
  }

  const sanitized: Record<string, string[]> = {};
  for (const [poolKey, entry] of Object.entries(rawPools as Record<string, unknown>)) {
    if (!Array.isArray(entry)) continue;
    const validIds: string[] = [];
    for (const id of entry) {
      if (typeof id === 'string' && id.length > 0) {
        validIds.push(id);
      }
    }
    sanitized[poolKey] = validIds;
  }
  return sanitized;
}

function readPools(): Record<string, string[]> {
  if (memoryFallbackActive) {
    return cloneMemoryPools();
  }

  const storage = getSafeLocalStorage();
  if (!storage) {
    memoryFallbackActive = true;
    return cloneMemoryPools();
  }

  try {
    const raw = storage.getItem(RECENT_POOL_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return sanitizePoolsPayload(parsed);
  } catch {
    // Gracefully recover from JSON parse failure or storage SecurityError
    return cloneMemoryPools();
  }
}

function writePools(pools: Record<string, string[]>): void {
  const payload: RecentQuestionPoolPayload = {
    schemaVersion: RECENT_POOL_SCHEMA_VERSION,
    pools,
  };
  const storage = getSafeLocalStorage();
  if (!storage) {
    memoryFallbackActive = true;
    syncMemoryPools(pools);
    return;
  }

  try {
    storage.setItem(RECENT_POOL_STORAGE_KEY, JSON.stringify(payload));
    memoryFallbackActive = false;
    memoryFallback.clear();
  } catch {
    // QuotaExceededError / Private-browsing / disabled storage -> seamless in-memory Map fallback
    memoryFallbackActive = true;
    syncMemoryPools(pools);
  }
}

function shuffleWithRng<T>(items: readonly T[], rng: PoolRng): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Picks `min(count, items.length)` items while strongly avoiding recently drawn IDs under `poolKey`.
 *
 * Guarantees:
 * - Pool 8 pick 4: Rounds 1 & 2 have 0% overlap (full coverage in 2 rounds).
 * - Pool 10 pick 4: Rounds 1 & 2 have 0% overlap and all 10 items are covered within 3 rounds.
 * - Pool 8 pick 1: 8 consecutive draws with 0 repeats.
 * - Pool 6 pick 1: 6 consecutive draws with 0 repeats.
 * - Never hangs or duplicates even when `items.length <= count`.
 */
export function pickWithCooldown<T>(
  poolKey: string,
  items: readonly T[],
  count: number,
  getId: (item: T) => string,
  rng: PoolRng = Math.random,
): T[] {
  if (items.length === 0 || count <= 0) {
    return [];
  }

  const take = Math.min(Math.floor(count), items.length);
  if (take <= 0) {
    return [];
  }

  const pools = readPools();
  const history = pools[poolKey] ?? [];

  const historyRank = new Map<string, number>();
  for (let idx = 0; idx < history.length; idx += 1) {
    historyRank.set(history[idx], idx);
  }

  const fresh: T[] = [];
  const stale: T[] = [];
  for (const item of items) {
    const id = getId(item);
    if (historyRank.has(id)) {
      stale.push(item);
    } else {
      fresh.push(item);
    }
  }

  const shuffledFresh = shuffleWithRng(fresh, rng);
  const fromFresh = shuffledFresh.slice(0, take);

  let fromStale: T[] = [];
  if (fromFresh.length < take) {
    const sortedStale = [...stale].sort(
      (a, b) => (historyRank.get(getId(a)) ?? 0) - (historyRank.get(getId(b)) ?? 0),
    );
    fromStale = sortedStale.slice(0, take - fromFresh.length);
  }

  const combined = [...fromFresh, ...fromStale];
  const selected =
    fromStale.length > 0 && combined.length > 1 ? shuffleWithRng(combined, rng) : combined;

  const maxHistory =
    take === 1
      ? Math.max(items.length - 1, 0)
      : Math.min(Math.max(items.length - take, take), Math.max(items.length - 1, 0));

  const selectedIds = selected.map(getId);
  const selectedSet = new Set(selectedIds);
  const mergedHistory = [...history.filter((id) => !selectedSet.has(id)), ...selectedIds];
  pools[poolKey] = maxHistory > 0 ? mergedHistory.slice(-maxHistory) : [];
  writePools(pools);

  return selected;
}

/**
 * Returns the currently stored cooldown history IDs for a given `poolKey` (oldest to newest).
 */
export function getRecentPoolIds(poolKey: string): readonly string[] {
  const pools = readPools();
  return [...(pools[poolKey] ?? [])];
}

/**
 * Clears cooldown history for a specific `poolKey`, or wipes the entire recent pool store
 * when `poolKey` is omitted. Never touches any other localStorage key.
 */
export function clearRecentPool(poolKey?: string): void {
  if (poolKey !== undefined) {
    const pools = readPools();
    delete pools[poolKey];
    memoryFallback.delete(poolKey);
    writePools(pools);
    return;
  }

  memoryFallback.clear();
  memoryFallbackActive = false;

  const storage = getSafeLocalStorage();
  if (!storage) return;
  try {
    storage.removeItem(RECENT_POOL_STORAGE_KEY);
  } catch {
    // Ignore storage errors silently
  }
}
