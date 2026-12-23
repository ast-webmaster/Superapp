import { clsx } from 'clsx';
import { router } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { useState } from 'react';
import { View } from 'react-native';

import { toAppError } from '@/core/errors';
import { useCan } from '@/core/permissions';
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value';
import { useIsOnline } from '@/shared/hooks/use-is-online';
import {
  Alert,
  Button,
  EmptyState,
  Fab,
  IconButton,
  ListToolbar,
  Loading,
  Screen,
  StackedList,
} from '@/shared/ui';
import { formatSyncedAt } from '@/shared/utils/format';

import { VIEWS } from '../api/carReservationApi';
import { BookingCard } from '../components/booking-card';
import { BookingListSkeleton } from '../components/car-reservation-skeletons';
import { countFilters, FilterSheet, hasFilters } from '../components/filter-sheet';
import { availableViews, ViewFilter } from '../components/view-filter';
import { useBookings } from '../hooks/use-bookings';
import { carReservationRoutes } from '../navigation/routes';
import { useCarReservationFilter } from '../store/carReservationFilterStore';
import type { ListView } from '../types';

const EMPTY: Record<ListView, string> = {
  mine: 'You have no upcoming bookings.',
  grab: 'No Grab Code bookings yet.',
  awaiting: 'Nothing is waiting to be processed.',
  all: 'There are no bookings.',
};

export function CarReservationListScreen() {
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [filtering, setFiltering] = useState(false);
  const stored = useCarReservationFilter((state) => state.filters);
  const setFilters = useCarReservationFilter((state) => state.setFilters);
  const can = useCan();
  const online = useIsOnline();
  const canProcess = can('process_car_reservation');

  // A processor list stays closed to an account that lost the permission since it was chosen.
  const view = availableViews(canProcess).includes(stored.view) ? stored.view : 'mine';
  const filters = { ...stored, view };
  const takesSearch = VIEWS[view].search;
  const search = useDebouncedValue(query.trim());
  const {
    data,
    error,
    fetchStatus,
    dataUpdatedAt,
    isRefetching,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useBookings(filters, takesSearch ? search : '');

  const retry = (
    <Button variant="soft" onPress={() => refetch()}>
      Try again
    </Button>
  );

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerRight: () => (
            <>
              <IconButton
                size="sm"
                icon="calendar"
                label="Vehicle board"
                onPress={() => router.push(carReservationRoutes.board as never)}
              />
              {takesSearch ? (
                <IconButton
                  size="sm"
                  icon="search"
                  label="Search"
                  active={searching || query !== ''}
                  onPress={() => setSearching(true)}
                />
              ) : null}
            </>
          ),
        }}
      />
      <FilterSheet visible={filtering} onClose={() => setFiltering(false)} />
      <View className="pb-4 pt-2">
        <ListToolbar
          search={
            takesSearch
              ? {
                  open: searching,
                  onClose: () => setSearching(false),
                  value: query,
                  onChange: setQuery,
                  placeholder: 'Search by number, purpose, route or vehicle',
                }
              : undefined
          }
          onFilter={hasFilters(view) ? () => setFiltering(true) : undefined}
          filterCount={countFilters(filters)}>
          <ViewFilter
            value={view}
            canProcess={canProcess}
            onChange={(next) => setFilters({ view: next })}
          />
        </ListToolbar>
      </View>
      {data === undefined ? (
        error ? (
          <EmptyState
            icon="alert"
            title="Could not load bookings"
            description={toAppError(error).message}>
            {retry}
          </EmptyState>
        ) : fetchStatus === 'paused' ? (
          <EmptyState
            icon="alert"
            title="You are offline"
            description="Check your connection and try again.">
            {retry}
          </EmptyState>
        ) : (
          <BookingListSkeleton />
        )
      ) : (
        <>
          {!online ? (
            <Alert
              tone="warning"
              message={`You are offline. Showing data from ${formatSyncedAt(dataUpdatedAt)}.`}
              className="mx-5 mt-4"
            />
          ) : error ? (
            <Alert
              tone="warning"
              message={`Could not refresh. Showing data from ${formatSyncedAt(dataUpdatedAt)}.`}
              className="mx-5 mt-4"
            />
          ) : null}
          <StackedList
            data={data}
            keyExtractor={(item) => item.uuid}
            renderItem={({ item }) => <BookingCard item={item} />}
            ListEmptyComponent={
              <EmptyState
                icon="truck"
                title="Nothing here"
                description={
                  takesSearch && search
                    ? 'No bookings match your search.'
                    : countFilters(filters) > 0
                      ? 'No bookings match the filter.'
                      : EMPTY[view]
                }
              />
            }
            contentContainerClassName={clsx('gap-4 px-5 pb-28 pt-4', data.length === 0 && 'grow')}
            refreshing={isRefetching && !isFetchingNextPage}
            onRefresh={() => refetch()}
            onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
            }}
            ListFooterComponent={
              isFetchingNextPage ? <Loading label="Loading more bookings" /> : undefined
            }
          />
        </>
      )}
      {can('create_car_reservation') ? (
        <Fab
          label="New booking"
          onPress={() => router.push(carReservationRoutes.create as never)}
        />
      ) : null}
    </Screen>
  );
}
