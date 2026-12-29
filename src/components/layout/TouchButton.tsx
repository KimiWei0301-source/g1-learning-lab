import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type TouchButtonVariant =
  | 'primary'
  | 'secondary'
  | 'neutral'
  | 'selected'
  | 'amber'
  | 'success'
  | 'indigo'
  | 'ghost';

export interface TouchButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: TouchButtonVariant;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<TouchButtonVariant, string> = {
  primary:
    'bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white border-2 border-orange-600 shadow-md',
  secondary:
    'bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white border-2 border-sky-700 shadow-md',
  neutral:
    'bg-white hover:bg-amber-50 active:scale-[0.98] text-[#0F172A] border-2 border-amber-300 shadow-sm',
  selected:
    'bg-indigo-50 hover:bg-indigo-100/80 active:scale-[0.98] text-indigo-950 border-2 border-indigo-600 ring-4 ring-indigo-200 shadow-md',
  amber:
    'bg-amber-100 hover:bg-amber-200 active:scale-[0.98] text-amber-950 border-2 border-amber-400 shadow-sm',
  success:
    'bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white border-2 border-emerald-700 shadow-md',
  indigo:
    'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white border-2 border-indigo-700 shadow-md',
  ghost:
    'bg-white/85 hover:bg-white active:scale-[0.98] text-[#0F172A] border-2 border-slate-300 shadow-xs',
};

/**
 * Lower-grade tactile button guaranteeing >= 56x56px minimum touch target.
 * Must NEVER wrap another <button>.
 */
export function TouchButton({
  variant = 'neutral',
  className = '',
  type = 'button',
  disabled,
  children,
  ...rest
}: TouchButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`min-w-[56px] min-h-[56px] inline-flex items-center justify-center gap-2 rounded-2xl px-3.5 py-1.5 font-bold leading-[1.28] transition-all cursor-pointer select-none focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
