import { View } from 'react-native';

import { allowsSelfDrive } from '../create/draft';
import type { DriveMode, ReservationOptions, TripCategory } from '../types';
import { ChoiceField } from './choice-field';
import { ChoiceSheetField } from './choice-sheet-field';
import { SlotPicker } from './slot-picker';

export type ScheduleValue = {
  driveMode: DriveMode | null;
  vehicleUuid: string | null;
  driverUuid: string | null;
  slots: string[];
};

export type ScheduleErrors = Partial<Record<'driveMode' | 'vehicle' | 'driver' | 'slots', string>>;

export interface ScheduleFieldsProps {
  options: ReservationOptions;
  value: ScheduleValue;
  onChange: (patch: Partial<ScheduleValue>) => void;
  /** The trip's category: Self-drive is only offered where the backend allows it. */
  category: TripCategory | null;
  errors: ScheduleErrors;
  /** Slots another booking holds on the chosen vehicle: marked, still selectable. */
  busySlots?: ReadonlySet<string>;
  /** Slots a confirmed booking holds on the chosen vehicle: not selectable. */
  lockedSlots?: ReadonlySet<string>;
  slotsLoading?: boolean;
  /** A note under a driver, and whether that driver cannot be chosen at the picked time. */
  driverState?: (uuid: string) => { caption?: string; disabled?: boolean };
}

/** The vehicle part of a booking: how it is used, which vehicle, which driver and when. */
export function ScheduleFields({
  options,
  value,
  onChange,
  category,
  errors,
  busySlots,
  lockedSlots,
  slotsLoading,
  driverState,
}: ScheduleFieldsProps) {
  const selfDriveOk = allowsSelfDrive(category);
  const driveModes = options.drive_modes.filter(
    (mode) => mode.value !== 'SELF_DRIVE' || selfDriveOk,
  );

  return (
    <View className="gap-4">
      <ChoiceField
        label="How it is used"
        required
        options={driveModes}
        value={value.driveMode}
        onChange={(driveMode) => onChange({ driveMode: driveMode as DriveMode })}
        error={errors.driveMode}
        help={selfDriveOk ? undefined : 'Self-drive is only for a return trip or several stops.'}
      />
      <ChoiceSheetField
        label="Vehicle"
        required
        title="Choose a vehicle"
        placeholder="Choose a vehicle"
        emptyText="There are no vehicles to book."
        items={options.vehicles.map((vehicle) => ({
          value: vehicle.uuid,
          label: vehicle.name,
          caption: [vehicle.plate_number, vehicle.capacity ? `${vehicle.capacity} seats` : null]
            .filter(Boolean)
            .join(' · '),
        }))}
        value={value.vehicleUuid}
        onChange={(vehicleUuid) => onChange({ vehicleUuid })}
        error={errors.vehicle}
      />
      {value.driveMode === 'WITH_DRIVER' ? (
        <ChoiceSheetField
          label="Driver"
          required
          title="Choose a driver"
          placeholder="Choose a driver"
          emptyText="There are no drivers to book."
          items={options.drivers.map((driver) => {
            const state = driverState?.(driver.uuid);
            return {
              value: driver.uuid,
              label: driver.name,
              caption: state?.caption ?? driver.phone,
              disabled: state?.disabled,
            };
          })}
          value={value.driverUuid}
          onChange={(driverUuid) => onChange({ driverUuid })}
          error={errors.driver}
        />
      ) : null}
      <SlotPicker
        label="Time"
        slots={options.slots}
        selected={value.slots}
        onChange={(slots) => onChange({ slots })}
        busy={busySlots}
        locked={lockedSlots}
        loading={slotsLoading}
        hint={value.vehicleUuid ? undefined : 'Choose a vehicle to see its times.'}
        error={errors.slots}
      />
    </View>
  );
}

/** The chosen slots that `taken` holds, so a driver can be marked busy at the picked time. */
export function overlaps(
  selected: readonly string[],
  taken: readonly string[] | undefined,
): boolean {
  return taken !== undefined && selected.some((slot) => taken.includes(slot));
}
