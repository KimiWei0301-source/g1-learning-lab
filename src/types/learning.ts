export type SubjectId = 'math' | 'mandarin' | 'life';

export type ExtensionId = 'visual-atlas' | 'feynman-lab';

export type Unit06MisconceptionCode =
  | 'add_zero_trap'
  | 'add_used_sub'
  | 'ten_frame_count_error'
  | 'commutative_confusion'
  | 'make_ten_gap_error';

export type Unit07MisconceptionCode =
  | 'roll_stack_mix'
  | 'stamp_face_error'
  | 'rotated_shape_trap'
  | 'collage_count_miss'
  | 'classify_rule_mix';

export type Unit08MisconceptionCode =
  | 'keyword_more_add'
  | 'sub_zero_trap'
  | 'wrong_op_add_sub'
  | 'count_off_by_one'
  | 'story_order_mix';

export type Unit09MisconceptionCode =
  | 'hand_swap'
  | 'half_next_hour'
  | 'half_read_as_six'
  | 'period_mismatch'
  | 'order_reversed';

export type MandarinL01MisconceptionCode =
  | 'tone_or_reading_mix'
  | 'left_right_radical_swap'
  | 'direction_word_swap'
  | 'sentence_or_punct_mix'
  | 'thinking_logic_mix';

export type MandarinL02MisconceptionCode =
  | 'l02_neutral_tone_mix'
  | 'l02_action_radical_swap'
  | 'l02_wind_scene_vocab_mix'
  | 'l02_phrase_punct_mix'
  | 'l02_thinking_logic_mix';

export type MandarinL03MisconceptionCode =
  | 'l03_neutral_ge_tone_mix'
  | 'l03_pictograph_shape_mix'
  | 'l03_train_phrase_order_mix'
  | 'l03_reduplication_order_mix'
  | 'l03_thinking_logic_mix';

export type MandarinL04MisconceptionCode =
  | 'l04_neutral_le_tone_mix'
  | 'l04_lookalike_stroke_mix'
  | 'l04_question_scene_mix'
  | 'l04_punct_sentence_mix'
  | 'l04_thinking_logic_mix';

export type MandarinL05MisconceptionCode =
  | 'l05_reading_tone_mix'
  | 'l05_radical_structure_mix'
  | 'l05_slide_direction_mix'
  | 'l05_sentence_pattern_mix'
  | 'l05_thinking_logic_mix';

export type MandarinL06MisconceptionCode =
  | 'l06_reading_tone_mix'
  | 'l06_word_family_mix'
  | 'l06_swing_height_mix'
  | 'l06_sentence_pattern_mix'
  | 'l06_thinking_logic_mix';

export type MandarinL07MisconceptionCode =
  | 'l07_reading_tone_mix'
  | 'l07_sound_radical_mix'
  | 'l07_echo_scene_mix'
  | 'l07_punct_sentence_mix'
  | 'l07_thinking_logic_mix';

export type MathDeepThinkingMisconceptionCode =
  | 'dt_two_q_logic_mix'
  | 'dt_reverse_op_mix'
  | 'dt_time_shift_mix'
  | 'dt_causal_order_mix'
  | 'dt_court_trap_mix';

export type MisconceptionCode =
  | Unit06MisconceptionCode
  | Unit07MisconceptionCode
  | Unit08MisconceptionCode
  | Unit09MisconceptionCode
  | MathDeepThinkingMisconceptionCode
  | MandarinL01MisconceptionCode
  | MandarinL02MisconceptionCode
  | MandarinL03MisconceptionCode
  | MandarinL04MisconceptionCode
  | MandarinL05MisconceptionCode
  | MandarinL06MisconceptionCode
  | MandarinL07MisconceptionCode;

export type UnitId =
  | 'math-1a-unit06-addition'
  | 'math-1a-unit07-shapes'
  | 'math-1a-unit08-subtraction'
  | 'math-1a-unit09-clock'
  | 'math-1a-deep-thinking'
  | 'mandarin-1a-lesson01-walk'
  | 'mandarin-1a-lesson02-wind'
  | 'mandarin-1a-lesson03-train'
  | 'mandarin-1a-lesson04-ask'
  | 'mandarin-1a-lesson05-slide'
  | 'mandarin-1a-lesson06-swing'
  | 'mandarin-1a-lesson07-echo';

export interface MisconceptionGuide {
  code: MisconceptionCode;
  studentErrorLabel: string;
  /** Child-facing gentle amber prompt (<= 30 Chinese chars, rendered via ZhuyinText) */
  childHint: string;
  /** Parent-facing plain text conversation tip (NO Zhuyin, NO IVS) */
  parentChatTip: string;
}

export interface StageDescriptor {
  stageNumber: 1 | 2 | 3 | 4 | 5;
  id: string;
  title: string;
  subtitle: string;
  badgeId: string;
  badgeName: string;
  questionCount: number;
}

export interface UnitManifest {
  id: UnitId;
  subject: SubjectId;
  gradeLabel: string;
  publisherLabel: string;
  unitNumberLabel: string;
  title: string;
  themeTitle: string;
  badgeShelfTitle: string;
  heroBadgeId: string;
  enterButtonLabel: string;
  available: boolean;
  stages: readonly StageDescriptor[];
}

export interface ExtensionManifest {
  id: ExtensionId;
  title: string;
  description: string;
  storageKey: string;
  available: boolean;
}
