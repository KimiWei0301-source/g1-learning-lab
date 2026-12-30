import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  applySyncImport,
  exportProgressBackupJson,
  exportProgressSyncCode,
  getLocalProgressSummary,
  hasSyncUndoSnapshot,
  previewSyncImport,
  undoLastSyncImport,
  type PreviewSyncResult,
  type SyncDelta,
  type SyncImportMode,
  type SyncSummary,
} from '../../utils/progressSync';
import {
  detectOfflineCacheStatus,
  isStandalonePwa,
  type OfflineCacheStatus,
} from '../../utils/pwa';
import { TouchButton } from '../layout/TouchButton';

export interface ParentSyncPanelProps {
  onProgressSynced?: () => void;
}

function formatExportedAt(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) {
    return iso;
  }
  const pad2 = (n: number) => String(n).padStart(2, '0');
  return `${dt.getFullYear()}/${pad2(dt.getMonth() + 1)}/${pad2(dt.getDate())} ${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`;
}

function formatDeltaBadge(val: number): string {
  if (val > 0) return `+${val}`;
  if (val < 0) return `${val}`;
  return '不變';
}

function buildMergeDeltaSentence(delta: SyncDelta): string {
  const parts: string[] = [];
  if (delta.badges > 0) parts.push(`+${delta.badges} 枚徽章`);
  if (delta.atlasExploredSlots > 0) parts.push(`+${delta.atlasExploredSlots} 格圖鑑`);
  if (delta.feynmanCompletedMissions > 0) parts.push(`+${delta.feynmanCompletedMissions} 題費曼`);
  if (delta.mockExamAttempts > 0) parts.push(`+${delta.mockExamAttempts} 次模擬考`);
  if (parts.length === 0) {
    return '本機已包含此同步碼的全部進度，套用後不會減少任何既有紀錄。';
  }
  return `合併後將新增 ${parts.join('、')}，不會覆蓋本機既有進度。`;
}

function formatOfflineBadgeLabel(status: OfflineCacheStatus): {
  text: string;
  toneClass: string;
} {
  switch (status) {
    case 'ready':
      return {
        text: '離線快取已就緒',
        toneClass: 'bg-emerald-100 border-emerald-300 text-emerald-900',
      };
    case 'registering':
      return {
        text: '離線快取準備中',
        toneClass: 'bg-sky-100 border-sky-300 text-sky-900',
      };
    case 'dev':
      return {
        text: '本機預覽模式',
        toneClass: 'bg-slate-100 border-slate-300 text-slate-700',
      };
    case 'unsupported':
      return {
        text: '目前瀏覽器未啟用離線快取',
        toneClass: 'bg-amber-100 border-amber-300 text-amber-950',
      };
  }
}

/**
 * Parent-only Cross-Device Progress Sync & Offline PWA panel.
 * Strictly rendered inside `.font-parent-plain` (NO Zhuyin, NO IVS, NO nested buttons,
 * NO cold red cross, all interactive buttons >= 56x56 via TouchButton).
 */
export function ParentSyncPanel({ onProgressSynced }: ParentSyncPanelProps) {
  const [standalone] = useState<boolean>(() => isStandalonePwa());
  const [cacheStatus, setCacheStatus] = useState<OfflineCacheStatus>('dev');
  const [localSummary, setLocalSummary] = useState<SyncSummary>(() => getLocalProgressSummary());

  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [clipboardCopied, setClipboardCopied] = useState(false);
  const [clipboardFallback, setClipboardFallback] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);

  const [importInput, setImportInput] = useState('');
  const [importMode, setImportMode] = useState<SyncImportMode>('merge');
  const [previewResult, setPreviewResult] = useState<Extract<PreviewSyncResult, { ok: true }> | null>(
    null,
  );
  const [importError, setImportError] = useState<string | null>(null);
  const [applyFeedback, setApplyFeedback] = useState<string | null>(null);
  const [undoAvailable, setUndoAvailable] = useState<boolean>(() => hasSyncUndoSnapshot());

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    void detectOfflineCacheStatus().then((status) => {
      if (active) setCacheStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const refreshLocalSnapshot = () => {
    setLocalSummary(getLocalProgressSummary());
    setUndoAvailable(hasSyncUndoSnapshot());
  };

  const handleGenerateAndCopy = async () => {
    setApplyFeedback(null);
    const exported = exportProgressSyncCode();
    setLocalSummary(exported.summary);
    setGeneratedCode(exported.code);

    const shortHead = exported.code.slice(0, 18);
    let copied = false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(exported.code);
        copied = true;
      }
    } catch {
      copied = false;
    }

    setClipboardCopied(copied);
    setClipboardFallback(!copied);
    if (copied) {
      setExportMessage(`已複製！${shortHead}...（共 ${exported.code.length} 字）`);
    } else {
      setExportMessage(`已產生同步碼（共 ${exported.code.length} 字），請全選下方文字複製。`);
    }
  };

  const handleDownloadJson = () => {
    setApplyFeedback(null);
    const backup = exportProgressBackupJson();
    setLocalSummary(backup.summary);
    try {
      const blob = new Blob([backup.jsonText], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = backup.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setClipboardCopied(false);
      setClipboardFallback(false);
      setGeneratedCode(null);
      setExportMessage(`已下載備份檔：${backup.filename}`);
    } catch {
      setExportMessage('目前瀏覽器無法直接下載檔案，建議改用「產生並複製同步碼」。');
    }
  };

  const runDryRunPreview = (rawText: string, mode: SyncImportMode) => {
    setApplyFeedback(null);
    const result = previewSyncImport(rawText, mode);
    if (!result.ok) {
      setPreviewResult(null);
      setImportError(result.errorMessage);
      return;
    }
    setImportError(null);
    setPreviewResult(result);
  };

  const handlePreviewClick = () => {
    runDryRunPreview(importInput, importMode);
  };

  const handleModeChange = (nextMode: SyncImportMode) => {
    setImportMode(nextMode);
    if (previewResult) {
      runDryRunPreview(importInput, nextMode);
    }
  };

  const handleFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      setImportInput(text);
      runDryRunPreview(text, importMode);
    } catch {
      setPreviewResult(null);
      setImportError('無法讀取所選檔案，請確認是否為有效的 .json 備份檔。');
    }
  };

  const handleConfirmApply = () => {
    if (!previewResult) return;
    const res = applySyncImport(importInput, importMode);
    if (!res.ok) {
      setImportError(res.errorMessage);
      setPreviewResult(null);
      return;
    }
    setPreviewResult(null);
    setImportError(null);
    setImportInput('');
    setApplyFeedback(
      res.mode === 'merge'
        ? `已完成智慧合併！目前共 ${res.applied.totalBadges} 枚徽章、${res.applied.atlasExploredSlots} 格圖鑑、${res.applied.feynmanCompletedMissions} 題費曼、${res.applied.mockExamAttempts} 次模擬考。`
        : `已完成覆蓋同步！目前共 ${res.applied.totalBadges} 枚徽章、${res.applied.atlasExploredSlots} 格圖鑑、${res.applied.feynmanCompletedMissions} 題費曼、${res.applied.mockExamAttempts} 次模擬考。`,
    );
    refreshLocalSnapshot();
    onProgressSynced?.();
  };

  const handleUndoImport = () => {
    const restored = undoLastSyncImport();
    refreshLocalSnapshot();
    if (restored) {
      setPreviewResult(null);
      setImportError(null);
      setApplyFeedback('已復原至匯入前的學習進度，畫面數據已同步更新。');
      onProgressSynced?.();
    }
  };

  const cacheBadge = formatOfflineBadgeLabel(cacheStatus);

  return (
    <div
      className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto font-parent-plain"
      data-testid="parent-sync-panel"
    >
      {/* Section 1: Offline status & iPad Add-to-Home-Screen tip */}
      <section
        className="shrink-0 rounded-xl bg-sky-50 border border-sky-200 px-3 py-1.5 flex flex-col gap-1"
        data-testid="sync-offline-status-card"
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="text-xs font-bold text-sky-950">離線原生 App 狀態</span>
          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${
                standalone
                  ? 'bg-emerald-100 border-emerald-300 text-emerald-900'
                  : 'bg-white border-sky-200 text-slate-700'
              }`}
              data-testid="sync-standalone-badge"
            >
              {standalone ? '主畫面 App 模式' : '瀏覽器模式'}
            </span>
            <span
              className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${cacheBadge.toneClass}`}
              data-testid="sync-cache-badge"
            >
              {cacheBadge.text}
            </span>
          </div>
        </div>
        <p className="text-[11px] text-slate-700 leading-snug">
          iPad 安裝小提示：點 Safari 分享鈕 ➔「加入主畫面」，沒網路也能順暢練注音。
        </p>
      </section>

      {/* Section 2: Export current device progress */}
      <section
        className="shrink-0 rounded-xl bg-indigo-50/75 border border-indigo-200 px-3 py-2 flex flex-col gap-1.5"
        data-testid="sync-export-card"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-indigo-950">匯出這台裝置的進度</h3>
          <span
            className="text-[11px] font-semibold text-indigo-800"
            data-testid="sync-local-summary"
          >
            徽章 {localSummary.totalBadges}｜圖鑑 {localSummary.atlasExploredSlots} 格｜費曼{' '}
            {localSummary.feynmanCompletedMissions} 題｜模擬考 {localSummary.mockExamAttempts} 次
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <TouchButton
            variant="indigo"
            onClick={() => void handleGenerateAndCopy()}
            className="w-full text-xs xl:text-sm px-2.5"
            data-testid="sync-export-code-button"
          >
            產生並複製同步碼
          </TouchButton>
          <TouchButton
            variant="ghost"
            onClick={handleDownloadJson}
            className="w-full text-xs xl:text-sm px-2.5"
            data-testid="sync-export-json-button"
          >
            下載備份檔 (.json)
          </TouchButton>
        </div>

        {exportMessage && (
          <div
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
              clipboardFallback
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : 'bg-emerald-50 border-emerald-300 text-emerald-900'
            }`}
            data-testid="sync-export-feedback"
          >
            <div>{exportMessage}</div>
            {clipboardFallback && generatedCode && (
              <input
                type="text"
                readOnly
                value={generatedCode}
                onFocus={(e) => e.currentTarget.select()}
                aria-label="同步碼文字框"
                className="mt-1 w-full rounded border border-amber-300 bg-white px-2 py-1 text-[11px] font-mono text-slate-800 select-text"
                data-testid="sync-export-fallback-input"
              />
            )}
            {clipboardCopied && !localSummary.hasAnyProgress && (
              <div className="text-[10.5px] font-normal text-slate-600 mt-0.5">
                提醒：目前這台裝置尚未累積徽章或圖鑑紀錄。
              </div>
            )}
          </div>
        )}
      </section>

      {/* Section 3: Import progress from another device */}
      <section
        className="shrink-0 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 flex flex-col gap-1.5"
        data-testid="sync-import-card"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold text-slate-900">從另一台裝置匯入進度</h3>
          <span className="text-[11px] text-slate-500">支援 G1SYNC1 同步碼與 .json 備份檔</span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          className="hidden"
          onChange={(e) => void handleFileSelected(e)}
          data-testid="sync-import-file-input"
        />

        {!previewResult ? (
          <>
            <textarea
              rows={2}
              value={importInput}
              onChange={(e) => {
                setImportInput(e.target.value);
                if (importError) setImportError(null);
              }}
              placeholder="請貼上 G1SYNC1... 同步碼"
              aria-label="同步碼輸入框"
              className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 resize-none select-text"
              data-testid="sync-import-textarea"
            />

            {/* Sync mode radio options (default: smart union merge) */}
            <div
              className="grid grid-cols-2 gap-1.5"
              role="radiogroup"
              aria-label="匯入方式選擇"
            >
              <label
                className={`rounded-xl border px-2.5 py-1.5 flex items-start gap-2 cursor-pointer transition-colors ${
                  importMode === 'merge'
                    ? 'bg-indigo-50 border-indigo-400 text-indigo-950'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="g1-sync-mode"
                  value="merge"
                  checked={importMode === 'merge'}
                  onChange={() => handleModeChange('merge')}
                  className="mt-0.5 accent-indigo-600"
                  data-testid="sync-mode-merge"
                />
                <span className="min-w-0 leading-tight">
                  <span className="block text-xs font-bold">智慧合併（推薦）</span>
                  <span className="block text-[10.5px] text-slate-600 mt-0.5">
                    保留兩台裝置所有徽章、圖鑑與模擬考
                  </span>
                </span>
              </label>

              <label
                className={`rounded-xl border px-2.5 py-1.5 flex items-start gap-2 cursor-pointer transition-colors ${
                  importMode === 'replace'
                    ? 'bg-amber-50 border-amber-400 text-amber-950'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="g1-sync-mode"
                  value="replace"
                  checked={importMode === 'replace'}
                  onChange={() => handleModeChange('replace')}
                  className="mt-0.5 accent-amber-600"
                  data-testid="sync-mode-replace"
                />
                <span className="min-w-0 leading-tight">
                  <span className="block text-xs font-bold">完整覆蓋</span>
                  <span className="block text-[10.5px] text-slate-600 mt-0.5">
                    以匯入內容取代這台裝置目前紀錄
                  </span>
                </span>
              </label>
            </div>

            {importError && (
              <div
                role="alert"
                className="rounded-lg bg-amber-50 border border-amber-300 px-2.5 py-1 text-[11px] font-semibold text-amber-950"
                data-testid="sync-import-error"
              >
                {importError}
              </div>
            )}

            {applyFeedback && (
              <div
                className="rounded-lg bg-emerald-50 border border-emerald-300 px-2.5 py-1 text-[11px] font-semibold text-emerald-900"
                data-testid="sync-apply-feedback"
              >
                {applyFeedback}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <TouchButton
                variant="secondary"
                onClick={handlePreviewClick}
                className="w-full text-xs xl:text-sm px-2.5"
                data-testid="sync-preview-button"
              >
                預覽匯入內容
              </TouchButton>
              <TouchButton
                variant="ghost"
                onClick={() => fileInputRef.current?.click()}
                className="w-full text-xs xl:text-sm px-2.5"
                data-testid="sync-upload-json-button"
              >
                選擇 .json 備份檔
              </TouchButton>
            </div>
          </>
        ) : (
          /* Dry-Run Preview Card (collapses textarea cleanly so 1024x768 stays zero-clip) */
          <div
            className="rounded-xl bg-white border border-sky-300 px-2.5 py-2 flex flex-col gap-1.5"
            data-testid="sync-dry-run-preview"
          >
            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-600">
              <span>
                匯出時間：
                <strong className="text-slate-800">
                  {formatExportedAt(previewResult.exportedAt)}
                </strong>
              </span>
              <span>
                學期：<strong className="text-sky-800">{previewResult.semesters.join('、')}</strong>
                ｜方式：
                <strong className="text-indigo-800">
                  {previewResult.mode === 'merge' ? '智慧合併' : '完整覆蓋'}
                </strong>
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5 text-center">
              <div className="rounded-lg bg-amber-50 border border-amber-200 px-1.5 py-1">
                <div className="text-[10px] text-slate-600">主線徽章</div>
                <div className="text-xs font-extrabold text-amber-800">
                  {previewResult.current.totalBadges} ➔ {previewResult.projected.totalBadges}
                </div>
                <div className="text-[10px] font-bold text-emerald-700">
                  {formatDeltaBadge(previewResult.delta.badges)}
                </div>
              </div>
              <div className="rounded-lg bg-violet-50 border border-violet-200 px-1.5 py-1">
                <div className="text-[10px] text-slate-600">雙科圖鑑</div>
                <div className="text-xs font-extrabold text-violet-800">
                  {previewResult.current.atlasExploredSlots} ➔{' '}
                  {previewResult.projected.atlasExploredSlots}
                </div>
                <div className="text-[10px] font-bold text-emerald-700">
                  {formatDeltaBadge(previewResult.delta.atlasExploredSlots)}
                </div>
              </div>
              <div className="rounded-lg bg-sky-50 border border-sky-200 px-1.5 py-1">
                <div className="text-[10px] text-slate-600">費曼特訓</div>
                <div className="text-xs font-extrabold text-sky-800">
                  {previewResult.current.feynmanCompletedMissions} ➔{' '}
                  {previewResult.projected.feynmanCompletedMissions}
                </div>
                <div className="text-[10px] font-bold text-emerald-700">
                  {formatDeltaBadge(previewResult.delta.feynmanCompletedMissions)}
                </div>
              </div>
              <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-1.5 py-1">
                <div className="text-[10px] text-slate-600">模擬考次</div>
                <div className="text-xs font-extrabold text-emerald-800">
                  {previewResult.current.mockExamAttempts} ➔{' '}
                  {previewResult.projected.mockExamAttempts}
                </div>
                <div className="text-[10px] font-bold text-emerald-700">
                  {formatDeltaBadge(previewResult.delta.mockExamAttempts)}
                </div>
              </div>
            </div>

            <p
              className={`text-[11px] font-semibold leading-snug ${
                previewResult.mode === 'merge' ? 'text-emerald-800' : 'text-amber-900'
              }`}
              data-testid="sync-preview-summary-text"
            >
              {previewResult.mode === 'merge'
                ? buildMergeDeltaSentence(previewResult.delta)
                : '確認後將以來源紀錄覆蓋本機資料（防膩抽題池不受影響），套用後仍可單步復原。'}
            </p>

            <div className="grid grid-cols-2 gap-2">
              <TouchButton
                variant="success"
                onClick={handleConfirmApply}
                className="w-full text-xs xl:text-sm px-2.5"
                data-testid="sync-confirm-apply-button"
              >
                確認套用
              </TouchButton>
              <TouchButton
                variant="ghost"
                onClick={() => setPreviewResult(null)}
                className="w-full text-xs xl:text-sm px-2.5"
                data-testid="sync-cancel-preview-button"
              >
                取消預覽
              </TouchButton>
            </div>
          </div>
        )}
      </section>

      {/* Section 4: 1-Step Safe Undo Bar (only visible when sessionStorage snapshot exists) */}
      {undoAvailable && (
        <section
          className="shrink-0 rounded-xl bg-amber-50 border border-amber-300 px-3 py-1.5 flex items-center justify-between gap-2"
          data-testid="sync-undo-banner"
        >
          <span className="text-[11px] font-semibold text-amber-950 leading-snug">
            已暫存匯入前狀態，可一鍵回復本機原本紀錄。
          </span>
          <TouchButton
            variant="amber"
            onClick={handleUndoImport}
            className="text-xs xl:text-sm px-3 shrink-0"
            data-testid="sync-undo-button"
          >
            復原剛剛的匯入
          </TouchButton>
        </section>
      )}
    </div>
  );
}
