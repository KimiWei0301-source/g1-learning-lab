import type { UnitId } from '../../types/learning';

export type FeynmanMissionId =
  | 'math-u6-add-zero'
  | 'math-u6-commutative'
  | 'math-u7-rotated-square'
  | 'math-u7-can-stack'
  | 'math-u8-more-keyword'
  | 'math-u8-sub-zero'
  | 'math-u9-half-next-hour'
  | 'math-u9-long-hand-six';

export type FeynmanShortCode = 'U6' | 'U7' | 'U8' | 'U9';

export type FeynmanFilterKey = 'all' | FeynmanShortCode;

export type FeynmanAccentTheme = 'emerald' | 'indigo' | 'rose' | 'amber';

export interface FeynmanChoiceOption {
  id: string;
  /** Child-facing choice text (<= 30 Chinese chars, zero out-of-scope terms) */
  label: string;
  isCorrect: boolean;
  /** Gentle non-spoiler amber hint displayed on wrong tap (<= 30 chars, zero red X) */
  amberHint?: string;
}

export interface FeynmanMissionDescriptor {
  id: FeynmanMissionId;
  unitId: UnitId;
  shortCode: FeynmanShortCode;
  unitBadgeLabel: string;
  accentTheme: FeynmanAccentTheme;
  /** Concise hub card title */
  cardTitle: string;
  /** Step 1: StarFox's silly misconception quote (<= 24 Chinese chars) */
  starFoxSillyQuote: string;
  /** Step 1: 2-choice error-spotting options */
  step1Options: readonly [FeynmanChoiceOption, FeynmanChoiceOption];
  /** Step 2: StarFox's curious follow-up quote (<= 24 Chinese chars) */
  step2FoxQuote: string;
  /** Step 2: 2-choice teaching-tip options */
  step2Options: readonly [FeynmanChoiceOption, FeynmanChoiceOption];
  /** Step 3: 15-second parent-child speaking task (<= 30 Chinese chars) */
  step3SpeakTask: string;
  /** Parent Notes plain-text 15-second listening checkpoint (NO Zhuyin, NO IVS) */
  parentCheckPoint: string;
}

export interface FeynmanFilterDescriptor {
  key: FeynmanFilterKey;
  label: string;
  count: number;
}

export const ALL_FEYNMAN_IDS: readonly FeynmanMissionId[] = [
  'math-u6-add-zero',
  'math-u6-commutative',
  'math-u7-rotated-square',
  'math-u7-can-stack',
  'math-u8-more-keyword',
  'math-u8-sub-zero',
  'math-u9-half-next-hour',
  'math-u9-long-hand-six',
] as const;

export const FEYNMAN_STEP2_FOX_QUOTE = '原來如此！那我以後要怎麼記？';

export const FEYNMAN_UNIT_FILTERS: readonly FeynmanFilterDescriptor[] = [
  { key: 'all', label: '全部 8', count: 8 },
  { key: 'U6', label: 'U6 加法 2', count: 2 },
  { key: 'U7', label: 'U7 形狀 2', count: 2 },
  { key: 'U8', label: 'U8 減法 2', count: 2 },
  { key: 'U9', label: 'U9 鐘錶 2', count: 2 },
] as const;

/**
 * Pure TypeScript registry for Grade-1 StarFox Feynman Lab
 * covering Nan-I 1A Math U6–U9 classic misconceptions (8 missions, 2 per unit).
 * Strictly ZERO React imports, ZERO upper-grade terms, all sentences <= 30 Chinese chars.
 */
export const FEYNMAN_MISSIONS: readonly FeynmanMissionDescriptor[] = [
  {
    id: 'math-u6-add-zero',
    unitId: 'math-1a-unit06-addition',
    shortCode: 'U6',
    unitBadgeLabel: 'U6 加法',
    accentTheme: 'emerald',
    cardTitle: '加0會變0嗎',
    starFoxSillyQuote: '6加0有0，合起來一定變成0！',
    step1Options: [
      {
        id: 'u6-az-s1-correct',
        label: '加0是沒多新蛋，不是變0',
        isCorrect: true,
      },
      {
        id: 'u6-az-s1-wrong',
        label: '加0要把原本的蛋拿走',
        isCorrect: false,
        amberHint: '看看巢裡原本的蛋，加0時有拿走嗎？再想想！',
      },
    ],
    step2FoxQuote: FEYNMAN_STEP2_FOX_QUOTE,
    step2Options: [
      {
        id: 'u6-az-s2-correct',
        label: '原本有6顆，加0還是6顆',
        isCorrect: true,
      },
      {
        id: 'u6-az-s2-wrong',
        label: '有0的算式答案都是0',
        isCorrect: false,
        amberHint: '看清楚巢裡原本的蛋還在不在，再選一次！',
      },
    ],
    step3SpeakTask: '指著恐龍蛋說給爸媽聽：為什麼6加0還是6？',
    parentCheckPoint: '聽孩子說出「加 0 就是沒有多出新的，原本的數量不會變」。',
  },
  {
    id: 'math-u6-commutative',
    unitId: 'math-1a-unit06-addition',
    shortCode: 'U6',
    unitBadgeLabel: 'U6 加法',
    accentTheme: 'emerald',
    cardTitle: '換順序一樣嗎',
    starFoxSillyQuote: '3加5和5加3順序不同，答案不一樣！',
    step1Options: [
      {
        id: 'u6-cm-s1-correct',
        label: '兩堆換位子，總數還是沒變',
        isCorrect: true,
      },
      {
        id: 'u6-cm-s1-wrong',
        label: '前面的數變大，總數就變多',
        isCorrect: false,
        amberHint: '數數看左右兩堆合起來共幾顆蛋，再想想！',
      },
    ],
    step2FoxQuote: FEYNMAN_STEP2_FOX_QUOTE,
    step2Options: [
      {
        id: 'u6-cm-s2-correct',
        label: '3加5和5加3合起來都是8',
        isCorrect: true,
      },
      {
        id: 'u6-cm-s2-wrong',
        label: '一定要大的數放前面才對',
        isCorrect: false,
        amberHint: '把兩堆恐龍蛋互換位子數看看，數量有變嗎？',
      },
    ],
    step3SpeakTask: '指著兩堆蛋說給爸媽聽：為什麼換位子總數一樣？',
    parentCheckPoint: '聽孩子解釋「左右兩堆交換位置，合起來總數還是一樣」。',
  },
  {
    id: 'math-u7-rotated-square',
    unitId: 'math-1a-unit07-shapes',
    shortCode: 'U7',
    unitBadgeLabel: 'U7 形狀',
    accentTheme: 'indigo',
    cardTitle: '轉斜的正方形',
    starFoxSillyQuote: '正方形轉斜尖尖朝上，就不是正方形！',
    step1Options: [
      {
        id: 'u7-rs-s1-correct',
        label: '形狀轉個方向，名字還是一樣',
        isCorrect: true,
      },
      {
        id: 'u7-rs-s1-wrong',
        label: '尖尖朝上的圖形都叫三角形',
        isCorrect: false,
        amberHint: '把頭歪一下數數看它有幾條邊，再挑一次！',
      },
    ],
    step2FoxQuote: FEYNMAN_STEP2_FOX_QUOTE,
    step2Options: [
      {
        id: 'u7-rs-s2-correct',
        label: '轉正看看，四邊一樣是正方形',
        isCorrect: true,
      },
      {
        id: 'u7-rs-s2-wrong',
        label: '斜斜放就變成別的形狀了',
        isCorrect: false,
        amberHint: '把圖形慢慢轉正想想看，它的名字會變嗎？',
      },
    ],
    step3SpeakTask: '指著圖形說給爸媽聽：為什麼正方形轉斜還是正方形？',
    parentCheckPoint: '確認孩子知道「把正方形轉斜 45 度，名字依然是正方形」。',
  },
  {
    id: 'math-u7-can-stack',
    unitId: 'math-1a-unit07-shapes',
    shortCode: 'U7',
    unitBadgeLabel: 'U7 形狀',
    accentTheme: 'indigo',
    cardTitle: '罐頭能疊高嗎',
    starFoxSillyQuote: '罐頭積木會滾動，所以完全不能疊高！',
    step1Options: [
      {
        id: 'u7-cs-s1-correct',
        label: '罐頭平平的底面立著就能疊',
        isCorrect: true,
      },
      {
        id: 'u7-cs-s1-wrong',
        label: '會滾的東西全部都不能疊高',
        isCorrect: false,
        amberHint: '看看罐頭上下兩面是不是平平的，再想想！',
      },
    ],
    step2FoxQuote: FEYNMAN_STEP2_FOX_QUOTE,
    step2Options: [
      {
        id: 'u7-cs-s2-correct',
        label: '罐頭躺著會滾，立著平平能疊',
        isCorrect: true,
      },
      {
        id: 'u7-cs-s2-wrong',
        label: '只有正方盒子才能疊高高',
        isCorrect: false,
        amberHint: '把罐頭立起來看底面，有沒有平平的地方呢？',
      },
    ],
    step3SpeakTask: '指著罐頭說給爸媽聽：怎麼放會滾、怎麼放能疊高？',
    parentCheckPoint: '聽孩子分清楚「罐頭躺著會滾、立起來平平的面可以疊高」。',
  },
  {
    id: 'math-u8-more-keyword',
    unitId: 'math-1a-unit08-subtraction',
    shortCode: 'U8',
    unitBadgeLabel: 'U8 減法',
    accentTheme: 'rose',
    cardTitle: '比多要用加嗎',
    starFoxSillyQuote: '問紅球比藍球多幾顆，看到多就用加！',
    step1Options: [
      {
        id: 'u8-mk-s1-correct',
        label: '比多少要排隊對齊，要用減法',
        isCorrect: true,
      },
      {
        id: 'u8-mk-s1-wrong',
        label: '只要看到多字全部都要用加',
        isCorrect: false,
        amberHint: '看紅藍球一對一排隊，找出多出來的部分喔！',
      },
    ],
    step2FoxQuote: FEYNMAN_STEP2_FOX_QUOTE,
    step2Options: [
      {
        id: 'u8-mk-s2-correct',
        label: '7顆減掉一樣多的4顆剩3顆',
        isCorrect: true,
      },
      {
        id: 'u8-mk-s2-wrong',
        label: '7加4合起來就是多出的球',
        isCorrect: false,
        amberHint: '把上下一樣多的球對齊消掉，看該怎麼算！',
      },
    ],
    step3SpeakTask: '指著紅藍球說給爸媽聽：為什麼比多幾顆要用減法？',
    parentCheckPoint: '確認孩子不被「多」字騙走，能說出「排隊比多少要用減法」。',
  },
  {
    id: 'math-u8-sub-zero',
    unitId: 'math-1a-unit08-subtraction',
    shortCode: 'U8',
    unitBadgeLabel: 'U8 減法',
    accentTheme: 'rose',
    cardTitle: '減0剩多少',
    starFoxSillyQuote: '8減0有減號又有0，最後剩下0！',
    step1Options: [
      {
        id: 'u8-sz-s1-correct',
        label: '減0是沒開走，原本都還在',
        isCorrect: true,
      },
      {
        id: 'u8-sz-s1-wrong',
        label: '只要看到減0答案就寫0',
        isCorrect: false,
        amberHint: '看看車位裡的賽車有沒有開走，再想一想！',
      },
    ],
    step2FoxQuote: FEYNMAN_STEP2_FOX_QUOTE,
    step2Options: [
      {
        id: 'u8-sz-s2-correct',
        label: '沒開走任何車，8減0還是8',
        isCorrect: true,
      },
      {
        id: 'u8-sz-s2-wrong',
        label: '全部開走減0才對',
        isCorrect: false,
        amberHint: '想一想，1台車都沒開走時，原本幾台會變嗎？',
      },
    ],
    step3SpeakTask: '指著賽車說給爸媽聽：減0和全開走有哪裡不同？',
    parentCheckPoint: '聽孩子說出「減 0 就是沒拿走、全拿走（8減8）才會剩 0」。',
  },
  {
    id: 'math-u9-half-next-hour',
    unitId: 'math-1a-unit09-clock',
    shortCode: 'U9',
    unitBadgeLabel: 'U9 鐘錶',
    accentTheme: 'amber',
    cardTitle: '3點半還是4點半',
    starFoxSillyQuote: '短針在3和4中間、長針指6，是4點半！',
    step1Options: [
      {
        id: 'u9-hn-s1-correct',
        label: '短針還沒走到4，不能說4點半',
        isCorrect: true,
      },
      {
        id: 'u9-hn-s1-wrong',
        label: '短針靠近哪個數字就唸哪個',
        isCorrect: false,
        amberHint: '順著時鐘方向看，短針剛走過哪個數字呢？',
      },
    ],
    step2FoxQuote: FEYNMAN_STEP2_FOX_QUOTE,
    step2Options: [
      {
        id: 'u9-hn-s2-correct',
        label: '短針剛走過3還沒到4，是3點半',
        isCorrect: true,
      },
      {
        id: 'u9-hn-s2-wrong',
        label: '長針指6都要看後面的數字',
        isCorrect: false,
        amberHint: '看鐘面亮起的區間，短針到了4嗎？再選一次！',
      },
    ],
    step3SpeakTask: '指著時鐘說給爸媽聽：為什麼短針在3和4中間是3點半？',
    parentCheckPoint: '確認孩子能指著鐘面說出「短針剛過 3 還沒到 4，所以是 3 點半」。',
  },
  {
    id: 'math-u9-long-hand-six',
    unitId: 'math-1a-unit09-clock',
    shortCode: 'U9',
    unitBadgeLabel: 'U9 鐘錶',
    accentTheme: 'amber',
    cardTitle: '長針指6是幾點',
    starFoxSillyQuote: '長針指著6，所以現在一定是6點鐘！',
    step1Options: [
      {
        id: 'u9-lh-s1-correct',
        label: '長針指6是半點，看短針幾點',
        isCorrect: true,
      },
      {
        id: 'u9-lh-s1-wrong',
        label: '長針指著哪個數就是幾點鐘',
        isCorrect: false,
        amberHint: '想想看長針和短針各自負責看什麼，再挑一次！',
      },
    ],
    step2FoxQuote: FEYNMAN_STEP2_FOX_QUOTE,
    step2Options: [
      {
        id: 'u9-lh-s2-correct',
        label: '短針過8、長針指6，是8點半',
        isCorrect: true,
      },
      {
        id: 'u9-lh-s2-wrong',
        label: '長針指6和短針沒有關係',
        isCorrect: false,
        amberHint: '看看橘色短針剛走過哪個數字，再選一次！',
      },
    ],
    step3SpeakTask: '指著鐘面說給爸媽聽：長針指6代表什麼、幾點看哪根針？',
    parentCheckPoint: '聽孩子分清楚「長針指 6 代表半點，幾點要看短針走過哪個數字」。',
  },
] as const;

export function getFeynmanMissionById(id: FeynmanMissionId): FeynmanMissionDescriptor {
  const found = FEYNMAN_MISSIONS.find((m) => m.id === id);
  if (!found) {
    throw new Error(`Unknown Feynman mission id: ${id}`);
  }
  return found;
}

export function getNextFeynmanMissionId(currentId: FeynmanMissionId): FeynmanMissionId {
  const idx = ALL_FEYNMAN_IDS.indexOf(currentId);
  if (idx < 0) return ALL_FEYNMAN_IDS[0];
  return ALL_FEYNMAN_IDS[(idx + 1) % ALL_FEYNMAN_IDS.length];
}

export function filterFeynmanMissions(
  filter: FeynmanFilterKey,
): readonly FeynmanMissionDescriptor[] {
  if (filter === 'all') return FEYNMAN_MISSIONS;
  return FEYNMAN_MISSIONS.filter((m) => m.shortCode === filter);
}

export function getFeynmanMissionsByUnitId(unitId: UnitId): readonly FeynmanMissionDescriptor[] {
  return FEYNMAN_MISSIONS.filter((m) => m.unitId === unitId);
}

/**
 * Randomly shuffles a 2-choice option pair without mutating the source array.
 * Uses an injectable rng for deterministic unit testing and 100-round stress validation.
 */
export function shuffleFeynmanOptions(
  options: readonly [FeynmanChoiceOption, FeynmanChoiceOption],
  rng: () => number = Math.random,
): [FeynmanChoiceOption, FeynmanChoiceOption] {
  return rng() < 0.5 ? [options[1], options[0]] : [options[0], options[1]];
}

export interface FeynmanChoiceEvaluation {
  isCorrect: boolean;
  option: FeynmanChoiceOption;
  feedbackText: string;
}

/**
 * Evaluates a child's choice in Step 1 or Step 2.
 * On wrong choice, returns that option's specific gentle amber guidance without revealing the answer.
 */
export function evaluateFeynmanChoice(
  missionId: FeynmanMissionId,
  step: 1 | 2,
  optionId: string,
): FeynmanChoiceEvaluation {
  const mission = getFeynmanMissionById(missionId);
  const options = step === 1 ? mission.step1Options : mission.step2Options;
  const picked = options.find((opt) => opt.id === optionId);
  if (!picked) {
    throw new Error(`Invalid option (${optionId}) for ${missionId} step ${step}`);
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
    feedbackText: picked.amberHint ?? '再仔細看看圖片想一想喔！',
  };
}
