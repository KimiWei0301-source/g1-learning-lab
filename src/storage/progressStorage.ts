import type { MisconceptionCode, UnitId } from '../types/learning';

export const PROGRESS_STORAGE_KEY = 'g1_learning_lab_progress_v1';
export const PROGRESS_SCHEMA_VERSION = 1;

/** Reserved isolated keys for extensions (never share with progress key) */
export const FUTURE_EXTENSION_STORAGE_KEYS = {
  visualAtlas: 'g1_learning_lab_visual_atlas_v1',
  feynmanLab: 'g1_learning_lab_feynman_v1',
} as const;

export interface UnitProgressRecord {
  unlockedStages: number[];
  stagePlayCounts: Record<number, number>;
  misconceptionCounts: Record<MisconceptionCode, number>;
  lastPlayedAt: string | null;
}

export interface G1LearningProgress {
  schemaVersion: 1;
  units: Record<UnitId, UnitProgressRecord>;
}

const ALL_MISCONCEPTIONS: readonly MisconceptionCode[] = [
  // Unit 6 (Addition)
  'add_zero_trap',
  'add_used_sub',
  'ten_frame_count_error',
  'commutative_confusion',
  'make_ten_gap_error',
  // Unit 7 (Shapes)
  'roll_stack_mix',
  'stamp_face_error',
  'rotated_shape_trap',
  'collage_count_miss',
  'classify_rule_mix',
  // Unit 8 (Subtraction & Applications)
  'keyword_more_add',
  'sub_zero_trap',
  'wrong_op_add_sub',
  'count_off_by_one',
  'story_order_mix',
  // Unit 9 (Clock)
  'hand_swap',
  'half_next_hour',
  'half_read_as_six',
  'period_mismatch',
  'order_reversed',
  // Math 1A Deep Thinking Hall (跨單元深度思考館)
  'dt_two_q_logic_mix',
  'dt_reverse_op_mix',
  'dt_time_shift_mix',
  'dt_causal_order_mix',
  'dt_court_trap_mix',
  // Mandarin 1A Lesson 1 (一起走)
  'tone_or_reading_mix',
  'left_right_radical_swap',
  'direction_word_swap',
  'sentence_or_punct_mix',
  'thinking_logic_mix',
  // Mandarin 1A Lesson 2 (大風吹)
  'l02_neutral_tone_mix',
  'l02_action_radical_swap',
  'l02_wind_scene_vocab_mix',
  'l02_phrase_punct_mix',
  'l02_thinking_logic_mix',
  // Mandarin 1A Lesson 3 (火車過山洞)
  'l03_neutral_ge_tone_mix',
  'l03_pictograph_shape_mix',
  'l03_train_phrase_order_mix',
  'l03_reduplication_order_mix',
  'l03_thinking_logic_mix',
  // Mandarin 1A Lesson 4 (請問)
  'l04_neutral_le_tone_mix',
  'l04_lookalike_stroke_mix',
  'l04_question_scene_mix',
  'l04_punct_sentence_mix',
  'l04_thinking_logic_mix',
  // Mandarin 1A Lesson 5 (七彩的滑梯)
  'l05_reading_tone_mix',
  'l05_radical_structure_mix',
  'l05_slide_direction_mix',
  'l05_sentence_pattern_mix',
  'l05_thinking_logic_mix',
  // Mandarin 1A Lesson 6 (秋千)
  'l06_reading_tone_mix',
  'l06_word_family_mix',
  'l06_swing_height_mix',
  'l06_sentence_pattern_mix',
  'l06_thinking_logic_mix',
  // Mandarin 1A Lesson 7 (回音)
  'l07_reading_tone_mix',
  'l07_sound_radical_mix',
  'l07_echo_scene_mix',
  'l07_punct_sentence_mix',
  'l07_thinking_logic_mix',
];

export function createEmptyUnitProgress(): UnitProgressRecord {
  return {
    unlockedStages: [],
    stagePlayCounts: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    misconceptionCounts: {
      add_zero_trap: 0,
      add_used_sub: 0,
      ten_frame_count_error: 0,
      commutative_confusion: 0,
      make_ten_gap_error: 0,
      roll_stack_mix: 0,
      stamp_face_error: 0,
      rotated_shape_trap: 0,
      collage_count_miss: 0,
      classify_rule_mix: 0,
      keyword_more_add: 0,
      sub_zero_trap: 0,
      wrong_op_add_sub: 0,
      count_off_by_one: 0,
      story_order_mix: 0,
      hand_swap: 0,
      half_next_hour: 0,
      half_read_as_six: 0,
      period_mismatch: 0,
      order_reversed: 0,
      dt_two_q_logic_mix: 0,
      dt_reverse_op_mix: 0,
      dt_time_shift_mix: 0,
      dt_causal_order_mix: 0,
      dt_court_trap_mix: 0,
      tone_or_reading_mix: 0,
      left_right_radical_swap: 0,
      direction_word_swap: 0,
      sentence_or_punct_mix: 0,
      thinking_logic_mix: 0,
      l02_neutral_tone_mix: 0,
      l02_action_radical_swap: 0,
      l02_wind_scene_vocab_mix: 0,
      l02_phrase_punct_mix: 0,
      l02_thinking_logic_mix: 0,
      l03_neutral_ge_tone_mix: 0,
      l03_pictograph_shape_mix: 0,
      l03_train_phrase_order_mix: 0,
      l03_reduplication_order_mix: 0,
      l03_thinking_logic_mix: 0,
      l04_neutral_le_tone_mix: 0,
      l04_lookalike_stroke_mix: 0,
      l04_question_scene_mix: 0,
      l04_punct_sentence_mix: 0,
      l04_thinking_logic_mix: 0,
      l05_reading_tone_mix: 0,
      l05_radical_structure_mix: 0,
      l05_slide_direction_mix: 0,
      l05_sentence_pattern_mix: 0,
      l05_thinking_logic_mix: 0,
      l06_reading_tone_mix: 0,
      l06_word_family_mix: 0,
      l06_swing_height_mix: 0,
      l06_sentence_pattern_mix: 0,
      l06_thinking_logic_mix: 0,
      l07_reading_tone_mix: 0,
      l07_sound_radical_mix: 0,
      l07_echo_scene_mix: 0,
      l07_punct_sentence_mix: 0,
      l07_thinking_logic_mix: 0,
    },
    lastPlayedAt: null,
  };
}

export function createEmptyProgress(): G1LearningProgress {
  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    units: {
      'math-1a-unit06-addition': createEmptyUnitProgress(),
      'math-1a-unit07-shapes': createEmptyUnitProgress(),
      'math-1a-unit08-subtraction': createEmptyUnitProgress(),
      'math-1a-unit09-clock': createEmptyUnitProgress(),
      'math-1a-deep-thinking': createEmptyUnitProgress(),
      'mandarin-1a-lesson01-walk': createEmptyUnitProgress(),
      'mandarin-1a-lesson02-wind': createEmptyUnitProgress(),
      'mandarin-1a-lesson03-train': createEmptyUnitProgress(),
      'mandarin-1a-lesson04-ask': createEmptyUnitProgress(),
      'mandarin-1a-lesson05-slide': createEmptyUnitProgress(),
      'mandarin-1a-lesson06-swing': createEmptyUnitProgress(),
      'mandarin-1a-lesson07-echo': createEmptyUnitProgress(),
    },
  };
}

function sanitizeUnitRecord(raw: unknown): UnitProgressRecord {
  const base = createEmptyUnitProgress();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  if (Array.isArray(obj.unlockedStages)) {
    const unique = new Set<number>();
    for (const n of obj.unlockedStages) {
      if (typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 5) {
        unique.add(n);
      }
    }
    base.unlockedStages = Array.from(unique).sort((a, b) => a - b);
  }

  if (obj.stagePlayCounts && typeof obj.stagePlayCounts === 'object') {
    const rawCounts = obj.stagePlayCounts as Record<string, unknown>;
    for (const s of [1, 2, 3, 4, 5]) {
      const val = rawCounts[String(s)];
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        base.stagePlayCounts[s] = Math.floor(val);
      }
    }
  }

  if (obj.misconceptionCounts && typeof obj.misconceptionCounts === 'object') {
    const rawMisc = obj.misconceptionCounts as Record<string, unknown>;
    for (const code of ALL_MISCONCEPTIONS) {
      const val = rawMisc[code];
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        base.misconceptionCounts[code] = Math.floor(val);
      }
    }
  }

  if (typeof obj.lastPlayedAt === 'string') {
    base.lastPlayedAt = obj.lastPlayedAt;
  }

  return base;
}

/**
 * Loads g1_learning_lab_progress_v1 with 100% backward compatibility:
 * legacy payloads containing Math U6–U9 and Mandarin L1–L7 keep all existing progress intact
 * while cleanly hydrating newly registered units such as `math-1a-deep-thinking`.
 */
export function loadProgress(): G1LearningProgress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return createEmptyProgress();
    const record = parsed as Record<string, unknown>;
    if (record.schemaVersion !== PROGRESS_SCHEMA_VERSION) {
      return createEmptyProgress();
    }
    const unitsRaw = (record.units ?? {}) as Record<string, unknown>;
    return {
      schemaVersion: PROGRESS_SCHEMA_VERSION,
      units: {
        'math-1a-unit06-addition': sanitizeUnitRecord(unitsRaw['math-1a-unit06-addition']),
        'math-1a-unit07-shapes': sanitizeUnitRecord(unitsRaw['math-1a-unit07-shapes']),
        'math-1a-unit08-subtraction': sanitizeUnitRecord(unitsRaw['math-1a-unit08-subtraction']),
        'math-1a-unit09-clock': sanitizeUnitRecord(unitsRaw['math-1a-unit09-clock']),
        'math-1a-deep-thinking': sanitizeUnitRecord(unitsRaw['math-1a-deep-thinking']),
        'mandarin-1a-lesson01-walk': sanitizeUnitRecord(unitsRaw['mandarin-1a-lesson01-walk']),
        'mandarin-1a-lesson02-wind': sanitizeUnitRecord(unitsRaw['mandarin-1a-lesson02-wind']),
        'mandarin-1a-lesson03-train': sanitizeUnitRecord(unitsRaw['mandarin-1a-lesson03-train']),
        'mandarin-1a-lesson04-ask': sanitizeUnitRecord(unitsRaw['mandarin-1a-lesson04-ask']),
        'mandarin-1a-lesson05-slide': sanitizeUnitRecord(unitsRaw['mandarin-1a-lesson05-slide']),
        'mandarin-1a-lesson06-swing': sanitizeUnitRecord(unitsRaw['mandarin-1a-lesson06-swing']),
        'mandarin-1a-lesson07-echo': sanitizeUnitRecord(unitsRaw['mandarin-1a-lesson07-echo']),
      },
    };
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(progress: G1LearningProgress): void {
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota / private-browsing failures silently
  }
}

export function recordStagePlay(unitId: UnitId, stageNumber: 1 | 2 | 3 | 4 | 5): G1LearningProgress {
  const current = loadProgress();
  const unit = current.units[unitId];
  unit.stagePlayCounts[stageNumber] = (unit.stagePlayCounts[stageNumber] ?? 0) + 1;
  unit.lastPlayedAt = new Date().toISOString();
  saveProgress(current);
  return current;
}

export function recordStageCleared(unitId: UnitId, stageNumber: 1 | 2 | 3 | 4 | 5): G1LearningProgress {
  const current = loadProgress();
  const unit = current.units[unitId];
  if (!unit.unlockedStages.includes(stageNumber)) {
    unit.unlockedStages = [...unit.unlockedStages, stageNumber].sort((a, b) => a - b);
  }
  unit.lastPlayedAt = new Date().toISOString();
  saveProgress(current);
  return current;
}

export function recordMisconception(unitId: UnitId, code: MisconceptionCode): G1LearningProgress {
  const current = loadProgress();
  const unit = current.units[unitId];
  unit.misconceptionCounts[code] = (unit.misconceptionCounts[code] ?? 0) + 1;
  unit.lastPlayedAt = new Date().toISOString();
  saveProgress(current);
  return current;
}

export function clearProgress(): G1LearningProgress {
  const fresh = createEmptyProgress();
  try {
    window.localStorage.removeItem(PROGRESS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return fresh;
}
