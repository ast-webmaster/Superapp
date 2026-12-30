import { useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useIsOnline } from '@/shared/hooks/use-is-online';
import { sizes } from '@/shared/theme/tokens';
import { useColors } from '@/shared/theme/use-colors';
import { Alert, AppText, Badge, Screen } from '@/shared/ui';
import { formatDateTime, formatSyncedAt } from '@/shared/utils/format';

import { resourceLine, timeLine } from '../components/booking-card';
import { BookingDetailSkeleton } from '../components/car-reservation-skeletons';
import { DetailActions, hasDetailActions } from '../components/detail-actions';
import { QueryStatus } from '../components/query-status';
import { statusBadge } from '../components/status';
import { useBooking } from '../hooks/use-booking';
import type { ReservationDetail } from '../types';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-3 rounded-xl shadow-card bg-surface p-4">
      <AppText variant="module-title" role="heading">
        {title}
      </AppText>
      {children}
    </View>
  );
}

/** A label over its value, so a long value (a sentence, an address) wraps instead of being cut. */
function Field({ label, value }: { label: string; value: string }) {
  return (
    <View className="gap-1">
      <AppText variant="label" tone="muted">
        {label}
      </AppText>
      <AppText>{value}</AppText>
    </View>
  );
}

/** An ISO 8601 time from the server, shown in the server's own zone. */
const showTime = (iso: string) => formatDateTime(iso.slice(0, 16));

function Summary({ detail }: { detail: ReservationDetail }) {
  return (
    <View className="gap-3 rounded-xl shadow-card bg-surface p-4">
      <View className="flex-row items-start justify-between gap-3">
        <AppText variant="module-title" role="heading" className="min-w-0 flex-1">
          {detail.number}
        </AppText>
        <Badge {...statusBadge(detail.status)} />
      </View>
      <View className="gap-1">
        <AppText variant="caption-strong">{timeLine(detail)}</AppText>
        <AppText variant="caption" tone="muted">
          {resourceLine(detail)}
        </AppText>
      </View>
    </View>
  );
}

/** What the processor must know before deciding: who holds the time, and whether codes suffice. */
function Decision({ detail }: { detail: ReservationDetail }) {
  const stockShort = detail.grab_needed !== null && (detail.grab_stock ?? 0) < detail.grab_needed;
  return (
    <>
      {detail.accept_conflicts.length > 0 ? (
        <Alert
          tone="warning"
          message={`Cannot accept: ${detail.accept_conflicts
            .map(
              (conflict) =>
                `${conflict.resource_label} ${conflict.time_label} is held by ${conflict.number ?? 'another booking'} (${conflict.booker}, ${conflict.status})`,
            )
            .join('; ')}. Change the schedule or reject it.`}
        />
      ) : null}
      {detail.grab_needed !== null ? (
        <Alert
          tone={stockShort ? 'warning' : 'info'}
          message={
            stockShort
              ? `Needs ${detail.grab_needed} Grab Code(s), but only ${detail.grab_stock ?? 0} valid for this date. Add codes in Panel Booking first.`
              : `Needs ${detail.grab_needed} Grab Code(s). ${detail.grab_stock ?? 0} valid for this date.`
          }
        />
      ) : null}
    </>
  );
}

export function CarReservationDetailScreen() {
  const colors = useColors();
  const { uuid } = useLocalSearchParams<{ uuid: string }>();
  const { bottom } = useSafeAreaInsets();
  const online = useIsOnline();
  const { data, error, fetchStatus, dataUpdatedAt, isRefetching, refetch } = useBooking(uuid);

  if (data === undefined) {
    return (
      <Screen>
        {error || fetchStatus === 'paused' ? (
          <QueryStatus
            subject="this booking"
            error={error}
            offline={fetchStatus === 'paused'}
            onRetry={() => void refetch()}
          />
        ) : (
          <BookingDetailSkeleton />
        )}
      </Screen>
    );
  }

  const syncedAt = formatSyncedAt(dataUpdatedAt);
  const closed = data.status === 'REJECTED' || data.status === 'CANCELED';

  return (
    <Screen>
      {/* Under the native stack header: no top inset, only the standard gap. */}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-5"
        contentContainerStyle={{
          paddingTop: sizes.screenTopGap,
          // The action bar owns the bottom inset when it is shown.
          paddingBottom: hasDetailActions(data) ? sizes.screenTopGap : bottom + sizes.screenTopGap,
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
        <Summary detail={data} />
        {data.is_auto_canceled ? (
          <Alert
            tone="info"
            message="Canceled automatically: its date passed before it was processed."
          />
        ) : null}
        {data.can_process ? <Decision detail={data} /> : null}
        {closed && data.status_remarks ? (
          <Section title={data.status === 'REJECTED' ? 'Rejection' : 'Cancellation'}>
            <Field label="Reason" value={data.status_remarks} />
          </Section>
        ) : null}
        <Section title="Trip">
          <Field label="Purpose" value={data.purpose} />
          {data.category_label ? <Field label="Category" value={data.category_label} /> : null}
          {data.routes.map((leg) => (
            <Field
              key={leg.sequence}
              label={data.routes.length > 1 ? `Stop ${leg.sequence}` : 'Route'}
              value={`${leg.origin} → ${leg.destination}`}
            />
          ))}
          {data.vehicle ? (
            <Field
              label="Vehicle"
              value={[data.vehicle.name, data.vehicle.plate_number].filter(Boolean).join(' · ')}
            />
          ) : null}
          {data.mode_label ? <Field label="How it is used" value={data.mode_label} /> : null}
          {data.driver ? (
            <Field
              label="Driver"
              value={[data.driver.name, data.driver.phone].filter(Boolean).join(' · ')}
            />
          ) : null}
          <Field label="Booked by" value={data.is_owner ? `${data.booker} (you)` : data.booker} />
          {data.created_at ? <Field label="Booked on" value={showTime(data.created_at)} /> : null}
        </Section>
        {data.grab_codes.length > 0 ? (
          <Section title="Grab Codes">
            <View className="flex-row flex-wrap gap-2">
              {data.grab_codes.map((code) => (
                <Badge key={code} tone="success" label={code} />
              ))}
            </View>
          </Section>
        ) : null}
        {data.processed_by || data.change_deadline ? (
          <Section title="Processing">
            {data.processed_by ? <Field label="Processed by" value={data.processed_by} /> : null}
            {data.processed_at ? (
              <Field label="Processed on" value={showTime(data.processed_at)} />
            ) : null}
            {data.change_deadline ? (
              <Field label="Can still be changed until" value={showTime(data.change_deadline)} />
            ) : null}
          </Section>
        ) : null}
        <Section title="Log">
          {data.approvals.map((log, index) => (
            <View key={index} className="gap-1">
              <View className="flex-row items-center justify-between gap-3">
                <Badge size="sm" {...statusBadge(log.status)} />
                {log.at ? (
                  <AppText variant="label" tone="muted">
                    {showTime(log.at)}
                  </AppText>
                ) : null}
              </View>
              {log.by ? (
                <AppText variant="caption" tone="muted">
                  {log.by}
                </AppText>
              ) : null}
              {log.remarks ? <AppText>{log.remarks}</AppText> : null}
            </View>
          ))}
        </Section>
      </ScrollView>
      <DetailActions detail={data} online={online} />
    </Screen>
  );
}
