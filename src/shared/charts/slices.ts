import type { ColorToken } from '@/shared/theme/tokens';

/** Colors of a ranking's named parts, largest first. Every part after them shares one neutral. */
const PALETTE: readonly ColorToken[] = [
  'chart-first',
  'chart-second',
  'chart-third',
  'chart-fourth',
  'accent',
  'hazel',
  'blue',
];
const REST: ColorToken = 'control-off';

export type DonutSlice = {
  key: string;
  label: string;
  value: number;
  color: ColorToken;
  /** Its part of the whole, 0 to 100. */
  percentage: number;
};

/** "<1%" rather than "0%" for a part that did sell something. */
export function formatShare(percentage: number): string {
  if (percentage > 0 && percentage < 1) return '<1%';
  return `${Math.round(percentage * 10) / 10}%`;
}

/**
 * The slices of a ring: the largest `named` parts by name, the rest together as "Others". Parts
 * with nothing in them are dropped. A single leftover keeps its name, since "Others" would hide
 * one part behind a vaguer word.
 */
export function rankSlices(
  items: { key: string; label: string; value: number }[],
  named = PALETTE.length,
): DonutSlice[] {
  const positive = items.filter((item) => item.value > 0).sort((a, b) => b.value - a.value);
  const total = positive.reduce((sum, item) => sum + item.value, 0);
  const share = (value: number) => (total > 0 ? (value / total) * 100 : 0);

  const keep = positive.length > named + 1 ? named : positive.length;
  const slices: DonutSlice[] = positive.slice(0, keep).map((item, index) => ({
    ...item,
    color: PALETTE[index] ?? REST,
    percentage: share(item.value),
  }));

  const rest = positive.slice(keep);
  if (rest.length > 0) {
    const value = rest.reduce((sum, item) => sum + item.value, 0);
    slices.push({ key: 'others', label: 'Others', value, color: REST, percentage: share(value) });
  }
  return slices;
}
