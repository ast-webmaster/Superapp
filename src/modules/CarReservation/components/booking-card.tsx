import { clsx } from 'clsx';
import { type Href } from 'expo-router';
import { Pressable, View } from 'react-native';

import { AppText, Badge, focusRing, MorphLink } from '@/shared/ui';
import { formatDate } from '@/shared/utils/format';

import { carReservationRoutes } from '../navigation/routes';
import type { ReservationSummary } from '../types';
import { statusBadge } from './status';

/** "Mobil Avanza · B 1234 XYZ · With Driver", or "Grab Code" for a booking with no vehicle. */
export function resourceLine(item: ReservationSummary): string {
  if (!item.vehicle) return item.type_label;
  return [item.vehicle.name, item.vehicle.plate_number, item.mode_label]
    .filter(Boolean)
    .join(' · ');
}

export function timeLine(
  item: Pick<ReservationSummary, 'date' | 'start_time' | 'end_time'>,
): string {
  return item.start_time && item.end_time
    ? `${formatDate(item.date)} · ${item.start_time} - ${item.end_time}`
    : formatDate(item.date);
}

export function BookingCard({ item }: { item: ReservationSummary }) {
  return (
    <MorphLink href={carReservationRoutes.detail(item.uuid) as Href}>
      <Pressable
        role="button"
        aria-label={`Open ${item.number}`}
        className={clsx(
          'gap-4 rounded-xl shadow-card bg-surface p-4 active:bg-surface-gray',
          focusRing,
        )}>
        <View className="gap-1">
          <AppText variant="label" tone="muted" numberOfLines={1}>
            {item.number}
          </AppText>
          <AppText variant="caption-strong" numberOfLines={2}>
            {item.route || item.purpose}
          </AppText>
          <View className="flex-row flex-wrap items-center gap-2">
            <Badge size="sm" {...statusBadge(item.status)} />
            {item.type === 'GRAB_CODE' ? <Badge size="sm" icon="bolt" label="Grab Code" /> : null}
            {item.route_count > 1 ? <Badge size="sm" label={`${item.route_count} stops`} /> : null}
          </View>
        </View>
        <View role="separator" className="h-px bg-border" />
        <View className="gap-1">
          <AppText variant="label" tone="muted" numberOfLines={1}>
            {timeLine(item)}
          </AppText>
          <AppText variant="label" tone="muted" numberOfLines={1}>
            {resourceLine(item)}
          </AppText>
          <AppText variant="label" tone="muted" numberOfLines={1}>
            {item.is_owner ? 'Booked by you' : `Booked by ${item.booker}`}
            {item.driver ? ` · Driver ${item.driver.name}` : ''}
          </AppText>
        </View>
        {item.grab_codes && item.grab_codes.length > 0 ? (
          <View className="flex-row flex-wrap gap-2">
            {item.grab_codes.map((code) => (
              <Badge key={code} size="sm" tone="success" label={code} />
            ))}
          </View>
        ) : null}
      </Pressable>
    </MorphLink>
  );
}
