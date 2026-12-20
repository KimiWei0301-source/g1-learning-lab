import type { ReactNode } from 'react';
import { ZhuyinText } from '../zhuyin/ZhuyinText';
import { TouchButton } from './TouchButton';

export interface StageLayoutProps {
  title: string;
  backLabel?: string;
  onBack: () => void;
  onOpenParentNotes: () => void;
  progressCurrent?: number;
  progressTotal?: number;
  headerExtra?: ReactNode;
  children: ReactNode;
}

/**
 * Shared single-screen zero-scroll frame (1024x768 & 1440x900).
 * Keeps header compact with >=56x56 touch targets and constrains main stage to viewport.
 */
export function StageLayout({
  title,
  backLabel = '回車站',
  onBack,
  onOpenParentNotes,
  progressCurrent,
  progressTotal,
  headerExtra,
  children,
}: StageLayoutProps) {
  return (
    <div className="h-dvh max-h-dvh w-screen overflow-hidden flex flex-col bg-gradient-to-br from-amber-50 via-orange-50/70 to-sky-50/80">
      <header className="shrink-0 h-[72px] px-4 xl:px-6 flex items-center justify-between gap-2 xl:gap-3 bg-white/90 border-b-2 border-amber-200 shadow-xs">
        <div className="flex items-center gap-2 xl:gap-3 min-w-0">
          <TouchButton
            variant="ghost"
            onClick={onBack}
            className="text-sm xl:text-lg px-3.5 xl:px-4 shrink-0"
            data-testid="back-button"
          >
            <span aria-hidden="true">◀</span>
            <ZhuyinText text={backLabel} />
          </TouchButton>

          <h1 className="text-[18px] xl:text-2xl font-bold text-slate-900 truncate">
            <ZhuyinText text={title} />
          </h1>
        </div>

        <div className="flex items-center gap-2 xl:gap-3 shrink-0">
          {typeof progressCurrent === 'number' && typeof progressTotal === 'number' && (
            <div
              className="flex items-center gap-1.5 rounded-2xl bg-amber-100/90 border border-amber-300 px-3 py-1.5"
              aria-label={`第 ${progressCurrent} 題，共 ${progressTotal} 題`}
              data-testid="stage-progress"
            >
              {Array.from({ length: progressTotal }).map((_, idx) => {
                const done = idx + 1 < progressCurrent;
                const active = idx + 1 === progressCurrent;
                return (
                  <span
                    key={idx}
                    className={`h-3.5 rounded-full transition-all ${
                      active
                        ? 'w-7 bg-orange-500'
                        : done
                          ? 'w-3.5 bg-emerald-500'
                          : 'w-3.5 bg-amber-300'
                    }`}
                  />
                );
              })}
              <span className="ml-1.5 text-base font-extrabold text-amber-950 font-clock-num">
                {progressCurrent}/{progressTotal}
              </span>
            </div>
          )}

          {headerExtra}

          <TouchButton
            variant="amber"
            onClick={onOpenParentNotes}
            className="text-base px-4 shrink-0"
            data-testid="open-parent-notes-button"
          >
            <ZhuyinText text="家長小筆記" />
          </TouchButton>
        </div>
      </header>

      <main className="flex-1 min-h-0 overflow-hidden px-4 lg:px-6 py-3 flex flex-col">
        {children}
      </main>
    </div>
  );
}
