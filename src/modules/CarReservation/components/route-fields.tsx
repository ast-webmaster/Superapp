import { View } from 'react-native';

import { AppText, Button, FieldLabel, IconButton, TextField } from '@/shared/ui';

import { LEG_MAX } from '../create/draft';
import type { RouteLeg } from '../types';

export interface RouteFieldsProps {
  legs: readonly RouteLeg[];
  /** How many legs this trip takes: one, or several for a Grab Code and Multiple Destination. */
  max: number;
  onChange: (legs: RouteLeg[]) => void;
  /** Messages keyed `0.origin` and `0.destination`. */
  errors?: Record<string, string>;
  /** A message about the legs as a whole. */
  error?: string;
}

/** The legs of the trip: where from and where to, one card each. */
export function RouteFields({ legs, max, onChange, errors, error }: RouteFieldsProps) {
  const several = max > 1;
  const update = (index: number, patch: Partial<RouteLeg>) =>
    onChange(legs.map((leg, position) => (position === index ? { ...leg, ...patch } : leg)));

  return (
    <View className="gap-3">
      <FieldLabel required>{several ? 'Route' : 'From and to'}</FieldLabel>
      {legs.map((leg, index) => (
        <View
          key={index}
          role="group"
          aria-label={`Stop ${index + 1}`}
          className="gap-3 rounded-sm border border-border p-3">
          {several ? (
            <View className="flex-row items-center justify-between gap-3">
              <AppText variant="caption-strong" tone="muted">
                {`Stop ${index + 1}`}
              </AppText>
              {legs.length > 1 ? (
                <IconButton
                  size="xs"
                  icon="x"
                  label={`Remove stop ${index + 1}`}
                  onPress={() => onChange(legs.filter((_, position) => position !== index))}
                />
              ) : null}
            </View>
          ) : null}
          <TextField
            label="From"
            required
            value={leg.origin}
            onChangeText={(origin) => update(index, { origin })}
            error={errors?.[`${index}.origin`]}
            maxLength={LEG_MAX}
            returnKeyType="next"
          />
          <TextField
            label="To"
            required
            value={leg.destination}
            onChangeText={(destination) => update(index, { destination })}
            error={errors?.[`${index}.destination`]}
            maxLength={LEG_MAX}
          />
        </View>
      ))}
      {error ? (
        <AppText variant="caption" tone="danger" aria-live="polite">
          {error}
        </AppText>
      ) : null}
      {legs.length < max ? (
        <Button
          variant="soft"
          size="sm"
          iconLeft="plus"
          onPress={() => onChange([...legs, { origin: '', destination: '' }])}>
          Add a stop
        </Button>
      ) : null}
    </View>
  );
}
