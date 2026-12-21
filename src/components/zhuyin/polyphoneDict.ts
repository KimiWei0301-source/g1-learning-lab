/**
 * Official Taiwan MOE / ButTaiwan bpmfvs v1.500 IVS polyphone dictionary.
 *
 * Verified directly against `BpmfGenSenRounded-M.ttf` cmap format 14 &
 * `phonetic/phonic_table_Z.txt`:
 * - Index 0 (default reading): plain base Hanzi (DO NOT append U+E01E0, which is blank Zhuyin!)
 * - Index k >= 1: base Hanzi + String.fromCodePoint(0xE01E0 + k)
 */

/** 20 Grade-1 high-frequency polyphones required by design_principles.md */
export const HIGH_FREQUENCY_POLYPHONES = [
  '數',
  '長',
  '還',
  '著',
  '了',
  '的',
  '地',
  '得',
  '發',
  '重',
  '覺',
  '為',
  '行',
  '好',
  '分',
  '看',
  '教',
  '倒',
  '轉',
  '差',
] as const;

/**
 * Exact reading lists ordered identically to `ButTaiwan/bpmfvs` phonic_table_Z.txt
 * and `BpmfGenSenRounded-M.ttf` cmap format 14 UVS selectors.
 * Neutral tone dot is normalized to leading `˙` (e.g. `˙ㄓㄜ`).
 */
export const POLYPHONE_READINGS: Readonly<Record<string, readonly string[]>> = {
  數: ['ㄕㄨˋ', 'ㄕㄨˇ', 'ㄕㄨㄛˋ', 'ㄘㄨˋ', 'ㄙㄨˋ'],
  長: ['ㄔㄤˊ', 'ㄓㄤˇ', 'ㄓㄤˋ'],
  還: ['ㄏㄞˊ', 'ㄏㄨㄢˊ'],
  著: ['˙ㄓㄜ', 'ㄓㄨˋ', 'ㄓㄠ', 'ㄓㄠˊ', 'ㄓㄨㄛˊ'],
  了: ['˙ㄌㄜ', 'ㄌㄧㄠˇ'],
  的: ['˙ㄉㄜ', 'ㄉㄧˊ', 'ㄉㄧˋ'],
  地: ['ㄉㄧˋ', '˙ㄉㄜ'],
  得: ['ㄉㄜˊ', '˙ㄉㄜ', 'ㄉㄟˇ'],
  發: ['ㄈㄚ'],
  重: ['ㄓㄨㄥˋ', 'ㄔㄨㄥˊ'],
  覺: ['ㄐㄩㄝˊ', 'ㄐㄧㄠˋ'],
  為: ['ㄨㄟˊ', 'ㄨㄟˋ'],
  行: ['ㄒㄧㄥˊ', 'ㄏㄤˊ', 'ㄒㄧㄥˋ', 'ㄏㄤˋ'],
  好: ['ㄏㄠˇ', 'ㄏㄠˋ'],
  分: ['ㄈㄣ', 'ㄈㄣˋ'],
  看: ['ㄎㄢˋ', 'ㄎㄢ'],
  教: ['ㄐㄧㄠˋ', 'ㄐㄧㄠ'],
  倒: ['ㄉㄠˋ', 'ㄉㄠˇ'],
  轉: ['ㄓㄨㄢˇ', 'ㄓㄨㄢˋ'],
  差: ['ㄔㄚ', 'ㄔㄞ', 'ㄘ', 'ㄘㄨㄛ'],
  // Additional Grade-1 & Unit 8 / Unit 9 polyphones
  調: ['ㄊㄧㄠˊ', 'ㄉㄧㄠˋ'],
  樂: ['ㄌㄜˋ', 'ㄩㄝˋ', 'ㄧㄠˋ'],
  中: ['ㄓㄨㄥ', 'ㄓㄨㄥˋ'],
  哪: ['ㄋㄚˇ', '˙ㄋㄚ', 'ㄋㄨㄛˊ'],
  嗎: ['˙ㄇㄚ', 'ㄇㄚˇ'],
  呢: ['˙ㄋㄜ', 'ㄋㄧˊ'],
  喔: ['ㄛ', '˙ㄛ', 'ㄨㄛˋ'],
  會: ['ㄏㄨㄟˋ', 'ㄎㄨㄞˋ', 'ㄏㄨㄟˇ', 'ㄍㄨㄟˋ'],
  當: ['ㄉㄤ', 'ㄉㄤˋ'],
  應: ['ㄧㄥ', 'ㄧㄥˋ'],
  空: ['ㄎㄨㄥ', 'ㄎㄨㄥˋ'],
  間: ['ㄐㄧㄢ', 'ㄐㄧㄢˋ'],
  沒: ['ㄇㄟˊ', 'ㄇㄛˋ'],
  幾: ['ㄐㄧˇ', 'ㄐㄧ'],
  答: ['ㄉㄚˊ', 'ㄉㄚ'],
  挑: ['ㄊㄧㄠˇ', 'ㄊㄧㄠ'],
  正: ['ㄓㄥˋ', 'ㄓㄥ'],
  晃: ['ㄏㄨㄤˋ', 'ㄏㄨㄤˇ'],
  號: ['ㄏㄠˋ', 'ㄏㄠˊ'],
  和: ['ㄏㄜˊ', 'ㄏㄢˋ', 'ㄏㄜˋ', 'ㄏㄨㄛˋ', '˙ㄏㄨㄛ', 'ㄏㄨˊ'],
  都: ['ㄉㄡ', 'ㄉㄨ'],
  一: ['ㄧ', 'ㄧˊ', 'ㄧˋ'],
  不: ['ㄅㄨˋ', 'ㄅㄨˊ', 'ㄈㄡ', 'ㄈㄨ'],
  少: ['ㄕㄠˇ', 'ㄕㄠˋ'],
  相: ['ㄒㄧㄤˋ', 'ㄒㄧㄤ'],
  縫: ['ㄈㄥˊ', 'ㄈㄥˋ'],
  冠: ['ㄍㄨㄢˋ', 'ㄍㄨㄢ'],
  合: ['ㄏㄜˊ', 'ㄍㄜˇ'],
  共: ['ㄍㄨㄥˋ', 'ㄍㄨㄥ'],
  比: ['ㄅㄧˇ', 'ㄅㄧˋ'],
  種: ['ㄓㄨㄥˇ', 'ㄓㄨㄥˋ'],
  霸: ['ㄅㄚˋ', 'ㄆㄛˋ'],
  角: ['ㄐㄧㄠˇ', 'ㄐㄩㄝˊ', 'ㄌㄨˋ'],
  旋: ['ㄒㄩㄢˊ', 'ㄒㄩㄢˋ'],
  朝: ['ㄔㄠˊ', 'ㄓㄠ'],
  泥: ['ㄋㄧˊ', 'ㄋㄧˋ'],
  斜: ['ㄒㄧㄝˊ', 'ㄧㄝˊ'],
  蓋: ['ㄍㄞˋ', 'ㄍㄜˇ'],
};

/**
 * Longest-match phrase dictionary mapping natural Chinese text to explicit reading overrides.
 * Only non-default readings need IVS injection, while default-reading entries explicitly lock
 * and document intended pronunciation for compliance auditing.
 */
export const PHRASE_POLYPHONE_RULES: Readonly<Record<string, string>> = {
  // 長 (ㄔㄤˊ vs ㄓㄤˇ)
  小站長: '小站長[ㄓㄤˇ]',
  火車站長: '火車站長[ㄓㄤˇ]',
  站長: '站長[ㄓㄤˇ]',
  小隊長: '小隊長[ㄓㄤˇ]',
  隊長: '隊長[ㄓㄤˇ]',
  長大: '長[ㄓㄤˇ]大',
  長得: '長[ㄓㄤˇ]得[˙ㄉㄜ]',
  家長: '家長[ㄓㄤˇ]',
  長方形: '長[ㄔㄤˊ]方形',
  長方盒子: '長[ㄔㄤˊ]方盒子',
  長短針: '長[ㄔㄤˊ]短針',
  長短: '長[ㄔㄤˊ]短',
  長針: '長[ㄔㄤˊ]針',
  細長: '細長[ㄔㄤˊ]',

  // 調 (ㄊㄧㄠˊ vs ㄉㄧㄠˋ)
  調度員: '調[ㄉㄧㄠˋ]度員',
  調整: '調[ㄊㄧㄠˊ]整',

  // 數 (ㄕㄨˋ vs ㄕㄨˇ)
  數數看: '數[ㄕㄨˇ]數[ㄕㄨˇ]看[ㄎㄢˋ]',
  數一數: '數[ㄕㄨˇ]一數[ㄕㄨˇ]',
  再數一次: '再數[ㄕㄨˇ]一次',
  慢慢數一次: '慢慢數[ㄕㄨˇ]一次',
  慢慢數: '慢慢數[ㄕㄨˇ]',
  自己數: '自己數[ㄕㄨˇ]',
  數一次: '數[ㄕㄨˇ]一次',
  重複數: '重[ㄔㄨㄥˊ]複數[ㄕㄨˇ]',
  數拼貼: '數[ㄕㄨˇ]拼貼',
  數漏: '數[ㄕㄨˇ]漏',
  數過的: '數[ㄕㄨˇ]過的[˙ㄉㄜ]',
  數得好準: '數[ㄕㄨˇ]得[˙ㄉㄜ]好[ㄏㄠˇ]準',
  往後數: '往後數[ㄕㄨˇ]',
  接著數: '接著[˙ㄓㄜ]數[ㄕㄨˇ]',
  重數: '重[ㄔㄨㄥˊ]數[ㄕㄨˇ]',
  數完: '數[ㄕㄨˇ]完',
  數錯: '數[ㄕㄨˇ]錯',
  數出: '數[ㄕㄨˇ]出',
  數數: '數[ㄕㄨˇ]數[ㄕㄨˇ]',
  漏數: '漏數[ㄕㄨˇ]',
  倒數: '倒[ㄉㄠˋ]數[ㄕㄨˇ]',
  總數: '總數[ㄕㄨˋ]',
  兩數: '兩數[ㄕㄨˋ]',
  數量: '數[ㄕㄨˋ]量',
  數學: '數[ㄕㄨˋ]學',
  數字: '數[ㄕㄨˋ]字',
  點數: '點數[ㄕㄨˇ]',
  次數: '次數[ㄕㄨˋ]',

  // 還 (ㄏㄞˊ vs ㄏㄨㄢˊ)
  還剩: '還[ㄏㄞˊ]剩',
  還差: '還[ㄏㄞˊ]差[ㄔㄚ]',
  還在: '還[ㄏㄞˊ]在',
  還沒: '還[ㄏㄞˊ]沒',
  還有: '還[ㄏㄞˊ]有',
  還是: '還[ㄏㄞˊ]是',
  退還: '退還[ㄏㄨㄢˊ]',
  還給: '還[ㄏㄨㄢˊ]給',

  // 空 (ㄎㄨㄥ vs ㄎㄨㄥˋ)
  空著: '空[ㄎㄨㄥˋ]著[˙ㄓㄜ]',
  空格: '空[ㄎㄨㄥˋ]格',
  空位: '空[ㄎㄨㄥˋ]位',
  空巢: '空[ㄎㄨㄥ]巢',
  清空: '清空[ㄎㄨㄥ]',

  // 著 (˙ㄓㄜ vs ㄓㄨˋ / ㄓㄠˊ)
  指著: '指著[˙ㄓㄜ]',
  看著: '看著[˙ㄓㄜ]',
  放著: '放著[˙ㄓㄜ]',
  帶著: '帶著[˙ㄓㄜ]',
  跟著: '跟著[˙ㄓㄜ]',
  接著: '接著[˙ㄓㄜ]',
  躺著: '躺著[˙ㄓㄜ]',
  立著: '立著[˙ㄓㄜ]',
  站著: '站著[˙ㄓㄜ]',
  試著: '試著[˙ㄓㄜ]',
  斜著: '斜[ㄒㄧㄝˊ]著[˙ㄓㄜ]',
  著急: '著[ㄓㄠˊ]急',
  睡著: '睡著[ㄓㄠˊ]',

  // 了 (˙ㄌㄜ vs ㄌㄧㄠˇ)
  出來了: '出來了[˙ㄌㄜ]',
  說錯了: '說錯了[˙ㄌㄜ]',
  答對了: '答對了[˙ㄌㄜ]',
  排好了: '排好了[˙ㄌㄜ]',
  撥好了: '撥好了[˙ㄌㄜ]',
  變多了: '變多了[˙ㄌㄜ]',
  變少了: '變少[ㄕㄠˇ]了[˙ㄌㄜ]',
  開走了: '開走了[˙ㄌㄜ]',
  買了: '買了[˙ㄌㄜ]',
  生了: '生了[˙ㄌㄜ]',
  滿了: '滿了[˙ㄌㄜ]',
  補了: '補了[˙ㄌㄜ]',
  超過: '超過',
  過了: '過了[˙ㄌㄜ]',
  到了: '到了[˙ㄌㄜ]',
  好了: '好了[˙ㄌㄜ]',
  錯了: '錯了[˙ㄌㄜ]',
  走了: '走了[˙ㄌㄜ]',
  了解: '了[ㄌㄧㄠˇ]解',
  了不起: '了[ㄌㄧㄠˇ]不起',

  // 的 / 地 / 得
  慢慢地: '慢慢地[˙ㄉㄜ]',
  輕輕地: '輕輕地[˙ㄉㄜ]',
  開心地: '開心地[˙ㄉㄜ]',
  仔細地: '仔細地[˙ㄉㄜ]',
  土地: '土地[ㄉㄧˋ]',
  地方: '地[ㄉㄧˋ]方',
  覺得: '覺[ㄐㄩㄝˊ]得[˙ㄉㄜ]',
  記得: '記得[˙ㄉㄜ]',
  看得懂: '看[ㄎㄢˋ]得[˙ㄉㄜ]懂',
  走得快: '走得[˙ㄉㄜ]快',
  疊得穩: '疊得[˙ㄉㄜ]穩',
  算得好準: '算得[˙ㄉㄜ]好[ㄏㄠˇ]準',
  說得對: '說得[˙ㄉㄜ]對',
  排得完全: '排得[˙ㄉㄜ]完全',
  獲得: '獲得[ㄉㄜˊ]',
  得到: '得[ㄉㄜˊ]到',
  得分: '得[ㄉㄜˊ]分[ㄈㄣ]',
  的確: '的[ㄉㄧˊ]確',
  目的: '目的[ㄉㄧˋ]',

  // 發 (ㄈㄚ)
  準點發車: '準點發[ㄈㄚ]車',
  發車: '發[ㄈㄚ]車',
  出發: '出發[ㄈㄚ]',
  發生: '發[ㄈㄚ]生',
  發光: '發[ㄈㄚ]光',
  發現: '發[ㄈㄚ]現',

  // 重 (ㄓㄨㄥˋ vs ㄔㄨㄥˊ)
  重放: '重[ㄔㄨㄥˊ]放',
  重排: '重[ㄔㄨㄥˊ]排',
  重新: '重[ㄔㄨㄥˊ]新',
  重來: '重[ㄔㄨㄥˊ]來',
  重疊: '重[ㄔㄨㄥˊ]疊',
  重複: '重[ㄔㄨㄥˊ]複',
  重要: '重[ㄓㄨㄥˋ]要',

  // 覺 (ㄐㄩㄝˊ vs ㄐㄧㄠˋ)
  睡覺: '睡覺[ㄐㄧㄠˋ]',
  午覺: '午覺[ㄐㄧㄠˋ]',
  感覺: '感覺[ㄐㄩㄝˊ]',

  // 為 (ㄨㄟˊ vs ㄨㄟˋ)
  為什麼: '為[ㄨㄟˋ]什麼',
  因為: '因為[ㄨㄟˋ]',
  成為: '成為[ㄨㄟˊ]',

  // 行 (ㄒㄧㄥˊ vs ㄏㄤˊ)
  銀行: '銀行[ㄏㄤˊ]',
  不行: '不行[ㄒㄧㄥˊ]',
  行走: '行[ㄒㄧㄥˊ]走',
  飛行: '飛行[ㄒㄧㄥˊ]',
  進行: '進行[ㄒㄧㄥˊ]',

  // 好 (ㄏㄠˇ vs ㄏㄠˋ)
  好奇: '好[ㄏㄠˋ]奇',
  撥好: '撥好[ㄏㄠˇ]',
  排好: '排好[ㄏㄠˇ]',
  記好: '記好[ㄏㄠˇ]',
  剛好: '剛好[ㄏㄠˇ]',
  好棒: '好[ㄏㄠˇ]棒',
  好好: '好[ㄏㄠˇ]好[ㄏㄠˇ]',
  很好: '很好[ㄏㄠˇ]',

  // 分 (ㄈㄣ vs ㄈㄣˋ)
  照形狀分: '照形狀分[ㄈㄣ]',
  照顏色分: '照顏色分[ㄈㄣ]',
  照大小分: '照大小分[ㄈㄣ]',
  分類: '分[ㄈㄣ]類',
  分堆: '分[ㄈㄣ]堆',
  計分板: '計分[ㄈㄣ]板',
  計分台: '計分[ㄈㄣ]台',
  多幾分: '多幾分[ㄈㄣ]',
  少幾分: '少[ㄕㄠˇ]幾分[ㄈㄣ]',
  幾分: '幾分[ㄈㄣ]',
  分針: '分[ㄈㄣ]針',
  分鐘: '分[ㄈㄣ]鐘',
  分辨: '分[ㄈㄣ]辨',
  分開: '分[ㄈㄣ]開',
  部分: '部分[ㄈㄣˋ]',

  // 少 (ㄕㄠˇ vs ㄕㄠˋ)
  多多少: '多多少[ㄕㄠˇ]',
  少多少: '少[ㄕㄠˇ]多少[ㄕㄠˇ]',
  少幾顆: '少[ㄕㄠˇ]幾顆',
  少幾台: '少[ㄕㄠˇ]幾台',
  少幾: '少[ㄕㄠˇ]幾',
  變少: '變少[ㄕㄠˇ]',

  // 看 (ㄎㄢˋ vs ㄎㄢ)
  看看: '看[ㄎㄢˋ]看[ㄎㄢˋ]',
  看到: '看[ㄎㄢˋ]到',
  看見: '看[ㄎㄢˋ]見',
  看錯: '看[ㄎㄢˋ]錯',
  看反: '看[ㄎㄢˋ]反',
  看成: '看[ㄎㄢˋ]成',
  看圖: '看[ㄎㄢˋ]圖',
  看懂: '看[ㄎㄢˋ]懂',
  看繪本: '看[ㄎㄢˋ]繪本',
  看時鐘: '看[ㄎㄢˋ]時鐘',
  看鐘面: '看[ㄎㄢˋ]鐘面',
  看守: '看[ㄎㄢ]守',

  // 教 (ㄐㄧㄠˋ vs ㄐㄧㄠ)
  教室: '教[ㄐㄧㄠˋ]室',
  教具: '教[ㄐㄧㄠˋ]具',
  教書: '教[ㄐㄧㄠ]書',
  教會: '教[ㄐㄧㄠ]會',
  教星狐: '教[ㄐㄧㄠ]星狐',
  教小撇步: '教[ㄐㄧㄠ]小撇步',
  教爸媽: '教[ㄐㄧㄠ]爸媽',
  教他: '教[ㄐㄧㄠ]他',
  已教: '已教[ㄐㄧㄠ]',
  去教: '去教[ㄐㄧㄠ]',
  挑一題: '挑[ㄊㄧㄠ]一題',
  再挑一次: '再挑[ㄊㄧㄠ]一次',

  // 倒 (ㄉㄠˋ vs ㄉㄠˇ)
  倒立: '倒[ㄉㄠˋ]立',
  倒退: '倒[ㄉㄠˋ]退',
  騙倒: '騙倒[ㄉㄠˇ]',
  跌倒: '跌倒[ㄉㄠˇ]',

  // 轉 & 旋 (ㄓㄨㄢˇ vs ㄓㄨㄢˋ; ㄒㄩㄢˊ vs ㄒㄩㄢˋ)
  旋轉: '旋[ㄒㄩㄢˊ]轉[ㄓㄨㄢˇ]',
  旋風: '旋[ㄒㄩㄢˋ]風',
  轉個方向: '轉[ㄓㄨㄢˇ]個方向',
  轉動: '轉[ㄓㄨㄢˇ]動',
  轉身: '轉[ㄓㄨㄢˇ]身',
  轉正: '轉[ㄓㄨㄢˇ]正',
  轉斜: '轉[ㄓㄨㄢˇ]斜[ㄒㄧㄝˊ]',
  轉回: '轉[ㄓㄨㄢˇ]回',
  轉圈: '轉[ㄓㄨㄢˋ]圈',

  // 角 / 朝 / 泥
  三角形: '三角[ㄐㄧㄠˇ]形',
  三角屋頂: '三角[ㄐㄧㄠˇ]屋頂',
  三角精靈: '三角[ㄐㄧㄠˇ]精靈',
  朝上: '朝[ㄔㄠˊ]上',
  印泥: '印泥[ㄋㄧˊ]',

  // 差 & 相 (ㄔㄚ vs ㄔㄞ; ㄒㄧㄤ vs ㄒㄧㄤˋ)
  相差: '相[ㄒㄧㄤ]差[ㄔㄚ]',
  差幾: '差[ㄔㄚ]幾',
  差不多: '差[ㄔㄚ]不多',
  差別: '差[ㄔㄚ]別',
  出差: '出差[ㄔㄞ]',

  // 縫 / 冠 / 合 / 應 / 種 / 霸 / 樂 / 挑 / 答
  應用: '應[ㄧㄥˋ]用',
  應該: '應[ㄧㄥ]該',
  縫線: '縫[ㄈㄥˊ]線',
  雙冠王: '雙冠[ㄍㄨㄢˋ]王',
  合起來: '合[ㄏㄜˊ]起來',
  合在一起: '合[ㄏㄜˊ]在一起',
  兩種: '兩種[ㄓㄨㄥˇ]',
  霸王龍: '霸[ㄅㄚˋ]王龍',
  音樂: '音樂[ㄩㄝˋ]',
  樂園: '樂[ㄌㄜˋ]園',
  快樂: '快樂[ㄌㄜˋ]',
  挑戰: '挑[ㄊㄧㄠˇ]戰',
  挑出: '挑[ㄊㄧㄠ]出',
  挑積木: '挑[ㄊㄧㄠ]積木',
  挑選: '挑[ㄊㄧㄠ]選',
  答應: '答[ㄉㄚ]應',
  回答: '回答[ㄉㄚˊ]',

  // Visual Atlas (U6-U9) phrases
  裝得滿滿的: '裝得[˙ㄉㄜ]滿滿的[˙ㄉㄜ]',
  裝得: '裝得[˙ㄉㄜ]',
  找找看: '找找看[ㄎㄢˋ]',
  看幾點: '看[ㄎㄢˋ]幾[ㄐㄧˇ]點',
  看短針: '看[ㄎㄢˋ]短針',
  看它: '看[ㄎㄢˋ]它',
  留著: '留著[˙ㄓㄜ]',
  比多少: '比[ㄅㄧˇ]多少[ㄕㄠˇ]',
  多少: '多少[ㄕㄠˇ]',
  多幾顆: '多幾[ㄐㄧˇ]顆',
  幾點: '幾[ㄐㄧˇ]點',
  中間: '中[ㄓㄨㄥ]間[ㄐㄧㄢ]',
  好朋友: '好[ㄏㄠˇ]朋友',
  蓋印: '蓋[ㄍㄞˋ]印',
  空空的: '空[ㄎㄨㄥ]空[ㄎㄨㄥ]的[˙ㄉㄜ]',
  貼對了: '貼對了[˙ㄌㄜ]',
  記好了: '記好[ㄏㄠˇ]了[˙ㄌㄜ]',

  // StarFox Feynman Lab (U6-U9) phrases
  數看看: '數[ㄕㄨˇ]看[ㄎㄢˋ]看[ㄎㄢˋ]',
  前面的數: '前面的[˙ㄉㄜ]數[ㄕㄨˋ]',
  大的數: '大的[˙ㄉㄜ]數[ㄕㄨˋ]',
  哪個數: '哪個數[ㄕㄨˋ]',
  靠近: '靠近',
  算式: '算式',
  一定: '一[ㄧ]定',
  一樣: '一[ㄧ]樣',
  豎耳: '豎耳',
  分清楚: '分[ㄈㄣ]清楚',
  看清楚: '看[ㄎㄢˋ]清楚',
  看後面: '看[ㄎㄢˋ]後面',
  看底面: '看[ㄎㄢˋ]底面',
  看紅藍球: '看[ㄎㄢˋ]紅藍球',
  看什麼: '看[ㄎㄢˋ]什麼',
  看哪根: '看[ㄎㄢˋ]哪根',
  看該: '看[ㄎㄢˋ]該',
  順著: '順著[˙ㄓㄜ]',
  搞錯了: '搞錯了[˙ㄌㄜ]',
  抓對了: '抓對了[˙ㄌㄜ]',
  爸媽了: '爸媽了[˙ㄌㄜ]',
  形狀了: '形狀了[˙ㄌㄜ]',
  斜斜放: '斜[ㄒㄧㄝˊ]斜[ㄒㄧㄝˊ]放',
  原本的: '原本的[˙ㄉㄜ]',
  平平的: '平平的[˙ㄉㄜ]',
  多出的: '多出的[˙ㄉㄜ]',
  別的: '別的[˙ㄉㄜ]',

  // Mandarin 1A Lesson 1 《一起走》 conjunction 和 (ㄏㄢˋ, U+E01E1) & lesson phrases
  左邊和右邊: '左邊和[ㄏㄢˋ]右邊',
  你和我: '你和[ㄏㄢˋ]我',
  我和你: '我和[ㄏㄢˋ]你',
  和我: '和[ㄏㄢˋ]我',
  和左: '和[ㄏㄢˋ]左',
  和右: '和[ㄏㄢˋ]右',
  和前: '和[ㄏㄢˋ]前',
  藏著: '藏著[˙ㄓㄜ]',
  牽著: '牽著[˙ㄓㄜ]',
  走著: '走著[˙ㄓㄜ]',
  穿好: '穿好[ㄏㄠˇ]',
  太棒了: '太棒了[˙ㄌㄜ]',
  終點了: '終點了[˙ㄌㄜ]',
  看左邊: '看[ㄎㄢˋ]左邊',
  看右邊: '看[ㄎㄢˋ]右邊',
  哪一邊: '哪[ㄋㄚˇ]一邊',
  哪一個字: '哪[ㄋㄚˇ]一個字',
  哪個字: '哪[ㄋㄚˇ]個字',
  哪隻手: '哪[ㄋㄚˇ]隻手',
  哪張字卡: '哪[ㄋㄚˇ]張字卡',
  排得完全正確: '排得[˙ㄉㄜ]完全正確',
  念得好: '念得[˙ㄉㄜ]好[ㄏㄠˇ]',
  聲母和聲調: '聲母和[ㄏㄢˋ]聲調',
  和最後: '和[ㄏㄢˋ]最後',

  // Mandarin 1A Lesson 2 《大風吹》 phrases
  乘著: '乘著[˙ㄓㄜ]',
  空中: '空[ㄎㄨㄥ]中[ㄓㄨㄥ]',
  草地上: '草地[ㄉㄧˋ]上',
  草地: '草地[ㄉㄧˋ]',
  下課了: '下課了[˙ㄌㄜ]',
  不動了: '不[ㄅㄨˋ]動了[˙ㄌㄜ]',
  不停的: '不[ㄅㄨˋ]停的[˙ㄉㄜ]',
  開心的: '開心的[˙ㄉㄜ]',
  涼涼的: '涼涼的[˙ㄉㄜ]',
  一起來: '一[ㄧ]起來',
  站好: '站好[ㄏㄠˇ]',
  氣流線和飛舞: '氣流線和[ㄏㄢˋ]飛舞',
  自己和好朋友: '自己和[ㄏㄢˋ]好[ㄏㄠˇ]朋友',
  動作和句號: '動作和[ㄏㄢˋ]句號[ㄏㄠˋ]',
  題目和精靈: '題目和[ㄏㄢˋ]精靈',
  看得: '看[ㄎㄢˋ]得[˙ㄉㄜ]',
  本調: '本調[ㄉㄧㄠˋ]',
  聲調: '聲調[ㄉㄧㄠˋ]',
};

const SORTED_PHRASES = Object.keys(PHRASE_POLYPHONE_RULES).sort((a, b) => b.length - a.length);

/** Normalize neutral tone dot so both `ㄓㄜ˙` and `˙ㄓㄜ` resolve identically. */
export function normalizeBopomofo(reading: string): string {
  const trimmed = reading.trim();
  if (trimmed.endsWith('˙')) {
    return `˙${trimmed.slice(0, -1)}`;
  }
  return trimmed;
}

/**
 * Resolve a single Hanzi + target Bopomofo reading to its bpmfvs IVS sequence.
 * Returns plain base char when reading is index 0 (font default).
 */
export function resolveCharWithReading(char: string, reading: string): string {
  const list = POLYPHONE_READINGS[char];
  if (!list) return char;
  const normalized = normalizeBopomofo(reading);
  const idx = list.indexOf(normalized);
  if (idx <= 0) {
    // Index 0 is the built-in default Zhuyin glyph in BpmfGenSenRounded-M.
    return char;
  }
  return char + String.fromCodePoint(0xE01E0 + idx);
}

const EXPLICIT_TOKEN_RE = /(.)\[([^\]]+)\]/gu;

/**
 * Convert plain Chinese text (with optional explicit `字[注音]` annotations)
 * into BpmfGenSenRounded-M IVS text ready for rendering.
 */
export function convertToZhuyinIvs(input: string): string {
  // Step 1: Split around existing explicit `字[注音]` annotations so they are never overwritten
  const segments: Array<{ raw: string; explicit: boolean }> = [];
  let cursor = 0;
  for (const match of input.matchAll(EXPLICIT_TOKEN_RE)) {
    const start = match.index ?? 0;
    if (start > cursor) {
      segments.push({ raw: input.slice(cursor, start), explicit: false });
    }
    segments.push({ raw: match[0], explicit: true });
    cursor = start + match[0].length;
  }
  if (cursor < input.length) {
    segments.push({ raw: input.slice(cursor), explicit: false });
  }

  // Step 2: Apply longest-match phrase rules to non-explicit text
  const annotated = segments
    .map((seg) => {
      if (seg.explicit) return seg.raw;
      let out = '';
      let i = 0;
      const text = seg.raw;
      while (i < text.length) {
        let matched = false;
        for (const phrase of SORTED_PHRASES) {
          if (text.startsWith(phrase, i)) {
            out += PHRASE_POLYPHONE_RULES[phrase];
            i += phrase.length;
            matched = true;
            break;
          }
        }
        if (!matched) {
          out += text[i];
          i += 1;
        }
      }
      return out;
    })
    .join('');

  // Step 3: Replace all `字[注音]` tokens with exact bpmfvs IVS characters
  return annotated.replace(EXPLICIT_TOKEN_RE, (_full, char: string, reading: string) =>
    resolveCharWithReading(char, reading),
  );
}

/** Strip explicit `[注音]` brackets and IVS variation selectors for character counting & testing. */
export function stripZhuyinAnnotations(input: string): string {
  return input
    .replace(EXPLICIT_TOKEN_RE, '$1')
    .replace(/[\u{E01E0}-\u{E01EF}]/gu, '');
}

/** Count Chinese Hanzi characters in a prompt (excluding digits, spaces, punctuation, brackets). */
export function countChineseChars(input: string): number {
  const plain = stripZhuyinAnnotations(input);
  const matches = plain.match(/[\u4E00-\u9FFF]/g);
  return matches ? matches.length : 0;
}
