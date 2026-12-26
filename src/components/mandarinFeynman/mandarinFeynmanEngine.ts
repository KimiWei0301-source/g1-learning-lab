import type { UnitId } from '../../types/learning';
import { convertToZhuyinIvs } from '../zhuyin/polyphoneDict';

export type MandarinFeynmanMissionId =
  | 'mandarin-feynman-left-right'
  | 'mandarin-feynman-da-tai-tian'
  | 'mandarin-feynman-ye-family'
  | 'mandarin-feynman-mouth-speech'
  | 'mandarin-feynman-he-sound'
  | 'mandarin-feynman-neutral-tone'
  | 'mandarin-feynman-punct-qe'
  | 'mandarin-feynman-echo-story';

export type MandarinFeynmanCategory = 'lookalike' | 'radical' | 'tones' | 'punct';

export type MandarinFeynmanFilterKey = 'all' | MandarinFeynmanCategory;

export type MandarinFeynmanAccentTheme = 'emerald' | 'sky' | 'amber' | 'rose';

export interface MandarinFeynmanChoiceOption {
  id: string;
  /** Child-facing choice text (<= 30 Chinese chars, strictly within Grade-1 Hanlin 1A scope) */
  label: string;
  isCorrect: boolean;
  /** Gentle non-spoiler amber hint displayed on wrong tap (<= 30 chars, zero red X) */
  amberHint?: string;
}

export interface MandarinFeynmanMissionDescriptor {
  id: MandarinFeynmanMissionId;
  /** Representative Mandarin L1–L7 lesson ID for ParentNotesDrawer focus */
  unitId: UnitId;
  category: MandarinFeynmanCategory;
  categoryLabel: string;
  categoryShortTag: string;
  lessonBadgeLabel: string;
  accentTheme: MandarinFeynmanAccentTheme;
  /** Concise hub card title */
  cardTitle: string;
  /** Target Hanzi isolated via AntiSpoilerZhuyinText (.font-parent-plain) to prevent Zhuyin spoilers */
  plainTargetChars: readonly string[];
  /** Step 1: StarFox's silly misconception quote (<= 26 Chinese chars) */
  starFoxSillyQuote: string;
  /** Step 1: 2-choice error-spotting options */
  step1Options: readonly [MandarinFeynmanChoiceOption, MandarinFeynmanChoiceOption];
  /** Step 2: StarFox's curious follow-up quote */
  step2FoxQuote: string;
  /** Step 2: 2-choice teaching-tip options */
  step2Options: readonly [MandarinFeynmanChoiceOption, MandarinFeynmanChoiceOption];
  /** Step 3: 15-second parent-child speaking task (<= 30 Chinese chars) */
  step3SpeakTask: string;
  /** Parent Notes plain-text 15-second listening checkpoint (NO Zhuyin, NO IVS) */
  parentCheckPoint: string;
}

export interface MandarinFeynmanFilterDescriptor {
  key: MandarinFeynmanFilterKey;
  label: string;
  count: number;
}

export const ALL_MANDARIN_FEYNMAN_IDS: readonly MandarinFeynmanMissionId[] = [
  'mandarin-feynman-left-right',
  'mandarin-feynman-da-tai-tian',
  'mandarin-feynman-ye-family',
  'mandarin-feynman-mouth-speech',
  'mandarin-feynman-he-sound',
  'mandarin-feynman-neutral-tone',
  'mandarin-feynman-punct-qe',
  'mandarin-feynman-echo-story',
] as const;

export const MANDARIN_FEYNMAN_STEP2_FOX_QUOTE = '原來如此！那我以後要怎麼記？';

export const MANDARIN_FEYNMAN_FILTERS: readonly MandarinFeynmanFilterDescriptor[] = [
  { key: 'all', label: '全部 8', count: 8 },
  { key: 'lookalike', label: '形近字 2', count: 2 },
  { key: 'radical', label: '部首族 2', count: 2 },
  { key: 'tones', label: '讀音輕聲 2', count: 2 },
  { key: 'punct', label: '標點文意 2', count: 2 },
] as const;

export const MANDARIN_FEYNMAN_CATEGORY_TAGS: readonly {
  category: MandarinFeynmanCategory;
  shortTag: string;
}[] = [
  { category: 'lookalike', shortTag: '形近' },
  { category: 'radical', shortTag: '部首' },
  { category: 'tones', shortTag: '讀音' },
  { category: 'punct', shortTag: '標點' },
] as const;

/**
 * Pure TypeScript registry for Grade-1 Mandarin StarFox Feynman Lab
 * covering Hanlin 1A Mandarin L1–L7 classic misconceptions (8 missions, 2 per category).
 * Strictly ZERO React imports, ZERO out-of-scope terms, all child copy <= 30 Chinese chars.
 */
export const MANDARIN_FEYNMAN_MISSIONS: readonly MandarinFeynmanMissionDescriptor[] = [
  {
    id: 'mandarin-feynman-left-right',
    unitId: 'mandarin-1a-lesson01-walk',
    category: 'lookalike',
    categoryLabel: '形近字',
    categoryShortTag: '形近',
    lessonBadgeLabel: 'L1',
    accentTheme: 'emerald',
    cardTitle: '左和右怎麼分',
    plainTargetChars: ['左', '右'],
    starFoxSillyQuote: '「左」和「右」長得好像，裡面都藏著「口」！',
    step1Options: [
      {
        id: 'mf-lr-s1-correct',
        label: '左裡面藏著工，右裡面才藏著口',
        isCorrect: true,
      },
      {
        id: 'mf-lr-s1-wrong',
        label: '左和右裡面全部都藏著口字',
        isCorrect: false,
        amberHint: '仔細看看「左」的裡面，是不是長得像「工」字呢？',
      },
    ],
    step2FoxQuote: MANDARIN_FEYNMAN_STEP2_FOX_QUOTE,
    step2Options: [
      {
        id: 'mf-lr-s2-correct',
        label: '左手工作藏工字，右手吃飯藏口字',
        isCorrect: true,
      },
      {
        id: 'mf-lr-s2-wrong',
        label: '筆畫比較多的那一個字就是右邊',
        isCorrect: false,
        amberHint: '想想看哪個字裡面有「工」、哪個字裡面有「口」喔！',
      },
    ],
    step3SpeakTask: '指著「左」和「右」說給爸媽聽：哪個字裡面藏著「工」？',
    parentCheckPoint: '聽孩子指出「左」裡面是「工」、「右」裡面是「口」，不再左右寫反。',
  },
  {
    id: 'mandarin-feynman-da-tai-tian',
    unitId: 'mandarin-1a-lesson04-ask',
    category: 'lookalike',
    categoryLabel: '形近字',
    categoryShortTag: '形近',
    lessonBadgeLabel: 'L2/L4',
    accentTheme: 'emerald',
    cardTitle: '大太天差一筆',
    plainTargetChars: ['大', '太', '天'],
    starFoxSillyQuote: '「太」和「天」都是「大」加一筆，寫哪個都一樣！',
    step1Options: [
      {
        id: 'mf-dtt-s1-correct',
        label: '大下面加點是太，上面加橫才是天',
        isCorrect: true,
      },
      {
        id: 'mf-dtt-s1-wrong',
        label: '點和橫位置一樣，可以隨便互換',
        isCorrect: false,
        amberHint: '看看那一筆加在上面還是下面，字的意思完全不同喔！',
      },
    ],
    step2FoxQuote: MANDARIN_FEYNMAN_STEP2_FOX_QUOTE,
    step2Options: [
      {
        id: 'mf-dtt-s2-correct',
        label: '太陽下面多一點，天空上面頂一橫',
        isCorrect: true,
      },
      {
        id: 'mf-dtt-s2-wrong',
        label: '把大寫得大一點就會變成天字了',
        isCorrect: false,
        amberHint: '想想「太陽」和「天空」，那一筆分別放在哪裡呢？',
      },
    ],
    step3SpeakTask: '說給爸媽聽：「大」要怎麼變，才會變成「太」和「天」？',
    parentCheckPoint: '確認孩子能分清楚「大＋下點＝太（太陽）」、「大＋上橫＝天（天空）」。',
  },
  {
    id: 'mandarin-feynman-ye-family',
    unitId: 'mandarin-1a-lesson05-slide',
    category: 'radical',
    categoryLabel: '部首族',
    categoryShortTag: '部首',
    lessonBadgeLabel: 'L5–L7',
    accentTheme: 'sky',
    cardTitle: '也他池三兄弟',
    plainTargetChars: ['也', '他', '池'],
    starFoxSillyQuote: '「他」和「池」都有「也」，所以都和水有關！',
    step1Options: [
      {
        id: 'mf-ye-s1-correct',
        label: '池有三點水才和水有關，他是指人',
        isCorrect: true,
      },
      {
        id: 'mf-ye-s1-wrong',
        label: '只要右邊有也字，全部都和水有關',
        isCorrect: false,
        amberHint: '先看左邊的部首喔！三點水和單人旁意思不一樣。',
      },
    ],
    step2FoxQuote: MANDARIN_FEYNMAN_STEP2_FOX_QUOTE,
    step2Options: [
      {
        id: 'mf-ye-s2-correct',
        label: '單人旁是指人「他」，三點水是泡泡「池」',
        isCorrect: true,
      },
      {
        id: 'mf-ye-s2-wrong',
        label: '看右邊的也就能猜出是什麼意思',
        isCorrect: false,
        amberHint: '找找看哪一個部首代表水、哪一個部首代表人！',
      },
    ],
    step3SpeakTask: '告訴爸媽：「也」加上不同部首，會變成哪兩個字？',
    parentCheckPoint: '聽孩子說出「單人旁＋也＝他（指人）」、「三點水＋也＝池（和水有關）」。',
  },
  {
    id: 'mandarin-feynman-mouth-speech',
    unitId: 'mandarin-1a-lesson02-wind',
    category: 'radical',
    categoryLabel: '部首族',
    categoryShortTag: '部首',
    lessonBadgeLabel: 'L2–L7',
    accentTheme: 'sky',
    cardTitle: '口部和言部',
    plainTargetChars: ['請', '叫', '哈'],
    starFoxSillyQuote: '「請問」的「請」要張嘴說話，所以是口字旁！',
    step1Options: [
      {
        id: 'mf-ms-s1-correct',
        label: '請是言字旁，叫和哈才是口字旁',
        isCorrect: true,
      },
      {
        id: 'mf-ms-s1-wrong',
        label: '只要和說話有關全部都是口字旁',
        isCorrect: false,
        amberHint: '看看「請」字左邊的部首，長得像「言」而不是小方口喔！',
      },
    ],
    step2FoxQuote: MANDARIN_FEYNMAN_STEP2_FOX_QUOTE,
    step2Options: [
      {
        id: 'mf-ms-s2-correct',
        label: '請說誰有禮貌是言部，叫吹哈是口部',
        isCorrect: true,
      },
      {
        id: 'mf-ms-s2-wrong',
        label: '言字旁和口字旁長得完全一模一樣',
        isCorrect: false,
        amberHint: '把「請、說、誰」排一起，看看它們左邊都是什麼部首！',
      },
    ],
    step3SpeakTask: '各舉出一個「口字旁」和「言字旁」的字給爸媽聽！',
    parentCheckPoint: '確認孩子能分辨「口部（吹、叫、嗎、哈）」與「言部（請、說、誰）」。',
  },
  {
    id: 'mandarin-feynman-he-sound',
    unitId: 'mandarin-1a-lesson01-walk',
    category: 'tones',
    categoryLabel: '讀音輕聲',
    categoryShortTag: '讀音',
    lessonBadgeLabel: 'L1/L6',
    accentTheme: 'amber',
    cardTitle: '你和我怎麼念',
    plainTargetChars: ['和'],
    starFoxSillyQuote: '「你和我」裡面的「和」，要念成ㄏㄜˊ才對！',
    step1Options: [
      {
        id: 'mf-he-s1-correct',
        label: '連接你和我的時候，這裡要念ㄏㄢˋ',
        isCorrect: true,
      },
      {
        id: 'mf-he-s1-wrong',
        label: '不管哪裡看到這個字全部都念ㄏㄜˊ',
        isCorrect: false,
        amberHint: '念念看課文「你和我，一起向前走」，聽起來像哪個音？',
      },
    ],
    step2FoxQuote: MANDARIN_FEYNMAN_STEP2_FOX_QUOTE,
    step2Options: [
      {
        id: 'mf-he-s2-correct',
        label: '你和我、和天空說早，都要念ㄏㄢˋ',
        isCorrect: true,
      },
      {
        id: 'mf-he-s2-wrong',
        label: '只有放在句子最後面才要念ㄏㄢˋ',
        isCorrect: false,
        amberHint: '想想課本裡把兩個人或事物連起來時，都怎麼念喔！',
      },
    ],
    step3SpeakTask: '念兩句給爸媽聽：「你和我一起走」、「和天空說早」！',
    parentCheckPoint: '聽孩子將「你和我」、「和天空說早」中的「和」自然念出 ㄏㄢˋ。',
  },
  {
    id: 'mandarin-feynman-neutral-tone',
    unitId: 'mandarin-1a-lesson03-train',
    category: 'tones',
    categoryLabel: '讀音輕聲',
    categoryShortTag: '讀音',
    lessonBadgeLabel: 'L4–L7',
    accentTheme: 'amber',
    cardTitle: '句尾嗎了念輕聲',
    plainTargetChars: ['嗎'],
    starFoxSillyQuote: '「你開心嗎」的「嗎」有馬字，要大聲念ㄇㄚˇ！',
    step1Options: [
      {
        id: 'mf-nt-s1-correct',
        label: '句尾問問題要念輕聲，不是念ㄇㄚˇ',
        isCorrect: true,
      },
      {
        id: 'mf-nt-s1-wrong',
        label: '右邊有馬字，所以一定要念三聲',
        isCorrect: false,
        amberHint: '試著問問看「你開心嗎？」，最後一個字是不是輕輕的？',
      },
    ],
    step2FoxQuote: MANDARIN_FEYNMAN_STEP2_FOX_QUOTE,
    step2Options: [
      {
        id: 'mf-nt-s2-correct',
        label: '你開心嗎、出來了、一下子都輕輕念',
        isCorrect: true,
      },
      {
        id: 'mf-nt-s2-wrong',
        label: '句尾的字都要大聲拉長才清楚',
        isCorrect: false,
        amberHint: '找找看哪一句教你把句尾的字念得輕輕短短的！',
      },
    ],
    step3SpeakTask: '輕輕念給爸媽聽：「你開心嗎？」和「太陽出來了」！',
    parentCheckPoint: '確認孩子把句尾的「嗎」、「了」與「一下子」的「子」念成自然輕聲。',
  },
  {
    id: 'mandarin-feynman-punct-qe',
    unitId: 'mandarin-1a-lesson04-ask',
    category: 'punct',
    categoryLabel: '標點文意',
    categoryShortTag: '標點',
    lessonBadgeLabel: 'L4/L7',
    accentTheme: 'rose',
    cardTitle: '問號還是驚嘆號',
    plainTargetChars: [],
    starFoxSillyQuote: '「你開心嗎」後面要放驚嘆號，因為很大聲！',
    step1Options: [
      {
        id: 'mf-pq-s1-correct',
        label: '這句是在問問題，句尾應該放問號',
        isCorrect: true,
      },
      {
        id: 'mf-pq-s1-wrong',
        label: '只要大聲喊出來的句子都放驚嘆號',
        isCorrect: false,
        amberHint: '聽聽這句話是不是在等對方回答問題喔！',
      },
    ],
    step2FoxQuote: MANDARIN_FEYNMAN_STEP2_FOX_QUOTE,
    step2Options: [
      {
        id: 'mf-pq-s2-correct',
        label: '問問題放問號？，喊你好放驚嘆號！',
        isCorrect: true,
      },
      {
        id: 'mf-pq-s2-wrong',
        label: '問號和驚嘆號長很像，隨便放就好',
        isCorrect: false,
        amberHint: '發問要找彎彎的問號，大聲打招呼才找直直的驚嘆號！',
      },
    ],
    step3SpeakTask: '說給爸媽聽：「你好！」和「你開心嗎？」各用什麼標點？',
    parentCheckPoint: '聽孩子分清楚發問用問號（？）、大聲呼喊或驚喜用驚嘆號（！）。',
  },
  {
    id: 'mandarin-feynman-echo-story',
    unitId: 'mandarin-1a-lesson07-echo',
    category: 'punct',
    categoryLabel: '標點文意',
    categoryShortTag: '標點',
    lessonBadgeLabel: 'L7',
    accentTheme: 'rose',
    cardTitle: '山谷回音怎麼來',
    plainTargetChars: [],
    starFoxSillyQuote: '山谷有人回「你好！」，一定是有人躲在樹後！',
    step1Options: [
      {
        id: 'mf-ec-s1-correct',
        label: '那是自己的聲音撞到山壁彈回來',
        isCorrect: true,
      },
      {
        id: 'mf-ec-s1-wrong',
        label: '山谷裡住著專愛學人說話的小精靈',
        isCorrect: false,
        amberHint: '想想課文裡我笑他也笑，為什麼回來的聲音一模一樣？',
      },
    ],
    step2FoxQuote: MANDARIN_FEYNMAN_STEP2_FOX_QUOTE,
    step2Options: [
      {
        id: 'mf-ec-s2-correct',
        label: '我大叫你好，山谷把一樣的聲音彈回來',
        isCorrect: true,
      },
      {
        id: 'mf-ec-s2-wrong',
        label: '只要爬上高山就會聽見別人在唱歌',
        isCorrect: false,
        amberHint: '聲音碰到高山岩壁會像球一樣彈回來，這就叫回音喔！',
      },
    ],
    step3SpeakTask: '演給爸媽看：在山谷大叫「你好！」會發生什麼事？',
    parentCheckPoint: '確認孩子理解課文「回音」是自己聲音反彈回來，所以叫什麼就回什麼。',
  },
] as const;

/** Maps each Mandarin L1–L7 lesson tab in ParentNotesDrawer to its relevant 15-sec checkpoints (covers all 8). */
const LESSON_CHECKPOINT_IDS: Readonly<Partial<Record<UnitId, readonly MandarinFeynmanMissionId[]>>> =
  {
    'mandarin-1a-lesson01-walk': ['mandarin-feynman-left-right', 'mandarin-feynman-he-sound'],
    'mandarin-1a-lesson02-wind': ['mandarin-feynman-da-tai-tian', 'mandarin-feynman-mouth-speech'],
    'mandarin-1a-lesson03-train': ['mandarin-feynman-neutral-tone'],
    'mandarin-1a-lesson04-ask': ['mandarin-feynman-da-tai-tian', 'mandarin-feynman-punct-qe'],
    'mandarin-1a-lesson05-slide': ['mandarin-feynman-ye-family'],
    'mandarin-1a-lesson06-swing': ['mandarin-feynman-ye-family', 'mandarin-feynman-he-sound'],
    'mandarin-1a-lesson07-echo': ['mandarin-feynman-punct-qe', 'mandarin-feynman-echo-story'],
  };

export function getMandarinFeynmanMissionById(
  id: MandarinFeynmanMissionId,
): MandarinFeynmanMissionDescriptor {
  const found = MANDARIN_FEYNMAN_MISSIONS.find((m) => m.id === id);
  if (!found) {
    throw new Error(`Unknown Mandarin Feynman mission id: ${id}`);
  }
  return found;
}

export function getNextMandarinFeynmanMissionId(
  currentId: MandarinFeynmanMissionId,
): MandarinFeynmanMissionId {
  const idx = ALL_MANDARIN_FEYNMAN_IDS.indexOf(currentId);
  if (idx < 0) return ALL_MANDARIN_FEYNMAN_IDS[0];
  return ALL_MANDARIN_FEYNMAN_IDS[(idx + 1) % ALL_MANDARIN_FEYNMAN_IDS.length];
}

export function filterMandarinFeynmanMissions(
  filter: MandarinFeynmanFilterKey,
): readonly MandarinFeynmanMissionDescriptor[] {
  if (filter === 'all') return MANDARIN_FEYNMAN_MISSIONS;
  return MANDARIN_FEYNMAN_MISSIONS.filter((m) => m.category === filter);
}

export function getMandarinFeynmanMissionsForLesson(
  unitId: UnitId,
): readonly MandarinFeynmanMissionDescriptor[] {
  const ids = LESSON_CHECKPOINT_IDS[unitId];
  if (!ids) return [];
  return ids.map((id) => getMandarinFeynmanMissionById(id));
}

/**
 * Pre-resolves full-sentence Zhuyin IVS before AntiSpoilerZhuyinText splits around plainTargetChars.
 * Preserves multi-character phrase rules (e.g. 左和[ㄏㄢˋ]右, 叫和[ㄏㄢˋ]哈) while stripping any
 * variation selector immediately following a plain-isolated Hanzi so zero stray IVS leaks.
 */
export function preResolveMandarinFeynmanIvs(
  text: string,
  plainTargetChars: readonly string[],
): string {
  const resolved = convertToZhuyinIvs(text);
  if (plainTargetChars.length === 0) return resolved;

  const plainSet = new Set(plainTargetChars);
  const chars = Array.from(resolved);
  let out = '';
  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    out += ch;
    if (plainSet.has(ch) && i + 1 < chars.length) {
      const nextCp = chars[i + 1].codePointAt(0) ?? 0;
      if (nextCp >= 0xe01e0 && nextCp <= 0xe01ef) {
        i += 1;
      }
    }
  }
  return out;
}

/**
 * Randomly shuffles a 2-choice option pair without mutating the source array.
 * Supports injectable rng for deterministic unit testing and 100-round stress validation.
 */
export function shuffleMandarinFeynmanOptions(
  options: readonly [MandarinFeynmanChoiceOption, MandarinFeynmanChoiceOption],
  rng: () => number = Math.random,
): [MandarinFeynmanChoiceOption, MandarinFeynmanChoiceOption] {
  return rng() < 0.5 ? [options[1], options[0]] : [options[0], options[1]];
}

export interface MandarinFeynmanChoiceEvaluation {
  isCorrect: boolean;
  option: MandarinFeynmanChoiceOption;
  feedbackText: string;
}

/**
 * Evaluates a child's choice in Step 1 or Step 2.
 * On wrong choice, returns that option's specific gentle amber hint without revealing the answer.
 */
export function evaluateMandarinFeynmanChoice(
  missionId: MandarinFeynmanMissionId,
  step: 1 | 2,
  optionId: string,
): MandarinFeynmanChoiceEvaluation {
  const mission = getMandarinFeynmanMissionById(missionId);
  const options = step === 1 ? mission.step1Options : mission.step2Options;
  const picked = options.find((opt) => opt.id === optionId);
  if (!picked) {
    throw new Error(`Invalid Mandarin Feynman option (${optionId}) for ${missionId} step ${step}`);
  }

  if (picked.isCorrect) {
    return {
      isCorrect: true,
      option: picked,
      feedbackText:
        step === 1
          ? '抓對了！現在教星狐正確小撇步！'
          : '太棒了！換你當小老師講給爸媽聽！',
    };
  }

  return {
    isCorrect: false,
    option: picked,
    feedbackText: picked.amberHint ?? '再仔細看看提示想一想喔！',
  };
}
