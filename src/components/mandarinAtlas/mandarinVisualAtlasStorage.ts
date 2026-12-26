import {
  ALL_MANDARIN_ATLAS_IDS,
  MANDARIN_VISUAL_ATLAS_CATALOG,
  type MandarinAtlasId,
} from './mandarinVisualAtlasEngine';

export const MANDARIN_VISUAL_ATLAS_STORAGE_KEY = 'g1_learning_lab_mandarin_visual_atlas_v1';
export const MANDARIN_VISUAL_ATLAS_SCHEMA_VERSION = 1;

export interface MandarinAtlasCardProgress {
  exploredSlotIds: string[];
  puzzleCompleted: boolean;
  puzzleCompletions: number;
  lastVisitedAt: string | null;
}

export interface G1MandarinVisualAtlasProgress {
  schemaVersion: 1;
  cards: Record<MandarinAtlasId, MandarinAtlasCardProgress>;
}

const VALID_SLOT_IDS_BY_ATLAS: Readonly<Record<MandarinAtlasId, ReadonlySet<string>>> = {
  'mandarin-atlas-lookalikes': new Set(
    MANDARIN_VISUAL_ATLAS_CATALOG[0].slots.map((slot) => slot.id),
  ),
  'mandarin-atlas-radicals': new Set(
    MANDARIN_VISUAL_ATLAS_CATALOG[1].slots.map((slot) => slot.id),
  ),
  'mandarin-atlas-tones': new Set(
    MANDARIN_VISUAL_ATLAS_CATALOG[2].slots.map((slot) => slot.id),
  ),
  'mandarin-atlas-sentences': new Set(
    MANDARIN_VISUAL_ATLAS_CATALOG[3].slots.map((slot) => slot.id),
  ),
};

export function createEmptyMandarinAtlasCardProgress(): MandarinAtlasCardProgress {
  return {
    exploredSlotIds: [],
    puzzleCompleted: false,
    puzzleCompletions: 0,
    lastVisitedAt: null,
  };
}

export function createEmptyMandarinVisualAtlasProgress(): G1MandarinVisualAtlasProgress {
  return {
    schemaVersion: MANDARIN_VISUAL_ATLAS_SCHEMA_VERSION,
    cards: {
      'mandarin-atlas-lookalikes': createEmptyMandarinAtlasCardProgress(),
      'mandarin-atlas-radicals': createEmptyMandarinAtlasCardProgress(),
      'mandarin-atlas-tones': createEmptyMandarinAtlasCardProgress(),
      'mandarin-atlas-sentences': createEmptyMandarinAtlasCardProgress(),
    },
  };
}

function sanitizeCardRecord(atlasId: MandarinAtlasId, raw: unknown): MandarinAtlasCardProgress {
  const base = createEmptyMandarinAtlasCardProgress();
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

  if (
    typeof obj.puzzleCompletions === 'number' &&
    Number.isFinite(obj.puzzleCompletions) &&
    obj.puzzleCompletions >= 0
  ) {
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
 * Loads isolated Mandarin Visual Atlas progress from `g1_learning_lab_mandarin_visual_atlas_v1`.
 * 100% isolated from all 4 existing localStorage keys.
 */
export function loadMandarinVisualAtlasProgress(): G1MandarinVisualAtlasProgress {
  try {
    const raw = window.localStorage.getItem(MANDARIN_VISUAL_ATLAS_STORAGE_KEY);
    if (!raw) return createEmptyMandarinVisualAtlasProgress();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createEmptyMandarinVisualAtlasProgress();
    const record = parsed as Record<string, unknown>;
    if (record.schemaVersion !== MANDARIN_VISUAL_ATLAS_SCHEMA_VERSION) {
      return createEmptyMandarinVisualAtlasProgress();
    }
    const cardsRaw = (record.cards ?? {}) as Record<string, unknown>;
    return {
      schemaVersion: MANDARIN_VISUAL_ATLAS_SCHEMA_VERSION,
      cards: {
        'mandarin-atlas-lookalikes': sanitizeCardRecord(
          'mandarin-atlas-lookalikes',
          cardsRaw['mandarin-atlas-lookalikes'],
        ),
        'mandarin-atlas-radicals': sanitizeCardRecord(
          'mandarin-atlas-radicals',
          cardsRaw['mandarin-atlas-radicals'],
        ),
        'mandarin-atlas-tones': sanitizeCardRecord(
          'mandarin-atlas-tones',
          cardsRaw['mandarin-atlas-tones'],
        ),
        'mandarin-atlas-sentences': sanitizeCardRecord(
          'mandarin-atlas-sentences',
          cardsRaw['mandarin-atlas-sentences'],
        ),
      },
    };
  } catch {
    return createEmptyMandarinVisualAtlasProgress();
  }
}

export function saveMandarinVisualAtlasProgress(progress: G1MandarinVisualAtlasProgress): void {
  try {
    window.localStorage.setItem(MANDARIN_VISUAL_ATLAS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / private-browsing failures silently
  }
}

export function recordMandarinAtlasSlotExplored(
  atlasId: MandarinAtlasId,
  slotId: string,
): G1MandarinVisualAtlasProgress {
  const current = loadMandarinVisualAtlasProgress();
  const card = current.cards[atlasId];
  const validSlots = VALID_SLOT_IDS_BY_ATLAS[atlasId];
  if (validSlots.has(slotId) && !card.exploredSlotIds.includes(slotId)) {
    card.exploredSlotIds = [...card.exploredSlotIds, slotId];
  }
  card.lastVisitedAt = new Date().toISOString();
  saveMandarinVisualAtlasProgress(current);
  return current;
}

export function recordMandarinAtlasPuzzleCompleted(
  atlasId: MandarinAtlasId,
): G1MandarinVisualAtlasProgress {
  const current = loadMandarinVisualAtlasProgress();
  const card = current.cards[atlasId];
  card.puzzleCompleted = true;
  card.puzzleCompletions += 1;
  card.lastVisitedAt = new Date().toISOString();
  saveMandarinVisualAtlasProgress(current);
  return current;
}

export function clearMandarinVisualAtlasProgress(): G1MandarinVisualAtlasProgress {
  const fresh = createEmptyMandarinVisualAtlasProgress();
  try {
    window.localStorage.removeItem(MANDARIN_VISUAL_ATLAS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return fresh;
}

export function countCompletedMandarinAtlases(progress: G1MandarinVisualAtlasProgress): number {
  return ALL_MANDARIN_ATLAS_IDS.reduce(
    (sum, id) => sum + (progress.cards[id]?.puzzleCompleted ? 1 : 0),
    0,
  );
}

export function countTotalMandarinAtlasPuzzleCompletions(
  progress: G1MandarinVisualAtlasProgress,
): number {
  return ALL_MANDARIN_ATLAS_IDS.reduce(
    (sum, id) => sum + (progress.cards[id]?.puzzleCompletions ?? 0),
    0,
  );
}
