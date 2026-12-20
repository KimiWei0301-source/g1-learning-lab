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
      <header className="shrink-0 h-[66px] xl:h-[74px] px-3 xl:px-6 flex items-center justify-between gap-2 xl:gap-3 bg-white/90 border-b-2 border-amber-200 shadow-xs">
        <div className="flex items-center gap-2 xl:gap-3 min-w-0">
          <TouchButton
            variant="ghost"
            onClick={onBack}
            className="text-[22px] xl:text-[24px] px-3 xl:px-4 shrink-0 whitespace-nowrap"
            data-testid="back-button"
          >
            <span aria-hidden="true" className="text-lg">
              ◀
            </span>
            <ZhuyinText text={backLabel} className="leading-[1.2]" />
          </TouchButton>

          <h1 className="text-[22px] xl:text-[26px] font-bold text-[#0F172A] leading-[1.2] whitespace-nowrap">
            <ZhuyinText text={title} className="leading-[1.2]" />
          </h1>
        </div>

        <div className="flex items-center gap-2 xl:gap-3 shrink-0">
          {typeof progressCurrent === 'number' && typeof progressTotal === 'number' && (
            <div
              className="flex items-center gap-1 rounded-2xl bg-amber-100/90 border border-amber-300 px-2.5 py-1"
              aria-label={`第 ${progressCurrent} 題，共 ${progressTotal} 題`}
              data-testid="stage-progress"
            >
              {Array.from({ length: progressTotal }).map((_, idx) => {
                const done = idx + 1 < progressCurrent;
                const active = idx + 1 === progressCurrent;
                return (
                  <span
                    key={idx}
                    className={`h-3 rounded-full transition-all ${
                      active
                        ? 'w-5 bg-orange-500'
                        : done
                          ? 'w-3 bg-emerald-500'
                          : 'w-3 bg-amber-300'
                    }`}
                  />
                );
              })}
              <span className="ml-1 text-[22px] font-extrabold text-amber-950 font-clock-num leading-none">
                {progressCurrent}/{progressTotal}
              </span>
            </div>
          )}

          {headerExtra}

          <TouchButton
            variant="amber"
            onClick={onOpenParentNotes}
            className="text-[22px] xl:text-[24px] px-3 xl:px-4 shrink-0 whitespace-nowrap"
            data-testid="open-parent-notes-button"
          >
            <ZhuyinText text="家長小筆記" className="leading-[1.2]" />
          </TouchButton>
        </div>
      </header>

      <main className="flex-1 min-h-0 overflow-hidden px-4 xl:px-6 py-2 xl:py-2.5 flex flex-col">
        {children}
      </main>
    </div>
  );
}
