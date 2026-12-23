import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { useIsOnline } from '@/shared/hooks/use-is-online';
import { ActionBar, Alert, AppText, Button, EmptyState, Screen, useConfirm } from '@/shared/ui';
import { formatDate } from '@/shared/utils/format';

import { ChoiceField } from '../components/choice-field';
import { QueryStatus } from '../components/query-status';
import { ScheduleFields } from '../components/schedule-fields';
import { failureOutcome } from '../components/write-outcome';
import {
  lockedSlots,
  normalizeReschedule,
  rescheduleFromDetail,
  toRescheduleBody,
  validateReschedule,
  type RescheduleErrors,
} from '../create/reschedule';
import { useConfirmedSchedule } from '../hooks/use-availability';
import { useBooking } from '../hooks/use-booking';
import { useBookingAction } from '../hooks/use-booking-action';
import { useReservationOptions } from '../hooks/use-options';
import { carReservationRoutes } from '../navigation/routes';
import type {
  ReservationDetail,
  ReservationOptions,
  ReservationType,
  RescheduleDraft,
} from '../types';

const TYPE_LABELS: Record<ReservationType, string> = { VEHICLE: 'Vehicle', GRAB_CODE: 'Grab Code' };

/** A processor changes the vehicle, driver or time of an open booking, and confirms it in one go. */
export function CarReservationRescheduleScreen() {
  const { uuid } = useLocalSearchParams<{ uuid: string }>();
  const detail = useBooking(uuid);
  const options = useReservationOptions();

  if (!detail.data || !options.data) {
    const waiting = !detail.data ? detail : options;
    return (
      <Screen>
        <QueryStatus
          subject="the booking"
          error={waiting.error}
          offline={waiting.fetchStatus === 'paused'}
          onRetry={() => void waiting.refetch()}
        />
      </Screen>
    );
  }
  if (!detail.data.can_process) {
    return (
      <Screen>
        <EmptyState
          icon="truck"
          title="This booking cannot be changed here"
          description="It may have been processed already, or your account cannot process bookings."
        />
      </Screen>
    );
  }
  return <RescheduleForm detail={detail.data} options={options.data} />;
}

function RescheduleForm({
  detail,
  options,
}: {
  detail: ReservationDetail;
  options: ReservationOptions;
}) {
  const confirm = useConfirm();
  const online = useIsOnline();
  const action = useBookingAction(detail.uuid);
  const confirmed = useConfirmedSchedule(detail.date, detail.uuid);

  // Taken once: a later refetch of the detail must not replace what the user is choosing.
  const [initial] = useState(() => rescheduleFromDetail(detail));
  const [draft, setDraft] = useState<RescheduleDraft>(initial);
  const [attempted, setAttempted] = useState(false);

  const vehicleLocked = useMemo(
    () => lockedSlots(draft.vehicleUuid ? confirmed.data?.vehicles[draft.vehicleUuid] : undefined),
    [confirmed.data, draft.vehicleUuid],
  );

  const update = (patch: Partial<RescheduleDraft>) =>
    setDraft((current) => normalizeReschedule({ ...current, ...patch }, detail.category));

  // A driver with a confirmed booking at any chosen time cannot take this one.
  const driverTaken = (uuid: string) => {
    const held = lockedSlots(confirmed.data?.drivers[uuid]);
    return draft.slots.some((slot) => held.has(slot));
  };

  const validate = (): RescheduleErrors => {
    const found = validateReschedule(draft, options.slots);
    if (!found.slots && draft.slots.some((slot) => vehicleLocked.has(slot))) {
      found.slots = 'A slot you chose is already confirmed for another booking. Choose again.';
    }
    if (!found.driver && draft.driverUuid && driverTaken(draft.driverUuid)) {
      found.driver = 'This driver is confirmed for another booking at this time.';
    }
    return found;
  };
  const errors = attempted ? validate() : {};

  const submit = () => {
    if (Object.keys(validate()).length > 0) {
      setAttempted(true);
      return;
    }
    confirm({
      title: 'Change and confirm?',
      message: 'The booking is changed and confirmed. The booker sees the new schedule.',
      confirmLabel: 'Confirm booking',
      icon: 'truck',
      success: { title: 'Booking confirmed' },
      onConfirm: () => {
        if (action.isPending) return;
        return action
          .mutateAsync({ action: 'reschedule', body: toRescheduleBody(draft) })
          .then(() => router.dismissTo(carReservationRoutes.detail(detail.uuid) as never));
      },
    });
  };

  return (
    <Screen>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-5 pb-6 pt-4">
        {action.error ? <Alert {...failureOutcome(action.error)} onDismiss={action.reset} /> : null}

        <View className="gap-1 rounded-xl shadow-card bg-surface p-4">
          <AppText variant="module-title" role="heading">
            {detail.number}
          </AppText>
          <AppText variant="caption" tone="muted">
            {`${formatDate(detail.date)} · ${detail.route || detail.purpose}`}
          </AppText>
          <AppText variant="caption" tone="muted">
            The date, purpose and route stay as booked.
          </AppText>
        </View>

        <View className="gap-4 rounded-xl shadow-card bg-surface p-4">
          <ChoiceField
            label="Type"
            required
            options={options.types.map((value) => ({ value, label: TYPE_LABELS[value] }))}
            value={draft.type}
            onChange={(type) => update({ type: type as ReservationType })}
            error={errors.type}
          />
          {draft.type === 'VEHICLE' ? (
            <ScheduleFields
              options={options}
              value={draft}
              onChange={update}
              category={detail.category}
              errors={errors}
              lockedSlots={vehicleLocked}
              slotsLoading={confirmed.isLoading}
              driverState={(uuid) =>
                driverTaken(uuid)
                  ? { caption: 'Confirmed for another booking at this time', disabled: true }
                  : {}
              }
            />
          ) : draft.type === 'GRAB_CODE' ? (
            <AppText variant="caption" tone="muted">
              A Grab Code is given automatically, one for each stop. Confirming fails when there are
              not enough valid codes for the date.
            </AppText>
          ) : null}
        </View>
      </ScrollView>
      <ActionBar>
        <Button
          block
          loading={action.isPending}
          disabled={!online || action.isPending}
          onPress={submit}>
          Confirm booking
        </Button>
        {!online ? (
          <AppText variant="caption" tone="muted">
            Connect to the internet to change this booking.
          </AppText>
        ) : null}
      </ActionBar>
    </Screen>
  );
}
