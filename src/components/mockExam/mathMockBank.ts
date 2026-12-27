import type { AtlasId } from '../atlas/visualAtlasEngine';
import type { FeynmanMissionId } from '../feynman/feynmanEngine';

export type MathMockBucketKey = 'u6' | 'u7' | 'u8' | 'u9';

export type MathMockUnitId =
  | 'math-1a-unit06-addition'
  | 'math-1a-unit07-shapes'
  | 'math-1a-unit08-subtraction'
  | 'math-1a-unit09-clock';

export type MathMockVisualKey =
  | 'tenframe:5+3'
  | 'tenframe:6+4'
  | 'tenframe:7+0'
  | 'swap:3+6'
  | 'tenframe:4+5'
  | 'make10:7+?'
  | 'shape:sphere-ramp'
  | 'shape:can-stack'
  | 'shape:rot-square'
  | 'shape:stamp-can'
  | 'shape:flip-tri'
  | 'shape:rect-card'
  | 'sub:cars:9-3'
  | 'compare:balls:8v5'
  | 'sub:cars:8-0'
  | 'sub:cars:6-6'
  | 'compare:balls:9v4'
  | 'sub:cars:10-4'
  | 'clock:4:00'
  | 'clock:3:30'
  | 'clock:8:30'
  | 'clock:10:00'
  | 'clock:12:30'
  | 'clock:7:00->8:00';

export interface MockExamChoiceOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface MathMockQuestion {
  id: string;
  subject: 'math';
  bucketKey: MathMockBucketKey;
  unitId: MathMockUnitId;
  visualKey: MathMockVisualKey;
  prompt: string;
  options: readonly [MockExamChoiceOption, MockExamChoiceOption, MockExamChoiceOption];
  gentleReminder: string;
  atlasId: AtlasId;
  feynmanId: FeynmanMissionId;
  plainTargetChars: readonly string[];
  plainOptions: false;
}

export interface MathMockBucketMeta {
  key: MathMockBucketKey;
  label: string;
  unitId: MathMockUnitId;
  defaultAtlasId: AtlasId;
  defaultFeynmanId: FeynmanMissionId;
  poolNamespace: string;
}

export const MATH_MOCK_BUCKETS: readonly MathMockBucketMeta[] = [
  {
    key: 'u6',
    label: 'U6 加一加',
    unitId: 'math-1a-unit06-addition',
    defaultAtlasId: 'math-u6-ten-frame-dino',
    defaultFeynmanId: 'math-u6-add-zero',
    poolNamespace: 'mock:math:u6',
  },
  {
    key: 'u7',
    label: 'U7 認識形狀',
    unitId: 'math-1a-unit07-shapes',
    defaultAtlasId: 'math-u7-shapes-gym',
    defaultFeynmanId: 'math-u7-can-stack',
    poolNamespace: 'mock:math:u7',
  },
  {
    key: 'u8',
    label: 'U8 減法應用',
    unitId: 'math-1a-unit08-subtraction',
    defaultAtlasId: 'math-u8-sub-compare',
    defaultFeynmanId: 'math-u8-more-keyword',
    poolNamespace: 'mock:math:u8',
  },
  {
    key: 'u9',
    label: 'U9 讀鐘錶',
    unitId: 'math-1a-unit09-clock',
    defaultAtlasId: 'math-u9-clock-station',
    defaultFeynmanId: 'math-u9-half-next-hour',
    poolNamespace: 'mock:math:u9',
  },
] as const;

/**
 * Pure TypeScript 24-question bank for Nan-I Grade-1 1A Math (U6–U9, 6 questions per unit).
 * Strictly Grade-1 Stage I scope (within 10 no carry/borrow, no negatives, full/half hours only,
 * zero upper-grade geometry vocabulary, zero red X, all prompts & reminders <= 30 Hanzi).
 */
export const MATH_MOCK_BANK: readonly MathMockQuestion[] = [
  // ==================== U6 加一加 (6 題) ====================
  {
    id: 'm-u6-01',
    subject: 'math',
    bucketKey: 'u6',
    unitId: 'math-1a-unit06-addition',
    visualKey: 'tenframe:5+3',
    prompt: '巢裡有5顆綠蛋，又來了3顆橘蛋，合起來有幾顆？',
    options: [
      { id: 'm-u6-01-a', label: '8顆', isCorrect: true },
      { id: 'm-u6-01-b', label: '7顆', isCorrect: false },
      { id: 'm-u6-01-c', label: '9顆', isCorrect: false },
    ],
    gentleReminder: '上排滿了是5顆，接著往下數6、7、8！',
    atlasId: 'math-u6-ten-frame-dino',
    feynmanId: 'math-u6-add-zero',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u6-02',
    subject: 'math',
    bucketKey: 'u6',
    unitId: 'math-1a-unit06-addition',
    visualKey: 'tenframe:6+4',
    prompt: '恐龍巢有6顆蛋，再放4顆剛好裝滿，共有幾顆？',
    options: [
      { id: 'm-u6-02-a', label: '10顆', isCorrect: true },
      { id: 'm-u6-02-b', label: '9顆', isCorrect: false },
      { id: 'm-u6-02-c', label: '8顆', isCorrect: false },
    ],
    gentleReminder: '兩排十格陣全部裝滿剛好是10顆喔！',
    atlasId: 'math-u6-ten-frame-dino',
    feynmanId: 'math-u6-commutative',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u6-03',
    subject: 'math',
    bucketKey: 'u6',
    unitId: 'math-1a-unit06-addition',
    visualKey: 'tenframe:7+0',
    prompt: '小龍原本有7顆蛋，今天多撿到0顆，現在有幾顆？',
    options: [
      { id: 'm-u6-03-a', label: '7顆', isCorrect: true },
      { id: 'm-u6-03-b', label: '0顆', isCorrect: false },
      { id: 'm-u6-03-c', label: '8顆', isCorrect: false },
    ],
    gentleReminder: '加0就是沒多新蛋，原本的7顆都還在！',
    atlasId: 'math-u6-ten-frame-dino',
    feynmanId: 'math-u6-add-zero',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u6-04',
    subject: 'math',
    bucketKey: 'u6',
    unitId: 'math-1a-unit06-addition',
    visualKey: 'swap:3+6',
    prompt: '3加6等於9，換個順序算6加3會是多少？',
    options: [
      { id: 'm-u6-04-a', label: '9', isCorrect: true },
      { id: 'm-u6-04-b', label: '8', isCorrect: false },
      { id: 'm-u6-04-c', label: '10', isCorrect: false },
    ],
    gentleReminder: '兩堆換位子，合起來的總數還是一樣多！',
    atlasId: 'math-u6-ten-frame-dino',
    feynmanId: 'math-u6-commutative',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u6-05',
    subject: 'math',
    bucketKey: 'u6',
    unitId: 'math-1a-unit06-addition',
    visualKey: 'tenframe:4+5',
    prompt: '左邊4顆棒球，右邊5顆棒球，合起來共有幾顆？',
    options: [
      { id: 'm-u6-05-a', label: '9顆', isCorrect: true },
      { id: 'm-u6-05-b', label: '8顆', isCorrect: false },
      { id: 'm-u6-05-c', label: '10顆', isCorrect: false },
    ],
    gentleReminder: '從5開始接著往上數4下，就是9顆喔！',
    atlasId: 'math-u6-ten-frame-dino',
    feynmanId: 'math-u6-commutative',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u6-06',
    subject: 'math',
    bucketKey: 'u6',
    unitId: 'math-1a-unit06-addition',
    visualKey: 'make10:7+?',
    prompt: '巢裡已經有7顆蛋，還要再放幾顆才會湊滿10顆？',
    options: [
      { id: 'm-u6-06-a', label: '3顆', isCorrect: true },
      { id: 'm-u6-06-b', label: '2顆', isCorrect: false },
      { id: 'm-u6-06-c', label: '4顆', isCorrect: false },
    ],
    gentleReminder: '看看十格陣還空幾格：7和3合起來是10！',
    atlasId: 'math-u6-ten-frame-dino',
    feynmanId: 'math-u6-add-zero',
    plainTargetChars: [],
    plainOptions: false,
  },

  // ==================== U7 認識形狀 (6 題) ====================
  {
    id: 'm-u7-01',
    subject: 'math',
    bucketKey: 'u7',
    unitId: 'math-1a-unit07-shapes',
    visualKey: 'shape:sphere-ramp',
    prompt: '把積木放在斜坡上，哪一種沒有平平的面、最會滾？',
    options: [
      { id: 'm-u7-01-a', label: '球', isCorrect: true },
      { id: 'm-u7-01-b', label: '正方盒子', isCorrect: false },
      { id: 'm-u7-01-c', label: '長方盒子', isCorrect: false },
    ],
    gentleReminder: '球圓圓的沒有平平的面，最容易滾來滾去！',
    atlasId: 'math-u7-shapes-gym',
    feynmanId: 'math-u7-can-stack',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u7-02',
    subject: 'math',
    bucketKey: 'u7',
    unitId: 'math-1a-unit07-shapes',
    visualKey: 'shape:can-stack',
    prompt: '罐頭形狀的積木怎麼放，才能穩穩疊高高？',
    options: [
      { id: 'm-u7-02-a', label: '平平的面立著疊', isCorrect: true },
      { id: 'm-u7-02-b', label: '橫著躺下來疊', isCorrect: false },
      { id: 'm-u7-02-c', label: '完全不能疊高', isCorrect: false },
    ],
    gentleReminder: '罐頭躺著會滾，立起來用平平的面就能疊高！',
    atlasId: 'math-u7-shapes-gym',
    feynmanId: 'math-u7-can-stack',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u7-03',
    subject: 'math',
    bucketKey: 'u7',
    unitId: 'math-1a-unit07-shapes',
    visualKey: 'shape:rot-square',
    prompt: '把正方形轉斜、尖尖朝上放，它現在叫什麼形狀？',
    options: [
      { id: 'm-u7-03-a', label: '正方形', isCorrect: true },
      { id: 'm-u7-03-b', label: '三角形', isCorrect: false },
      { id: 'm-u7-03-c', label: '圓形', isCorrect: false },
    ],
    gentleReminder: '正方形轉斜了四條邊還是一樣長，名字不變！',
    atlasId: 'math-u7-shapes-gym',
    feynmanId: 'math-u7-rotated-square',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u7-04',
    subject: 'math',
    bucketKey: 'u7',
    unitId: 'math-1a-unit07-shapes',
    visualKey: 'shape:stamp-can',
    prompt: '拿罐頭積木平平的底面沾印泥，會蓋出什麼圖形？',
    options: [
      { id: 'm-u7-04-a', label: '圓形', isCorrect: true },
      { id: 'm-u7-04-b', label: '三角形', isCorrect: false },
      { id: 'm-u7-04-c', label: '長方形', isCorrect: false },
    ],
    gentleReminder: '罐頭平平的底面是圓圓的，蓋印出來是圓形！',
    atlasId: 'math-u7-shapes-gym',
    feynmanId: 'math-u7-can-stack',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u7-05',
    subject: 'math',
    bucketKey: 'u7',
    unitId: 'math-1a-unit07-shapes',
    visualKey: 'shape:flip-tri',
    prompt: '把三角形倒過來尖尖朝下，它有幾條邊、叫什麼？',
    options: [
      { id: 'm-u7-05-a', label: '3條邊、三角形', isCorrect: true },
      { id: 'm-u7-05-b', label: '4條邊、正方形', isCorrect: false },
      { id: 'm-u7-05-c', label: '0條邊、圓形', isCorrect: false },
    ],
    gentleReminder: '三角形不管怎麼轉，都有3條直直的邊和3個角！',
    atlasId: 'math-u7-shapes-gym',
    feynmanId: 'math-u7-rotated-square',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u7-06',
    subject: 'math',
    bucketKey: 'u7',
    unitId: 'math-1a-unit07-shapes',
    visualKey: 'shape:rect-card',
    prompt: '哪一種平面圖形有4條邊，而且兩邊長、兩邊短？',
    options: [
      { id: 'm-u7-06-a', label: '長方形', isCorrect: true },
      { id: 'm-u7-06-b', label: '圓形', isCorrect: false },
      { id: 'm-u7-06-c', label: '三角形', isCorrect: false },
    ],
    gentleReminder: '四條邊一樣長是正方形，兩長兩短是長方形！',
    atlasId: 'math-u7-shapes-gym',
    feynmanId: 'math-u7-rotated-square',
    plainTargetChars: [],
    plainOptions: false,
  },

  // ==================== U8 減法應用 (6 題) ====================
  {
    id: 'm-u8-01',
    subject: 'math',
    bucketKey: 'u8',
    unitId: 'math-1a-unit08-subtraction',
    visualKey: 'sub:cars:9-3',
    prompt: '賽車場有9台車，開走了3台，還剩下幾台車？',
    options: [
      { id: 'm-u8-01-a', label: '6台', isCorrect: true },
      { id: 'm-u8-01-b', label: '5台', isCorrect: false },
      { id: 'm-u8-01-c', label: '7台', isCorrect: false },
    ],
    gentleReminder: '開走變少了用減法：9減3剩下6台！',
    atlasId: 'math-u8-sub-compare',
    feynmanId: 'math-u8-sub-zero',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u8-02',
    subject: 'math',
    bucketKey: 'u8',
    unitId: 'math-1a-unit08-subtraction',
    visualKey: 'compare:balls:8v5',
    prompt: '紅棒球有8顆，藍棒球有5顆，紅球比藍球多幾顆？',
    options: [
      { id: 'm-u8-02-a', label: '3顆', isCorrect: true },
      { id: 'm-u8-02-b', label: '4顆', isCorrect: false },
      { id: 'm-u8-02-c', label: '13顆', isCorrect: false },
    ],
    gentleReminder: '比多少要排隊對齊用減法：8減5多3顆！',
    atlasId: 'math-u8-sub-compare',
    feynmanId: 'math-u8-more-keyword',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u8-03',
    subject: 'math',
    bucketKey: 'u8',
    unitId: 'math-1a-unit08-subtraction',
    visualKey: 'sub:cars:8-0',
    prompt: '車庫停了8台賽車，0台開走，現在還剩幾台車？',
    options: [
      { id: 'm-u8-03-a', label: '8台', isCorrect: true },
      { id: 'm-u8-03-b', label: '0台', isCorrect: false },
      { id: 'm-u8-03-c', label: '7台', isCorrect: false },
    ],
    gentleReminder: '減0就是沒開走，原本的8台車都還在！',
    atlasId: 'math-u8-sub-compare',
    feynmanId: 'math-u8-sub-zero',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u8-04',
    subject: 'math',
    bucketKey: 'u8',
    unitId: 'math-1a-unit08-subtraction',
    visualKey: 'sub:cars:6-6',
    prompt: '軌道有6台火車，6台全部開走了，剩下幾台？',
    options: [
      { id: 'm-u8-04-a', label: '0台', isCorrect: true },
      { id: 'm-u8-04-b', label: '6台', isCorrect: false },
      { id: 'm-u8-04-c', label: '1台', isCorrect: false },
    ],
    gentleReminder: '全部開走減光光，6減6才會剩下0喔！',
    atlasId: 'math-u8-sub-compare',
    feynmanId: 'math-u8-sub-zero',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u8-05',
    subject: 'math',
    bucketKey: 'u8',
    unitId: 'math-1a-unit08-subtraction',
    visualKey: 'compare:balls:9v4',
    prompt: '有9個手套和4顆球，球比手套少幾個？',
    options: [
      { id: 'm-u8-05-a', label: '5個', isCorrect: true },
      { id: 'm-u8-05-b', label: '4個', isCorrect: false },
      { id: 'm-u8-05-c', label: '6個', isCorrect: false },
    ],
    gentleReminder: '排隊一一對齊，9減4就是少掉的5個！',
    atlasId: 'math-u8-sub-compare',
    feynmanId: 'math-u8-more-keyword',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u8-06',
    subject: 'math',
    bucketKey: 'u8',
    unitId: 'math-1a-unit08-subtraction',
    visualKey: 'sub:cars:10-4',
    prompt: '10顆能量球分給朋友4顆，自己還剩下幾顆？',
    options: [
      { id: 'm-u8-06-a', label: '6顆', isCorrect: true },
      { id: 'm-u8-06-b', label: '5顆', isCorrect: false },
      { id: 'm-u8-06-c', label: '7顆', isCorrect: false },
    ],
    gentleReminder: '10減掉4剩下6，也可以想4和6湊10！',
    atlasId: 'math-u8-sub-compare',
    feynmanId: 'math-u8-more-keyword',
    plainTargetChars: [],
    plainOptions: false,
  },

  // ==================== U9 讀鐘錶 (6 題) ====================
  {
    id: 'm-u9-01',
    subject: 'math',
    bucketKey: 'u9',
    unitId: 'math-1a-unit09-clock',
    visualKey: 'clock:4:00',
    prompt: '時鐘的短針指著4、長針指著12，現在是幾點？',
    options: [
      { id: 'm-u9-01-a', label: '4點鐘', isCorrect: true },
      { id: 'm-u9-01-b', label: '12點鐘', isCorrect: false },
      { id: 'm-u9-01-c', label: '4點半', isCorrect: false },
    ],
    gentleReminder: '長針指12就是整點，看短針指著4就是4點鐘！',
    atlasId: 'math-u9-clock-station',
    feynmanId: 'math-u9-long-hand-six',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u9-02',
    subject: 'math',
    bucketKey: 'u9',
    unitId: 'math-1a-unit09-clock',
    visualKey: 'clock:3:30',
    prompt: '短針在3和4中間、長針指著6，現在是幾點？',
    options: [
      { id: 'm-u9-02-a', label: '3點半', isCorrect: true },
      { id: 'm-u9-02-b', label: '4點半', isCorrect: false },
      { id: 'm-u9-02-c', label: '6點鐘', isCorrect: false },
    ],
    gentleReminder: '短針剛走過3還沒到4，加上長針指6是3點半！',
    atlasId: 'math-u9-clock-station',
    feynmanId: 'math-u9-half-next-hour',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u9-03',
    subject: 'math',
    bucketKey: 'u9',
    unitId: 'math-1a-unit09-clock',
    visualKey: 'clock:8:30',
    prompt: '短針走過8還沒到9，長針指著6，現在是幾點？',
    options: [
      { id: 'm-u9-03-a', label: '8點半', isCorrect: true },
      { id: 'm-u9-03-b', label: '9點半', isCorrect: false },
      { id: 'm-u9-03-c', label: '6點半', isCorrect: false },
    ],
    gentleReminder: '長針指6代表半點，短針剛過8就是8點半！',
    atlasId: 'math-u9-clock-station',
    feynmanId: 'math-u9-long-hand-six',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u9-04',
    subject: 'math',
    bucketKey: 'u9',
    unitId: 'math-1a-unit09-clock',
    visualKey: 'clock:10:00',
    prompt: '下課鐘響了，短針指10、長針指12，是幾點？',
    options: [
      { id: 'm-u9-04-a', label: '10點鐘', isCorrect: true },
      { id: 'm-u9-04-b', label: '10點半', isCorrect: false },
      { id: 'm-u9-04-c', label: '12點鐘', isCorrect: false },
    ],
    gentleReminder: '長針指12是整點，短針指10就是10點鐘！',
    atlasId: 'math-u9-clock-station',
    feynmanId: 'math-u9-long-hand-six',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u9-05',
    subject: 'math',
    bucketKey: 'u9',
    unitId: 'math-1a-unit09-clock',
    visualKey: 'clock:12:30',
    prompt: '短針在12和1中間、長針指著6，現在是幾點？',
    options: [
      { id: 'm-u9-05-a', label: '12點半', isCorrect: true },
      { id: 'm-u9-05-b', label: '1點半', isCorrect: false },
      { id: 'm-u9-05-c', label: '6點鐘', isCorrect: false },
    ],
    gentleReminder: '短針剛走過12還沒到1，所以是12點半喔！',
    atlasId: 'math-u9-clock-station',
    feynmanId: 'math-u9-half-next-hour',
    plainTargetChars: [],
    plainOptions: false,
  },
  {
    id: 'm-u9-06',
    subject: 'math',
    bucketKey: 'u9',
    unitId: 'math-1a-unit09-clock',
    visualKey: 'clock:7:00->8:00',
    prompt: '7點鐘吃早餐，過了1小時去上學，是幾點鐘？',
    options: [
      { id: 'm-u9-06-a', label: '8點鐘', isCorrect: true },
      { id: 'm-u9-06-b', label: '7點半', isCorrect: false },
      { id: 'm-u9-06-c', label: '6點鐘', isCorrect: false },
    ],
    gentleReminder: '從7點鐘往後走1大格，就是8點鐘喔！',
    atlasId: 'math-u9-clock-station',
    feynmanId: 'math-u9-half-next-hour',
    plainTargetChars: [],
    plainOptions: false,
  },
] as const;
