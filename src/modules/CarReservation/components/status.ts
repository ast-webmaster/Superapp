import type { BadgeProps } from '@/shared/ui';
import { sentenceCase } from '@/shared/utils/format';

type Tone = NonNullable<BadgeProps['tone']>;

const known: Record<string, { label: string; tone: Tone }> = {
  'AWAITING PROCESS': { label: 'Awaiting process', tone: 'warning' },
  CONFIRMED: { label: 'Confirmed', tone: 'success' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
  CANCELED: { label: 'Canceled', tone: 'neutral' },
};

/** The four statuses the app knows. The API may send another: shown as sent. */
export const GRAB_STATUSES = ['AWAITING PROCESS', 'CONFIRMED', 'REJECTED', 'CANCELED'] as const;

export function statusLabel(status: string): string {
  return known[status]?.label ?? sentenceCase(status);
}

export function statusBadge(status: string): Pick<BadgeProps, 'label' | 'tone'> {
  return known[status] ?? { label: sentenceCase(status), tone: 'neutral' };
}
