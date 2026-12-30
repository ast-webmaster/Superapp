import { useLocalSearchParams } from 'expo-router';
import { RefreshControl, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { toAppError } from '@/core/errors';
import { useIsOnline } from '@/shared/hooks/use-is-online';
import { sizes } from '@/shared/theme/tokens';
import { useColors } from '@/shared/theme/use-colors';
import { Alert, Button, EmptyState, Screen } from '@/shared/ui';
import { formatSyncedAt } from '@/shared/utils/format';

import { ApprovalActions } from '../components/approval-actions';
import {
  AttachmentsSection,
  HistorySection,
  InfoSection,
  ItemsSection,
  PartiesSection,
  SummarySection,
} from '../components/purchase-request-detail-sections';
import { PurchaseRequestDetailSkeleton } from '../components/purchase-request-skeletons';
import { ReceiveActions } from '../components/receive-actions';
import { usePurchaseRequest } from '../hooks/use-purchase-request';
import { usePurchaseRequestFile } from '../hooks/use-purchase-request-file';

export function PurchaseRequestDetailScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bottom } = useSafeAreaInsets();
  const online = useIsOnline();
  const { data, error, fetchStatus, dataUpdatedAt, isRefetching, refetch } = usePurchaseRequest(id);
  const { download, pending } = usePurchaseRequestFile(id);

  const retry = (
    <Button variant="soft" onPress={() => refetch()}>
      Try again
    </Button>
  );

  if (data === undefined) {
    return (
      <Screen>
        {error ? (
          toAppError(error).code === 'not_found' ? (
            <EmptyState
              icon="clipboard"
              title="Request not found"
              description="It may have been removed, or you no longer have access to it."
            />
          ) : (
            <EmptyState
              icon="alert"
              title="Could not load this request"
              description={toAppError(error).message}>
              {retry}
            </EmptyState>
          )
        ) : fetchStatus === 'paused' ? (
          <EmptyState
            icon="alert"
            title="You are offline"
            description="Check your connection and try again.">
            {retry}
          </EmptyState>
        ) : (
          <PurchaseRequestDetailSkeleton />
        )}
      </Screen>
    );
  }

  const syncedAt = formatSyncedAt(dataUpdatedAt);
  const files = { onDownload: download, pending };
  const hasActionBar =
    data.allowed_actions.length > 0 || data.items.some((line) => line.can_receive);

  return (
    <Screen>
      {/* Under the native stack header: no top inset, only the standard gap. */}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-5"
        contentContainerStyle={{
          paddingTop: sizes.screenTopGap,
          // The decision bar owns the bottom inset when it is shown.
          paddingBottom: hasActionBar ? sizes.screenTopGap : bottom + sizes.screenTopGap,
        }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.primary}
          />
        }>
        {!online ? (
          <Alert tone="warning" message={`You are offline. Showing data from ${syncedAt}.`} />
        ) : error ? (
          <Alert tone="warning" message={`Could not refresh. Showing data from ${syncedAt}.`} />
        ) : null}
        <SummarySection detail={data} />
        <InfoSection detail={data} />
        <PartiesSection detail={data} />
        <ItemsSection detail={data} {...files} />
        <AttachmentsSection detail={data} {...files} />
        <HistorySection detail={data} />
      </ScrollView>
      <ApprovalActions detail={data} online={online} />
      <ReceiveActions detail={data} online={online} />
    </Screen>
  );
}
