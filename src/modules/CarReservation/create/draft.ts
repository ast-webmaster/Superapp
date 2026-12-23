import type { FieldErrors } from '@/core/errors';
import { isConsecutive } from '@/shared/utils/time-slots';

import type { BookingDraft, ReservationDetail, RouteLeg, SaveBody, TripCategory } from '../types';

export const PURPOSE_MAX = 1000;
export const LEG_MAX = 255;

export type BookingField =
  | 'type'
  | 'category'
  | 'driveMode'
  | 'vehicle'
  | 'driver'
  | 'date'
  | 'slots'
  | 'purpose'
  | 'routes';

/** `legs` holds the message of one leg's field, keyed `0.origin` and `0.destination`. */
export type Errors = Partial<Record<BookingField, string>> & { legs?: Record<string, string> };

export const emptyLeg: RouteLeg = { origin: '', destination: '' };

export function emptyDraft(date: string): BookingDraft {
  return {
    type: null,
    category: null,
    driveMode: null,
    vehicleUuid: null,
    driverUuid: null,
    date,
    slots: [],
    purpose: '',
    routes: [{ ...emptyLeg }],
  };
}

/** The backend allows Self-drive only for a return trip or several stops. No category yet allows it. */
export function allowsSelfDrive(category: TripCategory | null): boolean {
  return category === null || category === 'RETURN' || category === 'MULTIPLE';
}

/** A Grab Code booking and Multiple Destination take several legs; any other trip takes one. */
export function maxLegs(draft: Pick<BookingDraft, 'type' | 'category'>, maxRoutes: number): number {
  return draft.type === 'GRAB_CODE' || draft.category === 'MULTIPLE' ? maxRoutes : 1;
}

/**
 * Brings a draft back in line after one field changed: legs the trip no longer allows are dropped,
 * Self-drive goes when the category does not allow it, and a driver goes unless there is one.
 */
export function normalize(draft: BookingDraft, maxRoutes: number): BookingDraft {
  const limit = maxLegs(draft, maxRoutes);
  const driveMode =
    draft.driveMode === 'SELF_DRIVE' && !allowsSelfDrive(draft.category) ? null : draft.driveMode;
  return {
    ...draft,
    driveMode,
    driverUuid: driveMode === 'WITH_DRIVER' ? draft.driverUuid : null,
    routes: draft.routes.length > limit ? draft.routes.slice(0, limit) : draft.routes,
  };
}

export type DraftContext = {
  /** Every slot the server offers. */
  allSlots: readonly string[];
};

/** What is wrong with the draft, before anything is sent. The server checks everything again. */
export function validateDraft(draft: BookingDraft, { allSlots }: DraftContext): Errors {
  const errors: Errors = {};

  if (!draft.type) errors.type = 'Choose a type.';
  if (!draft.date) errors.date = 'Choose a date.';

  if (draft.type === 'VEHICLE') {
    if (!draft.category) errors.category = 'Choose a category.';
    if (!draft.driveMode) errors.driveMode = 'Choose how the car is used.';
    if (!draft.vehicleUuid) errors.vehicle = 'Choose a vehicle.';
    if (draft.driveMode === 'WITH_DRIVER' && !draft.driverUuid) errors.driver = 'Choose a driver.';
  }
  if (draft.type) {
    if (draft.slots.length === 0) {
      errors.slots = 'Choose at least one time slot.';
    } else if (!isConsecutive(draft.slots, allSlots)) {
      errors.slots = 'Choose slots that follow each other.';
    }
  }

  if (!draft.purpose.trim()) errors.purpose = 'Enter the purpose.';
  else if (draft.purpose.trim().length > PURPOSE_MAX) {
    errors.purpose = `Use at most ${PURPOSE_MAX} characters.`;
  }

  const legs: Record<string, string> = {};
  draft.routes.forEach((leg, index) => {
    for (const side of ['origin', 'destination'] as const) {
      const value = leg[side].trim();
      if (!value)
        legs[`${index}.${side}`] = side === 'origin' ? 'Enter where from.' : 'Enter where to.';
      else if (value.length > LEG_MAX)
        legs[`${index}.${side}`] = `Use at most ${LEG_MAX} characters.`;
    }
  });
  if (Object.keys(legs).length > 0) errors.legs = legs;

  return errors;
}

export function hasErrors(errors: Errors): boolean {
  return Object.keys(errors).length > 0;
}

/** The request body. A Grab Code booking sends its time as `grab_slots`, a vehicle as `vehicle_slots`. */
export function toSaveBody(draft: BookingDraft): SaveBody {
  const base = {
    purpose: draft.purpose.trim(),
    routes: draft.routes.map(({ origin, destination }) => ({
      origin: origin.trim(),
      destination: destination.trim(),
    })),
    reservation_date: draft.date,
  };
  if (draft.type === 'GRAB_CODE') {
    return { ...base, type: 'GRAB_CODE', grab_slots: draft.slots };
  }
  return {
    ...base,
    type: 'VEHICLE',
    trip_category: draft.category ?? undefined,
    vehicle_uuid: draft.vehicleUuid ?? undefined,
    drive_mode: draft.driveMode ?? undefined,
    vehicle_slots: draft.slots,
    driver_uuid: draft.driveMode === 'WITH_DRIVER' ? (draft.driverUuid ?? undefined) : undefined,
  };
}

/**
 * The form filled in with what the server holds. The detail does not carry the time of a Grab Code
 * booking, so that one starts without a time and the person chooses it again.
 */
export function draftFromDetail(detail: ReservationDetail): BookingDraft {
  return {
    type: detail.type,
    category: detail.category,
    driveMode: detail.drive_mode,
    vehicleUuid: detail.vehicle?.uuid ?? null,
    driverUuid: detail.driver?.uuid ?? null,
    date: detail.date,
    slots: detail.type === 'VEHICLE' ? detail.vehicle_slots : [],
    purpose: detail.purpose,
    routes:
      detail.routes.length > 0
        ? detail.routes.map(({ origin, destination }) => ({ origin, destination }))
        : [{ ...emptyLeg }],
  };
}

/** Whether the person changed anything worth asking about before leaving. */
export function isDirty(draft: BookingDraft, initial: BookingDraft): boolean {
  return JSON.stringify(draft) !== JSON.stringify(initial);
}

const SERVER_FIELDS: Record<string, BookingField> = {
  type: 'type',
  trip_category: 'category',
  drive_mode: 'driveMode',
  vehicle_uuid: 'vehicle',
  driver_uuid: 'driver',
  reservation_date: 'date',
  vehicle_slots: 'slots',
  grab_slots: 'slots',
  purpose: 'purpose',
  routes: 'routes',
};

/** The server's 422 field errors, on the fields of this form (`routes.0.origin` lands on that leg). */
export function errorsFromServer(fieldErrors: FieldErrors | undefined): Errors {
  const errors: Errors = {};
  for (const [name, messages] of Object.entries(fieldErrors ?? {})) {
    const message = messages[0];
    if (!message) continue;
    const [head = '', index, side] = name.split('.');
    if (head === 'routes' && index !== undefined && side) {
      errors.legs = { ...errors.legs, [`${index}.${side}`]: message };
      continue;
    }
    const field = SERVER_FIELDS[head];
    if (field && !errors[field]) errors[field] = message;
  }
  return errors;
}
