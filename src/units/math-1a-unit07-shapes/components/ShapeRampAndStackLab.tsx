import { useId, useState } from 'react';
import { SOLID_LABELS, type RampSolidKind } from '../engine/shapesEngine';
import { ZhuyinText } from '../../../components/zhuyin/ZhuyinText';
import { TouchButton } from '../../../components/layout/TouchButton';

export interface ShapeRampAndStackLabProps {
  disabled?: boolean;
}

const LAB_SOLIDS: readonly RampSolidKind[] = ['ball', 'can', 'cube', 'box'];

/**
 * Concrete Manipulative for Stage 1:
 * Wooden Ramp (roll test) + Stacking Platform (stack test).
 * - Child freely selects any of the 4 everyday 3D blocks and tests rolling or stacking.
 * - STRICT ANTI-SPOILER: Never prints which block answers the question!
 * - All SVG defs isolated via useId(), ZERO <title>, all buttons >= 56x56px.
 */
export function ShapeRampAndStackLab({ disabled = false }: ShapeRampAndStackLabProps) {
  const uid = useId().replace(/:/g, '');
  const rampGrad = `u7-ramp-${uid}`;
  const ballGrad = `u7-ball-${uid}`;
  const canGrad = `u7-can-${uid}`;
  const cubeGrad = `u7-cube-${uid}`;
  const boxGrad = `u7-box-${uid}`;

  const [selectedSolid, setSelectedSolid] = useState<RampSolidKind>('ball');
  const [testAction, setTestAction] = useState<'idle' | 'roll' | 'stack'>('idle');
  const [animSeq, setAnimSeq] = useState(0);

  const handleSelectSolid = (solid: RampSolidKind) => {
    if (disabled) return;
    setSelectedSolid(solid);
    setTestAction('idle');
  };

  const handleRunRoll = () => {
    if (disabled) return;
    setTestAction('roll');
    setAnimSeq((s) => s + 1);
  };

  const handleRunStack = () => {
    if (disabled) return;
    setTestAction('stack');
    setAnimSeq((s) => s + 1);
  };

  const canRolls = selectedSolid === 'ball' || selectedSolid === 'can';
  const canStackSteadily = selectedSolid !== 'ball';

  const renderSolidGlyph = (solid: RampSolidKind, mode: 'ramp' | 'stack') => {
    if (solid === 'ball') {
      return (
        <g>
          <circle cx="0" cy="0" r="19" fill={`url(#${ballGrad})`} stroke="#4c1d95" strokeWidth="2.5" />
          <ellipse cx="-6" cy="-6" rx="5" ry="3.5" fill="#fff" opacity="0.55" />
          <path d="M-12 6 Q0 12 12 6" fill="none" stroke="#fde68a" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    }
    if (solid === 'can') {
      if (mode === 'ramp') {
        // Lying sideways so curved side touches wooden ramp and rolls!
        return (
          <g>
            <rect x="-20" y="-14" width="40" height="28" rx="6" fill={`url(#${canGrad})`} stroke="#0f766e" strokeWidth="2.4" />
            <ellipse cx="20" cy="0" rx="6" ry="14" fill="#99f6e4" stroke="#0f766e" strokeWidth="2.4" />
            <line x1="-8" y1="-13" x2="-8" y2="13" stroke="#ccfbf1" strokeWidth="2.2" opacity="0.7" />
          </g>
        );
      }
      // Standing upright with flat circular top & bottom so it stacks steadily!
      return (
        <g>
          <rect x="-15" y="-17" width="30" height="34" rx="4" fill={`url(#${canGrad})`} stroke="#0f766e" strokeWidth="2.4" />
          <ellipse cx="0" cy="-17" rx="15" ry="5.5" fill="#99f6e4" stroke="#0f766e" strokeWidth="2.2" />
          <ellipse cx="0" cy="17" rx="15" ry="5" fill="#14b8a6" stroke="#0f766e" strokeWidth="2.2" />
        </g>
      );
    }
    if (solid === 'cube') {
      return (
        <g>
          <polygon points="-16,-10 0,-20 16,-10 0,0" fill="#fde68a" stroke="#b45309" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="-16,-10 0,0 0,18 -16,8" fill={`url(#${cubeGrad})`} stroke="#b45309" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="16,-10 0,0 0,18 16,8" fill="#f59e0b" stroke="#b45309" strokeWidth="2.2" strokeLinejoin="round" />
        </g>
      );
    }
    // box (long rectangular prism in everyday terms: 長方盒子)
    return (
      <g>
        <polygon points="-24,-8 0,-18 24,-8 0,2" fill="#bfdbfe" stroke="#1d4ed8" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="-24,-8 0,2 0,18 -24,8" fill={`url(#${boxGrad})`} stroke="#1d4ed8" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="24,-8 0,2 0,18 24,8" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="2.2" strokeLinejoin="round" />
      </g>
    );
  };

  return (
    <div
      className="w-full rounded-3xl bg-indigo-950/92 border-4 border-indigo-500 p-2.5 xl:p-3 shadow-md flex flex-col gap-2"
      data-testid="shape-ramp-stack-lab"
      data-selected-solid={selectedSolid}
      data-test-action={testAction}
    >
      {/* Top selector: 4 everyday 3D blocks (all >= 56x56px) */}
      <div className="grid grid-cols-4 gap-1.5 xl:gap-2">
        {LAB_SOLIDS.map((solid) => {
          const active = selectedSolid === solid;
          return (
            <TouchButton
              key={solid}
              variant={active ? 'amber' : 'neutral'}
              disabled={disabled}
              onClick={() => handleSelectSolid(solid)}
              className="px-1.5 xl:px-2 text-[22px] xl:text-[24px] whitespace-nowrap"
              data-testid={`lab-solid-${solid}`}
            >
              <ZhuyinText text={SOLID_LABELS[solid]} className="leading-[1.2]" />
            </TouchButton>
          );
        })}
      </div>

      {/* Twin interactive stages: Left Wooden Ramp | Right Stacking Platform */}
      <div className="grid grid-cols-2 gap-2 xl:gap-2.5">
        {/* Left: Wooden Ramp */}
        <div className="rounded-2xl bg-indigo-900/75 border-2 border-indigo-600/80 p-2 flex flex-col items-center gap-1.5">
          <svg viewBox="0 0 220 122" className="w-full h-[96px] xl:h-[116px] select-none" aria-hidden="true">
            <defs>
              <linearGradient id={rampGrad} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fcd34d" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
              <radialGradient id={ballGrad} cx="35%" cy="30%" r="68%">
                <stop offset="0%" stopColor="#e9d5ff" />
                <stop offset="55%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#4c1d95" />
              </radialGradient>
              <linearGradient id={canGrad} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#5eead4" />
                <stop offset="100%" stopColor="#0d9488" />
              </linearGradient>
              <linearGradient id={cubeGrad} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
              <linearGradient id={boxGrad} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#93c5fd" />
                <stop offset="100%" stopColor="#2563eb" />
              </linearGradient>
            </defs>

            {/* Floor line */}
            <rect x="8" y="108" width="204" height="8" rx="4" fill="#312e81" />
            {/* Wooden triangle ramp */}
            <polygon points="18,46 18,108 150,108" fill={`url(#${rampGrad})`} stroke="#92400e" strokeWidth="2.5" strokeLinejoin="round" />
            {/* Animated solid placed near top of ramp */}
            <g transform="translate(50, 42)">
              <g
                key={`ramp-${selectedSolid}-${animSeq}`}
                className={
                  testAction === 'roll'
                    ? canRolls
                      ? 'animate-ramp-roll'
                      : 'animate-ramp-slide-stop'
                    : ''
                }
              >
                {renderSolidGlyph(selectedSolid, 'ramp')}
              </g>
            </g>
          </svg>

          <TouchButton
            variant="primary"
            disabled={disabled}
            onClick={handleRunRoll}
            className="w-full text-[22px] xl:text-[26px] whitespace-nowrap"
            data-testid="lab-test-roll-button"
          >
            <ZhuyinText text="放上斜坡試滾" className="leading-[1.2]" />
          </TouchButton>
        </div>

        {/* Right: Stacking Platform */}
        <div className="rounded-2xl bg-indigo-900/75 border-2 border-indigo-600/80 p-2 flex flex-col items-center gap-1.5">
          <svg viewBox="0 0 220 122" className="w-full h-[96px] xl:h-[116px] select-none" aria-hidden="true">
            {/* Table surface */}
            <rect x="26" y="106" width="168" height="10" rx="5" fill="#4338ca" />
            {/* Base block already on table */}
            <rect x="78" y="72" width="64" height="34" rx="5" fill="#e0e7ff" stroke="#4f46e5" strokeWidth="2.5" />
            {/* Tested block attempting to stack on top */}
            <g transform="translate(110, 52)">
              <g
                key={`stack-${selectedSolid}-${animSeq}`}
                className={
                  testAction === 'stack'
                    ? canStackSteadily
                      ? 'animate-stack-settle'
                      : 'animate-stack-wobble-fall'
                    : ''
                }
              >
                {renderSolidGlyph(selectedSolid, 'stack')}
              </g>
            </g>
          </svg>

          <TouchButton
            variant="secondary"
            disabled={disabled}
            onClick={handleRunStack}
            className="w-full text-[22px] xl:text-[26px] whitespace-nowrap"
            data-testid="lab-test-stack-button"
          >
            <ZhuyinText text="試著疊高高" className="leading-[1.2]" />
          </TouchButton>
        </div>
      </div>
    </div>
  );
}
