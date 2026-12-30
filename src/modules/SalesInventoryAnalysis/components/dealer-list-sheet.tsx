import { useState } from 'react';
import { View } from 'react-native';

import { toAppError } from '@/core/errors';
import {
  Alert,
  AppText,
  Button,
  EmptyState,
  Loading,
  SegmentedControl,
  Sheet,
} from '@/shared/ui';
import { formatCompactMoney, formatMoney } from '@/shared/utils/format';

import { useDealerList } from '../hooks/use-analysis';
import type { DealerMetric, ListedDealer, Tipe } from '../types';
import { formatNumber, formatPercent } from './number';
import { PAGE, ShowMore } from './show-more';

export const METRICS = [
  { value: 'active', label: 'Active' },
  { value: 'new', label: 'New' },
  { value: 'repeat', label: 'Repeat' },
  { value: 'lost', label: 'Lost' },
] as const;

const TITLES: Record<DealerMetric, string> = {
  active: 'Active dealers',
  new: 'New dealers',
  repeat: 'Repeat dealers',
  lost: 'Lost dealers',
};

function DealerRow({ dealer }: { dealer: ListedDealer }) {
  const name = dealer.customer_name ?? dealer.customer_code;
  const place = [dealer.customer_code, dealer.customer_city].filter(Boolean).join(' · ');

  return (
    <View
      accessible
      aria-label={`${name}, ${formatMoney(dealer.sales)}, ${dealer.transaksi} orders`}
      className="gap-1 rounded-sm bg-surface-gray p-3">
      <View className="flex-row items-start justify-between gap-3">
        <AppText variant="body-strong" numberOfLines={2} className="min-w-0 shrink">
          {name}
        </AppText>
        <AppText variant="body-strong" style={{ fontVariant: ['tabular-nums'] }}>
          {formatCompactMoney(dealer.sales)}
        </AppText>
      </View>
      <AppText variant="caption" tone="muted" numberOfLines={1}>
        {`${place} · ${formatNumber(dealer.transaksi)} orders`}
      </AppText>
    </View>
  );
}

export interface DealerListSheetProps {
  metric: DealerMetric;
  tipe: Tipe;
  visible: boolean;
  onMetric: (metric: DealerMetric) => void;
  onClose: () => void;
}

/** The dealers behind one tile, with a pill to move to another kind without closing the sheet. */
export function DealerListSheet({ metric, tipe, visible, onMetric, onClose }: DealerListSheetProps) {
  const { data, error, isPending, refetch } = useDealerList(metric, tipe, visible);
  const [shown, setShown] = useState(PAGE);

  return (
    <Sheet visible={visible} title={TITLES[metric]} onClose={onClose}>
      <View className="gap-4">
        <SegmentedControl
          fullWidth
          label="Kind of dealer"
          options={METRICS}
          value={metric}
          onChange={(value) => {
            setShown(PAGE);
            onMetric(value as DealerMetric);
          }}
        />
        {data ? (
          <>
            <AppText variant="caption" tone="muted">
              {`${data.current.label} against ${data.previous.label}: ${formatNumber(data.active.current)} active (${formatPercent(data.active.growth)}), ${formatNumber(data.new)} new, ${formatNumber(data.repeat)} repeat, ${formatNumber(data.lost)} lost. Sales are of ${data.sales_period}.`}
            </AppText>
            {data.dealers.length === 0 ? (
              <EmptyState icon="users" title="No dealers" description="No dealer fits this group." />
            ) : (
              <View className="gap-3">
                {data.dealers.slice(0, shown).map((dealer) => (
                  <DealerRow key={dealer.customer_code} dealer={dealer} />
                ))}
                <ShowMore
                  shown={shown}
                  total={data.dealers.length}
                  onPress={() => setShown((count) => count + PAGE)}
                />
              </View>
            )}
          </>
        ) : error ? (
          <View className="gap-3">
            <Alert tone="danger" message={toAppError(error).message} />
            <Button variant="soft" onPress={() => refetch()}>
              Try again
            </Button>
          </View>
        ) : isPending ? (
          <Loading label="Loading dealers" />
        ) : null}
      </View>
    </Sheet>
  );
}
