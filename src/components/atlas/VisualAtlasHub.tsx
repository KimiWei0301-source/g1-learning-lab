import { StageLayout } from '../layout/StageLayout';
import { ZhuyinText } from '../zhuyin/ZhuyinText';
import {
  ALL_ATLAS_IDS,
  VISUAL_ATLAS_CATALOG,
  type AtlasAccentTheme,
  type AtlasId,
} from './visualAtlasEngine';
import {
  countCompletedAtlases,
  type G1VisualAtlasProgress,
} from '../../storage/visualAtlasStorage';
import { AtlasU6DinoSvg } from './AtlasU6DinoSvg';
import { AtlasU7ShapesSvg } from './AtlasU7ShapesSvg';
import { AtlasU8SubSvg } from './AtlasU8SubSvg';
import { AtlasU9ClockSvg } from './AtlasU9ClockSvg';

export interface VisualAtlasHubProps {
  atlasProgress: G1VisualAtlasProgress;
  onBackHome: () => void;
  onSelectAtlas: (atlasId: AtlasId) => void;
  onOpenParentNotes: () => void;
}

const THEME_STYLES: Record<
  AtlasAccentTheme,
  { card: string; badge: string; previewBorder: string }
> = {
  emerald: {
    card: 'bg-gradient-to-br from-emerald-50/95 via-white to-lime-50/85 border-emerald-300 hover:border-emerald-500',
    badge: 'bg-emerald-100 text-emerald-950 border-emerald-300',
    previewBorder: 'border-emerald-200',
  },
  indigo: {
    card: 'bg-gradient-to-br from-indigo-50/95 via-white to-violet-50/85 border-indigo-300 hover:border-indigo-500',
    badge: 'bg-indigo-100 text-indigo-950 border-indigo-300',
    previewBorder: 'border-indigo-200',
  },
  rose: {
    card: 'bg-gradient-to-br from-rose-50/95 via-white to-orange-50/85 border-rose-300 hover:border-rose-500',
    badge: 'bg-rose-100 text-rose-950 border-rose-300',
    previewBorder: 'border-rose-200',
  },
  amber: {
    card: 'bg-gradient-to-br from-amber-50/95 via-white to-sky-50/85 border-amber-300 hover:border-orange-500',
    badge: 'bg-amber-100 text-amber-950 border-amber-300',
    previewBorder: 'border-amber-200',
  },
};

function renderPreviewSvg(atlasId: AtlasId) {
  switch (atlasId) {
    case 'math-u6-ten-frame-dino':
      return <AtlasU6DinoSvg mode="study" preview className="h-full max-w-full w-auto" />;
    case 'math-u7-shapes-gym':
      return <AtlasU7ShapesSvg mode="study" preview className="h-full max-w-full w-auto" />;
    case 'math-u8-sub-compare':
      return <AtlasU8SubSvg mode="study" preview className="h-full max-w-full w-auto" />;
    case 'math-u9-clock-station':
      return <AtlasU9ClockSvg mode="study" preview className="h-full max-w-full w-auto" />;
  }
}

/**
 * 2x2 single-screen Visual Memory Atlas Hub (U6–U9) with live pure-vector SVG previews.
 * - Single-screen zero scroll at 1024x768 & 1440x900
 * - Whole card is a single <button> (>= 56x56px, zero nested buttons)
 * - Every visible child Zhuyin text >= 22px; core prompt 30px (iPad) / 34px (Desktop)
 */
export function VisualAtlasHub({
  atlasProgress,
  onBackHome,
  onSelectAtlas,
  onOpenParentNotes,
}: VisualAtlasHubProps) {
  const completedCount = countCompletedAtlases(atlasProgress);

  return (
    <StageLayout
      title="考前 3 分鐘：圖像記憶圖鑑"
      backLabel="回首頁"
      onBack={onBackHome}
      onOpenParentNotes={onOpenParentNotes}
    >
      <div
        className="flex-1 min-h-0 flex flex-col gap-2.5 xl:gap-3.5 max-w-[1360px] w-full mx-auto"
        data-testid="visual-atlas-hub"
      >
        {/* Top eye-care prompt & X / 4 completion pill */}
        <section className="shrink-0 rounded-2xl xl:rounded-3xl bg-white/95 border-2 border-amber-300 shadow-sm px-4 xl:px-5 py-1.5 xl:py-2 flex items-center justify-between gap-3">
          <p
            className="min-w-0 text-[30px] xl:text-[34px] font-extrabold text-[#0F172A] leading-[1.28]"
            data-role="core-prompt"
            data-testid="atlas-hub-prompt"
          >
            <ZhuyinText text="挑一張記憶圖，考前 3 分鐘複習！" className="leading-[1.28]" />
          </p>
          <div
            className="shrink-0 rounded-2xl bg-violet-100 border border-violet-300 px-3.5 py-1 flex items-center gap-2.5"
            data-testid="atlas-hub-progress"
          >
            <span className="text-[22px] xl:text-[24px] font-bold text-violet-950 whitespace-nowrap">
              <ZhuyinText text="拼圖完成" className="leading-[1.2]" />
            </span>
            <span className="text-[24px] xl:text-[28px] font-extrabold text-violet-700 font-clock-num leading-none whitespace-nowrap">
              {completedCount} ∕ {ALL_ATLAS_IDS.length}
            </span>
          </div>
        </section>

        {/* 2x2 Single-Screen Atlas Card Grid */}
        <section className="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-3 xl:gap-4 items-stretch">
          {VISUAL_ATLAS_CATALOG.map((atlas) => {
            const cardProg = atlasProgress.cards[atlas.id];
            const isCompleted = cardProg?.puzzleCompleted ?? false;
            const exploredCount = cardProg?.exploredSlotIds.length ?? 0;
            const theme = THEME_STYLES[atlas.accentTheme];

            return (
              <button
                key={atlas.id}
                type="button"
                onClick={() => onSelectAtlas(atlas.id)}
                data-testid={`atlas-card-${atlas.id}`}
                data-completed={isCompleted ? 'true' : 'false'}
                className={`min-w-[56px] min-h-[56px] rounded-2xl xl:rounded-3xl border-2 px-3.5 py-2 xl:px-5 xl:py-3 flex flex-col justify-between gap-1.5 xl:gap-2 text-left shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${theme.card}`}
              >
                {/* Meta row: Unit pill + Status pill */}
                <div className="w-full shrink-0 flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-xl border px-2.5 py-0.5 text-[22px] font-bold leading-[1.2] whitespace-nowrap ${theme.badge}`}
                  >
                    <ZhuyinText text={atlas.unitBadgeLabel} className="leading-[1.2]" />
                  </span>

                  <span
                    className={`shrink-0 inline-flex items-center rounded-xl px-2.5 py-0.5 text-[22px] font-bold leading-[1.2] whitespace-nowrap ${
                      isCompleted
                        ? 'bg-emerald-600 text-white'
                        : exploredCount > 0
                          ? 'bg-amber-200 text-amber-950'
                          : 'bg-white border border-slate-300 text-[#0F172A]'
                    }`}
                  >
                    <ZhuyinText
                      text={
                        isCompleted
                          ? '★ 拼圖過關'
                          : exploredCount > 0
                            ? `已看 ${exploredCount} ∕ 4`
                            : '點我開始'
                      }
                      className="leading-[1.2]"
                    />
                  </span>
                </div>

                {/* Live pure-vector SVG thumbnail preview (pictorial only, hidden from typography scanner) */}
                <div
                  aria-hidden="true"
                  className={`flex-1 min-h-0 w-full rounded-xl xl:rounded-2xl bg-white/90 border px-1.5 py-1 flex items-center justify-center overflow-hidden ${theme.previewBorder}`}
                >
                  {renderPreviewSvg(atlas.id)}
                </div>

                {/* Card title */}
                <div className="w-full shrink-0 flex items-center justify-between gap-2">
                  <span className="text-[22px] xl:text-[26px] font-extrabold text-[#0F172A] leading-[1.24]">
                    <ZhuyinText text={atlas.title} className="leading-[1.24]" />
                  </span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-[22px] font-extrabold text-amber-600 leading-none"
                  >
                    ▶
                  </span>
                </div>
              </button>
            );
          })}
        </section>
      </div>
    </StageLayout>
  );
}
