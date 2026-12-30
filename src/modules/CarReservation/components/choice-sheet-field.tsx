import { clsx } from 'clsx';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText, FieldLabel, focusRing, Icon, OptionRow, Sheet } from '@/shared/ui';

export interface ChoiceItem {
  value: string;
  label: string;
  caption?: string | null;
  disabled?: boolean;
}

export interface ChoiceSheetFieldProps {
  label: string;
  required?: boolean;
  /** Title of the sheet. */
  title: string;
  placeholder: string;
  items: readonly ChoiceItem[];
  value: string | null;
  onChange: (value: string) => void;
  error?: string;
  help?: string;
  /** Shown in the sheet when there is nothing to choose. */
  emptyText: string;
  disabled?: boolean;
}

/** A field that looks like a `TextField` but opens a sheet to choose one item from. */
export function ChoiceSheetField({
  label,
  required,
  title,
  placeholder,
  items,
  value,
  onChange,
  error,
  help,
  emptyText,
  disabled = false,
}: ChoiceSheetFieldProps) {
  const [open, setOpen] = useState(false);
  const chosen = items.find((item) => item.value === value) ?? null;
  const message = error ?? help;

  return (
    <View className="gap-1">
      <FieldLabel required={required}>{label}</FieldLabel>
      <Pressable
        role="button"
        aria-label={`${label}, ${chosen?.label ?? placeholder}`}
        aria-disabled={disabled}
        disabled={disabled}
        onPress={() => setOpen(true)}
        className={clsx(
          'min-h-control flex-row items-center gap-3 rounded-lg border-2 bg-surface px-4',
          error ? 'border-danger' : 'border-field-line',
          disabled && 'opacity-50',
          focusRing,
        )}>
        <AppText tone={chosen ? 'ink' : 'muted'} numberOfLines={1} className="min-w-0 flex-1">
          {chosen?.label ?? placeholder}
        </AppText>
        <Icon name="chevron-right" color="ink-muted" />
      </Pressable>
      {message ? (
        <AppText
          variant="caption"
          tone={error ? 'danger' : 'muted'}
          aria-live={error ? 'polite' : undefined}>
          {message}
        </AppText>
      ) : null}
      <Sheet visible={open} fullHeight title={title} onClose={() => setOpen(false)}>
        {items.length === 0 ? (
          <AppText tone="muted">{emptyText}</AppText>
        ) : (
          <View className="gap-2 pb-2">
            {items.map((item) => (
              <OptionRow
                key={item.value}
                role="radio"
                aria-label={item.caption ? `${item.label}, ${item.caption}` : item.label}
                label={item.label}
                caption={item.caption}
                selected={item.value === value}
                disabled={item.disabled}
                onPress={() => {
                  onChange(item.value);
                  setOpen(false);
                }}
              />
            ))}
          </View>
        )}
      </Sheet>
    </View>
  );
}
