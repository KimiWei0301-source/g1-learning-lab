import type { UnitId } from '../../types/learning';
import { DinoBadge } from '../../units/math-1a-unit06-addition/components/DinoBadges';
import { ShapeBadge } from '../../units/math-1a-unit07-shapes/components/ShapeBadges';
import { SportsRaceBadge } from '../../units/math-1a-unit08-subtraction/components/SportsRaceBadges';
import { TrainBadge } from '../../units/math-1a-unit09-clock/components/TrainBadges';
import { DeepThinkingBadge } from '../../units/math-1a-deep-thinking/components/DeepThinkingBadges';
import { MandarinL01Badge } from '../../units/mandarin-1a-lesson01-walk/components/MandarinL01Badges';
import { MandarinL02Badge } from '../../units/mandarin-1a-lesson02-wind/components/MandarinL02Badges';
import { MandarinL03Badge } from '../../units/mandarin-1a-lesson03-train/components/MandarinL03Badges';
import { MandarinL04Badge } from '../../units/mandarin-1a-lesson04-ask/components/MandarinL04Badges';
import { MandarinL05Badge } from '../../units/mandarin-1a-lesson05-slide/components/MandarinL05Badges';
import { MandarinL06Badge } from '../../units/mandarin-1a-lesson06-swing/components/MandarinL06Badges';
import { MandarinL07Badge } from '../../units/mandarin-1a-lesson07-echo/components/MandarinL07Badges';

export interface UnitBadgeIconProps {
  unitId: UnitId;
  badgeId: string;
  unlocked: boolean;
  sizeClass?: string;
}

/**
 * Shared badge icon dispatcher rendering each unit's original pure-vector SVG badge set.
 */
export function UnitBadgeIcon({
  unitId,
  badgeId,
  unlocked,
  sizeClass = 'w-16 h-16',
}: UnitBadgeIconProps) {
  if (unitId === 'math-1a-unit06-addition') {
    return <DinoBadge badgeId={badgeId} unlocked={unlocked} sizeClass={sizeClass} />;
  }
  if (unitId === 'math-1a-unit07-shapes') {
    return <ShapeBadge badgeId={badgeId} unlocked={unlocked} sizeClass={sizeClass} />;
  }
  if (unitId === 'math-1a-unit08-subtraction') {
    return <SportsRaceBadge badgeId={badgeId} unlocked={unlocked} sizeClass={sizeClass} />;
  }
  if (unitId === 'math-1a-deep-thinking') {
    return <DeepThinkingBadge badgeId={badgeId} unlocked={unlocked} sizeClass={sizeClass} />;
  }
  if (unitId === 'mandarin-1a-lesson01-walk') {
    return <MandarinL01Badge badgeId={badgeId} unlocked={unlocked} sizeClass={sizeClass} />;
  }
  if (unitId === 'mandarin-1a-lesson02-wind') {
    return <MandarinL02Badge badgeId={badgeId} unlocked={unlocked} sizeClass={sizeClass} />;
  }
  if (unitId === 'mandarin-1a-lesson03-train') {
    return <MandarinL03Badge badgeId={badgeId} unlocked={unlocked} sizeClass={sizeClass} />;
  }
  if (unitId === 'mandarin-1a-lesson04-ask') {
    return <MandarinL04Badge badgeId={badgeId} unlocked={unlocked} sizeClass={sizeClass} />;
  }
  if (unitId === 'mandarin-1a-lesson05-slide') {
    return <MandarinL05Badge badgeId={badgeId} unlocked={unlocked} sizeClass={sizeClass} />;
  }
  if (unitId === 'mandarin-1a-lesson06-swing') {
    return <MandarinL06Badge badgeId={badgeId} unlocked={unlocked} sizeClass={sizeClass} />;
  }
  if (unitId === 'mandarin-1a-lesson07-echo') {
    return <MandarinL07Badge badgeId={badgeId} unlocked={unlocked} sizeClass={sizeClass} />;
  }
  return <TrainBadge badgeId={badgeId} unlocked={unlocked} sizeClass={sizeClass} />;
}
