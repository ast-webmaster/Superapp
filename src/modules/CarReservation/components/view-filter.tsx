import { ChipGroup } from '@/shared/ui';

import type { ListView } from '../types';

const OPTIONS: readonly { value: ListView; label: string; processor?: boolean }[] = [
  { value: 'mine', label: 'My bookings' },
  { value: 'grab', label: 'Grab Code' },
  { value: 'awaiting', label: 'Waiting', processor: true },
  { value: 'all', label: 'All bookings', processor: true },
];

/** Which lists the user may open: the last two are for holders of `process_car_reservation`. */
export function availableViews(canProcess: boolean): ListView[] {
  return OPTIONS.filter((option) => canProcess || !option.processor).map(({ value }) => value);
}

type ViewFilterProps = {
  value: ListView;
  canProcess: boolean;
  onChange: (value: ListView) => void;
};

/** The list chips in one row. `ListToolbar` scrolls them beside its buttons. */
export function ViewFilter({ value, canProcess, onChange }: ViewFilterProps) {
  return (
    <ChipGroup
      label="Show"
      options={OPTIONS.filter((option) => canProcess || !option.processor)}
      value={value}
      onChange={(next) => onChange(next as ListView)}
      className="flex-nowrap"
    />
  );
}
