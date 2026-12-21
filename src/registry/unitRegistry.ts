import type { ExtensionManifest, SubjectId, UnitId, UnitManifest } from '../types/learning';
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
    tagline: '加減孵化對決與認識鐘錶',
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

/** Registered in natural curriculum unit order: Unit 6 -> Unit 7 -> Unit 8 -> Unit 9 */
export const UNIT_REGISTRY: readonly UnitManifest[] = [
  {
    id: 'math-1a-unit06-addition',
    subject: 'math',
    gradeLabel: '一上',
    publisherLabel: '南一版',
    unitNumberLabel: '第 6 單元',
    title: '加一加',
    themeTitle: '恐龍蛋孵化十格陣',
    badgeShelfTitle: '恐龍孵化徽章架',
    heroBadgeId: 'jade-egg',
    enterButtonLabel: '進入孵化巢出發！',
    available: true,
    stages: [
      {
        stageNumber: 1,
        id: 'u6-stage-1-combine-eggs',
        title: '雙色恐龍蛋合起來',
        subtitle: '放進十格陣數數看共幾顆',
        badgeId: 'jade-egg',
        badgeName: '翡翠恐龍蛋徽章',
        questionCount: 4,
      },
      {
        stageNumber: 2,
        id: 'u6-stage-2-add-more-eggs',
        title: '又生蛋了！添加型加法',
        subtitle: '補進新蛋並認識加 0 秘密',
        badgeId: 'trex-hatch',
        badgeName: '小霸王龍破殼徽章',
        questionCount: 4,
      },
      {
        stageNumber: 3,
        id: 'u6-stage-3-zero-equation',
        title: '神奇的 0 與加法算式',
        subtitle: '看情境選出正確加法算式',
        badgeId: 'triceratops-shield',
        badgeName: '三角龍盾牌徽章',
        questionCount: 4,
      },
      {
        stageNumber: 4,
        id: 'u6-stage-4-commutative-ten',
        title: '交換秘密＆滿巢湊十',
        subtitle: '發現換順序一樣多與湊 10',
        badgeId: 'twin-nest-star',
        badgeName: '雙巢星星徽章',
        questionCount: 4,
      },
      {
        stageNumber: 5,
        id: 'u6-stage-5-dino-thinking',
        title: '恐龍樂園思維挑戰室',
        subtitle: '三大加法桌遊大挑戰',
        badgeId: 'dino-professor-cup',
        badgeName: '恐龍大博士金盃徽章',
        questionCount: 3,
      },
    ],
  },
  {
    id: 'math-1a-unit07-shapes',
    subject: 'math',
    gradeLabel: '一上',
    publisherLabel: '南一版',
    unitNumberLabel: '第 7 單元',
    title: '認識形狀',
    themeTitle: '能量精靈形狀道館',
    badgeShelfTitle: '能量精靈徽章架',
    heroBadgeId: 'rolling-star-orb',
    enterButtonLabel: '進入道館出發！',
    available: true,
    stages: [
      {
        stageNumber: 1,
        id: 'u7-stage-1-roll-stack',
        title: '積木滾滾試車場',
        subtitle: '試滾試疊認立體積木特徵',
        badgeId: 'rolling-star-orb',
        badgeName: '滾滾星光球精靈徽章',
        questionCount: 4,
      },
      {
        stageNumber: 2,
        id: 'u7-stage-2-stamp-faces',
        title: '形狀蓋印道館',
        subtitle: '壓出立體積木的平面圖形',
        badgeId: 'stamp-square-spirit',
        badgeName: '印泥方方精靈徽章',
        questionCount: 4,
      },
      {
        stageNumber: 3,
        id: 'u7-stage-3-rotated-shapes',
        title: '旋轉變身認形大師',
        subtitle: '轉斜或倒立也能認出形狀',
        badgeId: 'whirl-triangle-spirit',
        badgeName: '旋風三角精靈徽章',
        questionCount: 4,
      },
      {
        stageNumber: 4,
        id: 'u7-stage-4-collage-classify',
        title: '精靈拼貼＆雙標準分類',
        subtitle: '數拼貼圖形與看懂分堆法',
        badgeId: 'rainbow-collage-spirit',
        badgeName: '彩虹拼貼精靈徽章',
        questionCount: 4,
      },
      {
        stageNumber: 5,
        id: 'u7-stage-5-shape-thinking',
        title: '能量精靈思維挑戰室',
        subtitle: '三大形狀桌遊大挑戰',
        badgeId: 'gym-champion-star',
        badgeName: '道館冠軍金星徽章',
        questionCount: 3,
      },
    ],
  },
  {
    id: 'math-1a-unit08-subtraction',
    subject: 'math',
    gradeLabel: '一上',
    publisherLabel: '南一版',
    unitNumberLabel: '第 8 單元',
    title: '減一減與加減應用',
    themeTitle: '棒球 × F1 極速對決場',
    badgeShelfTitle: '極速對決徽章架',
    heroBadgeId: 'checkered-flag',
    enterButtonLabel: '進入對決場出發！',
    available: true,
    stages: [
      {
        stageNumber: 1,
        id: 'u8-stage-1-f1-pit',
        title: 'F1 維修站出車',
        subtitle: '點賽車開走算還剩幾台',
        badgeId: 'checkered-flag',
        badgeName: '極速方格旗徽章',
        questionCount: 4,
      },
      {
        stageNumber: 2,
        id: 'u8-stage-2-baseball-compare',
        title: '棒球排隊比一比',
        subtitle: '一對一對齊比多和少',
        badgeId: 'baseball',
        badgeName: '紅白縫線棒球徽章',
        questionCount: 4,
      },
      {
        stageNumber: 3,
        id: 'u8-stage-3-zero-equation',
        title: '神奇的 0 與減法算式',
        subtitle: '看圖選出對的減法算式',
        badgeId: 'bat-trophy',
        badgeName: '金色球棒獎盃徽章',
        questionCount: 4,
      },
      {
        stageNumber: 4,
        id: 'u8-stage-4-add-sub-referee',
        title: '加減大裁判',
        subtitle: '判斷什麼時候用加或減',
        badgeId: 'referee-whistle',
        badgeName: '裁判金哨徽章',
        questionCount: 4,
      },
      {
        stageNumber: 5,
        id: 'u8-stage-5-sports-thinking',
        title: '棒球 × F1 思維挑戰室',
        subtitle: '三大加減桌遊大挑戰',
        badgeId: 'double-crown',
        badgeName: '雙冠王金盃徽章',
        questionCount: 3,
      },
    ],
  },
  {
    id: 'math-1a-unit09-clock',
    subject: 'math',
    gradeLabel: '一上',
    publisherLabel: '南一版',
    unitNumberLabel: '第 9 單元',
    title: '讀鐘錶',
    themeTitle: '準點火車小站長',
    badgeShelfTitle: '小站長火車徽章架',
    heroBadgeId: 'station-clock',
    enterButtonLabel: '進入車站出發！',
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
    title: '考前 3 分鐘：圖像記憶圖鑑',
    description: '南一數學 U6–U9 互動記憶圖與貼紙拼圖',
    storageKey: FUTURE_EXTENSION_STORAGE_KEYS.visualAtlas,
    available: true,
  },
  {
    id: 'feynman-lab',
    title: '星狐小老師：費曼特訓室',
    description: '南一數學 U6–U9 經典迷思 8 題，當小老師講給星狐聽',
    storageKey: FUTURE_EXTENSION_STORAGE_KEYS.feynmanLab,
    available: true,
  },
] as const;

export function getUnitManifest(unitId: UnitId): UnitManifest {
  const found = UNIT_REGISTRY.find((u) => u.id === unitId);
  if (!found) {
    throw new Error(`Unknown unitId: ${unitId}`);
  }
  return found;
}
