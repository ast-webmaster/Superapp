import { clsx } from 'clsx';
import { View } from 'react-native';

import { AppText, Chip, FieldLabel, Loading } from '@/shared/ui';
import {
  durationLabel,
  rangeLabel,
  slotsByPartOfDay,
  slotStart,
  toggleSlot,
} from '@/shared/utils/time-slots';

const PER_ROW = 4;

function chunk<T>(items: readonly T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, index * size + size),
  );
}

export interface SlotPickerProps {
  label?: string;
  /** Every slot the server offers. Empty while they load. */
  slots: readonly string[];
  selected: readonly string[];
  onChange: (selected: string[]) => void;
  /** Held by another booking: marked, but still selectable. A processor decides between them. */
  busy?: ReadonlySet<string>;
  /** Held by a confirmed booking: shown, but not selectable. */
  locked?: ReadonlySet<string>;
  loading?: boolean;
  /** Why no slots are shown yet, such as "Choose a vehicle to see its times". */
  hint?: string;
  error?: string;
}

/** Half-hour slots of one day. A booking is one unbroken run of them. */
export function SlotPicker({
  label = 'Time',
  slots,
  selected,
  onChange,
  busy,
  locked,
  loading = false,
  hint,
  error,
}: SlotPickerProps) {
  return (
    <View className="gap-2">
      <FieldLabel required>{label}</FieldLabel>
      {loading ? (
        <Loading label="Loading times" />
      ) : hint || slots.length === 0 ? (
        <AppText variant="caption" tone="muted">
          {hint ?? 'No times are available.'}
        </AppText>
      ) : (
        <>
          <AppText variant="caption" tone="muted">
            {`Tap the start, then the following slots.${busy && busy.size > 0 ? ' A dot means another booking holds that time; you can still choose it.' : ''}${locked && locked.size > 0 ? ' Grey slots are confirmed for someone else.' : ''}`}
          </AppText>
          {slotsByPartOfDay(slots).map((part) => (
            <View key={part.label} role="group" aria-label={part.label} className="gap-2">
              <AppText variant="caption-strong" tone="muted">
                {part.label}
              </AppText>
              {chunk(part.slots, PER_ROW).map((row) => (
                <View key={row[0]} className="flex-row gap-2">
                  {Array.from({ length: PER_ROW }, (_, column) => {
                    const slot = row[column];
                    // An empty cell keeps the last row's chips as wide as the rows above.
                    if (slot === undefined) return <View key={column} className="flex-1" />;
                    const isLocked = locked?.has(slot) ?? false;
                    const isBusy = !isLocked && (busy?.has(slot) ?? false);
                    const isSelected = selected.includes(slot);
                    return (
                      <Chip
                        key={slot}
                        outlined
                        compact
                        label={isBusy ? `${slotStart(slot)} •` : slotStart(slot)}
                        selected={isSelected}
                        disabled={isLocked}
                        aria-label={
                          isLocked
                            ? `${slot}, confirmed for another booking`
                            : isBusy
                              ? `${slot}, held by another booking`
                              : slot
                        }
                        accessibilityState={{ selected: isSelected, disabled: isLocked }}
                        className={clsx('min-w-0 flex-1', isLocked && 'opacity-40')}
                        onPress={() => onChange(toggleSlot(selected, slot, slots))}
                      />
                    );
                  })}
                </View>
              ))}
            </View>
          ))}
          {selected.length > 0 ? (
            <AppText variant="caption-strong" tone="primary">
              {`${rangeLabel(selected, slots)} · ${durationLabel(selected.length)}`}
            </AppText>
          ) : null}
        </>
      )}
      {error ? (
        <AppText variant="caption" tone="danger" aria-live="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
