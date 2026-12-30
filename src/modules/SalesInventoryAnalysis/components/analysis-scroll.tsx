import { useQueryClient } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { RefreshControl, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useIsOnline } from '@/shared/hooks/use-is-online';
import { sizes } from '@/shared/theme/tokens';
import { Alert } from '@/shared/ui';
import { formatSyncedAt } from '@/shared/utils/format';

import { salesInventoryAnalysisKeys } from '../api/salesInventoryAnalysisKeys';

/**
 * The scroll of one tab. Pull down to ask the server again for what is on screen; the server
 * caches the figures, so this does not force a recalculation.
 */
export function AnalysisScroll({ children }: { children: ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  const online = useIsOnline();
  const queryClient = useQueryClient();
  const [pulling, setPulling] = useState(false);

  const pull = async () => {
    setPulling(true);
    try {
      await queryClient.refetchQueries({ queryKey: salesInventoryAnalysisKeys.all, type: 'active' });
    } finally {
      setPulling(false);
    }
  };

  const loadedAt = Math.max(
    0,
    ...queryClient
      .getQueryCache()
      .findAll({ queryKey: salesInventoryAnalysisKeys.all })
      .map((query) => query.state.dataUpdatedAt),
  );

  return (
    <ScrollView
      contentContainerClassName="gap-4 px-5"
      contentContainerStyle={{ paddingBottom: bottom + sizes.screenTopGap, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={pulling} onRefresh={pull} />}>
      {!online ? (
        <Alert
          tone="warning"
          message={
            loadedAt > 0
              ? `You are offline. Showing data from ${formatSyncedAt(loadedAt)}.`
              : 'You are offline.'
          }
        />
      ) : null}
      {children}
    </ScrollView>
  );
}
