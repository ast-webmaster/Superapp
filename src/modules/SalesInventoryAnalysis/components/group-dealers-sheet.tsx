import { View } from 'react-native';

import { toAppError } from '@/core/errors';
import { Alert, AppText, Button, EmptyState, Loading, Sheet } from '@/shared/ui';
import { formatCompactMoney, formatDate, formatMoney } from '@/shared/utils/format';

import { useGroupDealers } from '../hooks/use-analysis';
import type { GroupDealer } from '../types';
import { formatNumber, formatPercent } from './number';
import { ShareBar } from './share-bar';

function DealerRow({ dealer }: { dealer: GroupDealer }) {
  return (
    <View
      accessible
      aria-label={`${dealer.customer_name}, ${formatMoney(dealer.sales)}, ${formatPercent(dealer.percentage)} of the group, ${dealer.transaksi} orders`}
      className="gap-2 rounded-sm bg-surface-gray p-3">
      <View className="flex-row items-start justify-between gap-3">
        <View className="min-w-0 shrink gap-1">
          <AppText variant="body-strong" numberOfLines={2}>
            {dealer.customer_name}
          </AppText>
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {[dealer.customer_code, dealer.customer_city].filter(Boolean).join(' · ')}
          </AppText>
        </View>
        <AppText variant="body-strong" style={{ fontVariant: ['tabular-nums'] }}>
          {formatCompactMoney(dealer.sales)}
        </AppText>
      </View>
      <ShareBar percentage={dealer.percentage} />
      <AppText variant="caption" tone="muted">
        {`${formatPercent(dealer.percentage)} of the group · ${formatNumber(dealer.transaksi)} orders`}
      </AppText>
    </View>
  );
}

export interface GroupDealersSheetProps {
  /** The group last opened. It stays while the sheet closes, so the content does not blank out. */
  group: string;
  visible: boolean;
  onClose: () => void;
}

/** The dealers that bought a brand group this month, biggest first. */
export function GroupDealersSheet({ group, visible, onClose }: GroupDealersSheetProps) {
  const { data, error, isPending, refetch } = useGroupDealers(group, visible);

  return (
    <Sheet visible={visible} title={group} onClose={onClose}>
      {data ? (
        data.dealers.length === 0 ? (
          <EmptyState
            icon="users"
            title="No dealers"
            description="No dealer in your scope has bought this group this month."
          />
        ) : (
          <View className="gap-3">
            <AppText variant="caption" tone="muted">
              {`${formatNumber(data.dealer_count)} dealers, ${formatMoney(data.total)} from ${formatDate(`${data.acuan.periode}-01`)} to ${formatDate(data.acuan.tanggal)}.`}
            </AppText>
            {data.dealers.map((dealer) => (
              <DealerRow key={dealer.customer_code} dealer={dealer} />
            ))}
          </View>
        )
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
    </Sheet>
  );
}
