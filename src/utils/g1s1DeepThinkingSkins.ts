/**
 * Pure TypeScript 20-theme soft story skin pool + Stage 5 4-Script Crossover Theater
 * for Nanyi Grade 1 Sem 1 Math Capstone Hall 【★ 數學深度思考館】 (`math-1a-deep-thinking`).
 *
 * ZERO React dependencies. ZERO commercial trademarks. ZERO new localStorage keys.
 *
 * Storage isolation:
 * - Exclusively reuses `pickWithCooldown` (`src/utils/recentQuestionPool.ts`) under dedicated
 *   namespaces `skin:g1s1:dt:s1..s5` inside the existing `g1_learning_lab_recent_pool_v1` key.
 * - Includes an explicit double-layer (in-memory + cooldown pool) adjacent non-repeat guard so
 *   consecutive draws NEVER repeat the immediately preceding skin or theater script.
 * - Every worst-case rendered prompt (at max Grade-1 values `10` / `12點半` / `3` hours) stays
 *   strictly `<= 24` Hanzi for single-line zero-orphan layout at both 1024x768 and 1440x900.
 */

import { getRecentPoolIds, pickWithCooldown, type PoolRng } from './recentQuestionPool';

export type DtSkinStageId = 's1' | 's2' | 's3' | 's4' | 's5';

export type DtStage2SkinGroup = 'add' | 'sub';

export type DtStage2SkinTokenKind =
  | 'wood'
  | 'brick'
  | 'gem'
  | 'coin'
  | 'car'
  | 'train'
  | 'drop'
  | 'volleyball';

export interface DtStage2ReverseSkinBase {
  readonly id: string;
  readonly stage: 's2';
  readonly group: DtStage2SkinGroup;
  readonly themeName: string;
  readonly shortPlace: string;
  readonly unitLabel: string;
  readonly tokenKind: DtStage2SkinTokenKind;
  readonly samplePrompt: string;
  readonly maxPromptPreview: string;
}

export interface DtStage2AddSkin extends DtStage2ReverseSkinBase {
  readonly group: 'add';
  readonly tokenKind: 'wood' | 'brick' | 'gem' | 'coin';
  /** `? + b = t` (dt-s2-01, dt-s2-03 — pure abstract equation boxes) */
  readonly formatUnknownStartAdd: (b: number, t: number) => string;
  /** `a + ? = t` (dt-s2-02, dt-s2-04 — ten-frame with synced `tokenKind`) */
  readonly formatUnknownAddend: (a: number, t: number) => string;
  readonly formatUnknownStartAddHint: (b: number, t: number) => string;
  readonly formatUnknownAddendHint: (a: number, t: number) => string;
}

export interface DtStage2SubSkin extends DtStage2ReverseSkinBase {
  readonly group: 'sub';
  readonly tokenKind: 'car' | 'train' | 'drop' | 'volleyball';
  /** `t - ? = r` (dt-s2-05, dt-s2-06 — pure abstract equation boxes) */
  readonly formatUnknownSubtrahend: (t: number, r: number) => string;
  /** `? - b = r` (dt-s2-07, dt-s2-08 — pure abstract equation boxes) */
  readonly formatUnknownStartSub: (b: number, r: number) => string;
  readonly formatUnknownSubtrahendHint: (t: number, r: number) => string;
  readonly formatUnknownStartSubHint: (b: number, r: number) => string;
}

export type DtStage2ReverseSkin = DtStage2AddSkin | DtStage2SubSkin;

export interface DtStage3TimeSkin {
  readonly id: string;
  readonly stage: 's3';
  readonly themeName: string;
  readonly shortTeam: string;
  readonly primaryDirection: 'forward' | 'backward';
  readonly samplePrompt: string;
  readonly maxPromptPreview: string;
  /** Forward shift (`deltaHours > 0`: 過 N 小時) */
  readonly formatForward: (startTimeLabel: string, deltaHours: number) => string;
  /** Backward shift (`deltaHours < 0`: 早 N 小時) */
  readonly formatBackward: (startTimeLabel: string, deltaHours: number) => string;
  /** Clock-hand-reading variant for dt-s3-08 (zero start-time & answer spoiler) */
  readonly formatHandReading: (deltaHours: number) => string;
}

export interface DtStage5CourtScriptSkin {
  readonly id: string;
  readonly stage: 's5';
  readonly themeName: string;
  readonly sillyRoleLabel: string;
  readonly openingIntro: string;
  readonly judgeRebuttalTag: string;
  readonly judgeCardTagA: string;
  readonly judgeCardTagB: string;
  readonly courtPromptText: string;
  readonly samplePrompt: string;
  readonly maxPromptPreview: string;
}

export type G1DeepThinkingSkin =
  | DtStage2ReverseSkin
  | DtStage3TimeSkin
  | DtStage5CourtScriptSkin;

export interface DtStage1IntroSkin {
  readonly id: string;
  readonly setId:
    | 'dt-s1-shape-count'
    | 'dt-s1-clock-time'
    | 'dt-s1-make10-op'
    | 'dt-s1-plane-count';
  readonly themeName: string;
  readonly promptText: string;
}

export interface DtStage4IntroSkin {
  readonly id: string;
  readonly setId: 'dt-s4-01' | 'dt-s4-02' | 'dt-s4-03' | 'dt-s4-04' | 'dt-s4-05' | 'dt-s4-06';
  readonly promptText: string;
}

// ---------------------------------------------------------------------------
// Stage 5: 4-Script Crossover Skins (迷糊小助手大法庭 — 4 組跨界劇場)
// ---------------------------------------------------------------------------

export const DT_STAGE5_COURT_SCRIPTS: readonly DtStage5CourtScriptSkin[] = [
  {
    id: 'dt-s5-script-mecha',
    stage: 's5',
    themeName: '星際機甲整備塢',
    sillyRoleLabel: '迷糊機甲員',
    openingIntro: '機甲整備塢的迷糊隊員說：',
    judgeRebuttalTag: '機甲小法官說：',
    judgeCardTagA: '機甲小法官 A 說：',
    judgeCardTagB: '機甲小法官 B 說：',
    courtPromptText: '機甲整備塢迷糊隊員說錯了！選對的卡！',
    samplePrompt: '機甲整備塢迷糊隊員說錯了！選對的卡！',
    maxPromptPreview: '機甲整備塢迷糊隊員說錯了！選對的卡！',
  },
  {
    id: 'dt-s5-script-dino',
    stage: 's5',
    themeName: '化石挖掘營',
    sillyRoleLabel: '迷糊考古員',
    openingIntro: '化石挖掘營的迷糊隊員說：',
    judgeRebuttalTag: '化石小法官說：',
    judgeCardTagA: '化石小法官 A 說：',
    judgeCardTagB: '化石小法官 B 說：',
    courtPromptText: '化石挖掘營迷糊隊員說錯了！選對的卡！',
    samplePrompt: '化石挖掘營迷糊隊員說錯了！選對的卡！',
    maxPromptPreview: '化石挖掘營迷糊隊員說錯了！選對的卡！',
  },
  {
    id: 'dt-s5-script-cube',
    stage: 's5',
    themeName: '方塊工坊',
    sillyRoleLabel: '迷糊方塊師',
    openingIntro: '方塊工坊的迷糊建築師說：',
    judgeRebuttalTag: '方塊小法官說：',
    judgeCardTagA: '方塊小法官 A 說：',
    judgeCardTagB: '方塊小法官 B 說：',
    courtPromptText: '方塊工坊迷糊建築師說錯了！選對的卡！',
    samplePrompt: '方塊工坊迷糊建築師說錯了！選對的卡！',
    maxPromptPreview: '方塊工坊迷糊建築師說錯了！選對的卡！',
  },
  {
    id: 'dt-s5-script-f1',
    stage: 's5',
    themeName: '極速賽車場',
    sillyRoleLabel: '迷糊領航員',
    openingIntro: '極速賽道的迷糊領航員說：',
    judgeRebuttalTag: '賽道小法官說：',
    judgeCardTagA: '賽道小法官 A 說：',
    judgeCardTagB: '賽道小法官 B 說：',
    courtPromptText: '極速賽道迷糊領航員說錯了！選對的卡！',
    samplePrompt: '極速賽道迷糊領航員說錯了！選對的卡！',
    maxPromptPreview: '極速賽道迷糊領航員說錯了！選對的卡！',
  },
] as const;

// ---------------------------------------------------------------------------
// Stage 2: 8 Reverse-Thinking Soft Skins (0..10 加減逆推, <= 24 Hanzi)
// ---------------------------------------------------------------------------

export const DT_STAGE2_ADD_SKINS: readonly DtStage2AddSkin[] = [
  {
    id: 'dt-s2-skin-cube',
    stage: 's2',
    group: 'add',
    themeName: '方塊工坊',
    shortPlace: '方塊工坊',
    unitLabel: '塊',
    tokenKind: 'wood',
    samplePrompt: '方塊工坊原有幾塊木？挖 {b} 塊後共 {t} 塊。',
    maxPromptPreview: '方塊工坊原有幾塊木？挖10塊後共10塊。',
    formatUnknownStartAdd: (b, t) => `方塊工坊原有幾塊木？挖${b}塊後共${t}塊。`,
    formatUnknownAddend: (a, t) => `方塊工坊已有${a}塊木，再挖幾塊滿${t}塊？`,
    formatUnknownStartAddHint: (b, t) => `後來共有${t}塊，先扣掉挖來的${b}塊就能找到原本喔！`,
    formatUnknownAddendHint: (a, t) => `看看十格陣還空著幾格，從${a}往後數到${t}看看喔！`,
  },
  {
    id: 'dt-s2-skin-brick',
    stage: 's2',
    group: 'add',
    themeName: '顆粒積木工坊',
    shortPlace: '積木桌',
    unitLabel: '顆',
    tokenKind: 'brick',
    samplePrompt: '積木桌原有幾顆積木？放 {b} 顆後共 {t} 顆。',
    maxPromptPreview: '積木桌原有幾顆積木？放10顆後共10顆。',
    formatUnknownStartAdd: (b, t) => `積木桌原有幾顆積木？放${b}顆後共${t}顆。`,
    formatUnknownAddend: (a, t) => `積木桌已有${a}顆積木，再放幾顆滿${t}顆？`,
    formatUnknownStartAddHint: (b, t) => `後來共有${t}顆，先扣掉放進的${b}顆就能找到原本喔！`,
    formatUnknownAddendHint: (a, t) => `看看十格陣還空著幾格，從${a}往後數到${t}看看喔！`,
  },
  {
    id: 'dt-s2-skin-gem',
    stage: 's2',
    group: 'add',
    themeName: '星際寶石競技場',
    shortPlace: '小隊',
    unitLabel: '顆',
    tokenKind: 'gem',
    samplePrompt: '小隊原有幾顆寶石？又找 {b} 顆後共 {t} 顆。',
    maxPromptPreview: '小隊原有幾顆寶石？又找10顆後共10顆。',
    formatUnknownStartAdd: (b, t) => `小隊原有幾顆寶石？又找${b}顆後共${t}顆。`,
    formatUnknownAddend: (a, t) => `小隊已有${a}顆寶石，再找幾顆滿${t}顆？`,
    formatUnknownStartAddHint: (b, t) => `後來共有${t}顆，先扣掉找到的${b}顆就能找到原本喔！`,
    formatUnknownAddendHint: (a, t) => `看看十格陣還空著幾格，從${a}往後數到${t}看看喔！`,
  },
  {
    id: 'dt-s2-skin-kart',
    stage: 's2',
    group: 'add',
    themeName: '蘑菇跳台王國',
    shortPlace: '賽道',
    unitLabel: '枚',
    tokenKind: 'coin',
    samplePrompt: '賽道原有幾枚金幣？又吃 {b} 枚後共 {t} 枚。',
    maxPromptPreview: '賽道原有幾枚金幣？又吃10枚後共10枚。',
    formatUnknownStartAdd: (b, t) => `賽道原有幾枚金幣？又吃${b}枚後共${t}枚。`,
    formatUnknownAddend: (a, t) => `賽道已有${a}枚金幣，再吃幾枚滿${t}枚？`,
    formatUnknownStartAddHint: (b, t) => `後來共有${t}枚，先扣掉吃到的${b}枚就能找到原本喔！`,
    formatUnknownAddendHint: (a, t) => `看看十格陣還空著幾格，從${a}往後數到${t}看看喔！`,
  },
] as const;

export const DT_STAGE2_SUB_SKINS: readonly DtStage2SubSkin[] = [
  {
    id: 'dt-s2-skin-car',
    stage: 's2',
    group: 'sub',
    themeName: '迷你合金車城',
    shortPlace: '合金車城',
    unitLabel: '台',
    tokenKind: 'car',
    samplePrompt: '合金車城停 {t} 台小車，開走幾台剩 {r} 台？',
    maxPromptPreview: '合金車城停10台小車，開走幾台剩10台？',
    formatUnknownSubtrahend: (t, r) => `合金車城停${t}台小車，開走幾台剩${r}台？`,
    formatUnknownStartSub: (b, r) => `合金車城原有幾台車？開走${b}台後剩${r}台。`,
    formatUnknownSubtrahendHint: (t, r) => `原本有${t}台、現在剩${r}台，從${t}扣掉${r}就知道開走幾台喔！`,
    formatUnknownStartSubHint: (b, r) => `原本一定比較多！把開走的${b}台跟剩下的${r}台合起來喔！`,
  },
  {
    id: 'dt-s2-skin-rail',
    stage: 's2',
    group: 'sub',
    themeName: '環島小火車調度站',
    shortPlace: '山海車站',
    unitLabel: '節',
    tokenKind: 'train',
    samplePrompt: '山海車站有 {t} 節車廂，開走幾節剩 {r} 節？',
    maxPromptPreview: '山海車站有10節車廂，開走幾節剩10節？',
    formatUnknownSubtrahend: (t, r) => `山海車站有${t}節車廂，開走幾節剩${r}節？`,
    formatUnknownStartSub: (b, r) => `山海車站原有幾節車廂？開走${b}節後剩${r}節。`,
    formatUnknownSubtrahendHint: (t, r) => `原本有${t}節、現在剩${r}節，從${t}拿走${r}就找到開走幾節喔！`,
    formatUnknownStartSubHint: (b, r) => `原本一定比較多！把開走的${b}節跟剩下的${r}節合起來喔！`,
  },
  {
    id: 'dt-s2-skin-card',
    stage: 's2',
    group: 'sub',
    themeName: '聖水卡牌塔防',
    shortPlace: '小隊',
    unitLabel: '滴',
    tokenKind: 'drop',
    samplePrompt: '小隊原有幾滴能量？用掉 {b} 滴後剩 {r} 滴。',
    maxPromptPreview: '小隊原有幾滴能量？用掉10滴後剩10滴。',
    formatUnknownSubtrahend: (t, r) => `小隊有${t}滴能量，用掉幾滴後剩${r}滴？`,
    formatUnknownStartSub: (b, r) => `小隊原有幾滴能量？用掉${b}滴後剩${r}滴。`,
    formatUnknownSubtrahendHint: (t, r) => `原本有${t}滴、現在剩${r}滴，從${t}扣掉${r}就知道用掉幾滴喔！`,
    formatUnknownStartSubHint: (b, r) => `原本一定比較多！把用掉的${b}滴跟剩下的${r}滴合起來喔！`,
  },
  {
    id: 'dt-s2-skin-volley',
    stage: 's2',
    group: 'sub',
    themeName: '熱血排球社',
    shortPlace: '排球社',
    unitLabel: '顆',
    tokenKind: 'volleyball',
    samplePrompt: '排球社有 {t} 顆球，借出幾顆後剩 {r} 顆？',
    maxPromptPreview: '排球社有10顆球，借出幾顆後剩10顆？',
    formatUnknownSubtrahend: (t, r) => `排球社有${t}顆球，借出幾顆後剩${r}顆？`,
    formatUnknownStartSub: (b, r) => `排球社原有幾顆球？借出${b}顆後剩${r}顆。`,
    formatUnknownSubtrahendHint: (t, r) => `原本有${t}顆、現在剩${r}顆，從${t}扣掉${r}就知道借出幾顆喔！`,
    formatUnknownStartSubHint: (b, r) => `原本一定比較多！把借出的${b}顆跟剩下的${r}顆合起來喔！`,
  },
] as const;

export const DT_STAGE2_REVERSE_SKINS: readonly DtStage2ReverseSkin[] = [
  ...DT_STAGE2_ADD_SKINS,
  ...DT_STAGE2_SUB_SKINS,
] as const;

// ---------------------------------------------------------------------------
// Stage 3: 8 Soft Team Schedule Skins (整點／半點限定, <= 24 Hanzi)
// ---------------------------------------------------------------------------

export const DT_STAGE3_TIME_SKINS: readonly DtStage3TimeSkin[] = [
  {
    id: 'dt-s3-skin-baseball',
    stage: 's3',
    themeName: '熱血棒球場',
    shortTeam: '棒球隊',
    primaryDirection: 'forward',
    samplePrompt: '棒球隊 {t0} 練揮棒，過 {d} 小時休息，幾點？',
    maxPromptPreview: '棒球隊12點半練揮棒，過3小時休息，幾點？',
    formatForward: (t0, d) => `棒球隊${t0}練揮棒，過${d}小時休息，幾點？`,
    formatBackward: (t0, d) => `棒球隊${t0}比賽，早${d}小時練揮棒，幾點？`,
    formatHandReading: (d) => `棒球隊：短針過7、長針指6，過${d}小時幾點？`,
  },
  {
    id: 'dt-s3-skin-f1',
    stage: 's3',
    themeName: '極速賽車場',
    shortTeam: '賽車手',
    primaryDirection: 'forward',
    samplePrompt: '賽車手 {t0} 暖胎，過 {d} 小時開跑，幾點？',
    maxPromptPreview: '賽車手12點半暖胎，過3小時開跑，幾點？',
    formatForward: (t0, d) => `賽車手${t0}暖胎，過${d}小時開跑，幾點？`,
    formatBackward: (t0, d) => `賽車手${t0}開跑，早${d}小時暖胎，幾點？`,
    formatHandReading: (d) => `賽車手：短針過7、長針指6，過${d}小時幾點？`,
  },
  {
    id: 'dt-s3-skin-spirit',
    stage: 's3',
    themeName: '原創能量精靈營',
    shortTeam: '能量精靈',
    primaryDirection: 'forward',
    samplePrompt: '能量精靈 {t0} 充電，過 {d} 小時集合，幾點？',
    maxPromptPreview: '能量精靈12點半充電，過3小時集合，幾點？',
    formatForward: (t0, d) => `能量精靈${t0}充電，過${d}小時集合，幾點？`,
    formatBackward: (t0, d) => `能量精靈${t0}集合，早${d}小時充電，幾點？`,
    formatHandReading: (d) => `能量精靈：短針過7、長針指6，過${d}小時幾點？`,
  },
  {
    id: 'dt-s3-skin-court',
    stage: 's3',
    themeName: '熱血羽籃球場',
    shortTeam: '羽球小隊',
    primaryDirection: 'backward',
    samplePrompt: '羽球小隊 {t0} 比賽，早 {d} 小時暖身，幾點？',
    maxPromptPreview: '羽球小隊12點半比賽，早3小時暖身，幾點？',
    formatForward: (t0, d) => `羽球小隊${t0}暖身，過${d}小時比賽，幾點？`,
    formatBackward: (t0, d) => `羽球小隊${t0}比賽，早${d}小時暖身，幾點？`,
    formatHandReading: (d) => `羽球小隊：短針過7、長針指6，過${d}小時幾點？`,
  },
  {
    id: 'dt-s3-skin-dino',
    stage: 's3',
    themeName: '化石挖掘營',
    shortTeam: '化石營',
    primaryDirection: 'backward',
    samplePrompt: '化石營 {t0} 開門，早 {d} 小時準備，幾點？',
    maxPromptPreview: '化石營12點半開門，早3小時準備，幾點？',
    formatForward: (t0, d) => `化石營${t0}開門，過${d}小時出發，幾點？`,
    formatBackward: (t0, d) => `化石營${t0}開門，早${d}小時準備，幾點？`,
    formatHandReading: (d) => `化石營：短針過7、長針指6，過${d}小時幾點？`,
  },
  {
    id: 'dt-s3-skin-rail',
    stage: 's3',
    themeName: '環島小火車調度站',
    shortTeam: '小火車',
    primaryDirection: 'forward',
    samplePrompt: '小火車 {t0} 發車，過 {d} 小時到站，幾點？',
    maxPromptPreview: '小火車12點半發車，過3小時到站，幾點？',
    formatForward: (t0, d) => `小火車${t0}發車，過${d}小時到站，幾點？`,
    formatBackward: (t0, d) => `小火車${t0}發車，早${d}小時進站，幾點？`,
    formatHandReading: (d) => `小火車：短針過7、長針指6，過${d}小時幾點？`,
  },
  {
    id: 'dt-s3-skin-space',
    stage: 's3',
    themeName: '火星基地與海研號',
    shortTeam: '火星基地',
    primaryDirection: 'forward',
    samplePrompt: '火星基地 {t0} 開會，過 {d} 小時結束，幾點？',
    maxPromptPreview: '火星基地12點半開會，過3小時結束，幾點？',
    formatForward: (t0, d) => `火星基地${t0}開會，過${d}小時結束，幾點？`,
    formatBackward: (t0, d) => `火星基地${t0}開會，早${d}小時準備，幾點？`,
    formatHandReading: (d) => `火星基地：短針過7、長針指6，過${d}小時幾點？`,
  },
  {
    id: 'dt-s3-skin-detective',
    stage: 's3',
    themeName: '小小偵探事務所',
    shortTeam: '小小偵探',
    primaryDirection: 'forward',
    samplePrompt: '小小偵探 {t0} 查案，過 {d} 小時破案，幾點？',
    maxPromptPreview: '小小偵探12點半查案，過3小時破案，幾點？',
    formatForward: (t0, d) => `小小偵探${t0}查案，過${d}小時破案，幾點？`,
    formatBackward: (t0, d) => `小小偵探${t0}出發，早${d}小時查案，幾點？`,
    formatHandReading: (d) => `小小偵探：短針過7、長針指6，過${d}小時幾點？`,
  },
] as const;

/** All 20 original zero-trademark soft skins (8 Stage 2 + 8 Stage 3 + 4 Stage 5 crossover scripts). */
export const G1S1_DEEP_THINKING_SKINS: readonly G1DeepThinkingSkin[] = [
  ...DT_STAGE2_REVERSE_SKINS,
  ...DT_STAGE3_TIME_SKINS,
  ...DT_STAGE5_COURT_SCRIPTS,
] as const;

// ---------------------------------------------------------------------------
// Stage 1 & Stage 4 Soft Mission Intro Pools (100% consistent with existing SVGs)
// ---------------------------------------------------------------------------

export const DT_STAGE1_INTRO_SKINS: readonly DtStage1IntroSkin[] = [
  {
    id: 'dt-s1-intro-shape-detective',
    setId: 'dt-s1-shape-count',
    themeName: '小小偵探事務所',
    promptText: '小小偵探猜猜看！先問2題再找目標！',
  },
  {
    id: 'dt-s1-intro-shape-dino',
    setId: 'dt-s1-shape-count',
    themeName: '化石挖掘營',
    promptText: '化石營偵探出動！先問2題再找目標！',
  },
  {
    id: 'dt-s1-intro-shape-sea',
    setId: 'dt-s1-shape-count',
    themeName: '火星基地與海研號',
    promptText: '海研號小偵探！先問2題找出目標！',
  },
  {
    id: 'dt-s1-intro-clock-f1',
    setId: 'dt-s1-clock-time',
    themeName: '極速賽車場',
    promptText: '極速賽場猜猜看！先問2題再找時鐘！',
  },
  {
    id: 'dt-s1-intro-clock-rail',
    setId: 'dt-s1-clock-time',
    themeName: '環島小火車調度站',
    promptText: '山海車站猜猜看！先問2題再找時鐘！',
  },
  {
    id: 'dt-s1-intro-clock-space',
    setId: 'dt-s1-clock-time',
    themeName: '火星基地與海研號',
    promptText: '火星基地猜猜看！先問2題再找時鐘！',
  },
  {
    id: 'dt-s1-intro-op-cube',
    setId: 'dt-s1-make10-op',
    themeName: '方塊工坊',
    promptText: '方塊工坊猜猜看！先問2題再找算式！',
  },
  {
    id: 'dt-s1-intro-op-brick',
    setId: 'dt-s1-make10-op',
    themeName: '顆粒積木工坊',
    promptText: '積木桌猜猜看！先問2題再找算式！',
  },
  {
    id: 'dt-s1-intro-op-spirit',
    setId: 'dt-s1-make10-op',
    themeName: '原創能量精靈營',
    promptText: '能量營猜猜看！先問2題再找算式！',
  },
  {
    id: 'dt-s1-intro-plane-mecha',
    setId: 'dt-s1-plane-count',
    themeName: '星際機甲整備塢',
    promptText: '機甲整備塢猜猜看！先問2題找圖卡！',
  },
  {
    id: 'dt-s1-intro-plane-dino',
    setId: 'dt-s1-plane-count',
    themeName: '化石挖掘營',
    promptText: '化石營猜猜看！先問2題找出圖卡！',
  },
  {
    id: 'dt-s1-intro-plane-detective',
    setId: 'dt-s1-plane-count',
    themeName: '小小偵探事務所',
    promptText: '小小偵探猜猜看！先問2題找出圖卡！',
  },
] as const;

export const DT_STAGE4_INTRO_SKINS: readonly DtStage4IntroSkin[] = [
  { id: 'dt-s4-01-a', setId: 'dt-s4-01', promptText: '按時間從早到晚排一排！' },
  { id: 'dt-s4-01-b', setId: 'dt-s4-01', promptText: '小小站長排班表！從早到晚排一排！' },
  { id: 'dt-s4-02-a', setId: 'dt-s4-02', promptText: '按湊十法步驟排一排！' },
  { id: 'dt-s4-02-b', setId: 'dt-s4-02', promptText: '化石營數恐龍蛋！按湊十順序排一排！' },
  { id: 'dt-s4-03-a', setId: 'dt-s4-03', promptText: '按比多少解題步驟排一排！' },
  { id: 'dt-s4-03-b', setId: 'dt-s4-03', promptText: '排球社比比看！按解題順序排一排！' },
  { id: 'dt-s4-04-a', setId: 'dt-s4-04', promptText: '按罐頭積木疊高步驟排一排！' },
  { id: 'dt-s4-04-b', setId: 'dt-s4-04', promptText: '積木工坊疊高高！按步驟排一排！' },
  { id: 'dt-s4-05-a', setId: 'dt-s4-05', promptText: '按立體積木蓋印步驟排一排！' },
  { id: 'dt-s4-05-b', setId: 'dt-s4-05', promptText: '小小偵探蓋印章！按步驟排一排！' },
  { id: 'dt-s4-06-a', setId: 'dt-s4-06', promptText: '按逆向找原本數量排一排！' },
  { id: 'dt-s4-06-b', setId: 'dt-s4-06', promptText: '方塊工坊倒推解密！按步驟排一排！' },
] as const;

// ---------------------------------------------------------------------------
// Cooldown Pool Picker + Double-Layer Adjacent Non-Repeat Guard
// ---------------------------------------------------------------------------

export function getDtSkinPoolKey(stage: DtSkinStageId): string {
  return `skin:g1s1:dt:${stage}`;
}

const lastPickedByGuardKey = new Map<string, string>();

/** Reset in-memory adjacent non-repeat guard (intended for unit tests). */
export function resetDtSkinGuard(guardKey?: string): void {
  if (guardKey) {
    lastPickedByGuardKey.delete(guardKey);
  } else {
    lastPickedByGuardKey.clear();
  }
}

export interface PickDtSkinOptions {
  rng?: PoolRng;
  excludeId?: string;
  excludeIds?: ReadonlySet<string>;
}

function pickFromScopedPool<T extends { readonly id: string }>(
  poolKey: string,
  guardKey: string,
  pool: readonly T[],
  options?: PickDtSkinOptions,
): T {
  const rng = options?.rng ?? Math.random;
  if (pool.length === 1) {
    lastPickedByGuardKey.set(guardKey, pool[0].id);
    return pool[0];
  }

  const memPrev = lastPickedByGuardKey.get(guardKey);
  const recent = getRecentPoolIds(poolKey);
  const recentScoped = recent.filter((id) => pool.some((item) => item.id === id));
  const recentLast = recentScoped.length > 0 ? recentScoped[recentScoped.length - 1] : undefined;

  const forbidden = new Set<string>();
  if (memPrev) forbidden.add(memPrev);
  if (recentLast) forbidden.add(recentLast);
  if (options?.excludeId) forbidden.add(options.excludeId);
  if (options?.excludeIds) {
    for (const id of options.excludeIds) forbidden.add(id);
  }

  const recentCoversForbidden =
    recentScoped.length > 0 &&
    recentScoped.length < pool.length &&
    [...forbidden].every((id) => recentScoped.includes(id));

  let candidatePool: readonly T[];
  if (recentCoversForbidden) {
    // Pass full pool so pickWithCooldown maximizes history cycle while naturally avoiding forbidden
    candidatePool = pool;
  } else {
    const withoutForbidden = pool.filter((item) => !forbidden.has(item.id));
    if (withoutForbidden.length > 0) {
      candidatePool = withoutForbidden;
    } else {
      const withoutImmediate = pool.filter(
        (item) =>
          item.id !== memPrev &&
          item.id !== options?.excludeId &&
          !options?.excludeIds?.has(item.id),
      );
      if (withoutImmediate.length > 0) {
        candidatePool = withoutImmediate;
      } else {
        const withoutMemPrev = pool.filter((item) => item.id !== memPrev);
        candidatePool = withoutMemPrev.length > 0 ? withoutMemPrev : pool;
      }
    }
  }

  const cooldownPool = candidatePool.length >= 2 ? candidatePool : pool;
  let [picked] = pickWithCooldown(poolKey, cooldownPool, 1, (s) => s.id, rng);

  // Belt-and-suspenders adjacent non-repeat guard
  if (
    picked.id === memPrev ||
    picked.id === options?.excludeId ||
    options?.excludeIds?.has(picked.id)
  ) {
    const fallback =
      candidatePool.find(
        (item) =>
          item.id !== memPrev &&
          item.id !== options?.excludeId &&
          !options?.excludeIds?.has(item.id),
      ) ??
      pool.find(
        (item) =>
          item.id !== memPrev &&
          item.id !== options?.excludeId &&
          !options?.excludeIds?.has(item.id),
      ) ??
      pool.find((item) => item.id !== memPrev);
    if (fallback) {
      picked = fallback;
    }
  }

  lastPickedByGuardKey.set(guardKey, picked.id);
  return picked;
}

export function pickDtStage1Intro(
  setId: DtStage1IntroSkin['setId'],
  options?: PickDtSkinOptions,
): DtStage1IntroSkin {
  const subset = DT_STAGE1_INTRO_SKINS.filter((s) => s.setId === setId);
  return pickFromScopedPool(getDtSkinPoolKey('s1'), `s1:${setId}`, subset, options);
}

export function pickDtStage2AddSkin(options?: PickDtSkinOptions): DtStage2AddSkin {
  return pickFromScopedPool(getDtSkinPoolKey('s2'), 's2:add', DT_STAGE2_ADD_SKINS, options);
}

export function pickDtStage2SubSkin(options?: PickDtSkinOptions): DtStage2SubSkin {
  return pickFromScopedPool(getDtSkinPoolKey('s2'), 's2:sub', DT_STAGE2_SUB_SKINS, options);
}

export function pickDtStage2ReverseSkin(options?: PickDtSkinOptions): DtStage2ReverseSkin {
  return pickFromScopedPool(getDtSkinPoolKey('s2'), 's2:all', DT_STAGE2_REVERSE_SKINS, options);
}

export function pickDtStage3TimeSkin(options?: PickDtSkinOptions): DtStage3TimeSkin {
  return pickFromScopedPool(getDtSkinPoolKey('s3'), 's3:all', DT_STAGE3_TIME_SKINS, options);
}

export function pickDtStage4Intro(
  setId: DtStage4IntroSkin['setId'],
  options?: PickDtSkinOptions,
): DtStage4IntroSkin {
  const subset = DT_STAGE4_INTRO_SKINS.filter((s) => s.setId === setId);
  return pickFromScopedPool(getDtSkinPoolKey('s4'), `s4:${setId}`, subset, options);
}

export function pickDtStage5CourtScript(options?: PickDtSkinOptions): DtStage5CourtScriptSkin {
  return pickFromScopedPool(getDtSkinPoolKey('s5'), 's5:all', DT_STAGE5_COURT_SCRIPTS, options);
}
