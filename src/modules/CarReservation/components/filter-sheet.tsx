import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, ChipGroup, Sheet, Toggle } from '@/shared/ui';

import { VIEWS } from '../api/carReservationApi';
import { DEFAULT_FILTERS, useCarReservationFilter } from '../store/carReservationFilterStore';
import type { ListFilters } from '../types';
import { GRAB_STATUSES, statusLabel } from './status';

const GRAB_STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  ...GRAB_STATUSES.map((value) => ({ value, label: statusLabel(value) })),
];

/** What the filter sheet narrows the open list by. A view that takes no filter has no sheet. */
export function countFilters(filters: ListFilters): number {
  if (filters.view === 'grab') return filters.grabStatus !== 'all' ? 1 : 0;
  return VIEWS[filters.view].history && filters.history ? 1 : 0;
}

/** True when the open list has anything the sheet can change. */
export function hasFilters(view: ListFilters['view']): boolean {
  return view === 'grab' || VIEWS[view].history;
}

export interface FilterSheetProps {
  visible: boolean;
  onClose: () => void;
}

/**
 * The open list's filter form. Edits are a draft until Apply, so the list does not reload on
 * every tap. The lists take different filters: past bookings for mine and all, a status for Grab Code.
 */
export function FilterSheet({ visible, onClose }: FilterSheetProps) {
  const filters = useCarReservationFilter((state) => state.filters);
  const setFilters = useCarReservationFilter((state) => state.setFilters);
  const [draft, setDraft] = useState<ListFilters>(filters);
  const [wasVisible, setWasVisible] = useState(false);

  // Each time the sheet opens it starts from what is applied now, not from an abandoned draft.
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setDraft(filters);
  }

  const apply = () => {
    setFilters({ history: draft.history, grabStatus: draft.grabStatus });
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClose();
  };

  return (
    <Sheet
      visible={visible}
      title="Filter"
      onClose={onClose}
      footer={
        <View className="flex-row gap-3">
          <Button
            variant="soft"
            className="flex-1"
            onPress={() =>
              setDraft((d) => ({
                ...d,
                history: DEFAULT_FILTERS.history,
                grabStatus: DEFAULT_FILTERS.grabStatus,
              }))
            }>
            Reset
          </Button>
          <Button className="flex-1" onPress={apply}>
            Apply
          </Button>
        </View>
      }>
      {filters.view === 'grab' ? (
        <View className="gap-3">
          <AppText variant="body-strong">Status</AppText>
          <ChipGroup
            label="Status"
            options={GRAB_STATUS_OPTIONS}
            value={draft.grabStatus}
            onChange={(grabStatus) => setDraft((d) => ({ ...d, grabStatus }))}
          />
        </View>
      ) : (
        <View className="gap-2">
          <Toggle
            label="Show past bookings"
            value={draft.history}
            onValueChange={(history) => setDraft((d) => ({ ...d, history }))}
          />
          <AppText variant="caption" tone="muted">
            Off shows today and later, nearest first. On shows every booking, newest first.
          </AppText>
        </View>
      )}
    </Sheet>
  );
}
