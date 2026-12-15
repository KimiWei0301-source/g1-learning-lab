# 小一互動學習樂園（`g1-learning-lab`）

面向台灣國小一年級的跨領域互動學習網頁應用（React + Vite + TypeScript + Tailwind CSS），純前端零後端、零登入、支援 GitHub Pages 靜態部署。

## 核心設計原則
詳見 [design_principles.md](./design_principles.md) 與首發單元規格書 [unit09_clock.md](./unit09_clock.md)：
- **100% 台灣教育部標準右側直式注音**：內嵌 `BpmfIansui`（注音芫荽體，SIL OFL 1.1）`.woff2` 子集（保留 `cmap` format 14 IVS 破音表），搭配 `<ZhuyinText />` 自動／顯式破音字轉換；嚴禁使用 HTML `<ruby>` 取代。
- **嚴格零語音朗讀**：全站零 `speechSynthesis`，鼓勵小一生自主看注音拼讀審題。
- **《家長小筆記》無注音隔離**：抽屜介面獨立切回無注音標準黑體，提供徽章紀錄、迷思試錯分析、親子陪聊句與一鍵清除紀錄（本機鍵 `g1_learning_lab_progress_v1`）。
- **雙解析度單屏零捲動與大觸控**：針對 iPad 橫向（`1024×768`）與桌機（`1440×900`）最佳化，所有互動元件皆 `>= 56×56px`，採純單指點擊操作。

## 首發單元
- **南一版國小數學一上 第 9 單元《讀鐘錶》── 準點火車小站長**（`math-1a-unit09-clock`）
  - 第 1 關【鐘面小技師】：長短針辨認與整點報讀
  - 第 2 關【火車準點發車】：親手撥動整點與半點
  - 第 3 關【半點大魔王破關】：專治半點看錯迷思（`12:30` / `6:30` 邊界強化＋琥珀區間引導）
  - 第 4 關【一日班表小站長】：結合天色認識上午／中午／下午／晚上
  - 第 5 關【小站長思維挑戰室】：低年級三大共用桌遊（`TwoQuestionGuessGame`、`SillyAssistantCourtGame`、`ThreeStepOrderGame`）

## 開發與驗收指令
```bash
npm install          # 安裝相依套件
npm run dev          # 本地開發伺服器
npm test             # 執行引擎 100 輪壓力測試、全 5 關互動流程與合規守門測試
npm run build        # TypeScript 型別檢查與 Vite 生產建置
npm run verify:layout # Playwright 1024x768 & 1440x900 雙解析度單屏零捲動與截圖驗收
```

## 可選環境變數
- `VITE_G4_LAB_URL`：可選填小四數學實驗站連結，設定時於首頁頂部顯示低調「切換小四站」外連，未設定時隱藏。
- `VITE_BASE_PATH`：靜態部署子路徑，預設為 `/g1-learning-lab/`。