import type { UnitId } from '../../types/learning';

export type AtlasId =
  | 'math-u6-ten-frame-dino'
  | 'math-u7-shapes-gym'
  | 'math-u8-sub-compare'
  | 'math-u9-clock-station';

export type AtlasQuadrant = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export type AtlasAccentTheme = 'emerald' | 'indigo' | 'rose' | 'amber';

export interface AtlasSlotDescriptor {
  id: string;
  slotIndex: 0 | 1 | 2 | 3;
  quadrant: AtlasQuadrant;
  /** Concise sticker label (<= 7 chars) */
  stickerLabel: string;
  /** Child-facing single-sentence mnemonic (<= 24 chars, zero upper-grade terms) */
  mnemonic: string;
  /** Gentle amber spatial hint on wrong sticker placement (zero red X, zero spoiler) */
  spatialHint: string;
}

export interface VisualAtlasDescriptor {
  id: AtlasId;
  unitId: UnitId;
  unitBadgeLabel: string;
  shortCode: 'U6' | 'U7' | 'U8' | 'U9';
  title: string;
  accentTheme: AtlasAccentTheme;
  slots: readonly [
    AtlasSlotDescriptor,
    AtlasSlotDescriptor,
    AtlasSlotDescriptor,
    AtlasSlotDescriptor,
  ];
}

export const ALL_ATLAS_IDS: readonly AtlasId[] = [
  'math-u6-ten-frame-dino',
  'math-u7-shapes-gym',
  'math-u8-sub-compare',
  'math-u9-clock-station',
] as const;

/**
 * Pure TypeScript registry for Grade-1 Pre-Exam 3-Minute Visual Memory Atlas
 * covering Nan-I 1A Math U6–U9 (4 animated vector atlases / 16 memory slots).
 */
export const VISUAL_ATLAS_CATALOG: readonly VisualAtlasDescriptor[] = [
  {
    id: 'math-u6-ten-frame-dino',
    unitId: 'math-1a-unit06-addition',
    unitBadgeLabel: '第 6 單元',
    shortCode: 'U6',
    title: 'U6 恐龍蛋湊十記憶圖',
    accentTheme: 'emerald',
    slots: [
      {
        id: 'u6-top-five',
        slotIndex: 0,
        quadrant: 'top-left',
        stickerLabel: '上排滿5顆',
        mnemonic: '上排滿了剛好是5顆，不用從1重數喔！',
        spatialHint: '找找看哪一格只有上排亮晶晶裝滿喔！',
      },
      {
        id: 'u6-full-ten',
        slotIndex: 1,
        quadrant: 'top-right',
        stickerLabel: '滿巢湊10顆',
        mnemonic: '兩排裝滿剛好10顆，找出10的好朋友！',
        spatialHint: '找找看哪一格上下兩排都裝得滿滿的！',
      },
      {
        id: 'u6-swap-same',
        slotIndex: 2,
        quadrant: 'bottom-left',
        stickerLabel: '換順序一樣',
        mnemonic: '3加5和5加3，換個順序合起來一樣多！',
        spatialHint: '找找看哪一格有左右互換的雙箭頭喔！',
      },
      {
        id: 'u6-add-zero',
        slotIndex: 3,
        quadrant: 'bottom-right',
        stickerLabel: '加0數量不變',
        mnemonic: '加0就是沒多新蛋，原本的蛋都還在喔！',
        spatialHint: '找找看哪一格旁邊有一個空空的巢喔！',
      },
    ],
  },
  {
    id: 'math-u7-shapes-gym',
    unitId: 'math-1a-unit07-shapes',
    unitBadgeLabel: '第 7 單元',
    shortCode: 'U7',
    title: 'U7 形狀滾疊與蓋印圖',
    accentTheme: 'indigo',
    slots: [
      {
        id: 'u7-ball-roll',
        slotIndex: 0,
        quadrant: 'top-left',
        stickerLabel: '球最會滾',
        mnemonic: '球圓圓的沒有平平的面，最容易滾來滾去！',
        spatialHint: '找找看哪一格有圓球從斜坡滾下來喔！',
      },
      {
        id: 'u7-can-roll-stack',
        slotIndex: 1,
        quadrant: 'top-right',
        stickerLabel: '罐頭躺滾立疊',
        mnemonic: '罐頭積木躺著會滾，立起來平平的能疊高！',
        spatialHint: '找找看哪一格有罐頭躺著又站著疊高！',
      },
      {
        id: 'u7-flat-stamp',
        slotIndex: 2,
        quadrant: 'bottom-left',
        stickerLabel: '平平的面蓋印',
        mnemonic: '正方盒印正方形，罐頭底面印圓形喔！',
        spatialHint: '找找看哪一格有積木壓出印泥形狀喔！',
      },
      {
        id: 'u7-rotate-same',
        slotIndex: 3,
        quadrant: 'bottom-right',
        stickerLabel: '轉斜名字不變',
        mnemonic: '正方形轉斜、三角形倒立，名字都一樣！',
        spatialHint: '找找看哪一格有圖形轉斜和倒立喔！',
      },
    ],
  },
  {
    id: 'math-u8-sub-compare',
    unitId: 'math-1a-unit08-subtraction',
    unitBadgeLabel: '第 8 單元',
    shortCode: 'U8',
    title: 'U8 拿走與比多少圖',
    accentTheme: 'rose',
    slots: [
      {
        id: 'u8-take-away',
        slotIndex: 0,
        quadrant: 'top-left',
        stickerLabel: '開走變少用減',
        mnemonic: '東西開走或拿走變少了，要用減號來算！',
        spatialHint: '找找看哪一格有賽車開走留下虛線喔！',
      },
      {
        id: 'u8-compare-line',
        slotIndex: 1,
        quadrant: 'top-right',
        stickerLabel: '比多少排隊減',
        mnemonic: '看到比誰多幾顆，排隊對齊一樣用減法！',
        spatialHint: '找找看哪一格有紅藍棒球排隊連起來！',
      },
      {
        id: 'u8-sub-zero',
        slotIndex: 2,
        quadrant: 'bottom-left',
        stickerLabel: '減0都還在',
        mnemonic: '減0就是沒拿走，原本的數量不會變少！',
        spatialHint: '找找看哪一格的賽車通通留著沒開走！',
      },
      {
        id: 'u8-sub-all-zero',
        slotIndex: 3,
        quadrant: 'bottom-right',
        stickerLabel: '全拿走剩0',
        mnemonic: '全部開走減光光，最後才會剩下0喔！',
        spatialHint: '找找看哪一格的車位變空空的喔！',
      },
    ],
  },
  {
    id: 'math-u9-clock-station',
    unitId: 'math-1a-unit09-clock',
    unitBadgeLabel: '第 9 單元',
    shortCode: 'U9',
    title: 'U9 整點與半點鐘樓圖',
    accentTheme: 'amber',
    slots: [
      {
        id: 'u9-short-hand',
        slotIndex: 0,
        quadrant: 'top-left',
        stickerLabel: '短針看幾點',
        mnemonic: '短短胖胖的是時針，看它指著哪個數字！',
        spatialHint: '找找看哪一格的橘色短短針正在發光！',
      },
      {
        id: 'u9-oclock-12',
        slotIndex: 1,
        quadrant: 'top-right',
        stickerLabel: '長針12是整點',
        mnemonic: '長針指著12就是整點，直接看短針幾點！',
        spatialHint: '找找看哪一格的長針直直指著12喔！',
      },
      {
        id: 'u9-half-6',
        slotIndex: 2,
        quadrant: 'bottom-left',
        stickerLabel: '長針6是半點',
        mnemonic: '長針指著6代表半點，不是6點鐘喔！',
        spatialHint: '找找看哪一格有長針指著6發亮喔！',
      },
      {
        id: 'u9-past-3-before-4',
        slotIndex: 3,
        quadrant: 'bottom-right',
        stickerLabel: '過3沒到4',
        mnemonic: '短針在3和4中間，剛過3就是3點半！',
        spatialHint: '找找看哪一格在3和4中間亮起弧線！',
      },
    ],
  },
] as const;

export function getVisualAtlasById(id: AtlasId): VisualAtlasDescriptor {
  const found = VISUAL_ATLAS_CATALOG.find((item) => item.id === id);
  if (!found) {
    throw new Error(`Unknown visual atlas id: ${id}`);
  }
  return found;
}

export function getNextVisualAtlasId(currentId: AtlasId): AtlasId {
  const idx = ALL_ATLAS_IDS.indexOf(currentId);
  if (idx < 0) return ALL_ATLAS_IDS[0];
  return ALL_ATLAS_IDS[(idx + 1) % ALL_ATLAS_IDS.length];
}

/**
 * Anti-identity Fisher-Yates shuffle:
 * Guarantees the returned sticker order NEVER equals the canonical slot order.
 */
export function shuffleAtlasStickers<T extends { id: string }>(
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

  // Deterministic fallback when RNG collapses to identity permutation
  const rotated = [...items];
  const first = rotated.shift();
  if (first) rotated.push(first);
  return rotated;
}

export interface StickerPlacementResult {
  matched: boolean;
  slot: AtlasSlotDescriptor;
  sticker: AtlasSlotDescriptor;
  feedbackText: string;
}

/**
 * Evaluates placing a chosen sticker into a target slot.
 * On mismatch, returns gentle amber spatial guidance pointing to the sticker's visual cue
 * without revealing the answer or showing punitive red X.
 */
export function evaluateStickerPlacement(
  atlasId: AtlasId,
  targetSlotId: string,
  stickerSlotId: string,
): StickerPlacementResult {
  const atlas = getVisualAtlasById(atlasId);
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
