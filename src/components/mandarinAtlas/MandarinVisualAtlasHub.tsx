import { StageLayout } from '../layout/StageLayout';
import { ZhuyinText } from '../zhuyin/ZhuyinText';
import {
  ALL_MANDARIN_ATLAS_IDS,
  MANDARIN_VISUAL_ATLAS_CATALOG,
  type MandarinAtlasAccentTheme,
  type MandarinAtlasId,
} from './mandarinVisualAtlasEngine';
import {
  countCompletedMandarinAtlases,
  type G1MandarinVisualAtlasProgress,
} from './mandarinVisualAtlasStorage';
import { AtlasMandarinLookalikesSvg } from './AtlasMandarinLookalikesSvg';
import { AtlasMandarinRadicalsSvg } from './AtlasMandarinRadicalsSvg';
import { AtlasMandarinTonesSvg } from './AtlasMandarinTonesSvg';
import { AtlasMandarinSentencesSvg } from './AtlasMandarinSentencesSvg';

export interface MandarinVisualAtlasHubProps {
  atlasProgress: G1MandarinVisualAtlasProgress;
  onBackHome: () => void;
  onSelectAtlas: (atlasId: MandarinAtlasId) => void;
  onOpenParentNotes: () => void;
}

const THEME_STYLES: Record<
  MandarinAtlasAccentTheme,
  { card: string; badge: string; previewBorder: string }
> = {
  emerald: {
    card: 'bg-gradient-to-br from-emerald-50/95 via-white to-amber-50/85 border-emerald-300 hover:border-emerald-500',
    badge: 'bg-emerald-100 text-emerald-950 border-emerald-300',
    previewBorder: 'border-emerald-200',
  },
  sky: {
    card: 'bg-gradient-to-br from-sky-50/95 via-white to-emerald-50/85 border-sky-300 hover:border-sky-500',
    badge: 'bg-sky-100 text-sky-950 border-sky-300',
    previewBorder: 'border-sky-200',
  },
  amber: {
    card: 'bg-gradient-to-br from-amber-50/95 via-white to-sky-50/85 border-amber-300 hover:border-orange-500',
    badge: 'bg-amber-100 text-amber-950 border-amber-300',
    previewBorder: 'border-amber-200',
  },
  rose: {
    card: 'bg-gradient-to-br from-rose-50/95 via-white to-amber-50/85 border-rose-300 hover:border-rose-500',
    badge: 'bg-rose-100 text-rose-950 border-rose-300',
    previewBorder: 'border-rose-200',
  },
};

function renderPreviewSvg(atlasId: MandarinAtlasId) {
  switch (atlasId) {
    case 'mandarin-atlas-lookalikes':
      return <AtlasMandarinLookalikesSvg mode="study" preview className="h-full max-w-full w-auto" />;
    case 'mandarin-atlas-radicals':
      return <AtlasMandarinRadicalsSvg mode="study" preview className="h-full max-w-full w-auto" />;
    case 'mandarin-atlas-tones':
      return <AtlasMandarinTonesSvg mode="study" preview className="h-full max-w-full w-auto" />;
    case 'mandarin-atlas-sentences':
      return <AtlasMandarinSentencesSvg mode="study" preview className="h-full max-w-full w-auto" />;
  }
}

/**
 * 2x2 single-screen Mandarin Visual Memory Atlas Hub (Hanlin 1A L1-L7) with live pure-vector previews.
 * - Single-screen zero scroll at 1024x768 & 1440x900
 * - Whole card is a single <button> (>= 56x56px, zero nested buttons)
 * - Every visible child Zhuyin text >= 22px; core prompt 30px (iPad) / 34px (Desktop)
 */
export function MandarinVisualAtlasHub({
  atlasProgress,
  onBackHome,
  onSelectAtlas,
  onOpenParentNotes,
}: MandarinVisualAtlasHubProps) {
  const completedCount = countCompletedMandarinAtlases(atlasProgress);

  return (
    <StageLayout
      title="考前 3 分鐘：國語圖像記憶圖鑑"
      backLabel="回首頁"
      onBack={onBackHome}
      onOpenParentNotes={onOpenParentNotes}
    >
      <div
        className="flex-1 min-h-0 flex flex-col gap-2.5 xl:gap-3.5 max-w-[1360px] w-full mx-auto"
        data-testid="mandarin-visual-atlas-hub"
      >
        {/* Top eye-care prompt & X / 4 completion pill */}
        <section className="shrink-0 rounded-2xl xl:rounded-3xl bg-white/95 border-2 border-emerald-300 shadow-sm px-4 xl:px-5 py-1.5 xl:py-2 flex items-center justify-between gap-3">
          <p
            className="min-w-0 text-[30px] xl:text-[34px] font-extrabold text-[#0F172A] leading-[1.28]"
            data-role="core-prompt"
            data-testid="mandarin-atlas-hub-prompt"
          >
            <ZhuyinText text="挑一張國語記憶圖，3 分鐘複習！" className="leading-[1.28]" />
          </p>
          <div
            className="shrink-0 rounded-2xl bg-emerald-100 border border-emerald-300 px-3.5 py-1 flex items-center gap-2.5"
            data-testid="mandarin-atlas-hub-progress"
          >
            <span className="text-[22px] xl:text-[24px] font-bold text-emerald-950 whitespace-nowrap">
              <ZhuyinText text="拼圖完成" className="leading-[1.2]" />
            </span>
            <span className="text-[24px] xl:text-[28px] font-extrabold text-emerald-700 font-clock-num leading-none whitespace-nowrap">
              {completedCount} ∕ {ALL_MANDARIN_ATLAS_IDS.length}
            </span>
          </div>
        </section>

        {/* 2x2 Single-Screen Mandarin Atlas Card Grid */}
        <section className="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-3 xl:gap-4 items-stretch">
          {MANDARIN_VISUAL_ATLAS_CATALOG.map((atlas) => {
            const cardProg = atlasProgress.cards[atlas.id];
            const isCompleted = cardProg?.puzzleCompleted ?? false;
            const exploredCount = cardProg?.exploredSlotIds.length ?? 0;
            const theme = THEME_STYLES[atlas.accentTheme];

            return (
              <button
                key={atlas.id}
                type="button"
                onClick={() => onSelectAtlas(atlas.id)}
                data-testid={`mandarin-atlas-card-${atlas.id}`}
                data-completed={isCompleted ? 'true' : 'false'}
                className={`min-w-[56px] min-h-[56px] rounded-2xl xl:rounded-3xl border-2 px-3.5 py-2 xl:px-5 xl:py-3 flex flex-col justify-between gap-1.5 xl:gap-2 text-left shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-amber-400 ${theme.card}`}
              >
                {/* Meta row: Lesson range pill + Status pill */}
                <div className="w-full shrink-0 flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-xl border px-2.5 py-0.5 text-[22px] font-bold leading-[1.2] whitespace-nowrap ${theme.badge}`}
                  >
                    <ZhuyinText text={atlas.lessonBadgeLabel} className="leading-[1.2]" />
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
                    className="shrink-0 text-[22px] font-extrabold text-emerald-600 leading-none"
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
