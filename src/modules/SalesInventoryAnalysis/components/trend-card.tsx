import { View } from 'react-native';

import { ComboChart, type ComboPoint } from '@/shared/charts';
import { AppText } from '@/shared/ui';
import { formatCompactMoney, formatMoney } from '@/shared/utils/format';

import type { ActivityTrendMonth, KpiSummary } from '../types';
import { DeltaPill } from './delta-pill';
import { formatNumber } from './number';
import { SectionTitle } from './section-title';

/** "Nov 2026" reads "Nov" and "Q4 2026" reads "Q4" under a column. */
const shortLabel = (label: string) => label.split(' ')[0] ?? label;

/** Percent change of `sales` against the entry before it; `null` for the first or after a zero. */
export function salesGrowth(trend: ActivityTrendMonth[], index: number): number | null {
  const before = trend[index - 1];
  const now = trend[index];
  if (!before || !now || before.sales === 0) return null;
  return Math.round(((now.sales - before.sales) / Math.abs(before.sales)) * 1000) / 10;
}

function ProductivityRow({ month, growth }: { month: ActivityTrendMonth; growth: number | null }) {
  return (
    <View
      accessible
      aria-label={`${month.label}, ${month.active_dealers} active dealers, sales ${formatMoney(month.sales)}`}
      className="flex-row items-center gap-3 py-2">
      <AppText variant="caption" className="w-20">
        {month.label}
      </AppText>
      <AppText
        variant="caption-strong"
        className="w-12 text-right"
        style={{ fontVariant: ['tabular-nums'] }}>
        {formatNumber(month.active_dealers)}
      </AppText>
      <View className="min-w-0 flex-1 items-end gap-1">
        <AppText variant="caption-strong" style={{ fontVariant: ['tabular-nums'] }}>
          {formatCompactMoney(month.sales)}
        </AppText>
        <DeltaPill value={growth} />
      </View>
    </View>
  );
}

/** Active dealers and sales per month or quarter: the chart, then the same figures as a table. */
export function TrendCard({ data }: { data: KpiSummary }) {
  const unit = data.acuan.tipe === 'quarterly' ? 'quarter' : 'month';
  const empty = !data.trend.some((item) => item.active_dealers > 0 || item.sales !== 0);
  const points: ComboPoint[] = data.trend.map((item) => ({
    key: item.key,
    label: item.label,
    short: shortLabel(item.label),
    bar: item.active_dealers,
    line: item.sales,
  }));
  // Newest first, like every other list in the app.
  const rows = data.trend.map((month, index) => ({ month, growth: salesGrowth(data.trend, index) })).reverse();

  return (
    <>
      <SectionTitle
        title={`Active dealers and sales per ${unit}`}
        note={`Last ${data.meta.trend_months} months up to ${data.acuan.periode}. Unique dealers and net sales.`}
      />
      <View className="gap-4 rounded-xl bg-surface p-4 shadow-card">
        {empty ? (
          <AppText variant="caption" tone="muted">
            No transactions in this range.
          </AppText>
        ) : (
          <ComboChart
            data={points}
            barName="Active dealers"
            lineName="Sales"
            formatBar={formatNumber}
            formatLine={formatMoney}
            formatLineAxis={(value) => formatCompactMoney(value).replace('Rp ', '')}
            label={`Active dealers and sales per ${unit}`}
          />
        )}
      </View>
      <SectionTitle title="Sales productivity" note={`Growth against the ${unit} before.`} />
      <View className="rounded-xl bg-surface px-4 py-2 shadow-card">
        <View className="flex-row gap-3 border-b border-border py-2">
          <AppText variant="label" tone="muted" className="w-20">
            Period
          </AppText>
          <AppText variant="label" tone="muted" className="w-12 text-right">
            Dealers
          </AppText>
          <AppText variant="label" tone="muted" className="min-w-0 flex-1 text-right">
            Sales
          </AppText>
        </View>
        {rows.map(({ month, growth }) => (
          <ProductivityRow key={month.key} month={month} growth={growth} />
        ))}
      </View>
    </>
  );
}
