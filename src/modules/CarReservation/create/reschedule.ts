import { isConsecutive } from '@/shared/utils/time-slots';

import type { ConfirmedItem, RescheduleBody, RescheduleDraft, ReservationDetail } from '../types';
import { allowsSelfDrive } from './draft';

export type RescheduleErrors = Partial<
  Record<'type' | 'driveMode' | 'vehicle' | 'driver' | 'slots', string>
>;

/** The form filled in with what the booking holds now. */
export function rescheduleFromDetail(detail: ReservationDetail): RescheduleDraft {
  return {
    type: detail.type,
    driveMode: detail.drive_mode,
    vehicleUuid: detail.vehicle?.uuid ?? null,
    driverUuid: detail.driver?.uuid ?? null,
    slots: detail.type === 'VEHICLE' ? detail.vehicle_slots : [],
  };
}

/** Same rule as the booking form: a driver goes unless there is one, Self-drive only where allowed. */
export function normalizeReschedule(
  draft: RescheduleDraft,
  category: ReservationDetail['category'],
): RescheduleDraft {
  const driveMode =
    draft.driveMode === 'SELF_DRIVE' && !allowsSelfDrive(category) ? null : draft.driveMode;
  return { ...draft, driveMode, driverUuid: driveMode === 'WITH_DRIVER' ? draft.driverUuid : null };
}

export function validateReschedule(
  draft: RescheduleDraft,
  allSlots: readonly string[],
): RescheduleErrors {
  const errors: RescheduleErrors = {};
  if (!draft.type) errors.type = 'Choose a type.';
  if (draft.type !== 'VEHICLE') return errors;

  if (!draft.vehicleUuid) errors.vehicle = 'Choose a vehicle.';
  if (!draft.driveMode) errors.driveMode = 'Choose how the car is used.';
  if (draft.driveMode === 'WITH_DRIVER' && !draft.driverUuid) errors.driver = 'Choose a driver.';
  if (draft.slots.length === 0) errors.slots = 'Choose at least one time slot.';
  else if (!isConsecutive(draft.slots, allSlots))
    errors.slots = 'Choose slots that follow each other.';
  return errors;
}

/**
 * A Grab Code booking sends no time: the server keeps the document's own. A vehicle booking sends
 * the slots chosen here.
 */
export function toRescheduleBody(draft: RescheduleDraft): RescheduleBody {
  if (draft.type === 'GRAB_CODE') return { type: 'GRAB_CODE' };
  return {
    type: 'VEHICLE',
    vehicle_uuid: draft.vehicleUuid ?? undefined,
    drive_mode: draft.driveMode ?? undefined,
    driver_uuid: draft.driveMode === 'WITH_DRIVER' ? (draft.driverUuid ?? undefined) : undefined,
    vehicle_slots: draft.slots,
  };
}

/** Every slot a confirmed booking holds, which a processor may not pick. */
export function lockedSlots(items: readonly ConfirmedItem[] | undefined): Set<string> {
  return new Set((items ?? []).flatMap((item) => item.slots));
}
