import { clsx } from 'clsx';
import { type Href } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useIsOnline } from '@/shared/hooks/use-is-online';
import { sizes } from '@/shared/theme/tokens';
import { useColors } from '@/shared/theme/use-colors';
import {
  Alert,
  AppText,
  Badge,
  Button,
  focusRing,
  IconButton,
  MorphLink,
  Screen,
} from '@/shared/ui';
import { formatSyncedAt } from '@/shared/utils/format';
import { addDays, todayIso } from '@/shared/utils/iso-day';

import { BoardSkeleton } from '../components/car-reservation-skeletons';
import { DateField } from '../components/date-field';
import { QueryStatus } from '../components/query-status';
import { statusBadge } from '../components/status';
import { useBoard } from '../hooks/use-availability';
import { carReservationRoutes } from '../navigation/routes';
import type { BoardBooking } from '../types';

function BookingRow({ booking }: { booking: BoardBooking }) {
  return (
    <MorphLink href={carReservationRoutes.detail(booking.uuid) as Href}>
      <Pressable
        role="button"
        aria-label={`${booking.number}, ${booking.time_label}, booked by ${booking.booker}`}
        className={clsx(
          'min-h-touch gap-1 rounded-sm bg-surface-gray px-3 py-2 active:bg-border',
          focusRing,
        )}>
        <View className="flex-row items-center justify-between gap-3">
          <AppText variant="caption-strong">{booking.time_label}</AppText>
          <View className="flex-row items-center gap-2">
            {booking.is_mine ? <Badge size="sm" tone="info" label="You" /> : null}
            <Badge size="sm" {...statusBadge(booking.status)} />
          </View>
        </View>
        <AppText variant="label" tone="muted" numberOfLines={1}>
          {`${booking.number} · ${booking.booker}`}
        </AppText>
        <AppText variant="label" tone="muted" numberOfLines={1}>
          {booking.route}
        </AppText>
      </Pressable>
    </MorphLink>
  );
}

function ResourceCard({
  name,
  caption,
  bookings,
}: {
  name: string;
  caption: string;
  bookings: BoardBooking[];
}) {
  return (
    <View className="gap-3 rounded-xl shadow-card bg-surface p-4">
      <View className="gap-1">
        <AppText variant="module-title" numberOfLines={1}>
          {name}
        </AppText>
        {caption ? (
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {caption}
          </AppText>
        ) : null}
      </View>
      {bookings.length > 0 ? (
        <View className="gap-2">
          {bookings.map((booking) => (
            <BookingRow key={booking.uuid} booking={booking} />
          ))}
        </View>
      ) : (
        <AppText variant="caption" tone="muted">
          Free all day.
        </AppText>
      )}
    </View>
  );
}

/** Every vehicle and driver with who holds them on one day. Opens on today. */
export function CarReservationBoardScreen() {
  const colors = useColors();
  const [date, setDate] = useState(todayIso);
  const { bottom } = useSafeAreaInsets();
  const online = useIsOnline();
  const { data, error, fetchStatus, dataUpdatedAt, isRefetching, refetch } = useBoard(date);

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerRight: () =>
            date !== todayIso() ? (
              <Button size="sm" variant="soft" onPress={() => setDate(todayIso())}>
                Today
              </Button>
            ) : null,
        }}
      />
      <View className="flex-row items-end gap-2 px-5 pb-4 pt-2">
        <IconButton
          size="sm"
          icon="chevron-left"
          label="Previous day"
          onPress={() => setDate(addDays(date, -1))}
        />
        <View className="min-w-0 flex-1">
          <DateField label="Date" value={date} onChange={setDate} />
        </View>
        <IconButton
          size="sm"
          icon="chevron-right"
          label="Next day"
          onPress={() => setDate(addDays(date, 1))}
        />
      </View>
      {data === undefined ? (
        error || fetchStatus === 'paused' ? (
          <QueryStatus
            subject="the board"
            error={error}
            offline={fetchStatus === 'paused'}
            onRetry={() => void refetch()}
          />
        ) : (
          <BoardSkeleton />
        )
      ) : (
        <ScrollView
          contentContainerClassName="gap-4 px-5"
          contentContainerStyle={{ paddingBottom: bottom + sizes.screenTopGap }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => void refetch()}
              tintColor={colors.primary}
            />
          }>
          {!online ? (
            <Alert
              tone="warning"
              message={`You are offline. Showing data from ${formatSyncedAt(dataUpdatedAt)}.`}
            />
          ) : error ? (
            <Alert
              tone="warning"
              message={`Could not refresh. Showing data from ${formatSyncedAt(dataUpdatedAt)}.`}
            />
          ) : null}
          <AppText variant="title" role="heading">
            Vehicles
          </AppText>
          {data.vehicles.map((vehicle) => (
            <ResourceCard
              key={vehicle.uuid}
              name={vehicle.name}
              caption={[vehicle.plate_number, vehicle.capacity ? `${vehicle.capacity} seats` : null]
                .filter(Boolean)
                .join(' · ')}
              bookings={vehicle.bookings}
            />
          ))}
          {data.drivers.length > 0 ? (
            <>
              <AppText variant="title" role="heading">
                Drivers
              </AppText>
              {data.drivers.map((driver) => (
                <ResourceCard
                  key={driver.uuid}
                  name={driver.name}
                  caption={driver.phone ?? ''}
                  bookings={driver.bookings}
                />
              ))}
            </>
          ) : null}
        </ScrollView>
      )}
    </Screen>
  );
}
