import type { ExtensionManifest, SubjectId, UnitManifest } from '../types/learning';
import { FUTURE_EXTENSION_STORAGE_KEYS } from '../storage/progressStorage';

export interface SubjectInfo {
  id: SubjectId;
  title: string;
  tagline: string;
  accentClass: string;
  badgeBgClass: string;
}

export const SUBJECT_CATALOG: readonly SubjectInfo[] = [
  {
    id: 'math',
    title: '數學樂園',
    tagline: '認識鐘錶與數字魔法',
    accentClass: 'border-amber-300 bg-amber-50/90',
    badgeBgClass: 'bg-amber-500 text-white',
  },
  {
    id: 'mandarin',
    title: '國語小天地',
    tagline: '拼讀注音與造句探險',
    accentClass: 'border-emerald-200 bg-emerald-50/70',
    badgeBgClass: 'bg-emerald-500 text-white',
  },
  {
    id: 'life',
    title: '生活觀察站',
    tagline: '四季自然與日常好習慣',
    accentClass: 'border-sky-200 bg-sky-50/70',
    badgeBgClass: 'bg-sky-500 text-white',
  },
] as const;

export const UNIT_REGISTRY: readonly UnitManifest[] = [
  {
    id: 'math-1a-unit09-clock',
    subject: 'math',
    gradeLabel: '一上',
    publisherLabel: '南一版',
    unitNumberLabel: '第 9 單元',
    title: '讀鐘錶',
    themeTitle: '準點火車小站長',
    available: true,
    stages: [
      {
        stageNumber: 1,
        id: 'stage-1-clock-technician',
        title: '鐘面小技師',
        subtitle: '認出長短針與整點',
        badgeId: 'whistle',
        badgeName: '金色小站長哨子徽章',
        questionCount: 4,
      },
      {
        stageNumber: 2,
        id: 'stage-2-train-departure',
        title: '火車準點發車',
        subtitle: '親手撥出整點和半點',
        badgeId: 'locomotive',
        badgeName: '蒸汽準點火車頭徽章',
        questionCount: 4,
      },
      {
        stageNumber: 3,
        id: 'stage-3-half-hour-boss',
        title: '半點大魔王破關',
        subtitle: '看懂幾點半不看錯',
        badgeId: 'station-clock',
        badgeName: '月台黃金大鐘徽章',
        questionCount: 4,
      },
      {
        stageNumber: 4,
        id: 'stage-4-daily-schedule',
        title: '一日班表小站長',
        subtitle: '看天色分上午和晚上',
        badgeId: 'sky-train',
        badgeName: '日月星空列車徽章',
        questionCount: 4,
      },
      {
        stageNumber: 5,
        id: 'stage-5-thinking-lab',
        title: '小站長思維挑戰室',
        subtitle: '三大火車桌遊大挑戰',
        badgeId: 'dispatcher',
        badgeName: '特級火車調度員徽章',
        questionCount: 3,
      },
    ],
  },
] as const;

export const EXTENSION_REGISTRY: readonly ExtensionManifest[] = [
  {
    id: 'visual-atlas',
    title: '圖像記憶圖鑑',
    description: '收集每個單元的圖像卡片',
    storageKey: FUTURE_EXTENSION_STORAGE_KEYS.visualAtlas,
    available: false,
  },
  {
    id: 'feynman-lab',
    title: '星狐費曼特訓室',
    description: '當小老師講給星狐聽',
    storageKey: FUTURE_EXTENSION_STORAGE_KEYS.feynmanLab,
    available: false,
  },
] as const;

export function getUnitManifest(unitId: string): UnitManifest | undefined {
  return UNIT_REGISTRY.find((u) => u.id === unitId);
}
