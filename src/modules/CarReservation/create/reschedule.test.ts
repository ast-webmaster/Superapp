import type { RescheduleDraft, ReservationDetail } from '../types';
import {
  lockedSlots,
  normalizeReschedule,
  rescheduleFromDetail,
  toRescheduleBody,
  validateReschedule,
} from './reschedule';

const SLOTS = ['08:00 - 08:30', '08:30 - 09:00', '09:00 - 09:30', '09:30 - 10:00'];
const [S0, S1, , S3] = SLOTS as [string, string, string, string];

const draft = (patch: Partial<RescheduleDraft> = {}): RescheduleDraft => ({
  type: 'VEHICLE',
  driveMode: 'WITH_DRIVER',
  vehicleUuid: 'v1',
  driverUuid: 'd1',
  slots: [S0, S1],
  ...patch,
});

describe('rescheduleFromDetail', () => {
  it('starts from the schedule the booking holds', () => {
    const detail = {
      type: 'VEHICLE',
      drive_mode: 'WITH_DRIVER',
      vehicle: { uuid: 'v1' },
      driver: { uuid: 'd1' },
      vehicle_slots: [S0, S1],
    } as unknown as ReservationDetail;
    expect(rescheduleFromDetail(detail)).toEqual(draft());
  });
});

describe('normalizeReschedule', () => {
  it('drops Self-drive for a category that does not allow it, and a driver without one', () => {
    expect(normalizeReschedule(draft({ driveMode: 'SELF_DRIVE' }), 'PICKUP').driveMode).toBeNull();
    expect(normalizeReschedule(draft({ driveMode: 'SELF_DRIVE' }), 'RETURN').driverUuid).toBeNull();
    expect(normalizeReschedule(draft(), 'PICKUP').driverUuid).toBe('d1');
  });
});

describe('validateReschedule', () => {
  it('accepts a complete vehicle schedule', () => {
    expect(validateReschedule(draft(), SLOTS)).toEqual({});
  });

  it('asks for the vehicle fields and a run of slots', () => {
    const errors = validateReschedule(
      draft({ vehicleUuid: null, driverUuid: null, slots: [S0, S3] }),
      SLOTS,
    );
    expect(Object.keys(errors).sort()).toEqual(['driver', 'slots', 'vehicle']);
  });

  it('asks for nothing else once a Grab Code is chosen', () => {
    expect(
      validateReschedule(draft({ type: 'GRAB_CODE', vehicleUuid: null, slots: [] }), SLOTS),
    ).toEqual({});
  });

  it('asks for a type', () => {
    expect(validateReschedule(draft({ type: null }), SLOTS).type).toBeDefined();
  });
});

describe('toRescheduleBody', () => {
  it('sends the vehicle, how it is used, the driver and the slots', () => {
    expect(toRescheduleBody(draft())).toEqual({
      type: 'VEHICLE',
      vehicle_uuid: 'v1',
      drive_mode: 'WITH_DRIVER',
      driver_uuid: 'd1',
      vehicle_slots: [S0, S1],
    });
  });

  it('sends only the type for a Grab Code, so the server keeps the document time', () => {
    expect(toRescheduleBody(draft({ type: 'GRAB_CODE' }))).toEqual({ type: 'GRAB_CODE' });
  });
});

describe('lockedSlots', () => {
  it('gathers the slots of every confirmed booking', () => {
    const items = [
      { number: 'CR-1', booker: 'A', time_label: '', slots: [S0] },
      { number: 'CR-2', booker: 'B', time_label: '', slots: [S1, S3] },
    ];
    expect([...lockedSlots(items)].sort()).toEqual([S0, S1, S3].sort());
    expect(lockedSlots(undefined).size).toBe(0);
  });
});
