import { useEffect, useState } from 'react';
import type { SemesterId, SemesterPack } from '../../semesters/types';
import { TouchButton } from '../layout/TouchButton';
import { ZhuyinText } from '../zhuyin/ZhuyinText';

export interface SemesterPickerModalProps {
  open: boolean;
  activePack: SemesterPack;
  packs: readonly SemesterPack[];
  onSelectSemester: (semesterId: SemesterId) => void;
  onClose: () => void;
}

/**
 * Single-screen centered 2x3 Semester Picker & G1-G3 Growth Roadmap Modal.
 * - Strictly complies with design_principles.md:
 *   >= 30px/34px core-prompt title, >= 22px child Zhuyin text, >= 56x56 touch targets,
 *   ZERO nested <button>, ZERO <ruby>/<rt>, ZERO SVG <title>, single-screen zero scroll
 *   at both 1024x768 and 1440x900.
 * - Clicking an 'active' pack selects/retains it and closes the modal.
 * - Clicking a 'coming-soon' pack updates ONLY the bottom gentle preview strip without
 *   leaving HomePage or mutating g1s1 progress / localStorage.
 */
export function SemesterPickerModal({
  open,
  activePack,
  packs,
  onSelectSemester,
  onClose,
}: SemesterPickerModalProps) {
  const [previewSemesterId, setPreviewSemesterId] = useState<SemesterId>(activePack.id);

  useEffect(() => {
    if (open) {
      setPreviewSemesterId(activePack.id);
    }
  }, [open, activePack.id]);

  if (!open) return null;

  const previewPack = packs.find((pack) => pack.id === previewSemesterId) ?? activePack;

  const handleCardClick = (pack: SemesterPack) => {
    if (pack.status === 'active') {
      onSelectSemester(pack.id);
      onClose();
      return;
    }
    setPreviewSemesterId(pack.id);
  };

  const previewHeading =
    previewPack.status === 'active'
      ? `${previewPack.fullLabel}（使用中）`
      : previewPack.id === 'g1s2'
        ? `${previewPack.fullLabel}｜下一學期籌備中`
        : `${previewPack.fullLabel}｜未來開放`;

  const previewPanelStyle =
    previewPack.status === 'active'
      ? 'bg-emerald-50/95 border-emerald-300'
      : previewPack.id === 'g1s2'
        ? 'bg-amber-50/95 border-amber-300'
        : 'bg-sky-50/95 border-sky-300';

  const previewPolicyBadge =
    previewPack.bopomofoPolicy === 'always' ? '全程附注音' : '未來支援注音開關';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-[2px] p-3 xl:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="小一～小三注音學習館"
      data-testid="semester-picker-modal"
      data-active-semester={activePack.id}
      data-preview-semester={previewPack.id}
    >
      {/* Backdrop click target */}
      <div className="fixed inset-0 cursor-pointer" onClick={onClose} aria-hidden="true" />

      {/* Centered single-screen modal card */}
      <div className="relative z-10 w-full max-w-[1000px] xl:max-w-[1160px] max-h-[calc(100dvh-24px)] xl:max-h-[calc(100dvh-48px)] rounded-3xl bg-gradient-to-br from-amber-50 via-white to-sky-50/95 border-2 border-amber-300 shadow-2xl px-4 py-4 xl:px-7 xl:py-5 flex flex-col gap-3 xl:gap-4">
        {/* Top Header Row */}
        <div className="shrink-0 flex items-center justify-between gap-3">
          <h2
            className="text-[30px] xl:text-[34px] font-extrabold text-[#0F172A] leading-[1.28]"
            data-role="core-prompt"
            data-testid="semester-picker-title"
          >
            <ZhuyinText text="小一～小三注音學習館" className="leading-[1.28]" />
          </h2>

          <TouchButton
            variant="ghost"
            onClick={onClose}
            className="text-[22px] xl:text-[24px] px-4 whitespace-nowrap shrink-0"
            data-testid="close-semester-picker-button"
          >
            <ZhuyinText text="關閉" className="leading-[1.2]" />
          </TouchButton>
        </div>

        {/* Center 3-column x 2-row Semester Grid */}
        <div
          className="grid grid-cols-3 grid-rows-2 gap-2.5 xl:gap-4"
          data-testid="semester-picker-grid"
        >
          {packs.map((pack) => {
            const isCurrentActive = pack.id === activePack.id && pack.status === 'active';
            const isNextUp = pack.id === 'g1s2' && pack.status === 'coming-soon';
            const isPreviewed = pack.id === previewPack.id;

            const statusBadgeLabel = isCurrentActive
              ? '使用中'
              : isNextUp
                ? '即將推出'
                : '未來開放';

            const cardClass = isCurrentActive
              ? `border-emerald-500 bg-gradient-to-br from-emerald-50 via-white to-amber-50/90 shadow-md hover:border-emerald-600 ${
                  isPreviewed ? 'ring-4 ring-emerald-300/75' : ''
                }`
              : isNextUp
                ? `border-dashed border-amber-400 bg-gradient-to-br from-amber-50/90 via-white to-orange-50/75 hover:border-amber-500 ${
                    isPreviewed ? 'ring-4 ring-amber-300/85' : ''
                  }`
                : `border-dashed border-slate-300 bg-white/95 hover:border-sky-400 ${
                    isPreviewed ? 'ring-4 ring-sky-300/80 border-sky-400' : ''
                  }`;

            const badgeClass = isCurrentActive
              ? 'bg-emerald-600 text-white'
              : isNextUp
                ? 'bg-amber-200 text-amber-950 border border-amber-400'
                : 'bg-slate-100 text-slate-700 border border-slate-300';

            const taglineClass = isCurrentActive
              ? 'text-emerald-800'
              : isNextUp
                ? 'text-amber-900'
                : 'text-sky-800';

            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => handleCardClick(pack)}
                aria-pressed={isPreviewed}
                data-testid={`semester-card-${pack.id}`}
                data-semester-status={pack.status}
                className={`w-full min-w-[56px] min-h-[146px] xl:min-h-[168px] rounded-2xl xl:rounded-3xl border-2 px-3 py-2.5 xl:px-4 xl:py-3.5 flex flex-col justify-between gap-1.5 text-left transition-all cursor-pointer select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${cardClass}`}
              >
                {/* Card Top Row: Short Label + Status Badge */}
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-[26px] xl:text-[30px] font-extrabold text-[#0F172A] leading-[1.2] whitespace-nowrap">
                    <ZhuyinText text={pack.shortLabel} className="leading-[1.2]" />
                  </span>
                  <span
                    className={`shrink-0 rounded-xl px-2.5 py-0.5 text-[22px] font-bold leading-[1.2] whitespace-nowrap ${badgeClass}`}
                  >
                    <ZhuyinText text={statusBadgeLabel} className="leading-[1.2]" />
                  </span>
                </div>

                {/* Card Middle Row: Active Summary or Planned Subjects (atomic words, zero mid-word break) */}
                <div className="flex flex-wrap items-center text-[22px] font-bold text-[#0F172A] leading-[1.26]">
                  {isCurrentActive ? (
                    pack.summaryBadges.slice(0, 2).map((badge, idx) => (
                      <span key={badge} className="whitespace-nowrap">
                        <ZhuyinText
                          text={idx === 0 ? `${badge}｜` : badge}
                          className="leading-[1.26] tracking-normal"
                        />
                      </span>
                    ))
                  ) : (
                    pack.subjects.map((subject, idx) => (
                      <span key={subject.id} className="whitespace-nowrap">
                        <ZhuyinText
                          text={
                            idx < pack.subjects.length - 1 ? `${subject.label}、` : subject.label
                          }
                          className="leading-[1.26] tracking-normal"
                        />
                      </span>
                    ))
                  )}
                </div>

                {/* Card Footer Row: Tagline / Phonetic Policy */}
                <div className={`text-[22px] font-bold leading-[1.22] ${taglineClass}`}>
                  <ZhuyinText text={pack.cardTagline} className="leading-[1.22] tracking-normal" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Gentle Preview Strip (preserves g1s1 progress & stays on HomePage) */}
        <section
          className={`shrink-0 rounded-2xl border-2 px-3.5 py-3 xl:px-5 xl:py-3.5 flex flex-col gap-1.5 ${previewPanelStyle}`}
          data-testid="semester-preview-panel"
          data-preview-semester={previewPack.id}
        >
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[24px] xl:text-[26px] font-extrabold text-[#0F172A] leading-[1.24]">
              <ZhuyinText text={previewHeading} className="leading-[1.24]" />
            </h3>
            <span className="shrink-0 rounded-xl bg-white/90 border border-slate-300 px-3 py-0.5 text-[22px] font-bold text-slate-800 leading-[1.2] whitespace-nowrap">
              <ZhuyinText text={previewPolicyBadge} className="leading-[1.2]" />
            </span>
          </div>
          <p
            className="text-[22px] xl:text-[24px] font-bold text-slate-800 leading-[1.28]"
            data-testid="semester-preview-message"
          >
            <ZhuyinText text={previewPack.previewMessage} className="leading-[1.28] tracking-normal" />
          </p>
        </section>
      </div>
    </div>
  );
}
