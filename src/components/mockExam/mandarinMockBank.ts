import type { MandarinAtlasId } from '../mandarinAtlas/mandarinVisualAtlasEngine';
import type { MandarinFeynmanMissionId } from '../mandarinFeynman/mandarinFeynmanEngine';
import type { MockExamChoiceOption } from './mathMockBank';

export type MandarinMockBucketKey = 'tones' | 'forms' | 'reading' | 'sentences';

export type MandarinMockUnitId =
  | 'mandarin-1a-lesson01-walk'
  | 'mandarin-1a-lesson02-wind'
  | 'mandarin-1a-lesson03-train'
  | 'mandarin-1a-lesson04-ask'
  | 'mandarin-1a-lesson05-slide'
  | 'mandarin-1a-lesson06-swing'
  | 'mandarin-1a-lesson07-echo';

export type MandarinMockVisualKey =
  | 'mandarin:tone-wave-l1'
  | 'mandarin:tone-wave-l2'
  | 'mandarin:tone-wave-l3'
  | 'mandarin:tone-wave-l4'
  | 'mandarin:tone-wave-l5'
  | 'mandarin:tone-wave-l6'
  | 'mandarin:tone-wave-l7'
  | 'mandarin:form-lens-gong'
  | 'mandarin:form-lens-top-bar'
  | 'mandarin:form-lens-water'
  | 'mandarin:form-lens-slash'
  | 'mandarin:form-lens-water-ye'
  | 'mandarin:form-lens-speech'
  | 'mandarin:form-lens-mouth'
  | 'mandarin:scene-l1-walk'
  | 'mandarin:scene-l2-wind'
  | 'mandarin:scene-l3-train'
  | 'mandarin:scene-l4-ask'
  | 'mandarin:scene-l5-slide'
  | 'mandarin:scene-l6-swing'
  | 'mandarin:scene-l7-echo'
  | 'mandarin:punct-bubble-l1'
  | 'mandarin:order-blocks-l2'
  | 'mandarin:punct-bubble-l3'
  | 'mandarin:punct-bubble-l4'
  | 'mandarin:order-blocks-l5'
  | 'mandarin:punct-bubble-l6'
  | 'mandarin:punct-bubble-l7';

export interface MandarinMockQuestion {
  id: string;
  subject: 'mandarin';
  bucketKey: MandarinMockBucketKey;
  unitId: MandarinMockUnitId;
  visualKey: MandarinMockVisualKey;
  prompt: string;
  options: readonly [MockExamChoiceOption, MockExamChoiceOption, MockExamChoiceOption];
  gentleReminder: string;
  atlasId: MandarinAtlasId;
  feynmanId: MandarinFeynmanMissionId;
  /** Target Hanzi isolated via AntiSpoilerZhuyinText (.font-parent-plain) during active exam */
  plainTargetChars: readonly string[];
  /** When true (all 7 forms questions), all 3 single-Hanzi options use .font-parent-plain */
  plainOptions: boolean;
}

export interface MandarinMockBucketMeta {
  key: MandarinMockBucketKey;
  label: string;
  defaultUnitId: MandarinMockUnitId;
  defaultAtlasId: MandarinAtlasId;
  defaultFeynmanId: MandarinFeynmanMissionId;
  poolNamespace: string;
}

export const MANDARIN_MOCK_BUCKETS: readonly MandarinMockBucketMeta[] = [
  {
    key: 'tones',
    label: '讀音輕聲',
    defaultUnitId: 'mandarin-1a-lesson01-walk',
    defaultAtlasId: 'mandarin-atlas-tones',
    defaultFeynmanId: 'mandarin-feynman-he-sound',
    poolNamespace: 'mock:mandarin:tones',
  },
  {
    key: 'forms',
    label: '形近字部首',
    defaultUnitId: 'mandarin-1a-lesson01-walk',
    defaultAtlasId: 'mandarin-atlas-lookalikes',
    defaultFeynmanId: 'mandarin-feynman-left-right',
    poolNamespace: 'mock:mandarin:forms',
  },
  {
    key: 'reading',
    label: '課文文意',
    defaultUnitId: 'mandarin-1a-lesson01-walk',
    defaultAtlasId: 'mandarin-atlas-sentences',
    defaultFeynmanId: 'mandarin-feynman-echo-story',
    poolNamespace: 'mock:mandarin:reading',
  },
  {
    key: 'sentences',
    label: '標點短句',
    defaultUnitId: 'mandarin-1a-lesson04-ask',
    defaultAtlasId: 'mandarin-atlas-sentences',
    defaultFeynmanId: 'mandarin-feynman-punct-qe',
    poolNamespace: 'mock:mandarin:sentences',
  },
] as const;

/**
 * Pure TypeScript 28-question bank for Hanlin Grade-1 1A Mandarin (L1–L7: 4 buckets x 7, L1–L7 x 4).
 * Strictly covers the 77 official Hanzi & L1–L7 texts with ZERO out-of-scope grammar terms,
 * ZERO prompt spoilers, and strict AntiSpoiler protection across all 14 tones & forms questions.
 */
export const MANDARIN_MOCK_BANK: readonly MandarinMockQuestion[] = [
  // ==================== 讀音輕聲 (7 題, L1–L7) ====================
  {
    id: 'c-tone-l1',
    subject: 'mandarin',
    bucketKey: 'tones',
    unitId: 'mandarin-1a-lesson01-walk',
    visualKey: 'mandarin:tone-wave-l1',
    plainTargetChars: ['和'],
    plainOptions: false,
    prompt: '「你和我，一起向前走」的「和」怎麼念？',
    options: [
      { id: 'c-tone-l1-a', label: 'ㄏㄢˋ', isCorrect: true },
      { id: 'c-tone-l1-b', label: 'ㄏㄜˊ', isCorrect: false },
      { id: 'c-tone-l1-c', label: 'ㄏㄨㄛˊ', isCorrect: false },
    ],
    gentleReminder: '連接你和我的時候，這裡的「和」要念ㄏㄢˋ！',
    atlasId: 'mandarin-atlas-tones',
    feynmanId: 'mandarin-feynman-he-sound',
  },
  {
    id: 'c-tone-l2',
    subject: 'mandarin',
    bucketKey: 'tones',
    unitId: 'mandarin-1a-lesson02-wind',
    visualKey: 'mandarin:tone-wave-l2',
    plainTargetChars: ['吹'],
    plainOptions: false,
    prompt: '「大風吹」的「吹」怎麼念？',
    options: [
      { id: 'c-tone-l2-a', label: 'ㄔㄨㄟ', isCorrect: true },
      { id: 'c-tone-l2-b', label: 'ㄘㄨㄟ', isCorrect: false },
      { id: 'c-tone-l2-c', label: 'ㄔㄨㄟˊ', isCorrect: false },
    ],
    gentleReminder: '「吹」要捲舌念一聲ㄔㄨㄟ喔！',
    atlasId: 'mandarin-atlas-tones',
    feynmanId: 'mandarin-feynman-neutral-tone',
  },
  {
    id: 'c-tone-l3',
    subject: 'mandarin',
    bucketKey: 'tones',
    unitId: 'mandarin-1a-lesson03-train',
    visualKey: 'mandarin:tone-wave-l3',
    plainTargetChars: ['個'],
    plainOptions: false,
    prompt: '「你一個，我一個」的「個」怎麼念？',
    options: [
      { id: 'c-tone-l3-a', label: '˙ㄍㄜ', isCorrect: true },
      { id: 'c-tone-l3-b', label: 'ㄍㄜˇ', isCorrect: false },
      { id: 'c-tone-l3-c', label: 'ㄎㄜˋ', isCorrect: false },
    ],
    gentleReminder: '「一個」念起來輕輕的，是輕聲˙ㄍㄜ！',
    atlasId: 'mandarin-atlas-tones',
    feynmanId: 'mandarin-feynman-neutral-tone',
  },
  {
    id: 'c-tone-l4',
    subject: 'mandarin',
    bucketKey: 'tones',
    unitId: 'mandarin-1a-lesson04-ask',
    visualKey: 'mandarin:tone-wave-l4',
    plainTargetChars: ['了'],
    plainOptions: false,
    prompt: '「太陽出來了」的「了」怎麼念？',
    options: [
      { id: 'c-tone-l4-a', label: '˙ㄌㄜ', isCorrect: true },
      { id: 'c-tone-l4-b', label: 'ㄌㄧㄠˇ', isCorrect: false },
      { id: 'c-tone-l4-c', label: 'ㄌㄜˋ', isCorrect: false },
    ],
    gentleReminder: '放在句子最後面的「了」要念輕聲˙ㄌㄜ！',
    atlasId: 'mandarin-atlas-tones',
    feynmanId: 'mandarin-feynman-neutral-tone',
  },
  {
    id: 'c-tone-l5',
    subject: 'mandarin',
    bucketKey: 'tones',
    unitId: 'mandarin-1a-lesson05-slide',
    visualKey: 'mandarin:tone-wave-l5',
    plainTargetChars: ['彩'],
    plainOptions: false,
    prompt: '「七彩的滑梯」的「彩」怎麼念？',
    options: [
      { id: 'c-tone-l5-a', label: 'ㄘㄞˇ', isCorrect: true },
      { id: 'c-tone-l5-b', label: 'ㄔㄞˇ', isCorrect: false },
      { id: 'c-tone-l5-c', label: 'ㄘㄞˋ', isCorrect: false },
    ],
    gentleReminder: '「彩」是不捲舌的三聲ㄘㄞˇ喔！',
    atlasId: 'mandarin-atlas-tones',
    feynmanId: 'mandarin-feynman-neutral-tone',
  },
  {
    id: 'c-tone-l6',
    subject: 'mandarin',
    bucketKey: 'tones',
    unitId: 'mandarin-1a-lesson06-swing',
    visualKey: 'mandarin:tone-wave-l6',
    plainTargetChars: ['子'],
    plainOptions: false,
    prompt: '「秋千一下子高」的「子」怎麼念？',
    options: [
      { id: 'c-tone-l6-a', label: '˙ㄗ', isCorrect: true },
      { id: 'c-tone-l6-b', label: 'ㄗˇ', isCorrect: false },
      { id: 'c-tone-l6-c', label: 'ㄓˇ', isCorrect: false },
    ],
    gentleReminder: '「一下子」的「子」要念輕聲˙ㄗ喔！',
    atlasId: 'mandarin-atlas-tones',
    feynmanId: 'mandarin-feynman-neutral-tone',
  },
  {
    id: 'c-tone-l7',
    subject: 'mandarin',
    bucketKey: 'tones',
    unitId: 'mandarin-1a-lesson07-echo',
    visualKey: 'mandarin:tone-wave-l7',
    plainTargetChars: ['嗎'],
    plainOptions: false,
    prompt: '「你開心嗎？」的「嗎」怎麼念？',
    options: [
      { id: 'c-tone-l7-a', label: '˙ㄇㄚ', isCorrect: true },
      { id: 'c-tone-l7-b', label: 'ㄇㄚˇ', isCorrect: false },
      { id: 'c-tone-l7-c', label: 'ㄇㄚ', isCorrect: false },
    ],
    gentleReminder: '放在句尾問問題的「嗎」要念輕聲˙ㄇㄚ！',
    atlasId: 'mandarin-atlas-tones',
    feynmanId: 'mandarin-feynman-neutral-tone',
  },

  // ==================== 形近字與部首 (7 題, L1–L7) ====================
  {
    id: 'c-form-l1',
    subject: 'mandarin',
    bucketKey: 'forms',
    unitId: 'mandarin-1a-lesson01-walk',
    visualKey: 'mandarin:form-lens-gong',
    plainTargetChars: ['左', '右'],
    plainOptions: true,
    prompt: '哪一個字裡面藏著「工」字？',
    options: [
      { id: 'c-form-l1-a', label: '左', isCorrect: true },
      { id: 'c-form-l1-b', label: '右', isCorrect: false },
      { id: 'c-form-l1-c', label: '在', isCorrect: false },
    ],
    gentleReminder: '左手工作藏工字，右手吃飯藏口字！',
    atlasId: 'mandarin-atlas-lookalikes',
    feynmanId: 'mandarin-feynman-left-right',
  },
  {
    id: 'c-form-l2',
    subject: 'mandarin',
    bucketKey: 'forms',
    unitId: 'mandarin-1a-lesson02-wind',
    visualKey: 'mandarin:form-lens-top-bar',
    plainTargetChars: ['大', '太', '天'],
    plainOptions: true,
    prompt: '「大」字上面多加一橫，會變成哪個字？',
    options: [
      { id: 'c-form-l2-a', label: '天', isCorrect: true },
      { id: 'c-form-l2-b', label: '太', isCorrect: false },
      { id: 'c-form-l2-c', label: '人', isCorrect: false },
    ],
    gentleReminder: '上面頂一橫是「天」，下面加一點才是「太」！',
    atlasId: 'mandarin-atlas-lookalikes',
    feynmanId: 'mandarin-feynman-da-tai-tian',
  },
  {
    id: 'c-form-l3',
    subject: 'mandarin',
    bucketKey: 'forms',
    unitId: 'mandarin-1a-lesson03-train',
    visualKey: 'mandarin:form-lens-water',
    plainTargetChars: ['洞', '山', '火'],
    plainOptions: true,
    prompt: '哪一個字有「三點水」，代表和水有關？',
    options: [
      { id: 'c-form-l3-a', label: '洞', isCorrect: true },
      { id: 'c-form-l3-b', label: '山', isCorrect: false },
      { id: 'c-form-l3-c', label: '火', isCorrect: false },
    ],
    gentleReminder: '看看左邊的三點水，像水滴一樣！',
    atlasId: 'mandarin-atlas-radicals',
    feynmanId: 'mandarin-feynman-ye-family',
  },
  {
    id: 'c-form-l4',
    subject: 'mandarin',
    bucketKey: 'forms',
    unitId: 'mandarin-1a-lesson04-ask',
    visualKey: 'mandarin:form-lens-slash',
    plainTargetChars: ['小', '少', '草'],
    plainOptions: true,
    prompt: '「小」字下面加一條長撇，會變成哪個字？',
    options: [
      { id: 'c-form-l4-a', label: '少', isCorrect: true },
      { id: 'c-form-l4-b', label: '水', isCorrect: false },
      { id: 'c-form-l4-c', label: '山', isCorrect: false },
    ],
    gentleReminder: '「小」加一條長斜撇就變成多與少的「少」！',
    atlasId: 'mandarin-atlas-lookalikes',
    feynmanId: 'mandarin-feynman-da-tai-tian',
  },
  {
    id: 'c-form-l5',
    subject: 'mandarin',
    bucketKey: 'forms',
    unitId: 'mandarin-1a-lesson05-slide',
    visualKey: 'mandarin:form-lens-water-ye',
    plainTargetChars: ['池', '他', '也'],
    plainOptions: true,
    prompt: '「也」字加上「三點水」，會變成哪個字？',
    options: [
      { id: 'c-form-l5-a', label: '池', isCorrect: true },
      { id: 'c-form-l5-b', label: '他', isCorrect: false },
      { id: 'c-form-l5-c', label: '花', isCorrect: false },
    ],
    gentleReminder: '三點水加也變成泡泡「池」，單人旁才是「他」！',
    atlasId: 'mandarin-atlas-lookalikes',
    feynmanId: 'mandarin-feynman-ye-family',
  },
  {
    id: 'c-form-l6',
    subject: 'mandarin',
    bucketKey: 'forms',
    unitId: 'mandarin-1a-lesson06-swing',
    visualKey: 'mandarin:form-lens-speech',
    plainTargetChars: ['說', '吹', '叫'],
    plainOptions: true,
    prompt: '哪一個字左邊是「言字旁」，和問好聊天有關？',
    options: [
      { id: 'c-form-l6-a', label: '說', isCorrect: true },
      { id: 'c-form-l6-b', label: '吹', isCorrect: false },
      { id: 'c-form-l6-c', label: '叫', isCorrect: false },
    ],
    gentleReminder: '請、說、誰是言字旁，吹、叫、哈是口字旁！',
    atlasId: 'mandarin-atlas-radicals',
    feynmanId: 'mandarin-feynman-mouth-speech',
  },
  {
    id: 'c-form-l7',
    subject: 'mandarin',
    bucketKey: 'forms',
    unitId: 'mandarin-1a-lesson07-echo',
    visualKey: 'mandarin:form-lens-mouth',
    plainTargetChars: ['哈', '請', '田'],
    plainOptions: true,
    prompt: '哪一個字有「口字旁」，和張嘴發聲有關？',
    options: [
      { id: 'c-form-l7-a', label: '哈', isCorrect: true },
      { id: 'c-form-l7-b', label: '請', isCorrect: false },
      { id: 'c-form-l7-c', label: '田', isCorrect: false },
    ],
    gentleReminder: '大笑出聲用嘴巴，所以「哈」是口字旁！',
    atlasId: 'mandarin-atlas-radicals',
    feynmanId: 'mandarin-feynman-mouth-speech',
  },

  // ==================== 課文文意與詞語 (7 題, L1–L7) ====================
  {
    id: 'c-read-l1',
    subject: 'mandarin',
    bucketKey: 'reading',
    unitId: 'mandarin-1a-lesson01-walk',
    visualKey: 'mandarin:scene-l1-walk',
    plainTargetChars: [],
    plainOptions: false,
    prompt: '課文《一起走》裡，你在左、我在右，接著一起做什麼？',
    options: [
      { id: 'c-read-l1-a', label: '一起向前走', isCorrect: true },
      { id: 'c-read-l1-b', label: '爬上高山', isCorrect: false },
      { id: 'c-read-l1-c', label: '吹起大風', isCorrect: false },
    ],
    gentleReminder: '課文說：你和我，一起向前走！',
    atlasId: 'mandarin-atlas-sentences',
    feynmanId: 'mandarin-feynman-left-right',
  },
  {
    id: 'c-read-l2',
    subject: 'mandarin',
    bucketKey: 'reading',
    unitId: 'mandarin-1a-lesson02-wind',
    visualKey: 'mandarin:scene-l2-wind',
    plainTargetChars: [],
    plainOptions: false,
    prompt: '《大風吹》裡大風不停吹，小朋友們怎麼玩？',
    options: [
      { id: 'c-read-l2-a', label: '不停的跑', isCorrect: true },
      { id: 'c-read-l2-b', label: '坐著睡覺', isCorrect: false },
      { id: 'c-read-l2-c', label: '去堆山洞', isCorrect: false },
    ],
    gentleReminder: '課文說：我們不停的跑，大風不停的吹！',
    atlasId: 'mandarin-atlas-sentences',
    feynmanId: 'mandarin-feynman-mouth-speech',
  },
  {
    id: 'c-read-l3',
    subject: 'mandarin',
    bucketKey: 'reading',
    unitId: 'mandarin-1a-lesson03-train',
    visualKey: 'mandarin:scene-l3-train',
    plainTargetChars: [],
    plainOptions: false,
    prompt: '《火車過山洞》裡，大家一個又一個堆出什麼？',
    options: [
      { id: 'c-read-l3-a', label: '大山洞', isCorrect: true },
      { id: 'c-read-l3-b', label: '棉花糖', isCorrect: false },
      { id: 'c-read-l3-c', label: '大秋千', isCorrect: false },
    ],
    gentleReminder: '大家做出小火車，又一起堆出大山洞！',
    atlasId: 'mandarin-atlas-sentences',
    feynmanId: 'mandarin-feynman-echo-story',
  },
  {
    id: 'c-read-l4',
    subject: 'mandarin',
    bucketKey: 'reading',
    unitId: 'mandarin-1a-lesson04-ask',
    visualKey: 'mandarin:scene-l4-ask',
    plainTargetChars: [],
    plainOptions: false,
    prompt: '《請問》裡，太陽出來了，小作者問小草什麼事？',
    options: [
      { id: 'c-read-l4-a', label: '小水珠跑哪去', isCorrect: true },
      { id: 'c-read-l4-b', label: '星星睡著了嗎', isCorrect: false },
      { id: 'c-read-l4-c', label: '滑梯在哪裡', isCorrect: false },
    ],
    gentleReminder: '太陽出來了，小水珠不見了，所以問跑哪去！',
    atlasId: 'mandarin-atlas-sentences',
    feynmanId: 'mandarin-feynman-punct-qe',
  },
  {
    id: 'c-read-l5',
    subject: 'mandarin',
    bucketKey: 'reading',
    unitId: 'mandarin-1a-lesson05-slide',
    visualKey: 'mandarin:scene-l5-slide',
    plainTargetChars: [],
    plainOptions: false,
    prompt: '《七彩的滑梯》裡，滑下去想看一看有沒有什麼？',
    options: [
      { id: 'c-read-l5-a', label: '泡泡池', isCorrect: true },
      { id: 'c-read-l5-b', label: '小火車', isCorrect: false },
      { id: 'c-read-l5-c', label: '大花田', isCorrect: false },
    ],
    gentleReminder: '爬上去看棉花糖，滑下去看有沒有泡泡池！',
    atlasId: 'mandarin-atlas-radicals',
    feynmanId: 'mandarin-feynman-ye-family',
  },
  {
    id: 'c-read-l6',
    subject: 'mandarin',
    bucketKey: 'reading',
    unitId: 'mandarin-1a-lesson06-swing',
    visualKey: 'mandarin:scene-l6-swing',
    plainTargetChars: [],
    plainOptions: false,
    prompt: '《秋千》裡，秋千一下子高高飛起來，向誰說早？',
    options: [
      { id: 'c-read-l6-a', label: '向天空說早', isCorrect: true },
      { id: 'c-read-l6-b', label: '向山谷說早', isCorrect: false },
      { id: 'c-read-l6-c', label: '向山洞說早', isCorrect: false },
    ],
    gentleReminder: '秋千一下子高和天空說早，低的時候向小草問好！',
    atlasId: 'mandarin-atlas-tones',
    feynmanId: 'mandarin-feynman-he-sound',
  },
  {
    id: 'c-read-l7',
    subject: 'mandarin',
    bucketKey: 'reading',
    unitId: 'mandarin-1a-lesson07-echo',
    visualKey: 'mandarin:scene-l7-echo',
    plainTargetChars: [],
    plainOptions: false,
    prompt: '《回音》裡，為什麼山谷會回應一模一樣的「你好！」？',
    options: [
      { id: 'c-read-l7-a', label: '自己的聲音彈回來', isCorrect: true },
      { id: 'c-read-l7-b', label: '有人躲在樹後面', isCorrect: false },
      { id: 'c-read-l7-c', label: '小鳥在唱歌', isCorrect: false },
    ],
    gentleReminder: '聲音撞到山谷岩壁會彈回來，這就是回音！',
    atlasId: 'mandarin-atlas-sentences',
    feynmanId: 'mandarin-feynman-echo-story',
  },

  // ==================== 標點與短句 (7 題, L1–L7) ====================
  {
    id: 'c-sent-l1',
    subject: 'mandarin',
    bucketKey: 'sentences',
    unitId: 'mandarin-1a-lesson01-walk',
    visualKey: 'mandarin:punct-bubble-l1',
    plainTargetChars: [],
    plainOptions: false,
    prompt: '「你和我，一起向前走」說完了，句尾要放哪個標點？',
    options: [
      { id: 'c-sent-l1-a', label: '。', isCorrect: true },
      { id: 'c-sent-l1-b', label: '？', isCorrect: false },
      { id: 'c-sent-l1-c', label: '，', isCorrect: false },
    ],
    gentleReminder: '一句話完整說完停下來，句尾放圓圓的句號！',
    atlasId: 'mandarin-atlas-sentences',
    feynmanId: 'mandarin-feynman-punct-qe',
  },
  {
    id: 'c-sent-l2',
    subject: 'mandarin',
    bucketKey: 'sentences',
    unitId: 'mandarin-1a-lesson02-wind',
    visualKey: 'mandarin:order-blocks-l2',
    plainTargetChars: [],
    plainOptions: false,
    prompt: '把「來玩／我們／大風吹」排成通順的話，哪句對？',
    options: [
      { id: 'c-sent-l2-a', label: '我們來玩大風吹', isCorrect: true },
      { id: 'c-sent-l2-b', label: '來玩大風吹我們', isCorrect: false },
      { id: 'c-sent-l2-c', label: '大風吹我們來玩', isCorrect: false },
    ],
    gentleReminder: '先說「誰（我們）」，再說「做什麼（來玩大風吹）」！',
    atlasId: 'mandarin-atlas-sentences',
    feynmanId: 'mandarin-feynman-punct-qe',
  },
  {
    id: 'c-sent-l3',
    subject: 'mandarin',
    bucketKey: 'sentences',
    unitId: 'mandarin-1a-lesson03-train',
    visualKey: 'mandarin:punct-bubble-l3',
    plainTargetChars: [],
    plainOptions: false,
    prompt: '「火車過山洞，開開心心一起玩」說完了，句尾放什麼？',
    options: [
      { id: 'c-sent-l3-a', label: '。', isCorrect: true },
      { id: 'c-sent-l3-b', label: '？', isCorrect: false },
      { id: 'c-sent-l3-c', label: '，', isCorrect: false },
    ],
    gentleReminder: '不是問問題，完整說完一句話就放句號！',
    atlasId: 'mandarin-atlas-sentences',
    feynmanId: 'mandarin-feynman-punct-qe',
  },
  {
    id: 'c-sent-l4',
    subject: 'mandarin',
    bucketKey: 'sentences',
    unitId: 'mandarin-1a-lesson04-ask',
    visualKey: 'mandarin:punct-bubble-l4',
    plainTargetChars: [],
    plainOptions: false,
    prompt: '「星星有多少」是在問問題，句尾應該放哪個標點？',
    options: [
      { id: 'c-sent-l4-a', label: '？', isCorrect: true },
      { id: 'c-sent-l4-b', label: '。', isCorrect: false },
      { id: 'c-sent-l4-c', label: '，', isCorrect: false },
    ],
    gentleReminder: '問別人問題的時候，句尾要放彎彎的問號！',
    atlasId: 'mandarin-atlas-sentences',
    feynmanId: 'mandarin-feynman-punct-qe',
  },
  {
    id: 'c-sent-l5',
    subject: 'mandarin',
    bucketKey: 'sentences',
    unitId: 'mandarin-1a-lesson05-slide',
    visualKey: 'mandarin:order-blocks-l5',
    plainTargetChars: [],
    plainOptions: false,
    prompt: '照著「看一看」的樣子，哪一個詞卡組法最對？',
    options: [
      { id: 'c-sent-l5-a', label: '找一找', isCorrect: true },
      { id: 'c-sent-l5-b', label: '一找找', isCorrect: false },
      { id: 'c-sent-l5-c', label: '找找一', isCorrect: false },
    ],
    gentleReminder: '兩個一樣的動作中間加個「一」，像看一看、找一找！',
    atlasId: 'mandarin-atlas-sentences',
    feynmanId: 'mandarin-feynman-punct-qe',
  },
  {
    id: 'c-sent-l6',
    subject: 'mandarin',
    bucketKey: 'sentences',
    unitId: 'mandarin-1a-lesson06-swing',
    visualKey: 'mandarin:punct-bubble-l6',
    plainTargetChars: [],
    plainOptions: false,
    prompt: '「是誰陪他上上下下」是在發問，句尾要放哪個標點？',
    options: [
      { id: 'c-sent-l6-a', label: '？', isCorrect: true },
      { id: 'c-sent-l6-b', label: '。', isCorrect: false },
      { id: 'c-sent-l6-c', label: '，', isCorrect: false },
    ],
    gentleReminder: '看到「是誰」在發問，句尾要放問號喔！',
    atlasId: 'mandarin-atlas-sentences',
    feynmanId: 'mandarin-feynman-punct-qe',
  },
  {
    id: 'c-sent-l7',
    subject: 'mandarin',
    bucketKey: 'sentences',
    unitId: 'mandarin-1a-lesson07-echo',
    visualKey: 'mandarin:punct-bubble-l7',
    plainTargetChars: [],
    plainOptions: false,
    prompt: '在山谷大聲喊「你好」，句尾放哪個標點最有精神？',
    options: [
      { id: 'c-sent-l7-a', label: '！', isCorrect: true },
      { id: 'c-sent-l7-b', label: '？', isCorrect: false },
      { id: 'c-sent-l7-c', label: '，', isCorrect: false },
    ],
    gentleReminder: '大聲打招呼或很開心的時候，句尾放驚嘆號！',
    atlasId: 'mandarin-atlas-sentences',
    feynmanId: 'mandarin-feynman-punct-qe',
  },
] as const;
