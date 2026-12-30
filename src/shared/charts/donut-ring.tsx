import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useColors } from '@/shared/theme/use-colors';

import { Reveal } from './reveal';
import { formatShare, type DonutSlice } from './slices';

const SIZE = 168;
const THICKNESS = 26;
/** The space left between two slices, along the ring. */
const GAP = 3;

export interface DonutRingProps {
  slices: DonutSlice[];
  /** Read out by screen readers before the slices, such as "Sales per branch". */
  label: string;
  /** Drawn in the hole, such as the total. */
  children?: ReactNode;
}

/**
 * Parts of a whole as a ring, each slice in its own color. Names and figures go in a legend beside
 * or below it, which is what screen readers get too.
 */
export function DonutRing({ slices, label, children }: DonutRingProps) {
  const colors = useColors();
  const radius = (SIZE - THICKNESS) / 2;
  const circumference = 2 * Math.PI * radius;
  const gap = slices.length > 1 ? GAP : 0;

  const arcs = slices.map((slice, index) => {
    const before = slices.slice(0, index).reduce((sum, part) => sum + part.percentage, 0);
    const length = (slice.percentage / 100) * circumference;
    return { slice, length: Math.max(length - gap, 0), offset: (before / 100) * circumference };
  });

  return (
    <View
      accessible
      role="img"
      aria-label={`${label}. ${slices
        .map((slice) => `${slice.label} ${formatShare(slice.percentage)}`)
        .join('; ')}`}
      className="items-center justify-center self-center"
      style={{ width: SIZE, height: SIZE }}>
      <Reveal>
        <Svg width={SIZE} height={SIZE}>
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={radius}
            stroke={colors['primary-soft']}
            strokeWidth={THICKNESS}
            fill="none"
          />
          {arcs.map(({ slice, length, offset: start }) => (
            <Circle
              key={slice.key}
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={radius}
              stroke={colors[slice.color]}
              strokeWidth={THICKNESS}
              strokeDasharray={`${length} ${circumference}`}
              strokeDashoffset={-start}
              // Start at the top and run clockwise.
              rotation={-90}
              origin={`${SIZE / 2}, ${SIZE / 2}`}
              fill="none"
            />
          ))}
        </Svg>
      </Reveal>
      {children ? (
        <View
          pointerEvents="none"
          className="absolute items-center justify-center"
          style={{ width: SIZE - THICKNESS * 2 - 12, height: SIZE - THICKNESS * 2 - 12 }}>
          {children}
        </View>
      ) : null}
    </View>
  );
}
