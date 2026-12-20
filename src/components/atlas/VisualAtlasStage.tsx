import { useEffect, useState } from 'react';
import { StageLayout } from '../layout/StageLayout';
import { TouchButton } from '../layout/TouchButton';
import { ZhuyinText } from '../zhuyin/ZhuyinText';
import {
  evaluateStickerPlacement,
  getNextVisualAtlasId,
  shuffleAtlasStickers,
  type AtlasId,
  type AtlasSlotDescriptor,
  type VisualAtlasDescriptor,
} from './visualAtlasEngine';
import { AtlasU6DinoSvg } from './AtlasU6DinoSvg';
import { AtlasU7ShapesSvg } from './AtlasU7ShapesSvg';
import { AtlasU8SubSvg } from './AtlasU8SubSvg';
import { AtlasU9ClockSvg } from './AtlasU9ClockSvg';

export interface VisualAtlasStageProps {
  atlas: VisualAtlasDescriptor;
  onBackToHub: () => void;
  onSelectNextAtlas: (nextAtlasId: AtlasId) => void;
  onSlotExplored: (atlasId: AtlasId, slotId: string) => void;
  onPuzzleCompleted: (atlasId: AtlasId) => void;
  onOpenParentNotes: () => void;
}

type AtlasMode = 'study' | 'puzzle';
type FeedbackTone = 'idle' | 'hint' | 'success';

function renderAtlasSvg(
  atlasId: AtlasId,
  mode: AtlasMode,
  activeSlotId: string | null,
  solvedSlotIds: readonly string[],
) {
  switch (atlasId) {
    case 'math-u6-ten-frame-dino':
      return (
        <AtlasU6DinoSvg
          mode={mode}
          activeSlotId={activeSlotId}
          solvedSlotIds={solvedSlotIds}
          className="w-full h-full"
        />
      );
    case 'math-u7-shapes-gym':
      return (
        <AtlasU7ShapesSvg
          mode={mode}
          activeSlotId={activeSlotId}
          solvedSlotIds={solvedSlotIds}
          className="w-full h-full"
        />
      );
    case 'math-u8-sub-compare':
      return (
        <AtlasU8SubSvg
          mode={mode}
          activeSlotId={activeSlotId}
          solvedSlotIds={solvedSlotIds}
          className="w-full h-full"
        />
      );
    case 'math-u9-clock-station':
      return (
        <AtlasU9ClockSvg
          mode={mode}
          activeSlotId={activeSlotId}
          solvedSlotIds={solvedSlotIds}
          className="w-full h-full"
        />
      );
  }
}

/**
 * Dual-mode interactive single-screen Visual Memory Atlas stage:
 * - Study Mode (看圖記起來): 4 glowing hotspot quadrants + 26-30px single-sentence mnemonic card
 * - Puzzle Mode (考前貼紙拼圖): strictly spoiler-free frosted empty slots + anti-identity shuffled
 *   sticker tray + bidirectional single-tap placement + gentle amber spatial hint (ZERO red X)
 */
export function VisualAtlasStage({
  atlas,
  onBackToHub,
  onSelectNextAtlas,
  onSlotExplored,
  onPuzzleCompleted,
  onOpenParentNotes,
}: VisualAtlasStageProps) {
  const [mode, setMode] = useState<AtlasMode>('study');
  const [activeSlotId, setActiveSlotId] = useState<string>(atlas.slots[0].id);

  // Puzzle mode state
  const [shuffledStickers, setShuffledStickers] = useState<AtlasSlotDescriptor[]>(() =>
    shuffleAtlasStickers(atlas.slots),
  );
  const [solvedSlotIds, setSolvedSlotIds] = useState<string[]>([]);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [feedbackTone, setFeedbackTone] = useState<FeedbackTone>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState<string>(
    '點下方一張貼紙，再點圖裡對的格子放上去！',
  );
  const [runCelebrated, setRunCelebrated] = useState<boolean>(false);

  // Record initial first slot exploration when opening study mode
  useEffect(() => {
    onSlotExplored(atlas.id, atlas.slots[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [atlas.id]);

  const activeSlot =
    atlas.slots.find((s) => s.id === activeSlotId) ?? atlas.slots[0];
  const allSolved = solvedSlotIds.length === atlas.slots.length;
  const nextAtlasId = getNextVisualAtlasId(atlas.id);

  const startFreshPuzzle = () => {
    setMode('puzzle');
    setShuffledStickers(shuffleAtlasStickers(atlas.slots));
    setSolvedSlotIds([]);
    setSelectedStickerId(null);
    setSelectedSlotId(null);
    setFeedbackTone('idle');
    setFeedbackMessage('點下方一張貼紙，再點圖裡對的格子放上去！');
    setRunCelebrated(false);
  };

  const handleSelectStudySlot = (slot: AtlasSlotDescriptor) => {
    setActiveSlotId(slot.id);
    onSlotExplored(atlas.id, slot.id);
  };

  const attemptPlacement = (targetSlotId: string, stickerId: string) => {
    const result = evaluateStickerPlacement(atlas.id, targetSlotId, stickerId);
    setSelectedStickerId(null);
    setSelectedSlotId(null);

    if (result.matched) {
      const nextSolved = solvedSlotIds.includes(targetSlotId)
        ? solvedSlotIds
        : [...solvedSlotIds, targetSlotId];
      setSolvedSlotIds(nextSolved);
      setActiveSlotId(targetSlotId);
      setFeedbackTone('success');

      if (nextSolved.length === atlas.slots.length) {
        setFeedbackMessage('太棒了！四格貼紙全部拼對囉！');
        if (!runCelebrated) {
          setRunCelebrated(true);
          onPuzzleCompleted(atlas.id);
        }
      } else {
        setFeedbackMessage(result.feedbackText);
      }
    } else {
      // Gentle amber spatial guidance (zero red X, zero answer reveal)
      setFeedbackTone('hint');
      setFeedbackMessage(result.feedbackText);
    }
  };

  const handlePuzzleSlotTap = (slot: AtlasSlotDescriptor) => {
    if (solvedSlotIds.includes(slot.id)) return;
    if (selectedStickerId) {
      attemptPlacement(slot.id, selectedStickerId);
      return;
    }
    const nextSelected = selectedSlotId === slot.id ? null : slot.id;
    setSelectedSlotId(nextSelected);
    if (nextSelected) {
      setFeedbackTone('idle');
      setFeedbackMessage('再點下面一張貼紙放進這格喔！');
    }
  };

  const handleStickerTap = (sticker: AtlasSlotDescriptor) => {
    if (solvedSlotIds.includes(sticker.id)) return;
    if (selectedSlotId) {
      attemptPlacement(selectedSlotId, sticker.id);
      return;
    }
    const nextSelected = selectedStickerId === sticker.id ? null : sticker.id;
    setSelectedStickerId(nextSelected);
    if (nextSelected) {
      setFeedbackTone('idle');
      setFeedbackMessage('再點上面圖裡對的格子貼上去！');
    }
  };

  const svgActiveId =
    mode === 'study' ? activeSlot.id : selectedSlotId;

  return (
    <StageLayout
      title={atlas.title}
      backLabel="回圖鑑"
      onBack={onBackToHub}
      onOpenParentNotes={onOpenParentNotes}
    >
      <div
        className="flex-1 min-h-0 flex flex-col gap-2 xl:gap-2.5 max-w-[1280px] w-full mx-auto"
        data-testid="visual-atlas-stage"
        data-atlas-id={atlas.id}
        data-mode={mode}
      >
        {/* Top Row: Eye-Care Core Prompt (30-34px) + Dual-Mode Capsule Switcher */}
        <section className="shrink-0 flex items-center justify-between gap-3">
          <p
            className="min-w-0 text-[30px] xl:text-[34px] font-extrabold text-[#0F172A] leading-[1.26]"
            data-role="core-prompt"
            data-testid="atlas-core-prompt"
          >
            <ZhuyinText
              text={mode === 'study' ? '點發光圖卡記口訣！' : '考前貼紙拼圖挑戰！'}
              className="leading-[1.26]"
            />
          </p>

          <div
            className="shrink-0 inline-flex items-center gap-2 rounded-2xl bg-white/95 border-2 border-amber-300 p-1 shadow-xs"
            role="group"
            aria-label="學習模式切換"
          >
            <TouchButton
              variant={mode === 'study' ? 'primary' : 'ghost'}
              onClick={() => setMode('study')}
              aria-pressed={mode === 'study'}
              className="text-[22px] xl:text-[24px] px-3.5 xl:px-5 whitespace-nowrap"
              data-testid="atlas-mode-study"
            >
              <ZhuyinText text="看圖記起來" className="leading-[1.2]" />
            </TouchButton>
            <TouchButton
              variant={mode === 'puzzle' ? 'indigo' : 'ghost'}
              onClick={startFreshPuzzle}
              aria-pressed={mode === 'puzzle'}
              className="text-[22px] xl:text-[24px] px-3.5 xl:px-5 whitespace-nowrap"
              data-testid="atlas-mode-puzzle"
            >
              <ZhuyinText text="考前貼紙拼圖" className="leading-[1.2]" />
            </TouchButton>
          </div>
        </section>

        {/* Center Row: 800x420 Vector Atlas Canvas + 2x2 Quadrant Interactive Overlay */}
        <section className="flex-1 min-h-0 flex items-center justify-center">
          <div
            className="relative h-full max-w-full aspect-[800/420] rounded-3xl bg-white/90 border-2 border-amber-200 shadow-sm p-1"
            data-testid="atlas-svg-stage"
          >
            {renderAtlasSvg(atlas.id, mode, svgActiveId, solvedSlotIds)}

            {/* 2x2 non-overlapping quadrant touch overlay (>= 56x56px, zero nested buttons) */}
            <div className="absolute inset-1 grid grid-cols-2 grid-rows-2 p-[1.2%] gap-[1.8%]">
              {atlas.slots.map((slot) => {
                const isSolved = solvedSlotIds.includes(slot.id);
                const isStudyActive = mode === 'study' && activeSlot.id === slot.id;
                const isPuzzleSelected = mode === 'puzzle' && selectedSlotId === slot.id;
                const isReadyForDrop =
                  mode === 'puzzle' && !isSolved && selectedStickerId !== null;

                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() =>
                      mode === 'study'
                        ? handleSelectStudySlot(slot)
                        : handlePuzzleSlotTap(slot)
                    }
                    disabled={mode === 'puzzle' && isSolved}
                    data-testid={`atlas-slot-${slot.id}`}
                    data-slot-solved={isSolved ? 'true' : 'false'}
                    data-slot-active={isStudyActive || isPuzzleSelected ? 'true' : 'false'}
                    className={`min-w-[56px] min-h-[56px] rounded-2xl flex flex-col justify-end items-center pb-[2.4%] px-[3%] transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                      mode === 'puzzle' && isSolved
                        ? 'cursor-default'
                        : 'cursor-pointer'
                    } ${
                      isStudyActive || isPuzzleSelected
                        ? 'bg-amber-200/5'
                        : isReadyForDrop
                          ? 'hover:bg-amber-100/15'
                          : 'hover:bg-white/10'
                    }`}
                  >
                    {mode === 'study' ? (
                      <span
                        className={`w-full rounded-xl px-2.5 py-1 flex items-center justify-center gap-2 border-2 shadow-xs transition-all ${
                          isStudyActive
                            ? 'bg-amber-400 border-amber-600 text-[#0F172A]'
                            : 'bg-white/95 border-amber-300 text-[#0F172A]'
                        }`}
                      >
                        <span
                          className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[18px] font-extrabold font-clock-num ${
                            isStudyActive
                              ? 'bg-[#0F172A] text-amber-300 animate-atlas-glow'
                              : 'bg-amber-200 text-amber-950'
                          }`}
                        >
                          {slot.slotIndex + 1}
                        </span>
                        <span className="text-[22px] xl:text-[24px] font-extrabold leading-[1.2] whitespace-nowrap">
                          <ZhuyinText text={slot.stickerLabel} className="leading-[1.2]" />
                        </span>
                      </span>
                    ) : isSolved ? (
                      <span
                        className="w-full rounded-xl px-2.5 py-1 flex items-center justify-center gap-2 bg-emerald-100/95 border-2 border-emerald-500 text-emerald-950 shadow-sm transition-all"
                        data-testid={`atlas-slot-solved-badge-${slot.id}`}
                      >
                        <span
                          aria-hidden="true"
                          className="inline-block text-emerald-600 text-[22px] leading-none animate-atlas-star-pop"
                        >
                          ★
                        </span>
                        <span className="text-[22px] xl:text-[24px] font-extrabold leading-[1.2] whitespace-nowrap">
                          <ZhuyinText text={slot.stickerLabel} className="leading-[1.2]" />
                        </span>
                      </span>
                    ) : (
                      <span
                        className={`w-full rounded-xl px-2.5 py-1 flex items-center justify-center gap-2 backdrop-blur-[2px] border-2 border-dashed transition-all ${
                          isPuzzleSelected
                            ? 'bg-indigo-100/90 border-indigo-500 text-indigo-950'
                            : isReadyForDrop
                              ? 'bg-amber-50/90 border-amber-500 text-amber-950'
                              : 'bg-white/80 border-slate-400 text-[#0F172A]'
                        }`}
                        data-testid={`atlas-slot-empty-badge-${slot.id}`}
                      >
                        <span className="text-[22px] xl:text-[24px] font-bold leading-[1.2] whitespace-nowrap">
                          <ZhuyinText
                            text={isPuzzleSelected ? '選好了，點貼紙！' : '？ 點這裡放貼紙'}
                            className="leading-[1.2]"
                          />
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom Row: Study Mnemonic Card OR Puzzle Feedback + Sticker Tray / Celebration */}
        {mode === 'study' ? (
          <section
            className="shrink-0 rounded-2xl xl:rounded-3xl bg-white/95 border-2 border-amber-300 shadow-sm px-3 xl:px-5 py-2 xl:py-2.5 flex items-center justify-between gap-2 xl:gap-3"
            data-testid="atlas-mnemonic-card"
          >
            <div className="min-w-0 flex-1 flex items-center gap-2 xl:gap-3">
              <span className="shrink-0 inline-flex h-9 w-9 xl:h-11 xl:w-11 items-center justify-center rounded-2xl bg-amber-400 text-[#0F172A] text-[22px] xl:text-[24px] font-extrabold font-clock-num shadow-xs">
                {activeSlot.slotIndex + 1}
              </span>
              <p
                className="min-w-0 text-[26px] xl:text-[30px] font-extrabold text-[#0F172A] leading-[1.26]"
                data-testid="atlas-mnemonic-text"
              >
                <ZhuyinText text={activeSlot.mnemonic} className="leading-[1.26] tracking-normal" />
              </p>
            </div>

            <TouchButton
              variant="indigo"
              onClick={startFreshPuzzle}
              className="shrink-0 text-[22px] xl:text-[24px] px-3 xl:px-5 whitespace-nowrap"
              data-testid="atlas-start-puzzle-cta"
            >
              <ZhuyinText text="開始拼圖" className="leading-[1.2]" />
            </TouchButton>
          </section>
        ) : (
          <section
            className="shrink-0 flex flex-col gap-2"
            data-testid="atlas-puzzle-controls"
          >
            {/* Unified Feedback / Amber Spatial Guidance Bar (ZERO red X) */}
            {feedbackTone === 'hint' ? (
              <div
                role="status"
                aria-live="polite"
                data-testid="gentle-amber-hint"
                className="min-h-[56px] w-full rounded-2xl border-2 border-amber-400 bg-amber-100/95 px-4 py-1.5 flex items-center justify-center gap-2.5 text-amber-950 text-[24px] xl:text-[28px] font-bold leading-[1.26] shadow-sm text-center"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-400 text-amber-950 text-lg font-extrabold"
                >
                  !
                </span>
                <ZhuyinText text={feedbackMessage} className="leading-[1.26]" />
              </div>
            ) : feedbackTone === 'success' ? (
              <div
                role="status"
                aria-live="polite"
                data-testid="atlas-puzzle-success"
                className="min-h-[56px] w-full rounded-2xl border-2 border-emerald-400 bg-emerald-100/95 px-4 py-1.5 flex items-center justify-center gap-2.5 text-emerald-950 text-[24px] xl:text-[28px] font-bold leading-[1.26] shadow-sm text-center"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white text-lg font-extrabold"
                >
                  ★
                </span>
                <ZhuyinText text={feedbackMessage} className="leading-[1.26]" />
              </div>
            ) : (
              <div
                aria-live="polite"
                data-testid="atlas-puzzle-prompt"
                className="min-h-[56px] w-full rounded-2xl border-2 border-dashed border-amber-300 bg-white/90 px-4 py-1.5 flex items-center justify-center text-[#0F172A] text-[24px] xl:text-[28px] font-bold leading-[1.26] text-center"
              >
                <ZhuyinText text={feedbackMessage} className="leading-[1.26]" />
              </div>
            )}

            {/* Shuffled 4 Sticker Cards OR 4/4 Celebration Actions */}
            {!allSolved ? (
              <div
                className="grid grid-cols-4 gap-2 xl:gap-3"
                data-testid="atlas-sticker-tray"
              >
                {shuffledStickers.map((sticker) => {
                  const isPlaced = solvedSlotIds.includes(sticker.id);
                  const isSelected = selectedStickerId === sticker.id;
                  return (
                    <TouchButton
                      key={sticker.id}
                      variant={
                        isPlaced
                          ? 'success'
                          : isSelected
                            ? 'primary'
                            : 'neutral'
                      }
                      disabled={isPlaced}
                      aria-pressed={isSelected}
                      onClick={() => handleStickerTap(sticker)}
                      data-testid={`atlas-sticker-${sticker.id}`}
                      data-placed={isPlaced ? 'true' : 'false'}
                      className={`w-full min-h-[58px] xl:min-h-[64px] px-2 text-[22px] xl:text-[24px] whitespace-nowrap ${
                        isSelected ? 'ring-4 ring-amber-300 scale-[1.02]' : ''
                      }`}
                    >
                      {isPlaced && (
                        <span aria-hidden="true" className="text-[20px]">
                          ★
                        </span>
                      )}
                      <ZhuyinText text={sticker.stickerLabel} className="leading-[1.2]" />
                    </TouchButton>
                  );
                })}
              </div>
            ) : (
              <div
                className="rounded-2xl bg-emerald-50/95 border-2 border-emerald-400 px-4 py-1.5 flex items-center justify-between gap-3"
                data-testid="atlas-puzzle-complete"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="inline-flex items-center gap-1 text-[26px] text-amber-500 animate-atlas-star-pop"
                  >
                    ★★★★
                  </span>
                  <span className="text-[24px] xl:text-[28px] font-extrabold text-emerald-950 leading-[1.24]">
                    <ZhuyinText text="這張記憶圖記好了！" className="leading-[1.24]" />
                  </span>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <TouchButton
                    variant="amber"
                    onClick={startFreshPuzzle}
                    className="text-[22px] xl:text-[24px] px-4 whitespace-nowrap"
                    data-testid="atlas-replay-puzzle-button"
                  >
                    <ZhuyinText text="再玩一次拼圖" className="leading-[1.2]" />
                  </TouchButton>
                  <TouchButton
                    variant="primary"
                    onClick={() => onSelectNextAtlas(nextAtlasId)}
                    className="text-[22px] xl:text-[24px] px-4 whitespace-nowrap"
                    data-testid="atlas-next-button"
                  >
                    <ZhuyinText text="換下一張圖" className="leading-[1.2]" />
                  </TouchButton>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </StageLayout>
  );
}
