import { View } from 'react-native';

import { AppText } from '@/shared/ui';
import { formatCompactMoney } from '@/shared/utils/format';

import type { Inventory, StockDiversityBranch, StockHealthBranch } from '../types';
import { formatNumber, formatPercent } from './number';
import { SectionTitle } from './section-title';
import { ShareBar } from './share-bar';

function HealthRow({ branch }: { branch: StockHealthBranch }) {
  const covered = branch.stock_value > 0 ? (branch.covered_value / branch.stock_value) * 100 : 0;
  const cover =
    branch.days === null
      ? 'No sales to measure cover'
      : `${formatNumber(branch.days)} days of cover`;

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
      <ShareBar percentage={covered} />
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
  return (
    <View
      accessible
      aria-label={`${branch.name}, ${branch.stocked_skus} of ${branch.sold_skus} sold SKUs in stock, ${formatPercent(branch.percent)}`}
      className="gap-2">
      <View className="flex-row items-baseline justify-between gap-3">
        <AppText variant="caption-strong" numberOfLines={1} className="min-w-0 shrink">
          {branch.name}
        </AppText>
        <AppText variant="caption-strong" style={{ fontVariant: ['tabular-nums'] }}>
          {formatPercent(branch.percent)}
        </AppText>
      </View>
      <ShareBar percentage={branch.percent} />
      <AppText variant="caption" tone="muted">
        {`${formatNumber(branch.stocked_skus)} of ${formatNumber(branch.sold_skus)} sold SKUs in stock`}
      </AppText>
    </View>
  );
}

/** Stock available per branch, summed over the brand groups. Biggest first. */
function stockPerBranch({ branches, brands }: Inventory['stock_by_branch']) {
  return branches
    .map((name) => ({
      name,
      qty: brands.reduce((sum, brand) => sum + (brand.branches[name] ?? 0), 0),
    }))
    .sort((a, b) => b.qty - a.qty);
}

/** What the stock looks like branch by branch: its value, how much of it will sell, and its range. */
export function BranchStock({ data }: { data: Inventory }) {
  const { health, diversity, stock_by_branch: stock } = data;
  const perBranch = stockPerBranch(stock);

  return (
    <>
      {health.branch.length > 0 ? (
        <>
          <SectionTitle
            title="Stock health"
            note={`Stock valued at recent prices. The bar is the part the run rate sells within ${health.horizon_days} days.`}
          />
          <View className="gap-4 rounded-xl bg-surface p-4 shadow-card">
            {health.branch.map((branch) => (
              <HealthRow key={branch.name} branch={branch} />
            ))}
          </View>
        </>
      ) : null}
      {diversity.branch.length > 0 ? (
        <>
          <SectionTitle
            title="Stock variety"
            note="How many of the SKUs a branch sold are still in stock there."
          />
          <View className="gap-4 rounded-xl bg-surface p-4 shadow-card">
            {diversity.branch.map((branch) => (
              <DiversityRow key={branch.name} branch={branch} />
            ))}
          </View>
        </>
      ) : null}
      {perBranch.length > 0 ? (
        <>
          <SectionTitle title="Stock by branch" note="Units available, all brand groups." />
          <View className="gap-3 rounded-xl bg-surface p-4 shadow-card">
            {perBranch.map((branch) => (
              <View
                key={branch.name}
                accessible
                aria-label={`${branch.name}, ${formatNumber(branch.qty)} units`}
                className="flex-row items-baseline justify-between gap-3">
                <AppText variant="caption" numberOfLines={1} className="min-w-0 shrink">
                  {branch.name}
                </AppText>
                <AppText variant="caption-strong" style={{ fontVariant: ['tabular-nums'] }}>
                  {formatNumber(branch.qty)}
                </AppText>
              </View>
            ))}
          </View>
        </>
      ) : null}
    </>
  );
}
