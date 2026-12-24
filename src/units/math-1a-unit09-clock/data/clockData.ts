import type { MisconceptionCode, MisconceptionGuide } from '../../../types/learning';

export type DayPeriod = 'morning' | 'noon' | 'afternoon' | 'evening';

export interface DailyActivityTemplate {
  id: string;
  period: DayPeriod;
  periodLabel: string;
  hour: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  minute: 0 | 30;
  activityName: string;
  promptText: string;
  iconKey: 'brush' | 'school' | 'lunch' | 'nap' | 'baseball' | 'homework' | 'dinner' | 'story';
  /** Concise card label for Stage 5 3-step daily order */
  shortOrderLabel: string;
  /** Chronological rank in minutes from midnight (0..1439) for strict ordering */
  minutesFromMidnight: number;
}

export const DAY_PERIOD_LABELS: Readonly<Record<DayPeriod, string>> = {
  morning: '上午',
  noon: '中午',
  afternoon: '下午',
  evening: '晚上',
};

export const TRAIN_NAMES = [
  '恐龍號',
  '彩虹號',
  '星星號',
  '閃電號',
  '工程號',
  '陽光號',
  '飛馬號',
  '森林號',
  '早班號',
  '補給號',
  '探險號',
  '星空號',
] as const;

export const UNIT09_MISCONCEPTION_GUIDES: readonly MisconceptionGuide[] = [
  {
    code: 'hand_swap',
    studentErrorLabel: '把長針當成時針（如 3 點看成 12 點）',
    childHint: '找找看喔！短短胖胖的針才看幾點，長針指 12 是整點。',
    parentChatTip:
      '拿家裡時鐘比比看長針與短針，問問孩子「哪一根跑比較快、哪一根指幾點？」',
  },
  {
    code: 'half_next_hour',
    studentErrorLabel: '半點看成下一個數字（如 3:30 選 4 點半）',
    childHint: '看黃色小彎彎！短針剛走過前一個數字，還沒到下一個喔！',
    parentChatTip:
      '練習指著時鐘問：「短針是剛剛經過 3，還是已經到 4 了？」特別多練 12 點半。',
  },
  {
    code: 'half_read_as_six',
    studentErrorLabel: '看到長針指 6 就直接選 6 點鐘',
    childHint: '長針指著 6 代表「半點」喔！再看看短針剛剛走過哪個數字？',
    parentChatTip: '跟孩子玩「長針指 12 喊整點、長針指 6 喊半點」的快問快答。',
  },
  {
    code: 'period_mismatch',
    studentErrorLabel: '搞混上午／中午／下午／晚上',
    childHint: '抬頭看看天空喔！現在是太陽公公還是月亮星星出來了？',
    parentChatTip: '吃飯、放學或睡前順口問孩子「現在是上午、下午還是晚上幾點？」',
  },
  {
    code: 'order_reversed',
    studentErrorLabel: '生活時刻先後順序排反',
    childHint: '想想看喔！我們一天當中，哪一件事會先發生呢？',
    parentChatTip:
      '睡前一起回顧今天做的 3 件事，讓孩子說說「先做什麼、再做什麼、最後做什麼」。',
  },
] as const;

export function getMisconceptionHint(
  code: MisconceptionCode,
  contextHour?: number,
): string {
  if (code === 'half_next_hour' && typeof contextHour === 'number') {
    const nextHour = (contextHour % 12) + 1;
    return `看黃色小彎彎！短針剛走過 ${contextHour}，還沒走到 ${nextHour}，再想想喔！`;
  }
  const found = UNIT09_MISCONCEPTION_GUIDES.find((g) => g.code === code);
  return found ? found.childHint : '再仔細看看時鐘上的長針和短針喔！';
}

export const DAILY_ACTIVITY_POOL: readonly DailyActivityTemplate[] = [
  {
    id: 'morning-early-train',
    period: 'morning',
    periodLabel: '上午',
    hour: 6,
    minute: 30,
    activityName: '晨間早班車',
    promptText: '天剛亮起來！晨間早班車進站是幾點？',
    iconKey: 'school',
    shortOrderLabel: '上午 6 點半搭早班車',
    minutesFromMidnight: 6 * 60 + 30,
  },
  {
    id: 'morning-brush',
    period: 'morning',
    periodLabel: '上午',
    hour: 7,
    minute: 0,
    activityName: '起床刷牙',
    promptText: '太陽升起來了！小站長起床刷牙是幾點？',
    iconKey: 'brush',
    shortOrderLabel: '上午 7 點起床刷牙',
    minutesFromMidnight: 7 * 60,
  },
  {
    id: 'morning-breakfast',
    period: 'morning',
    periodLabel: '上午',
    hour: 7,
    minute: 30,
    activityName: '早餐集合',
    promptText: '早晨微風吹！大家早餐集合是幾點？',
    iconKey: 'lunch',
    shortOrderLabel: '上午 7 點半早餐集合',
    minutesFromMidnight: 7 * 60 + 30,
  },
  {
    id: 'morning-school',
    period: 'morning',
    periodLabel: '上午',
    hour: 8,
    minute: 0,
    activityName: '開心上學',
    promptText: '早晨陽光亮亮的！列車載大家上學是幾點？',
    iconKey: 'school',
    shortOrderLabel: '上午 8 點開心上學',
    minutesFromMidnight: 8 * 60,
  },
  {
    id: 'morning-dino-open',
    period: 'morning',
    periodLabel: '上午',
    hour: 9,
    minute: 0,
    activityName: '恐龍園開門',
    promptText: '藍天白雲飄！恐龍園開門迎接大家是幾點？',
    iconKey: 'school',
    shortOrderLabel: '上午 9 點恐龍園開門',
    minutesFromMidnight: 9 * 60,
  },
  {
    id: 'morning-class',
    period: 'morning',
    periodLabel: '上午',
    hour: 9,
    minute: 30,
    activityName: '下課玩耍',
    promptText: '陽光暖暖的！下課鈴響了，現在是幾點？',
    iconKey: 'school',
    shortOrderLabel: '上午 9 點半下課玩耍',
    minutesFromMidnight: 9 * 60 + 30,
  },
  {
    id: 'noon-lunch',
    period: 'noon',
    periodLabel: '中午',
    hour: 12,
    minute: 0,
    activityName: '吃營養午餐',
    promptText: '大太陽在頭頂！大家吃營養午餐是幾點？',
    iconKey: 'lunch',
    shortOrderLabel: '中午 12 點吃午餐',
    minutesFromMidnight: 12 * 60,
  },
  {
    id: 'noon-supply-train',
    period: 'noon',
    periodLabel: '中午',
    hour: 12,
    minute: 0,
    activityName: '午休補給車',
    promptText: '太陽正高高掛！午休補給車到站是幾點？',
    iconKey: 'lunch',
    shortOrderLabel: '中午 12 點補給車到站',
    minutesFromMidnight: 12 * 60,
  },
  {
    id: 'noon-nap',
    period: 'noon',
    periodLabel: '中午',
    hour: 12,
    minute: 30,
    activityName: '午休睡午覺',
    promptText: '吃完午餐準備睡午覺，現在是幾點？',
    iconKey: 'nap',
    shortOrderLabel: '中午 12 點半睡午覺',
    minutesFromMidnight: 12 * 60 + 30,
  },
  {
    id: 'noon-rest-train',
    period: 'noon',
    periodLabel: '中午',
    hour: 12,
    minute: 30,
    activityName: '午休休息站',
    promptText: '列車停靠休息站睡午覺，現在是幾點？',
    iconKey: 'nap',
    shortOrderLabel: '中午 12 點半午休時間',
    minutesFromMidnight: 12 * 60 + 30,
  },
  {
    id: 'afternoon-explorer',
    period: 'afternoon',
    periodLabel: '下午',
    hour: 2,
    minute: 30,
    activityName: '放學探險號',
    promptText: '橘紅天空好美！放學探險號發車是幾點？',
    iconKey: 'school',
    shortOrderLabel: '下午 2 點半搭探險號',
    minutesFromMidnight: 14 * 60 + 30,
  },
  {
    id: 'afternoon-homework',
    period: 'afternoon',
    periodLabel: '下午',
    hour: 3,
    minute: 0,
    activityName: '寫功課',
    promptText: '天空染上橘紅色！回家寫功課是幾點？',
    iconKey: 'homework',
    shortOrderLabel: '下午 3 點寫功課',
    minutesFromMidnight: 15 * 60,
  },
  {
    id: 'afternoon-baseball-meet',
    period: 'afternoon',
    periodLabel: '下午',
    hour: 4,
    minute: 0,
    activityName: '棒球練球集合',
    promptText: '夕陽暖暖照著球場！棒球練球集合是幾點？',
    iconKey: 'baseball',
    shortOrderLabel: '下午 4 點棒球練球',
    minutesFromMidnight: 16 * 60,
  },
  {
    id: 'afternoon-baseball',
    period: 'afternoon',
    periodLabel: '下午',
    hour: 4,
    minute: 30,
    activityName: '放學打棒球',
    promptText: '天空出現橘紅夕陽！放學打棒球是幾點？',
    iconKey: 'baseball',
    shortOrderLabel: '下午 4 點半打棒球',
    minutesFromMidnight: 16 * 60 + 30,
  },
  {
    id: 'evening-dinner',
    period: 'evening',
    periodLabel: '晚上',
    hour: 6,
    minute: 30,
    activityName: '全家吃晚餐',
    promptText: '星星出來了！全家一起吃晚餐是幾點？',
    iconKey: 'dinner',
    shortOrderLabel: '晚上 6 點半吃晚餐',
    minutesFromMidnight: 18 * 60 + 30,
  },
  {
    id: 'evening-star-train',
    period: 'evening',
    periodLabel: '晚上',
    hour: 7,
    minute: 30,
    activityName: '星空夜班車',
    promptText: '滿天亮晶晶！星空夜班車出發是幾點？',
    iconKey: 'story',
    shortOrderLabel: '晚上 7 點半星空夜班車',
    minutesFromMidnight: 19 * 60 + 30,
  },
  {
    id: 'evening-story',
    period: 'evening',
    periodLabel: '晚上',
    hour: 8,
    minute: 30,
    activityName: '睡前看繪本',
    promptText: '月亮高高掛！睡前看繪本是幾點？',
    iconKey: 'story',
    shortOrderLabel: '晚上 8 點半看繪本',
    minutesFromMidnight: 20 * 60 + 30,
  },
  {
    id: 'evening-sleep',
    period: 'evening',
    periodLabel: '晚上',
    hour: 9,
    minute: 0,
    activityName: '熄燈睡覺',
    promptText: '夜深了星星閃閃亮！上床睡覺是幾點？',
    iconKey: 'story',
    shortOrderLabel: '晚上 9 點上床睡覺',
    minutesFromMidnight: 21 * 60,
  },
] as const;
