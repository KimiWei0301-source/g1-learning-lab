import { useId, useState } from 'react';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';

export type EggColor = 'green' | 'orange';

export interface DinoEggTenFrameProps {
  /**
   * 'two-color': Child chooses green/orange egg and places/removes freely (Stage 1)
   * 'add-on': First `lockedGreenCount` bays hold fixed green eggs; child taps empty slots to add orange eggs (Stage 2 / Stage 4 Make-10)
   */
  mode: 'two-color' | 'add-on';
  lockedGreenCount?: number;
  disabled?: boolean;
  /** Plays warm golden hatch sparkle when solved and total equals 10 */
  celebrateFullTen?: boolean;
}

/**
 * Concrete Manipulative: 5x2 Dinosaur Egg Hatching Ten-Frame Nest.
 * - Fixed 10 bays (top 5 + bottom 5) reinforcing 5-and-10 structure.
 * - STRICT ANTI-SPOILER: NEVER prints live egg count or total!
 * - Every interactive bay & control button >= 56x56px, useId() isolated defs, ZERO <title>.
 */
export function DinoEggTenFrame({
  mode,
  lockedGreenCount = 0,
  disabled = false,
  celebrateFullTen = false,
}: DinoEggTenFrameProps) {
  const uid = useId().replace(/:/g, '');
  const greenGrad = `egg-g-${uid}`;
  const orangeGrad = `egg-o-${uid}`;

  const [activeColor, setActiveColor] = useState<EggColor>(
    mode === 'add-on' ? 'orange' : 'green',
  );
  const [placed, setPlaced] = useState<Array<EggColor | null>>(() =>
    Array.from({ length: 10 }, (_, idx) =>
      mode === 'add-on' && idx < lockedGreenCount ? 'green' : null,
    ),
  );

  const hasUserPlaced = placed.some((cell, idx) =>
    mode === 'add-on' ? idx >= lockedGreenCount && cell !== null : cell !== null,
  );

  const handleToggleCell = (idx: number) => {
    if (disabled) return;
    if (mode === 'add-on' && idx < lockedGreenCount) return;

    setPlaced((prev) => {
      const next = [...prev];
      if (next[idx] !== null) {
        next[idx] = null;
      } else {
        next[idx] = mode === 'add-on' ? 'orange' : activeColor;
      }
      return next;
    });
  };

  const handleReset = () => {
    if (disabled) return;
    setPlaced(
      Array.from({ length: 10 }, (_, idx) =>
        mode === 'add-on' && idx < lockedGreenCount ? 'green' : null,
      ),
    );
  };

  const renderEggSvg = (color: EggColor, hatched: boolean) => (
    <svg viewBox="0 0 60 68" className="w-11 h-12 lg:w-12 lg:h-14 select-none" aria-hidden="true">
      <defs>
        <radialGradient id={`${greenGrad}-${color}`} cx="35%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#6ee7b7" />
          <stop offset="55%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#047857" />
        </radialGradient>
        <radialGradient id={`${orangeGrad}-${color}`} cx="35%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#fed7aa" />
          <stop offset="55%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#c2410c" />
        </radialGradient>
      </defs>

      <path
        d="M30 7 C43 7 50 24 49 41 C48 54 40 61 30 61 C20 61 12 54 11 41 C10 24 17 7 30 7 Z"
        fill={`url(#${color === 'green' ? `${greenGrad}-${color}` : `${orangeGrad}-${color}`})`}
        stroke={color === 'green' ? '#065f46' : '#9a3412'}
        strokeWidth="2.5"
      />

      {color === 'green' ? (
        <g fill="#d1fae5" opacity="0.88">
          <circle cx="23" cy="28" r="4.8" />
          <circle cx="37" cy="39" r="5.5" />
          <circle cx="26" cy="48" r="3.4" />
        </g>
      ) : (
        <g stroke="#ffedd5" strokeWidth="3.2" strokeLinecap="round" opacity="0.88">
          <path d="M16 29 Q30 23 44 29" fill="none" />
          <path d="M14 42 Q30 36 46 42" fill="none" />
        </g>
      )}

      {/* Golden hatch crack when nest celebrates full 10 */}
      {hatched && (
        <g>
          <path
            d="M14 34 L22 29 L29 36 L36 28 L46 35"
            fill="none"
            stroke="#fef08a"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon
            points="48,6 50,11 55,12 51,15 52,20 48,17 44,20 45,15 41,12 46,11"
            fill="#fbbf24"
          />
        </g>
      )}
    </svg>
  );

  return (
    <div
      className={`w-full rounded-3xl bg-emerald-950/92 border-4 p-2.5 xl:p-3.5 shadow-md flex flex-col gap-2 xl:gap-2.5 transition-all ${
        celebrateFullTen
          ? 'border-amber-400 animate-egg-hatch-glow'
          : 'border-emerald-700'
      }`}
      data-testid="dino-ten-frame"
      data-full-ten-glow={celebrateFullTen ? 'true' : 'false'}
    >
      {/* Top toolbar: egg color toggle (mode=two-color) or add-on guide + reset button */}
      <div className="flex items-center justify-between gap-2">
        {mode === 'two-color' ? (
          <div className="flex items-center gap-2">
            <TouchButton
              variant={activeColor === 'green' ? 'success' : 'neutral'}
              disabled={disabled}
              onClick={() => setActiveColor('green')}
              className="px-3 text-[22px] xl:text-[24px] whitespace-nowrap"
              data-testid="ten-frame-color-green"
            >
              <span className="h-3.5 w-3.5 rounded-full bg-emerald-400 border border-emerald-900 inline-block" aria-hidden="true" />
              <ZhuyinText text="放綠蛋" className="leading-[1.2]" />
            </TouchButton>
            <TouchButton
              variant={activeColor === 'orange' ? 'primary' : 'neutral'}
              disabled={disabled}
              onClick={() => setActiveColor('orange')}
              className="px-3 text-[22px] xl:text-[24px] whitespace-nowrap"
              data-testid="ten-frame-color-orange"
            >
              <span className="h-3.5 w-3.5 rounded-full bg-orange-400 border border-orange-900 inline-block" aria-hidden="true" />
              <ZhuyinText text="放橘蛋" className="leading-[1.2]" />
            </TouchButton>
          </div>
        ) : (
          <div className="flex items-center gap-2 px-1">
            <span className="h-3.5 w-3.5 rounded-full bg-amber-400 inline-block shrink-0" aria-hidden="true" />
            <span className="text-[22px] xl:text-[24px] font-bold text-amber-100 leading-[1.24]">
              <ZhuyinText text="點空格放橘蛋，再點可收回！" className="leading-[1.24]" />
            </span>
          </div>
        )}

        <TouchButton
          variant="amber"
          disabled={disabled || !hasUserPlaced}
          onClick={handleReset}
          className="px-3 text-[22px] xl:text-[24px] shrink-0 whitespace-nowrap"
          data-testid="ten-frame-reset"
        >
          <ZhuyinText text={mode === 'add-on' ? '清空新蛋' : '全部清空'} className="leading-[1.2]" />
        </TouchButton>
      </div>

      {/* Fixed 5x2 Ten-Frame Nest Grid (top 5 + bottom 5) */}
      <div className="rounded-2xl bg-emerald-900/70 border-2 border-emerald-700/80 p-2 xl:p-2.5 flex flex-col gap-2">
        {[0, 5].map((rowStart) => (
          <div key={rowStart} className="grid grid-cols-5 gap-2">
            {Array.from({ length: 5 }).map((_, offset) => {
              const idx = rowStart + offset;
              const egg = placed[idx];
              const isLocked = mode === 'add-on' && idx < lockedGreenCount;
              const showHatched = celebrateFullTen && (egg !== null || idx < 10);

              if (isLocked) {
                return (
                  <div
                    key={idx}
                    data-testid={`ten-frame-slot-${idx}`}
                    data-egg={egg ?? 'empty'}
                    data-locked="true"
                    className="min-w-[56px] min-h-[66px] xl:min-h-[82px] rounded-2xl border-2 border-emerald-400/90 bg-emerald-50/95 flex items-center justify-center shadow-2xs"
                  >
                    {egg && renderEggSvg(egg, celebrateFullTen)}
                  </div>
                );
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={disabled}
                  onClick={() => handleToggleCell(idx)}
                  data-testid={`ten-frame-slot-${idx}`}
                  data-egg={egg ?? 'empty'}
                  data-locked="false"
                  className={`min-w-[56px] min-h-[66px] xl:min-h-[82px] rounded-2xl border-2 flex items-center justify-center transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${
                    egg
                      ? 'bg-amber-50/95 border-amber-400 hover:scale-[1.02] shadow-sm'
                      : 'bg-emerald-950/55 border-dashed border-emerald-500/80 hover:border-amber-300 hover:bg-emerald-800/70'
                  }`}
                >
                  {egg ? (
                    renderEggSvg(egg, showHatched)
                  ) : (
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 rounded-full border-2 border-emerald-600/70"
                    />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
