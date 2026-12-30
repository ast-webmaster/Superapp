import { clsx } from 'clsx';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText, DateRangePicker, FieldLabel, focusRing, Icon, Sheet } from '@/shared/ui';
import { formatDate } from '@/shared/utils/format';

export interface DateFieldProps {
  label: string;
  required?: boolean;
  /** YYYY-MM-DD, or empty. */
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

/** A field that opens a month calendar to choose one day. The first tap picks it and closes. */
export function DateField({ label, required, value, onChange, error, disabled }: DateFieldProps) {
  const [open, setOpen] = useState(false);

  return (
    <View className="gap-1">
      <FieldLabel required={required}>{label}</FieldLabel>
      <Pressable
        role="button"
        aria-label={`${label}, ${value ? formatDate(value) : 'not chosen'}`}
        disabled={disabled}
        aria-disabled={disabled}
        onPress={() => setOpen(true)}
        className={clsx(
          'min-h-control flex-row items-center gap-3 rounded-lg border-2 bg-surface px-4',
          error ? 'border-danger' : 'border-field-line',
          disabled && 'opacity-50',
          focusRing,
        )}>
        <AppText tone={value ? 'ink' : 'muted'} className="min-w-0 flex-1">
          {value ? formatDate(value) : 'Choose a date'}
        </AppText>
        <Icon name="calendar" color="ink-muted" />
      </Pressable>
      {error ? (
        <AppText variant="caption" tone="danger" aria-live="polite">
          {error}
        </AppText>
      ) : null}
      <Sheet visible={open} title={label} onClose={() => setOpen(false)}>
        <DateRangePicker
          value={{ from: value || null, to: value || null }}
          initialMonth={value || undefined}
          onChange={({ from }) => {
            if (from === null) return;
            onChange(from);
            setOpen(false);
          }}
        />
      </Sheet>
    </View>
  );
}
