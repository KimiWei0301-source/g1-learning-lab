import {
  ALL_ATLAS_IDS,
  VISUAL_ATLAS_CATALOG,
  type AtlasId,
} from '../components/atlas/visualAtlasEngine';

export const VISUAL_ATLAS_STORAGE_KEY = 'g1_learning_lab_visual_atlas_v1';
export const VISUAL_ATLAS_SCHEMA_VERSION = 1;

export interface AtlasCardProgress {
  exploredSlotIds: string[];
  puzzleCompleted: boolean;
  puzzleCompletions: number;
  lastVisitedAt: string | null;
}

export interface G1VisualAtlasProgress {
  schemaVersion: 1;
  cards: Record<AtlasId, AtlasCardProgress>;
}

const VALID_SLOT_IDS_BY_ATLAS: Readonly<Record<AtlasId, ReadonlySet<string>>> = {
  'math-u6-ten-frame-dino': new Set(
    VISUAL_ATLAS_CATALOG[0].slots.map((slot) => slot.id),
  ),
  'math-u7-shapes-gym': new Set(
    VISUAL_ATLAS_CATALOG[1].slots.map((slot) => slot.id),
  ),
  'math-u8-sub-compare': new Set(
    VISUAL_ATLAS_CATALOG[2].slots.map((slot) => slot.id),
  ),
  'math-u9-clock-station': new Set(
    VISUAL_ATLAS_CATALOG[3].slots.map((slot) => slot.id),
  ),
};

export function createEmptyAtlasCardProgress(): AtlasCardProgress {
  return {
    exploredSlotIds: [],
    puzzleCompleted: false,
    puzzleCompletions: 0,
    lastVisitedAt: null,
  };
}

export function createEmptyVisualAtlasProgress(): G1VisualAtlasProgress {
  return {
    schemaVersion: VISUAL_ATLAS_SCHEMA_VERSION,
    cards: {
      'math-u6-ten-frame-dino': createEmptyAtlasCardProgress(),
      'math-u7-shapes-gym': createEmptyAtlasCardProgress(),
      'math-u8-sub-compare': createEmptyAtlasCardProgress(),
      'math-u9-clock-station': createEmptyAtlasCardProgress(),
    },
  };
}

function sanitizeCardRecord(atlasId: AtlasId, raw: unknown): AtlasCardProgress {
  const base = createEmptyAtlasCardProgress();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;
  const validSlots = VALID_SLOT_IDS_BY_ATLAS[atlasId];

  if (Array.isArray(obj.exploredSlotIds)) {
    const unique = new Set<string>();
    for (const id of obj.exploredSlotIds) {
      if (typeof id === 'string' && validSlots.has(id)) {
        unique.add(id);
      }
    }
    base.exploredSlotIds = Array.from(unique);
  }

  if (typeof obj.puzzleCompletions === 'number' && Number.isFinite(obj.puzzleCompletions) && obj.puzzleCompletions >= 0) {
    base.puzzleCompletions = Math.floor(obj.puzzleCompletions);
  }

  if (typeof obj.puzzleCompleted === 'boolean') {
    base.puzzleCompleted = obj.puzzleCompleted || base.puzzleCompletions > 0;
  } else if (base.puzzleCompletions > 0) {
    base.puzzleCompleted = true;
  }

  if (typeof obj.lastVisitedAt === 'string') {
    base.lastVisitedAt = obj.lastVisitedAt;
  }

  return base;
}

/**
 * Loads isolated Visual Atlas progress from `g1_learning_lab_visual_atlas_v1`.
 * 100% isolated from `g1_learning_lab_progress_v1`.
 */
export function loadVisualAtlasProgress(): G1VisualAtlasProgress {
  try {
    const raw = window.localStorage.getItem(VISUAL_ATLAS_STORAGE_KEY);
    if (!raw) return createEmptyVisualAtlasProgress();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createEmptyVisualAtlasProgress();
    const record = parsed as Record<string, unknown>;
    if (record.schemaVersion !== VISUAL_ATLAS_SCHEMA_VERSION) {
      return createEmptyVisualAtlasProgress();
    }
    const cardsRaw = (record.cards ?? {}) as Record<string, unknown>;
    return {
      schemaVersion: VISUAL_ATLAS_SCHEMA_VERSION,
      cards: {
        'math-u6-ten-frame-dino': sanitizeCardRecord(
          'math-u6-ten-frame-dino',
          cardsRaw['math-u6-ten-frame-dino'],
        ),
        'math-u7-shapes-gym': sanitizeCardRecord(
          'math-u7-shapes-gym',
          cardsRaw['math-u7-shapes-gym'],
        ),
        'math-u8-sub-compare': sanitizeCardRecord(
          'math-u8-sub-compare',
          cardsRaw['math-u8-sub-compare'],
        ),
        'math-u9-clock-station': sanitizeCardRecord(
          'math-u9-clock-station',
          cardsRaw['math-u9-clock-station'],
        ),
      },
    };
  } catch {
    return createEmptyVisualAtlasProgress();
  }
}

export function saveVisualAtlasProgress(progress: G1VisualAtlasProgress): void {
  try {
    window.localStorage.setItem(VISUAL_ATLAS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / private-browsing failures silently
  }
}

export function recordAtlasSlotExplored(
  atlasId: AtlasId,
  slotId: string,
): G1VisualAtlasProgress {
  const current = loadVisualAtlasProgress();
  const card = current.cards[atlasId];
  const validSlots = VALID_SLOT_IDS_BY_ATLAS[atlasId];
  if (validSlots.has(slotId) && !card.exploredSlotIds.includes(slotId)) {
    card.exploredSlotIds = [...card.exploredSlotIds, slotId];
  }
  card.lastVisitedAt = new Date().toISOString();
  saveVisualAtlasProgress(current);
  return current;
}

export function recordAtlasPuzzleCompleted(atlasId: AtlasId): G1VisualAtlasProgress {
  const current = loadVisualAtlasProgress();
  const card = current.cards[atlasId];
  card.puzzleCompleted = true;
  card.puzzleCompletions += 1;
  card.lastVisitedAt = new Date().toISOString();
  saveVisualAtlasProgress(current);
  return current;
}

export function clearVisualAtlasProgress(): G1VisualAtlasProgress {
  const fresh = createEmptyVisualAtlasProgress();
  try {
    window.localStorage.removeItem(VISUAL_ATLAS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return fresh;
}

export function countCompletedAtlases(progress: G1VisualAtlasProgress): number {
  return ALL_ATLAS_IDS.reduce(
    (sum, id) => sum + (progress.cards[id]?.puzzleCompleted ? 1 : 0),
    0,
  );
}

export function countTotalAtlasPuzzleCompletions(progress: G1VisualAtlasProgress): number {
  return ALL_ATLAS_IDS.reduce(
    (sum, id) => sum + (progress.cards[id]?.puzzleCompletions ?? 0),
    0,
  );
}
