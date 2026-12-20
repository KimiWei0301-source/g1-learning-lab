# 小一互動學習樂園（`g1-learning-lab`）

面向台灣國小一年級的跨領域互動學習網頁應用（React + Vite + TypeScript + Tailwind CSS），純前端零後端、零登入、支援 GitHub Pages 靜態部署。

## 核心設計原則
詳見 [design_principles.md](./design_principles.md)：
- **100% 台灣教育部標準右側直式注音＋護眼超大字級**：內嵌 `BpmfGenSenRounded-M`（源泉注音圓體 Medium，SIL OFL 1.1）`.woff2` 子集（保留 `cmap` format 14 IVS 破音表），搭配 `<ZhuyinText />` 自動／顯式破音字轉換；核心題幹採 `34px`（`1024×768` 長句最低 `30px`）、選項與提示 `26px–30px`、全站兒童區注音底線 `>= 22px`，嚴禁使用 HTML `<ruby>` 取代。
- **嚴格零語音朗讀**：全站零 `speechSynthesis`，鼓勵小一生自主看注音拼讀審題。
- **《家長小筆記》無注音隔離**：抽屜介面獨立切回無注音標準黑體，支援自動對焦與切換各單元徽章進度、迷思試錯分析、親子陪聊句與一鍵清除紀錄（本機鍵 `g1_learning_lab_progress_v1`）。
- **雙解析度單屏零捲動與大觸控**：針對 iPad 橫向（`1024×768`）與桌機（`1440×900`）最佳化，所有互動元件皆 `>= 56×56px`，採純單指點擊操作。

## 已開放主線單元（`2×2` 四館滿編，全站徽章 `0 ∕ 20`）
1. **南一版國小數學一上 第 6 單元《加一加》── 恐龍蛋孵化十格陣**（`math-1a-unit06-addition`）
   - 第 1–5 關涵蓋 `DinoEggTenFrame` 雙色恐龍蛋十格陣合併／添加／加 0、交換秘密＆滿巢湊十及思維挑戰室。
2. **南一版國小數學一上 第 7 單元《認識形狀》── 能量精靈形狀道館**（`math-1a-unit07-shapes`）
   - 第 1 關【積木滾滾試車場】：`ShapeRampAndStackLab` 斜坡試滾＋疊疊樂辨認生活立體積木特徵
   - 第 2 關【形狀蓋印道館】：立體積木平平底面壓印出四大平面圖形（正方形、長方形、三角形、圓形）
   - 第 3 關【旋轉變身認形大師】：45°／135°／180°／90° 抗旋轉辨識與轉正引導動畫
   - 第 4 關【精靈拼貼＆雙標準分類】：拼貼點選星點記號計數（`S-1-2`）與照形狀／照顏色雙標準分堆（`D-1-1`）
   - 第 5 關【能量精靈思維挑戰室】：直接複用低年級三大共用桌遊元件（`TwoQuestionGuessGame`、`SillyAssistantCourtGame`、`ThreeStepOrderGame`）
3. **南一版國小數學一上 第 8 單元《減一減與加減應用》── 棒球 × F1 極速對決場**（`math-1a-unit08-subtraction`）
   - 第 1–5 關涵蓋 `F1PitTakeAwayBoard` 拿走型減法、`BaseballCompareBoard` 一對一對齊比較、神奇的 0 與減法算式、加減大裁判及思維挑戰室。
4. **南一版國小數學一上 第 9 單元《讀鐘錶》── 準點火車小站長**（`math-1a-unit09-clock`）
   - 第 1–5 關涵蓋長短針辨認、整點與半點撥動／報讀、一日作息時段與火車思維挑戰室。

## 開發與驗收指令
```bash
npm install          # 安裝相依套件
npm run dev          # 本地開發伺服器
npm test             # 執行 U6–U9 引擎壓力測試、全關卡流程與 20 關合規守門測試
npm run build        # TypeScript 型別檢查與 Vite 生產建置
npm run verify:layout # Playwright 1024x768 & 1440x900 雙解析度單屏零捲動與截圖驗收
```

## 可選環境變數
- `VITE_G4_LAB_URL`：可選填小四數學實驗站連結，設定時於首頁頂部顯示低調「切換小四站」外連，未設定時隱藏。
- `VITE_BASE_PATH`：靜態部署子路徑，預設為 `/g1-learning-lab/`。