import { useState } from 'react';
import type { MisconceptionGuide, StageDescriptor } from '../../types/learning';
import type { UnitProgressRecord } from '../../storage/progressStorage';
import { TouchButton } from '../layout/TouchButton';

export interface ParentNotesDrawerProps {
  open: boolean;
  onClose: () => void;
  unitTitle: string;
  stages: readonly StageDescriptor[];
  progress: UnitProgressRecord;
  misconceptionGuides: readonly MisconceptionGuide[];
  onClearProgress: () => void;
}

/**
 * Parent Notes Drawer strictly isolated to plain Traditional Chinese sans-serif
 * (`.font-parent-plain`, NO Zhuyin font, NO IVS characters).
 * Fits comfortably inside 1024x768 & 1440x900 without breaking viewport scroll rules.
 */
export function ParentNotesDrawer({
  open,
  onClose,
  unitTitle,
  stages,
  progress,
  misconceptionGuides,
  onClearProgress,
}: ParentNotesDrawerProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  if (!open) return null;

  const totalPlays = Object.values(progress.stagePlayCounts).reduce((sum, n) => sum + n, 0);
  const totalMisconceptions = Object.values(progress.misconceptionCounts).reduce(
    (sum, n) => sum + n,
    0,
  );

  const sortedGuides = [...misconceptionGuides].sort(
    (a, b) =>
      (progress.misconceptionCounts[b.code] ?? 0) - (progress.misconceptionCounts[a.code] ?? 0),
  );

  const handleClose = () => {
    setConfirmClear(false);
    onClose();
  };

  const handleConfirmClear = () => {
    onClearProgress();
    setConfirmClear(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/45 backdrop-blur-[2px] font-parent-plain"
      role="dialog"
      aria-modal="true"
      aria-label="家長小筆記"
      data-testid="parent-notes-drawer"
    >
      <div
        className="flex-1 cursor-pointer"
        onClick={handleClose}
        aria-hidden="true"
      />

      <aside className="w-full max-w-[560px] h-full bg-white shadow-2xl border-l border-slate-200 flex flex-col overflow-hidden">
        <div className="shrink-0 px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900 leading-tight">家長小筆記</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              {unitTitle}｜本機獨立紀錄（無注音閱讀介面）
            </p>
          </div>
          <TouchButton
            variant="ghost"
            onClick={handleClose}
            className="text-base px-4"
            data-testid="close-parent-notes-button"
          >
            關閉
          </TouchButton>
        </div>

        <div className="flex-1 min-h-0 px-5 py-3 flex flex-col gap-3 overflow-hidden">
          {/* Summary KPI strip */}
          <section className="shrink-0 grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-center">
              <div className="text-xs text-slate-600">已解鎖徽章</div>
              <div className="text-xl font-extrabold text-amber-700">
                {progress.unlockedStages.length} / {stages.length}
              </div>
            </div>
            <div className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-2 text-center">
              <div className="text-xs text-slate-600">累計挑戰次數</div>
              <div className="text-xl font-extrabold text-sky-700">{totalPlays}</div>
            </div>
            <div className="rounded-xl bg-orange-50 border border-orange-200 px-3 py-2 text-center">
              <div className="text-xs text-slate-600">迷思試錯提示</div>
              <div className="text-xl font-extrabold text-orange-700">{totalMisconceptions}</div>
            </div>
          </section>

          {/* Stage badges & play count strip */}
          <section className="shrink-0">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              各關卡徽章與遊玩紀錄
            </h3>
            <div className="grid grid-cols-5 gap-1.5">
              {stages.map((stage) => {
                const unlocked = progress.unlockedStages.includes(stage.stageNumber);
                const plays = progress.stagePlayCounts[stage.stageNumber] ?? 0;
                return (
                  <div
                    key={stage.id}
                    className={`rounded-xl border px-2 py-1.5 text-center ${
                      unlocked
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    <div className="text-xs font-bold">第 {stage.stageNumber} 關</div>
                    <div className="text-[11px] font-semibold mt-0.5">
                      {unlocked ? '已通關' : '未解鎖'}
                    </div>
                    <div className="text-[11px] text-slate-500">玩 {plays} 次</div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Misconceptions & parent chat tips */}
          <section className="flex-1 min-h-0 flex flex-col">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 shrink-0">
              常見迷思紀錄與親子陪聊句
            </h3>
            <div className="flex-1 min-h-0 flex flex-col justify-between gap-1.5">
              {sortedGuides.map((guide) => {
                const count = progress.misconceptionCounts[guide.code] ?? 0;
                return (
                  <div
                    key={guide.code}
                    className={`rounded-xl border px-3 py-2 flex flex-col justify-center ${
                      count > 0
                        ? 'bg-amber-50/90 border-amber-300'
                        : 'bg-slate-50/80 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">
                        {guide.studentErrorLabel}
                      </span>
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          count > 0
                            ? 'bg-amber-200 text-amber-950'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        試錯 {count} 次
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 mt-1 leading-snug">
                      陪聊建議：{guide.parentChatTip}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer: clear progress */}
        <div className="shrink-0 px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          {!confirmClear ? (
            <>
              <span className="text-xs text-slate-500">
                僅儲存於此裝置瀏覽器，不上傳任何資料。
              </span>
              <TouchButton
                variant="ghost"
                onClick={() => setConfirmClear(true)}
                className="text-sm text-rose-700 border-rose-300 hover:bg-rose-50 px-4 shrink-0"
                data-testid="clear-progress-button"
              >
                一鍵清除紀錄
              </TouchButton>
            </>
          ) : (
            <div className="w-full flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-rose-700">
                確定清除本單元所有徽章與迷思紀錄？
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <TouchButton
                  variant="ghost"
                  onClick={() => setConfirmClear(false)}
                  className="text-sm px-3"
                >
                  取消
                </TouchButton>
                <TouchButton
                  variant="primary"
                  onClick={handleConfirmClear}
                  className="text-sm bg-rose-600 hover:bg-rose-700 border-rose-700 px-3"
                  data-testid="confirm-clear-progress-button"
                >
                  確認清除
                </TouchButton>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
