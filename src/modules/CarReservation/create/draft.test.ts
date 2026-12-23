import type { BookingDraft, ReservationDetail } from '../types';
import {
  allowsSelfDrive,
  draftFromDetail,
  emptyDraft,
  errorsFromServer,
  isDirty,
  maxLegs,
  normalize,
  toSaveBody,
  validateDraft,
} from './draft';

const SLOTS = ['08:00 - 08:30', '08:30 - 09:00', '09:00 - 09:30', '09:30 - 10:00'];
const [S0, S1, , S3] = SLOTS as [string, string, string, string];
const VEHICLE = '5b1f0c3e-7d2a-4e8b-9c64-1a2b3c4d5e6f';
const DRIVER = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';

const vehicleDraft = (patch: Partial<BookingDraft> = {}): BookingDraft => ({
  ...emptyDraft('2026-12-22'),
  type: 'VEHICLE',
  category: 'PICKUP',
  driveMode: 'WITH_DRIVER',
  vehicleUuid: VEHICLE,
  driverUuid: DRIVER,
  slots: [S0, S1],
  purpose: ' Kunjungan customer ',
  routes: [{ origin: ' Kantor Pusat ', destination: 'Bandara' }],
  ...patch,
});

describe('allowsSelfDrive / maxLegs', () => {
  it('allows Self-drive only for a return trip, several stops, or no category yet', () => {
    expect(allowsSelfDrive('RETURN')).toBe(true);
    expect(allowsSelfDrive('MULTIPLE')).toBe(true);
    expect(allowsSelfDrive(null)).toBe(true);
    expect(allowsSelfDrive('PICKUP')).toBe(false);
    expect(allowsSelfDrive('DROP_OFF')).toBe(false);
  });

  it('takes several legs only for a Grab Code and Multiple Destination', () => {
    expect(maxLegs({ type: 'GRAB_CODE', category: null }, 10)).toBe(10);
    expect(maxLegs({ type: 'VEHICLE', category: 'MULTIPLE' }, 10)).toBe(10);
    expect(maxLegs({ type: 'VEHICLE', category: 'RETURN' }, 10)).toBe(1);
    expect(maxLegs({ type: null, category: null }, 10)).toBe(1);
  });
});

describe('normalize', () => {
  const legs = [
    { origin: 'A', destination: 'B' },
    { origin: 'B', destination: 'C' },
  ];

  it('drops the extra legs when the trip no longer takes several', () => {
    const draft = vehicleDraft({ category: 'RETURN', routes: legs });
    expect(normalize(draft, 10).routes).toEqual([legs[0]]);
  });

  it('keeps every leg for Multiple Destination', () => {
    expect(normalize(vehicleDraft({ category: 'MULTIPLE', routes: legs }), 10).routes).toEqual(
      legs,
    );
  });

  it('drops Self-drive when the category does not allow it', () => {
    expect(
      normalize(vehicleDraft({ category: 'PICKUP', driveMode: 'SELF_DRIVE' }), 10).driveMode,
    ).toBeNull();
    expect(
      normalize(vehicleDraft({ category: 'RETURN', driveMode: 'SELF_DRIVE' }), 10).driveMode,
    ).toBe('SELF_DRIVE');
  });

  it('keeps a driver only with a driver', () => {
    expect(
      normalize(vehicleDraft({ driveMode: 'SELF_DRIVE', category: 'RETURN' }), 10).driverUuid,
    ).toBeNull();
    expect(normalize(vehicleDraft(), 10).driverUuid).toBe(DRIVER);
  });
});

describe('validateDraft', () => {
  const context = { allSlots: SLOTS };

  it('asks for everything on an empty draft, and for no vehicle fields before a type', () => {
    const errors = validateDraft(emptyDraft('2026-12-22'), context);
    expect(Object.keys(errors).sort()).toEqual(['legs', 'purpose', 'type']);
  });

  it('accepts a complete vehicle booking', () => {
    expect(validateDraft(vehicleDraft(), context)).toEqual({});
  });

  it('asks for the vehicle fields of a vehicle booking', () => {
    const errors = validateDraft(
      vehicleDraft({
        category: null,
        driveMode: null,
        vehicleUuid: null,
        driverUuid: null,
        slots: [],
      }),
      context,
    );
    expect(Object.keys(errors).sort()).toEqual(['category', 'driveMode', 'slots', 'vehicle']);
  });

  it('asks for a driver only when the car comes with one', () => {
    expect(validateDraft(vehicleDraft({ driverUuid: null }), context).driver).toBeDefined();
    expect(
      validateDraft(
        vehicleDraft({ driveMode: 'SELF_DRIVE', category: 'RETURN', driverUuid: null }),
        context,
      ),
    ).toEqual({});
  });

  it('wants slots that follow each other', () => {
    expect(validateDraft(vehicleDraft({ slots: [S0, S3] }), context).slots).toBeDefined();
  });

  it('needs only a time, a purpose and the legs for a Grab Code', () => {
    const grab: BookingDraft = {
      ...emptyDraft('2026-12-22'),
      type: 'GRAB_CODE',
      slots: [S0],
      purpose: 'Ke vendor',
      routes: [{ origin: 'Kantor', destination: 'Vendor' }],
    };
    expect(validateDraft(grab, context)).toEqual({});
    expect(validateDraft({ ...grab, slots: [] }, context).slots).toBeDefined();
  });

  it('names the leg and the side that is empty', () => {
    const errors = validateDraft(
      vehicleDraft({ routes: [{ origin: 'A', destination: ' ' }] }),
      context,
    );
    expect(errors.legs).toEqual({ '0.destination': 'Enter where to.' });
  });
});

describe('toSaveBody', () => {
  it('sends a vehicle booking with its slots, trimmed text and the driver', () => {
    expect(toSaveBody(vehicleDraft())).toEqual({
      type: 'VEHICLE',
      trip_category: 'PICKUP',
      purpose: 'Kunjungan customer',
      routes: [{ origin: 'Kantor Pusat', destination: 'Bandara' }],
      reservation_date: '2026-12-22',
      vehicle_uuid: VEHICLE,
      drive_mode: 'WITH_DRIVER',
      vehicle_slots: [S0, S1],
      driver_uuid: DRIVER,
    });
  });

  it('leaves the driver out for Self-drive', () => {
    const body = toSaveBody(vehicleDraft({ driveMode: 'SELF_DRIVE', category: 'RETURN' }));
    expect(body.driver_uuid).toBeUndefined();
  });

  it('sends a Grab Code booking with grab_slots and none of the vehicle fields', () => {
    const body = toSaveBody({
      ...emptyDraft('2026-12-22'),
      type: 'GRAB_CODE',
      slots: [S0],
      purpose: 'Ke vendor',
      routes: [{ origin: 'Kantor', destination: 'Vendor' }],
    });
    expect(body).toEqual({
      type: 'GRAB_CODE',
      purpose: 'Ke vendor',
      routes: [{ origin: 'Kantor', destination: 'Vendor' }],
      reservation_date: '2026-12-22',
      grab_slots: [S0],
    });
  });
});

describe('draftFromDetail', () => {
  const detail = {
    type: 'VEHICLE',
    category: 'PICKUP',
    drive_mode: 'WITH_DRIVER',
    vehicle: { uuid: VEHICLE },
    driver: { uuid: DRIVER },
    date: '2026-12-22',
    vehicle_slots: [S0, S1],
    purpose: 'Kunjungan customer',
    routes: [{ sequence: 1, origin: 'Kantor Pusat', destination: 'Bandara' }],
  } as unknown as ReservationDetail;

  it('fills the form with what the server holds', () => {
    expect(draftFromDetail(detail)).toEqual({
      type: 'VEHICLE',
      category: 'PICKUP',
      driveMode: 'WITH_DRIVER',
      vehicleUuid: VEHICLE,
      driverUuid: DRIVER,
      date: '2026-12-22',
      slots: [S0, S1],
      purpose: 'Kunjungan customer',
      routes: [{ origin: 'Kantor Pusat', destination: 'Bandara' }],
    });
  });

  it('starts a Grab Code booking without a time, because the detail does not carry it', () => {
    const grab = { ...detail, type: 'GRAB_CODE', vehicle: null, driver: null, vehicle_slots: [] };
    expect(draftFromDetail(grab as unknown as ReservationDetail).slots).toEqual([]);
  });

  it('is not dirty until something changes', () => {
    const initial = draftFromDetail(detail);
    expect(isDirty(initial, initial)).toBe(false);
    expect(isDirty({ ...initial, purpose: 'Lain' }, initial)).toBe(true);
  });
});

describe('errorsFromServer', () => {
  it('puts each message on its field, and a leg message on its leg', () => {
    expect(
      errorsFromServer({
        vehicle_slots: ['Slot tidak berurutan.'],
        'routes.1.origin': ['From wajib diisi.'],
        trip_category: ['Pilih Category.'],
        routes: ['Isi rute From dan To.'],
        unknown_field: ['ignored'],
      }),
    ).toEqual({
      slots: 'Slot tidak berurutan.',
      legs: { '1.origin': 'From wajib diisi.' },
      category: 'Pilih Category.',
      routes: 'Isi rute From dan To.',
    });
  });

  it('shows a Grab time error on the time field', () => {
    expect(errorsFromServer({ grab_slots: ['Pilih waktu Grab.'] }).slots).toBe('Pilih waktu Grab.');
  });
});
