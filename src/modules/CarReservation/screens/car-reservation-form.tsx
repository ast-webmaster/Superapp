import { router, usePreventRemove } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';

import { toAppError } from '@/core/errors';
import { useIsOnline } from '@/shared/hooks/use-is-online';
import { ActionBar, Alert, AppText, Button, Screen, TextField, useConfirm } from '@/shared/ui';

import { ChoiceField } from '../components/choice-field';
import { DateField } from '../components/date-field';
import { RouteFields } from '../components/route-fields';
import { overlaps, ScheduleFields } from '../components/schedule-fields';
import { SlotPicker } from '../components/slot-picker';
import {
  errorsFromServer,
  hasErrors,
  isDirty,
  maxLegs,
  normalize,
  PURPOSE_MAX,
  toSaveBody,
  validateDraft,
  type Errors,
} from '../create/draft';
import { useDriverSlots, useUsedSlots } from '../hooks/use-availability';
import { useSaveBooking } from '../hooks/use-save-booking';
import { carReservationRoutes } from '../navigation/routes';
import type { BookingDraft, ReservationOptions, ReservationType } from '../types';

const TYPE_LABELS: Record<ReservationType, string> = { VEHICLE: 'Vehicle', GRAB_CODE: 'Grab Code' };

export interface CarReservationFormProps {
  options: ReservationOptions;
  initial: BookingDraft;
  /** Set when changing a booking that is still open to change. */
  edit?: { uuid: string };
}

/**
 * One form behind both a new booking and the change of one. The booking is saved and submitted in
 * one call; the draft is `useState`, lost on leaving.
 */
export function CarReservationForm({ options, initial, edit }: CarReservationFormProps) {
  const confirm = useConfirm();
  const online = useIsOnline();
  const { mutateAsync, isPending, error, reset } = useSaveBooking(edit?.uuid);

  const [draft, setDraft] = useState<BookingDraft>(initial);
  // Errors stay hidden until the user tries to submit, so a fresh form is not red.
  const [attempted, setAttempted] = useState(false);
  const [serverErrors, setServerErrors] = useState<Errors>({});
  const [savedUuid, setSavedUuid] = useState<string | null>(null);

  const isVehicle = draft.type === 'VEHICLE';
  const found = attempted ? validateDraft(draft, { allSlots: options.slots }) : {};
  const errors: Errors = { ...found, ...serverErrors };
  const update = (patch: Partial<BookingDraft>) => {
    setDraft((current) => normalize({ ...current, ...patch }, options.max_routes));
    setServerErrors({});
  };

  // What other bookings hold on the chosen vehicle and drivers that day. Only information: the
  // processor decides between bookings that share a time.
  const exclude = edit?.uuid ?? null;
  const vehicleSlots = useUsedSlots(
    'VEHICLE',
    isVehicle ? draft.vehicleUuid : null,
    draft.date,
    exclude,
  );
  const driverSlots = useDriverSlots(
    isVehicle && draft.driveMode === 'WITH_DRIVER' ? draft.date : '',
    exclude,
  );
  const busySlots = useMemo(() => new Set(vehicleSlots.data ?? []), [vehicleSlots.data]);

  // Leaving with work in the form asks first. Once the server has saved it, nothing is lost.
  usePreventRemove(isDirty(draft, initial) && savedUuid === null, ({ repeat }) =>
    confirm({
      title: edit ? 'Discard your changes?' : 'Discard this booking?',
      message: 'What you entered will be lost.',
      confirmLabel: 'Discard',
      cancelLabel: 'Keep editing',
      icon: 'alert',
      destructive: true,
      onConfirm: repeat,
    }),
  );

  useEffect(() => {
    if (!savedUuid) return;
    // A new booking replaces the form; a change goes back to the booking it was opened from.
    if (edit) router.dismissTo(carReservationRoutes.detail(savedUuid) as never);
    else router.replace(carReservationRoutes.detail(savedUuid) as never);
  }, [savedUuid, edit]);

  const submit = () => {
    if (hasErrors(validateDraft(draft, { allSlots: options.slots }))) {
      setAttempted(true);
      return;
    }
    confirm({
      title: edit ? 'Save your changes?' : 'Submit this booking?',
      message: edit
        ? 'The booking stays as it is until it is processed.'
        : 'It goes to the admin to process.',
      confirmLabel: edit ? 'Save' : 'Submit',
      icon: 'truck',
      success: { title: edit ? 'Booking saved' : 'Booking submitted' },
      onConfirm: () => {
        if (isPending) return;
        return mutateAsync(toSaveBody(draft))
          .then((detail) => setSavedUuid(detail.uuid))
          .catch((failure: unknown) => {
            const { code, fieldErrors } = toAppError(failure);
            if (code === 'validation') {
              setServerErrors(errorsFromServer(fieldErrors));
              setAttempted(true);
            }
            throw failure;
          });
      },
    });
  };

  const failure = error ? toAppError(error) : null;
  // Field errors already sit on their fields; the alert is for what no field can show.
  const formError =
    failure && (failure.code !== 'validation' || !hasErrors(serverErrors))
      ? failure.code === 'network' || failure.code === 'timeout' || failure.code === 'server'
        ? 'Could not confirm the booking. Check My bookings before you send it again.'
        : failure.message
      : null;

  return (
    <Screen>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-5 pb-6 pt-4">
        {formError ? <Alert tone="danger" message={formError} onDismiss={reset} /> : null}

        <View className="gap-4 rounded-xl shadow-card bg-surface p-4">
          <ChoiceField
            label="Type"
            required
            options={options.types.map((value) => ({ value, label: TYPE_LABELS[value] }))}
            value={draft.type}
            onChange={(type) => update({ type: type as ReservationType })}
            error={errors.type}
          />
          <DateField
            label="Date"
            required
            value={draft.date}
            onChange={(date) => update({ date })}
            error={errors.date}
          />
          {isVehicle ? (
            <>
              <ChoiceField
                label="Category"
                required
                options={options.categories}
                value={draft.category}
                onChange={(category) => update({ category: category as BookingDraft['category'] })}
                error={errors.category}
              />
              <ScheduleFields
                options={options}
                value={draft}
                onChange={update}
                category={draft.category}
                errors={errors}
                busySlots={busySlots}
                slotsLoading={vehicleSlots.isLoading}
                driverState={(uuid) =>
                  overlaps(draft.slots, driverSlots.data?.[uuid])
                    ? { caption: 'Has another booking at this time' }
                    : {}
                }
              />
            </>
          ) : draft.type === 'GRAB_CODE' ? (
            <SlotPicker
              label="Grab time"
              slots={options.slots}
              selected={draft.slots}
              onChange={(slots) => update({ slots })}
              error={errors.slots}
            />
          ) : null}
        </View>

        <View className="gap-4 rounded-xl shadow-card bg-surface p-4">
          <TextField
            label="Purpose"
            required
            value={draft.purpose}
            onChangeText={(purpose) => update({ purpose })}
            error={errors.purpose}
            maxLength={PURPOSE_MAX}
            multiline
            textAlignVertical="top"
            className="min-h-24"
          />
          <RouteFields
            legs={draft.routes}
            max={maxLegs(draft, options.max_routes)}
            onChange={(routes) => update({ routes })}
            errors={errors.legs}
            error={errors.routes}
          />
        </View>
        {edit && draft.type === 'GRAB_CODE' && draft.slots.length === 0 ? (
          <AppText variant="caption" tone="muted">
            A Grab Code booking does not show its time, so choose it again before you save.
          </AppText>
        ) : null}
      </ScrollView>
      <ActionBar>
        <Button block loading={isPending} disabled={!online || isPending} onPress={submit}>
          {edit ? 'Save changes' : 'Submit booking'}
        </Button>
        {!online ? (
          <AppText variant="caption" tone="muted">
            Connect to the internet to send a booking.
          </AppText>
        ) : null}
      </ActionBar>
    </Screen>
  );
}
