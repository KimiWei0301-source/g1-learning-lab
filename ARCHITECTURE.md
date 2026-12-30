# `g1-learning-lab` 系統架構導覽圖（Architecture Guide）

> 本文件為 `g1-learning-lab`（國小一～三年級注音護眼互動學習網站）的單一架構真理來源，供日後開發 `g1s2`（一下）至 `g3s2`（三下）新學期與新單元的 Antigravity Remote Agents 快速接軌使用。設計細節請同步參照 [`design_principles.md`](./design_principles.md)。

## 1. 平台定位與國小六年雙站分工

* **技術棧**：純前端 `React 19 + Vite 6 + TypeScript (strict) + Tailwind CSS v4 + vite-plugin-pwa (Workbox) + fflate`，無後端資料庫、無帳號登入，透過 GitHub Actions（`.github/workflows/deploy.yml`）部署至 GitHub Pages，支援 iPadOS / iOS / Android / 桌機離線原生 PWA 啟動。
* **雙站分工**：
  * **`g1-learning-lab`（本站）**：專責 **國小一～三年級注音護眼階段（`g1s1`–`g3s2`，共 6 學期槽）**，內建 `BpmfGenSenRounded-M` 全注音字型、IVS 破音鎖定與 `bopomofoPolicy: 'always' | 'toggleable'`（一上／一下全程注音，小二起預留注音開關），跨裝置同步碼採 **`G1SYNC1`** 前綴。
  * **`g4-math-lab`（姊妹站）**：專責 **國小四～六年級無注音閱讀階段（`g4s1`–`g6s2`）**，與本站完全獨立部署與儲存（跨站同步碼 `G4SYNC1` 於匯入時友善攔截）。

## 2. 四大閉環學習引擎與專案模組地圖

目前 `g1s1`（一年級上學期）已完整落地**數國雙科四大支柱閉環**，所有題庫與出題邏輯皆嚴格維持「純 TypeScript（零 React 匯入）」與 UI 分離：

| 支柱／層級 | 主要路徑 | 現有規模（`g1s1` 基線） | 核心共識與不可破壞機制 |
| :--- | :--- | :--- | :--- |
| **多學期可插拔核心** | `src/semesters/`（`types.ts`, `registry.ts`, `semesterStorage.ts`, `packs/` 含 `g1s1Pack.ts` / `g1s2Pack.ts` / `g2g3RoadmapPacks.ts`）＋ `src/components/semesters/SemesterPickerModal.tsx` | `g1s1` 啟用、`g1s2` 就緒槽、`g2s1`–`g3s2` 藍圖 | `src/pages/HomePage.tsx` 頂部 `<header>` 內嵌 `h-[56px]` 學期膠囊（`1024×768` `<header>` 嚴格 `<= 64.5px`、`0px` 垂直增高） |
| **1. 主線學習館** | `src/units/` 數學 U6–U9＋★深度思考館 與國語 L1–L7 引擎與元件；共用 `src/components/thinking/`（`TwoQuestionGuessGame.tsx`、`SillyAssistantCourtGame.tsx`、`ThreeStepOrderGame.tsx`）與 `src/components/shared/ConfirmAnswerBar.tsx` | 12 館／60 徽章（南一數 U6–U9＋★深度思考館 25 枚＋翰林國 L1–L7 77 官方生字 35 枚） | 全線接入 `src/utils/recentQuestionPool.ts` 防膩冷卻（L4–L7 第 3 關採雙層冷卻）；數學 U6–U9 導入 16 大軟性換皮池；**PR #9 鐵律**：`TwoQuestionGuessGame` 絕不自動淘汰／變暗卡片、禁用「亮著的」；全站選擇題採 `ConfirmAnswerBar` 先預選再確認 |
| **2. 考前 3 分鐘圖像記憶圖鑑** | `src/components/atlas/`（數）＋ `src/components/mandarinAtlas/`（國） | 數 4 張 16 槽 ＋ 國 4 張 16 槽（共 8 張 32 槽純向量 SVG） | `viewBox="0 0 800 420"`、防原序洗牌；**拼圖模式未解鎖槽位隱藏答案標籤（國語圖鑑嚴格 0 個 SVG `<text>` 防破梗）** |
| **3. 星狐小老師費曼特訓室** | `src/components/feynman/`（數）＋ `src/components/mandarinFeynman/`（國） | 數 8 題 ＋ 國 8 題（共 16 題三步費曼＋15 秒親子口說任務） | 共用 `src/components/feynman/StarFoxMascotSvg.tsx`（`confused` / `thinking` / `celebrate`）；Step 1–2 接入 `ConfirmAnswerBar` 先預選再確認（答對無縫進下一步）；國語頁首採分類名防破梗 |
| **4. 🏆 期末綜合模擬考＋弱點診斷** | `src/components/mockExam/`（`mockExamEngine.ts`, `mathMockBank.ts`, `mandarinMockBank.ts`, `mockExamStorage.ts`, `MockExamStage.tsx`, `MockExamDiagnosisCard.tsx`, `MockExamMiniVisual.tsx`） | 數 24 題池 ＋ 國 28 題池（共 52 題，每次 2+2+2+2 抽 8 題） | **嚴格不跨科**；考中隱藏單元標籤＋溫和正計時（零紅倒數）；連考 3 份 0 重疊；考後零紅叉 2 欄診斷卡＋同科費曼／圖鑑／主線三合一傳送門 |
| **家長工具與字型守門** | `src/components/parent/ParentNotesDrawer.tsx`、`src/components/parent/ParentSyncPanel.tsx`、`src/components/zhuyin/polyphoneDict.ts`、`src/components/zhuyin/ZhuyinText.tsx`（`AntiSpoilerZhuyinText`）、`public/fonts/BpmfGenSenRounded-M-Subset.woff2` | 全站 0 缺字、6,095 IVS、`ParentNotesDrawer` 三頁籤（數學／國語／跨裝置同步與離線） | 家長區一律 `.font-parent-plain`（無注音）；「一鍵清除紀錄」僅清除主線鍵（`clearProgress`）、絕不跨鍵清空；同步／復原後經由 `App.tsx` `handleReloadAllProgress` 即時刷新全站進度（`HomePage.tsx` 0 變動） |
| **PWA 離線原生化與跨裝置同步（`G1SYNC1`）** | `vite.config.ts`（`VitePWA`）、`index.html`、`public/icons/`（4 張純圖像星狐 PNG）、`src/utils/pwa.ts`、`src/utils/progressSync.ts` | Workbox 預快取含 1.10 MB 全注音字型（上限 4 MB）；`G1SYNC1.<CRC32-8>.<Base64URL>`（`fflate`） | Service Worker 僅於 `import.meta.env.PROD` 註冊；manifest 全採相對路徑相容 GitHub Pages；同步採動態 37 鍵白名單（排除 6 組 `recentPool`）、`G4SYNC1` 攔截、乾跑預覽、智慧聯集合併（預設）與 `sessionStorage` 單步復原 |

## 3. `localStorage` 命名空間與 43 鍵零碰撞鐵律

所有持久化鍵由 `src/semesters/semesterStorage.ts` 的 `resolveSemesterStorageKey(semesterId, slot)` 統一解析，嚴格隔離、異常時降級記憶體：

* **學期偏好鍵（第 8 鍵）**：`g1_learning_lab_active_semester_v1`（`schemaVersion: 1`，損毀／無效／`coming-soon` 一律安全回退 `'g1s1'`）。
* **`g1s1` 既有 7 鍵（100% byte-for-byte 零遷移永久保留，禁止改名或合併）**：
  1. `g1_learning_lab_progress_v1`（slot: `progress`，主線 60 徽章）
  2. `g1_learning_lab_visual_atlas_v1`（slot: `mathAtlas`，數學圖鑑 4 張）
  3. `g1_learning_lab_feynman_v1`（slot: `mathFeynman`，數學費曼 8 題）
  4. `g1_learning_lab_recent_pool_v1`（slot: `recentPool`，防膩冷卻抽題池）
  5. `g1_learning_lab_mandarin_visual_atlas_v1`（slot: `mandarinAtlas`，國語圖鑑 4 張）
  6. `g1_learning_lab_mandarin_feynman_v1`（slot: `mandarinFeynman`，國語費曼 8 題）
  7. `g1_learning_lab_mock_exam_v1`（slot: `mockExam`，數國雙科模擬考紀錄）
* **未來學期鍵（`g1s2`–`g3s2`）**：統一產生 `` `g1_learning_lab_${semesterId}_${slot}_v1` ``（6 學期 × 7 槽 ＋ 1 偏好鍵 ＝ **43 組鍵 0 碰撞**）。
* **跨裝置同步鍵治理（`src/utils/progressSync.ts`，0 新增 `localStorage` 鍵）**：
  * 由 `SEMESTER_PACKS` × 非 `recentPool` 6 槽 ＋ `ACTIVE_SEMESTER_STORAGE_KEY` 動態產生 **37 鍵白名單**；嚴格排除全部 **6 組 `recentPool` 鍵**（永不匯出、永不覆蓋、永不干擾）。
  * 單步復原快照僅存於 `sessionStorage['g1_learning_lab_sync_undo_v1']`，不佔用任何 `localStorage` 鍵。

## 4. 低中年級注音護眼、防誤觸確認與合規紅線（零放寬）

* **字體與版面**：全站兒童可見注音皆使用 `public/fonts/BpmfGenSenRounded-M-Subset.woff2`（**0 缺字、零 `U+E01E0`**）；`src/components/layout/PromptHeading.tsx`（`PromptHeading`）`34px`（`1024×768` `30–32px`）、兒童注音底線 `>= 22px`、墨黑 `#0F172A`、觸控熱區 `>= 56×56px`、題幹 `<= 30` 漢字、`1024×768` 與 `1440×900` **100% 單屏零捲動**（首頁底部 3 欄延伸條於 `1024×768` 維持 `56px` 零增高）。
* **全站選擇題防誤觸「先預選 ➔ 再確認答案」鐵律**：所有主線選擇題（數／國）、共用思維遊戲（`TwoQuestionGuessGame`、`SillyAssistantCourtGame`）與雙科費曼 Step 1–2 統一透過 `src/components/shared/ConfirmAnswerBar.tsx` 執行「`idle`（禁用確認鈕）➔ `selected`（靛藍預選框、`aria-pressed="true"`、`data-selected="true"`，不判對錯、不寫迷思、可改選）➔ 按 `data-testid="confirm-answer-button"`「確認答案」才判對錯；答錯亮溫和琥珀提示並鎖定同錯選項直到改選；答對原地切換 `next-question-button` 確保 `1024×768` 零增高」。既有情境提交鈕（`鳴笛發車！`、`小火車出發！`、`排好檢查！`、`ThreeStepOrderGame` 之 `開車檢查！` 等）保留既有文案與 `data-testid`。
* **破音字詞典治理**：`src/components/zhuyin/polyphoneDict.ts` **僅允許於尾端補鎖新增多字詞條**，禁止修改既有已鎖定規則；非字型收錄符號（如 `▾`）以獨立無襯線 `<span>` 加 `aria-hidden="true"` 呈現。
* **國語防破梗鐵律**：凡測驗讀音、部首、形近字之目標漢字，皆採「整句預解 IVS（如 `preResolveMandarinFeynmanIvs` / `preResolveMockExamIvs`）＋ `AntiSpoilerZhuyinText`（元件 prop 為 `plainChars`，題庫與 `PromptHeading` 以 `plainTargetChars` 傳入 ➔ `.font-parent-plain` 與 `[data-anti-spoiler="plain-hanzi"]`）」，且題幹與首錯提示嚴禁出現正解字。
* **硬性禁區（由 `src/__tests__/compliance.test.tsx` 自動守門）**：嚴禁 `speechSynthesis`（零 TTS）、`<ruby>`、SVG `<title>`、未用 `useId()` 隔離之 `<defs>`、巢狀 `<button>`、紅叉懲罰（統一溫和琥珀色引導）、紅色倒數計時、高年級超綱術語（如數學 `圓柱／角柱／直角／周長／面積`、國語 `動詞／副詞／名詞／形容詞／譬喻／擬人／複句／疊字`）。

## 5. 掛載新學期（如 `g1s2` 一下或 `g2s1`–`g3s2`）標準 5 步清單

1. **填寫學期包與版本設定**：於 `src/semesters/packs/g1s2Pack.ts`（或對應新學期包）宣告該學期各科出版社、單元清單、圖鑑／費曼／模擬考對應表，並保持 `src/semesters/packs/g1s1Pack.ts` 與 `g1s1` 全部生產碼 0 變動。
2. **建立純 TS 單元引擎與防膩抽題**：新增純 TS 單元引擎與題庫，接入 `pickWithCooldown`（`src/utils/recentQuestionPool.ts`，命名空間加上學期前綴如 `g1s2:...`），遵循 108 課綱對應階段邊界與防破梗規範。
3. **擴充延伸館與家長小筆記**：依學期包掛載該學期的圖像記憶圖鑑、星狐費曼特訓室、不跨科期末模擬考與《家長小筆記》分學期摘要（資料透過 `resolveSemesterStorageKey(semesterId, slot)` 寫入獨立鍵，並自動納入 `G1SYNC1` 37 鍵白名單）。
4. **字型與破音字前置實測**：對所有新增可見漢字實測 `public/fonts/BpmfGenSenRounded-M-Subset.woff2`（若缺字才以 `scripts/build-zhuyin-font.py` 重編子集），並於 `src/components/zhuyin/polyphoneDict.ts` 尾端補鎖新增多字破音詞條。
5. **啟用學期並通過四道品質門禁**：將目標學期包 `status` 切為 `'active'`，確認以下四道門禁全綠後再開 PR：
   * `npm test`（目前基線：**38 測試檔 / 194 測試全綠**，含 `compliance.test.tsx`、`confirmAnswerGate.test.tsx`、`semesterPack.test.tsx`、`progressSync.test.ts` 與 `ParentSyncPanel.test.tsx`）
   * `npm run build`（`tsc -b && vite build` 0 錯誤、0 Rollup circular chunk warning，且 `dist/sw.js` 預快取清單包含 `fonts/BpmfGenSenRounded-M-Subset.woff2` 與 `icons/*.png`）
   * `npm run verify:layout`（`scripts/verify-layout.mjs`，目前基線：**408 / 408 項（204 畫面 × 2 解析度，含 392 基準＋14 幀防誤觸四態＋2 幀家長跨裝置同步頁籤）雙解析度全綠**，涵蓋 `1024×768` 與 `1440×900`）
   * **雙解析度截圖目視驗收**：無捲動、無重疊、無孤字折行、無破梗。
