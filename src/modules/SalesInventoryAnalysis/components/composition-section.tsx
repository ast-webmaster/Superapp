import { View } from 'react-native';

import { DonutRing, formatShare, rankSlices } from '@/shared/charts';
import { useColors } from '@/shared/theme/use-colors';
import { AppText } from '@/shared/ui';
import { formatCompactMoney } from '@/shared/utils/format';

import type { Composition, CompositionSlice } from '../types';
import { SectionTitle } from './section-title';

function Donut({
  title,
  total,
  parts,
}: {
  title: string;
  total: number;
  parts: CompositionSlice[];
}) {
  const colors = useColors();
  const slices = rankSlices(parts.map((part) => ({ key: part.name, label: part.name, value: part.sales })));

  return (
    <View className="gap-4 rounded-xl bg-surface p-4 shadow-card">
      <AppText variant="module-title" role="heading">
        {title}
      </AppText>
      {slices.length === 0 ? (
        <AppText variant="caption" tone="muted">
          No sales in this period.
        </AppText>
      ) : (
        <>
          <DonutRing slices={slices} label={title}>
            <AppText variant="label" tone="muted">
              Total
            </AppText>
            <AppText variant="caption-strong" style={{ fontVariant: ['tabular-nums'] }}>
              {formatCompactMoney(total)}
            </AppText>
          </DonutRing>
          <View className="gap-2">
            {slices.map((slice) => (
              <View
                key={slice.key}
                accessible
                aria-label={`${slice.label}, ${formatShare(slice.percentage)}, ${formatCompactMoney(slice.value)}`}
                className="flex-row items-center gap-3">
                <View
                  aria-hidden
                  className="size-3 rounded-pill"
                  style={{ backgroundColor: colors[slice.color] }}
                />
                <AppText variant="caption" numberOfLines={1} className="min-w-0 flex-1">
                  {slice.label}
                </AppText>
                <AppText variant="caption" tone="muted" style={{ fontVariant: ['tabular-nums'] }}>
                  {formatCompactMoney(slice.value)}
                </AppText>
                <AppText
                  variant="caption-strong"
                  className="w-14 text-right"
                  style={{ fontVariant: ['tabular-nums'] }}>
                  {formatShare(slice.percentage)}
                </AppText>
              </View>
            ))}
          </View>
        </>
      )}
    </View>
  );
}

/** Sales of the period by branch and by brand, each as a ring over its legend. */
export function CompositionSection({ data }: { data: Composition }) {
  return (
    <>
      <SectionTitle
        title="Sales by branch and brand"
        note={`Share of the total sales of ${data.acuan.periode}.`}
      />
      <Donut title="By branch" total={data.total} parts={data.branches} />
      <Donut title="By brand" total={data.total} parts={data.brands} />
    </>
  );
}
