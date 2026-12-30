import { Animated, View } from 'react-native';

import { radiusPill, type ColorToken } from '@/shared/theme/tokens';
import { useColors } from '@/shared/theme/use-colors';

import { useReveal } from '@/shared/charts';

export interface MeterProps {
  /** Share of the target reached, 0–100 and beyond; the bar stops at full. */
  percentage: number;
  /** The color of the bar. Defaults to `primary`. */
  fill?: ColorToken;
}

/**
 * How much of a target is reached, as a soft rounded bar that grows in. Decorative: the card
 * beside it states the percentage in text, so screen readers skip it.
 */
export function Meter({ percentage, fill: fillColor = 'primary' }: MeterProps) {
  const colors = useColors();
  const fill = Math.min(Math.max(percentage, 0), 100);
  const progress = useReveal(fill, { layout: true });

  return (
    <View aria-hidden className="h-4 justify-center">
      <View className="h-2 overflow-hidden rounded-pill bg-primary-soft">
        <Animated.View
          style={{
            height: '100%',
            borderRadius: radiusPill,
            backgroundColor: colors[fillColor],
            width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', `${fill}%`] }),
          }}
        />
      </View>
    </View>
  );
}
