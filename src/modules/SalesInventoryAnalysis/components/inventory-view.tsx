import { clsx } from 'clsx';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { AppText, Badge, Chip, EmptyState, focusRing } from '@/shared/ui';
import {
  formatCompactMoney,
  formatDateTime,
  formatMonth,
  sentenceCase,
} from '@/shared/utils/format';

import type { AnalysisFilters, Inventory, InventoryRow } from '../types';
import { BranchStock } from './branch-stock';
import { formatMoh, formatNumber } from './number';
import { SectionTitle, Stat } from './section-title';
import { mohBadge } from './status';

const ALL = '';

function InventoryCard({
  row,
  months,
}: {
  row: InventoryRow;
  months: Inventory['periode']['bulan'];
}) {
  const badge = mohBadge(row.status, row.status_label);
  const sold = months.map((month) => `${month.label} ${formatNumber(row.sales[month.key] ?? 0)}`);

  return (
    <View
      accessible
      aria-label={`${row.group}, ${row.status_label}, stock ${formatNumber(row.stock_available)}, months on hand ${formatMoh(row.moh)}`}
      className="gap-3 rounded-xl shadow-card bg-surface p-4">
      <View className="flex-row items-start justify-between gap-3">
        <AppText variant="caption-strong" numberOfLines={2} className="min-w-0 shrink">
          {row.group}
        </AppText>
        <Badge size="sm" {...badge} />
      </View>
      <View className="flex-row gap-3">
        <Stat label="Stock" value={formatNumber(row.stock_available)} />
        <Stat label="Run rate / month" value={formatNumber(row.avg_run_rate)} />
        <Stat label="Months on hand" value={formatMoh(row.moh)} />
      </View>
      <View className="flex-row gap-3">
        <Stat label="Stock value" value={formatCompactMoney(row.potential_revenue)} />
        <Stat label="Sales" value={formatCompactMoney(row.total_revenue)} />
        <Stat label="Incoming" value={formatNumber(row.incoming)} />
      </View>
      <AppText variant="caption" tone="muted">
        {`Sold: ${sold.join(' · ')}`}
      </AppText>
      <AppText variant="caption">{row.action}</AppText>
    </View>
  );
}

// The groups that need a look. "Normal" has no card: it is the one that needs nothing.
const ATTENTION = ['NEED_ORDER', 'OVERSTOCK', 'NO_MOVEMENT'] as const;

const CARD_TONE = { NEED_ORDER: 'danger', OVERSTOCK: 'warning', NO_MOVEMENT: 'neutral' } as const;

/** The rule behind a status, from the thresholds the server reports. */
function ruleOf(status: (typeof ATTENTION)[number], moh: AnalysisFilters['moh']): string {
  if (status === 'NEED_ORDER') return `Under ${formatNumber(moh.need_order_below)} months on hand`;
  if (status === 'OVERSTOCK') return `Over ${formatNumber(moh.normal_until)} months on hand`;
  return `No sales in ${formatNumber(moh.run_rate_months)} months`;
}

function StatusCards({
  data,
  rules,
  selected,
  onSelect,
}: {
  data: Inventory;
  rules?: AnalysisFilters['moh'];
  selected: string;
  onSelect: (status: string) => void;
}) {
  return (
    <View className="flex-row gap-3">
      {ATTENTION.map((status) => {
        const label =
          data.rows.find((row) => row.status === status)?.status_label ??
          sentenceCase(status.replace('_', ' ').toLowerCase());
        const count = data.summary[status] ?? 0;
        const on = selected === status;

        return (
          <Pressable
            key={status}
            role="button"
            aria-pressed={on}
            accessibilityState={{ selected: on }}
            aria-label={`${label}, ${count} brand groups`}
            onPress={() => onSelect(on ? ALL : status)}
            className={clsx(
              'min-h-touch min-w-0 flex-1 gap-2 rounded-xl p-3',
              on ? 'bg-ink' : 'bg-surface shadow-card active:bg-surface-gray',
              focusRing,
            )}>
            <AppText variant="label" tone={on ? 'on-ink-muted' : 'muted'} numberOfLines={2}>
              {label}
            </AppText>
            <AppText
              variant="display"
              tone={on ? 'on-primary' : 'ink'}
              style={{ fontVariant: ['tabular-nums'] }}>
              {formatNumber(count)}
            </AppText>
            {rules ? (
              <AppText variant="label" tone={on ? 'on-ink-muted' : 'muted'}>
                {ruleOf(status, rules)}
              </AppText>
            ) : null}
            <Badge
              size="xs"
              tone={on ? 'info' : CARD_TONE[status]}
              label={on ? 'Showing' : 'Brand groups'}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

/** Stock available against the average run rate, one card per brand group. */
export function InventoryView({
  data,
  rules,
}: {
  data: Inventory;
  rules?: AnalysisFilters['moh'];
}) {
  const [status, setStatus] = useState(ALL);
  const { bulan, months } = data.periode;
  const first = bulan[0];
  const last = bulan[bulan.length - 1];

  // One chip per status that has groups, with its count. The label is the one a row carries.
  const options = Object.entries(data.summary)
    .filter(([, count]) => count > 0)
    .map(([key, count]) => ({
      key,
      label: `${data.rows.find((row) => row.status === key)?.status_label ?? key} ${count}`,
    }));
  const rows = status === ALL ? data.rows : data.rows.filter((row) => row.status === status);

  if (data.rows.length === 0) {
    return (
      <EmptyState
        icon="box"
        title="No stock data"
        description="Nothing to analyze for your branches and brands yet."
      />
    );
  }

  return (
    <>
      <View className="gap-1">
        <AppText variant="caption" tone="muted">
          {first && last
            ? `Run rate over ${months} months, ${formatMonth(first.key)} to ${formatMonth(last.key)}.`
            : `Run rate over ${months} months.`}
        </AppText>
        {data.meta.last_stock_updated_at ? (
          <AppText variant="caption" tone="muted">
            {`Stock as of ${formatDateTime(data.meta.last_stock_updated_at)}.`}
          </AppText>
        ) : null}
      </View>
      <StatusCards data={data} rules={rules} selected={status} onSelect={setStatus} />
      <BranchStock data={data} />
      <SectionTitle title="Stock against run rate" note="Brand groups by months on hand." />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        role="group"
        aria-label="Status"
        contentContainerClassName="gap-2">
        <Chip
          outlined
          label={`All ${data.rows.length}`}
          selected={status === ALL}
          onPress={() => setStatus(ALL)}
        />
        {options.map((option) => (
          <Chip
            outlined
            key={option.key}
            label={option.label}
            selected={status === option.key}
            onPress={() => setStatus(option.key)}
          />
        ))}
      </ScrollView>
      {rows.map((row) => (
        <InventoryCard key={row.group} row={row} months={bulan} />
      ))}
    </>
  );
}
