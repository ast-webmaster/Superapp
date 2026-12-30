import type { UseQueryResult } from '@tanstack/react-query';
import { clsx } from 'clsx';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { toAppError } from '@/core/errors';
import { Alert, Button, EmptyState, Skeleton, SkeletonGroup } from '@/shared/ui';

function CardSkeleton() {
  return (
    <View className="gap-3 rounded-xl bg-surface p-4 shadow-card">
      <View className="flex-row justify-between gap-3">
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-6 w-20 rounded-pill" />
      </View>
      <Skeleton className="h-2 w-full rounded-pill" />
      <View className="flex-row gap-3">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="h-10 flex-1" />
      </View>
    </View>
  );
}

export interface QuerySectionProps<T> {
  query: UseQueryResult<T>;
  /** What is loaded, for the messages: "inventory", "sales summary". */
  subject: string;
  children: (data: T) => ReactNode;
}

/**
 * One block's data states inside a shared scroll: a skeleton on the first load, an error or offline
 * message with retry, and over loaded data a notice when a refresh failed. While a new filter or
 * period loads, the earlier figures stay, dimmed.
 */
export function QuerySection<T>({ query, subject, children }: QuerySectionProps<T>) {
  const { data, error, fetchStatus, isPlaceholderData, refetch } = query;

  if (data === undefined) {
    if (error) {
      const { code, message } = toAppError(error);
      return code === 'forbidden' ? (
        <EmptyState
          icon="lock"
          title="No access to Sales & Inventory Analysis"
          description="Your account cannot read this analysis. Ask an admin if you think this is wrong."
        />
      ) : (
        <EmptyState icon="alert" title={`Could not load ${subject}`} description={message}>
          <Button variant="soft" onPress={() => refetch()}>
            Try again
          </Button>
        </EmptyState>
      );
    }
    if (fetchStatus === 'paused') {
      return (
        <EmptyState
          icon="alert"
          title="You are offline"
          description="Check your connection and try again.">
          <Button variant="soft" onPress={() => refetch()}>
            Try again
          </Button>
        </EmptyState>
      );
    }
    return (
      <SkeletonGroup label={`Loading ${subject}`} className="gap-4">
        <CardSkeleton />
        <CardSkeleton />
      </SkeletonGroup>
    );
  }

  return (
    <View aria-busy={isPlaceholderData} className={clsx('gap-4', isPlaceholderData && 'opacity-60')}>
      {error ? <Alert tone="warning" message={`Could not refresh ${subject}. Showing earlier data.`} /> : null}
      {children(data)}
    </View>
  );
}
