import { Badge } from '@/shared/ui';

import { formatNumber } from './number';

export interface DeltaPillProps {
  /** Change against the period before; `null` when there is nothing to compare. */
  value: number | null;
  /** "%" for a percent change, " pts" for points of a percentage. */
  unit?: string;
  /** What the change is against, such as "vs Okt 2026". Shown after the figure. */
  against?: string;
  size?: 'md' | 'sm';
}

/** A change as a pill: up in green, down in red, with an arrow, so it is never color only. */
export function DeltaPill({ value, unit = '%', against, size = 'sm' }: DeltaPillProps) {
  if (value === null) return null;

  const sign = value > 0 ? '+' : value < 0 ? '-' : '';
  const label = `${sign}${formatNumber(Math.abs(value))}${unit}${against ? ` ${against}` : ''}`;
  const look =
    value > 0
      ? ({ tone: 'success', icon: 'arrow-up' } as const)
      : value < 0
        ? ({ tone: 'danger', icon: 'arrow-down' } as const)
        : ({ tone: 'neutral', icon: 'arrow-right' } as const);

  return <Badge size={size} label={label} {...look} />;
}
