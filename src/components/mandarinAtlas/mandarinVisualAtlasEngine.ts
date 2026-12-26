import type { UnitId } from '../../types/learning';

export type MandarinAtlasId =
  | 'mandarin-atlas-lookalikes'
  | 'mandarin-atlas-radicals'
  | 'mandarin-atlas-tones'
  | 'mandarin-atlas-sentences';

export type MandarinAtlasQuadrant =
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

export type MandarinAtlasAccentTheme = 'emerald' | 'sky' | 'amber' | 'rose';

export interface MandarinAtlasSlotDescriptor {
  id: string;
  slotIndex: 0 | 1 | 2 | 3;
  quadrant: MandarinAtlasQuadrant;
  /** Concise sticker label (<= 7 chars) */
  stickerLabel: string;
  /** Child-facing single-sentence mnemonic (<= 24 chars, Grade-1 scope only) */
  mnemonic: string;
  /** Gentle amber spatial hint on wrong placement (zero red X, zero spoiler) */
  spatialHint: string;
}

export interface MandarinVisualAtlasDescriptor {
  id: MandarinAtlasId;
  /** Representative Mandarin lesson ID when opening ParentNotesDrawer from this atlas */
  unitId: UnitId;
  lessonBadgeLabel: string;
  shortTag: string;
  title: string;
  accentTheme: MandarinAtlasAccentTheme;
  slots: readonly [
    MandarinAtlasSlotDescriptor,
    MandarinAtlasSlotDescriptor,
    MandarinAtlasSlotDescriptor,
    MandarinAtlasSlotDescriptor,
  ];
}

export const ALL_MANDARIN_ATLAS_IDS: readonly MandarinAtlasId[] = [
  'mandarin-atlas-lookalikes',
  'mandarin-atlas-radicals',
  'mandarin-atlas-tones',
  'mandarin-atlas-sentences',
] as const;

/**
 * 100% Pure TypeScript engine & catalog for Grade-1 Pre-Exam 3-Minute Mandarin Visual Memory Atlas
 * covering Hanlin Mandarin 1A Lessons 1-7 (4 animated pure-vector atlases / 16 memory slots).
 */
export const MANDARIN_VISUAL_ATLAS_CATALOG: readonly MandarinVisualAtlasDescriptor[] = [
  {
    id: 'mandarin-atlas-lookalikes',
    unitId: 'mandarin-1a-lesson04-ask',
    lessonBadgeLabel: 'L1–L7 跨課',
    shortTag: '形近',
    title: '形近字火眼金睛圖',
    accentTheme: 'emerald',
    slots: [
      {
        id: 'm-look-left-right',
        slotIndex: 0,
        quadrant: 'top-left',
        stickerLabel: '左工右口分清楚',
        mnemonic: '左裡面藏著工字，右裡面藏著口字喔！',
        spatialHint: '找找看哪格畫著左手拿工具、右手張口吃飯！',
      },
      {
        id: 'm-look-da-tai-tian',
        slotIndex: 1,
        quadrant: 'top-right',
        stickerLabel: '大太天多一筆',
        mnemonic: '大下面加點變太，上面加橫就變天！',
        spatialHint: '看看哪格畫著大字頭頂天空、腳下點點！',
      },
      {
        id: 'm-look-xiao-shao',
        slotIndex: 2,
        quadrant: 'bottom-left',
        stickerLabel: '小少多一長撇',
        mnemonic: '小字下面加長撇，就變成多與少的少！',
        spatialHint: '找找看哪格有星星變少、多出一條斜撇！',
      },
      {
        id: 'm-look-ye-ta-chi',
        slotIndex: 3,
        quadrant: 'bottom-right',
        stickerLabel: '也他池三兄弟',
        mnemonic: '也加單人旁變他，加三點水變泡泡池！',
        spatialHint: '看看哪格有好朋友和水池變身箭頭喔！',
      },
    ],
  },
  {
    id: 'mandarin-atlas-radicals',
    unitId: 'mandarin-1a-lesson05-slide',
    lessonBadgeLabel: 'L2–L7 跨課',
    shortTag: '部首',
    title: '部首超能力圖',
    accentTheme: 'sky',
    slots: [
      {
        id: 'm-rad-water',
        slotIndex: 0,
        quadrant: 'top-left',
        stickerLabel: '三點水和水有關',
        mnemonic: '洞、沒、泡、池都有三點水，和水有關！',
        spatialHint: '找找看哪格有藍色水滴和泡泡水池喔！',
      },
      {
        id: 'm-rad-mouth',
        slotIndex: 1,
        quadrant: 'top-right',
        stickerLabel: '口部嘴巴發聲音',
        mnemonic: '吹、叫、嗎、哈都有口字旁，會發出聲音！',
        spatialHint: '看看哪格有張開嘴巴吹風和大叫的聲波！',
      },
      {
        id: 'm-rad-speech',
        slotIndex: 2,
        quadrant: 'bottom-left',
        stickerLabel: '言部說話有禮貌',
        mnemonic: '請、說、誰都有言字旁，代表好好說話！',
        spatialHint: '找找看哪格有禮貌問好和對話氣泡喔！',
      },
      {
        id: 'm-rad-grass',
        slotIndex: 3,
        quadrant: 'bottom-right',
        stickerLabel: '草字頭找花草',
        mnemonic: '草和花頭上都有草字頭，都是小植物！',
        spatialHint: '看看哪格有綠綠嫩芽和盛開的小花喔！',
      },
    ],
  },
  {
    id: 'mandarin-atlas-tones',
    unitId: 'mandarin-1a-lesson06-swing',
    lessonBadgeLabel: 'L1–L7 跨課',
    shortTag: '輕聲',
    title: '輕聲與易錯音雷達圖',
    accentTheme: 'amber',
    slots: [
      {
        id: 'm-tone-he-han',
        slotIndex: 0,
        quadrant: 'top-left',
        stickerLabel: '你和我念ㄏㄢˋ',
        mnemonic: '你和我、和天空說早，都要念ㄏㄢˋ喔！',
        spatialHint: '找找看哪格有兩個好朋友手牽手一起走！',
      },
      {
        id: 'm-tone-end-neutral',
        slotIndex: 1,
        quadrant: 'top-right',
        stickerLabel: '句尾嗎了念輕聲',
        mnemonic: '你開心嗎、太陽出來了，句尾輕輕念！',
        spatialHint: '看看哪格有小羽毛飄在句子最後面喔！',
      },
      {
        id: 'm-tone-ge-zi',
        slotIndex: 2,
        quadrant: 'bottom-left',
        stickerLabel: '一個和子念輕聲',
        mnemonic: '你一個、一下子，輕輕念不要拉太長！',
        spatialHint: '找找看哪格有盪秋千和小火車輕輕跳！',
      },
      {
        id: 'm-tone-retroflex',
        slotIndex: 3,
        quadrant: 'bottom-right',
        stickerLabel: '吹山誰要捲舌頭',
        mnemonic: '大風吹、爬高山、是誰，念時要捲舌！',
        spatialHint: '看看哪格有大風吹過高山的捲捲風標記！',
      },
    ],
  },
  {
    id: 'mandarin-atlas-sentences',
    unitId: 'mandarin-1a-lesson07-echo',
    lessonBadgeLabel: 'L1–L7 跨課',
    shortTag: '標點',
    title: '標點與短句小魔法圖',
    accentTheme: 'rose',
    slots: [
      {
        id: 'm-sent-period',
        slotIndex: 0,
        quadrant: 'top-left',
        stickerLabel: '句號說完停下來',
        mnemonic: '一句話完整說完了，句尾放圓圓的句號！',
        spatialHint: '找找看哪格畫著小火車到站停下來的圓圈！',
      },
      {
        id: 'm-sent-question',
        slotIndex: 1,
        quadrant: 'top-right',
        stickerLabel: '問號用來問問題',
        mnemonic: '問問題像你開心嗎？，句尾放彎彎問號！',
        spatialHint: '看看哪格有彎彎像小耳朵在發問的符號！',
      },
      {
        id: 'm-sent-exclaim',
        slotIndex: 2,
        quadrant: 'bottom-left',
        stickerLabel: '驚嘆號大聲喊',
        mnemonic: '大聲喊你好！或好開心，句尾放驚嘆號！',
        spatialHint: '找找看哪格有在山谷大聲喊話的直直符號！',
      },
      {
        id: 'm-sent-a-yi-a',
        slotIndex: 3,
        quadrant: 'bottom-right',
        stickerLabel: '看一看和問一問',
        mnemonic: '看一看、問一問、找一找，中間加個一！',
        spatialHint: '看看哪格有兩個相同動作中間夾著一喔！',
      },
    ],
  },
] as const;

export function getMandarinVisualAtlasById(id: MandarinAtlasId): MandarinVisualAtlasDescriptor {
  const found = MANDARIN_VISUAL_ATLAS_CATALOG.find((item) => item.id === id);
  if (!found) {
    throw new Error(`Unknown mandarin visual atlas id: ${id}`);
  }
  return found;
}

export function getNextMandarinVisualAtlasId(currentId: MandarinAtlasId): MandarinAtlasId {
  const idx = ALL_MANDARIN_ATLAS_IDS.indexOf(currentId);
  if (idx < 0) return ALL_MANDARIN_ATLAS_IDS[0];
  return ALL_MANDARIN_ATLAS_IDS[(idx + 1) % ALL_MANDARIN_ATLAS_IDS.length];
}

/**
 * Anti-identity Fisher-Yates shuffle:
 * Guarantees returned sticker order NEVER matches the canonical slot order.
 */
export function shuffleMandarinAtlasStickers<T extends { id: string }>(
  items: readonly T[],
  rng: () => number = Math.random,
): T[] {
  const copy = [...items];
  if (copy.length <= 1) return copy;

  const isSameOrder = (arr: readonly T[]) => arr.every((item, idx) => item.id === items[idx].id);

  for (let attempt = 0; attempt < 24; attempt += 1) {
    const candidate = [...items];
    for (let i = candidate.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = candidate[i];
      candidate[i] = candidate[j];
      candidate[j] = tmp;
    }
    if (!isSameOrder(candidate)) {
      return candidate;
    }
  }

  const rotated = [...items];
  const first = rotated.shift();
  if (first) rotated.push(first);
  return rotated;
}

export interface MandarinStickerPlacementResult {
  matched: boolean;
  slot: MandarinAtlasSlotDescriptor;
  sticker: MandarinAtlasSlotDescriptor;
  feedbackText: string;
}

/**
 * Evaluates placing a chosen sticker into a target slot.
 * On mismatch, returns gentle amber spatial guidance without spoiling the answer or showing red X.
 */
export function evaluateMandarinStickerPlacement(
  atlasId: MandarinAtlasId,
  targetSlotId: string,
  stickerSlotId: string,
): MandarinStickerPlacementResult {
  const atlas = getMandarinVisualAtlasById(atlasId);
  const slot = atlas.slots.find((s) => s.id === targetSlotId);
  const sticker = atlas.slots.find((s) => s.id === stickerSlotId);

  if (!slot || !sticker) {
    throw new Error(`Invalid slot (${targetSlotId}) or sticker (${stickerSlotId}) for ${atlasId}`);
  }

  if (slot.id === sticker.id) {
    return {
      matched: true,
      slot,
      sticker,
      feedbackText: `貼對了！${slot.mnemonic}`,
    };
  }

  return {
    matched: false,
    slot,
    sticker,
    feedbackText: sticker.spatialHint,
  };
}
