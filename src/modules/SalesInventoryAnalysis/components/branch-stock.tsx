import { clsx } from 'clsx';
import { ScrollView, View } from 'react-native';

import { AppText, Badge } from '@/shared/ui';
import { formatCompactMoney } from '@/shared/utils/format';

import type { Inventory, StockDiversityBranch, StockHealthBranch } from '../types';
import { formatNumber, formatPercent } from './number';
import { SectionTitle } from './section-title';

/** A branch where this share of the SKUs it sold is out of stock or more reads as a warning. */
export const OUT_OF_STOCK_DANGER = 20;

type Tone = 'success' | 'warning' | 'danger';

/** Share of sold SKUs that are out of stock now: none is fine, 20% or more is serious. */
export function outOfStock(branch: StockDiversityBranch): {
  count: number;
  percent: number;
  tone: Tone;
} {
  const count = Math.max(branch.sold_skus - branch.stocked_skus, 0);
  const percent = branch.sold_skus > 0 ? (count / branch.sold_skus) * 100 : 0;
  const tone = count === 0 ? 'success' : percent >= OUT_OF_STOCK_DANGER ? 'danger' : 'warning';
  return { count, percent, tone };
}

const FILL: Record<Tone, string> = {
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
};

function Legend({ items }: { items: { label: string; className: string }[] }) {
  return (
    <View aria-hidden className="flex-row flex-wrap gap-x-4 gap-y-1">
      {items.map((item) => (
        <View key={item.label} className="flex-row items-center gap-2">
          <View className={clsx('size-2.5 rounded-sm', item.className)} />
          <AppText variant="label" tone="muted">
            {item.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

function HealthRow({ branch, max }: { branch: StockHealthBranch; max: number }) {
  const cover =
    branch.days === null
      ? 'No sales to measure cover'
      : `${formatNumber(branch.days)} days of cover`;
  const whole = max > 0 ? (Math.max(branch.stock_value, 0) / max) * 100 : 0;
  const covered = branch.stock_value > 0 ? (branch.covered_value / branch.stock_value) * 100 : 0;

  return (
    <View
      accessible
      aria-label={`${branch.name}, stock ${formatCompactMoney(branch.stock_value)}, covered ${formatCompactMoney(branch.covered_value)}, excess ${formatCompactMoney(branch.excess_value)}, ${cover}`}
      className="gap-2">
      <View className="flex-row items-baseline justify-between gap-3">
        <AppText variant="caption-strong" numberOfLines={1} className="min-w-0 shrink">
          {branch.name}
        </AppText>
        <AppText variant="caption-strong" style={{ fontVariant: ['tabular-nums'] }}>
          {formatCompactMoney(branch.stock_value)}
        </AppText>
      </View>
      {/* The bar is as long as the branch's stock is large next to the biggest branch. */}
      <View aria-hidden className="h-3 flex-row">
        <View
          style={{ width: `${whole}%` }}
          className="h-full flex-row overflow-hidden rounded-pill">
          <View style={{ width: `${covered}%` }} className="h-full bg-blue" />
          <View className="h-full flex-1 bg-danger" />
        </View>
      </View>
      <AppText variant="caption" tone="muted">
        {`Covered ${formatCompactMoney(branch.covered_value)} · Excess ${formatCompactMoney(branch.excess_value)} · ${cover}`}
      </AppText>
      {branch.unpriced_skus > 0 ? (
        <AppText variant="caption" tone="muted">
          {`${formatNumber(branch.unpriced_skus)} SKUs have no price and are left out of the value.`}
        </AppText>
      ) : null}
    </View>
  );
}

function DiversityRow({ branch }: { branch: StockDiversityBranch }) {
  const { count, percent, tone } = outOfStock(branch);

  return (
    <View
      accessible
      aria-label={`${branch.name}, ${count} of ${branch.sold_skus} sold SKUs out of stock, ${formatPercent(percent)}`}
      className="gap-2">
      <View className="flex-row items-center justify-between gap-3">
        <AppText variant="caption-strong" numberOfLines={1} className="min-w-0 shrink">
          {branch.name}
        </AppText>
        <Badge
          size="sm"
          tone={tone}
          icon={tone === 'success' ? 'check' : undefined}
          label={`${formatNumber(count)} out (${formatNumber(Math.round(percent))}%)`}
        />
      </View>
      <View aria-hidden className="h-2 overflow-hidden rounded-pill bg-primary-soft">
        <View
          style={{ width: `${Math.min(percent, 100)}%` }}
          className={clsx('h-full rounded-pill', FILL[tone])}
        />
      </View>
      <AppText variant="caption" tone="muted">
        {`${formatNumber(count)} of ${formatNumber(branch.sold_skus)} sold SKUs out of stock`}
      </AppText>
    </View>
  );
}

const CELL = 'w-20 items-center justify-center';

/** Stock available per brand and branch. The deeper the cell, the more stock; red is negative. */
function StockGrid({ stock }: { stock: Inventory['stock_by_branch'] }) {
  const brands = [...stock.brands].sort((a, b) => b.total - a.total);
  const peak = Math.max(1, ...brands.flatMap((brand) => Object.values(brand.branches)));

  return (
    <View className="rounded-xl bg-surface p-4 shadow-card">
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View className="gap-1">
          <View className="flex-row items-end gap-1">
            <AppText variant="label" tone="muted" className="w-28">
              Brand
            </AppText>
            {stock.branches.map((name) => (
              <AppText
                key={name}
                variant="label"
                tone="muted"
                numberOfLines={2}
                className={clsx(CELL, 'text-center')}>
                {name}
              </AppText>
            ))}
            <AppText variant="label" tone="muted" className={clsx(CELL, 'text-center')}>
              Total
            </AppText>
          </View>
          {brands.map((brand) => (
            <View key={brand.group} className="flex-row items-center gap-1">
              <AppText variant="caption" numberOfLines={2} className="w-28">
                {brand.group}
              </AppText>
              {stock.branches.map((name) => {
                const qty = brand.branches[name] ?? 0;
                return (
                  <View
                    key={name}
                    accessible
                    aria-label={`${brand.group}, ${name}, ${formatNumber(qty)} units`}
                    className={clsx(CELL, 'h-10 overflow-hidden rounded-sm bg-surface-gray')}>
                    {qty !== 0 ? (
                      <View
                        aria-hidden
                        className={clsx('absolute inset-0', qty < 0 ? 'bg-danger-bg' : 'bg-accent')}
                        style={{ opacity: qty < 0 ? 1 : 0.2 + (Math.min(qty, peak) / peak) * 0.8 }}
                      />
                    ) : null}
                    <AppText variant="caption" style={{ fontVariant: ['tabular-nums'] }}>
                      {formatNumber(qty)}
                    </AppText>
                  </View>
                );
              })}
              <AppText
                variant="caption-strong"
                className={clsx(CELL, 'text-center')}
                style={{ fontVariant: ['tabular-nums'] }}>
                {formatNumber(brand.total)}
              </AppText>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

/** What the stock looks like branch by branch: its value, how much of it will sell, and its range. */
export function BranchStock({ data }: { data: Inventory }) {
  const { health, diversity, stock_by_branch: stock } = data;
  const maxStock = Math.max(0, ...health.branch.map((branch) => branch.stock_value));

  return (
    <>
      {health.branch.length > 0 ? (
        <>
          <SectionTitle
            title="Stock health by branch"
            note={`Stock valued at recent prices. Blue is what the run rate sells within ${health.horizon_days} days, red is the rest.`}
          />
          <View className="gap-4 rounded-xl bg-surface p-4 shadow-card">
            <Legend
              items={[
                { label: `Sells within ${health.horizon_days} days`, className: 'bg-blue' },
                { label: 'Excess', className: 'bg-danger' },
              ]}
            />
            {health.branch.map((branch) => (
              <HealthRow key={branch.name} branch={branch} max={maxStock} />
            ))}
          </View>
        </>
      ) : null}
      {diversity.branch.length > 0 ? (
        <>
          <SectionTitle
            title="Stock variety by branch"
            note="SKUs a branch sold in the period that are out of stock there now. Red is 20% or more."
          />
          <View className="gap-4 rounded-xl bg-surface p-4 shadow-card">
            {[...diversity.branch]
              .sort((a, b) => outOfStock(b).percent - outOfStock(a).percent)
              .map((branch) => (
                <DiversityRow key={branch.name} branch={branch} />
              ))}
          </View>
        </>
      ) : null}
      {stock.brands.length > 0 ? (
        <>
          <SectionTitle
            title="Stock available by brand and branch"
            note="Units, biggest brand first. The deeper the cell, the more stock; red is negative."
          />
          <StockGrid stock={stock} />
        </>
      ) : null}
    </>
  );
}
