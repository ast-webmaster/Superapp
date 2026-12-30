import { useState } from 'react';
import { View, type GestureResponderEvent } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { useColors } from '@/shared/theme/use-colors';
import { AppText } from '@/shared/ui';

import { Reveal } from './reveal';
import { gridTicks } from './scale';
import { smoothLine } from './smooth-path';

const HEIGHT = 200;
const PLOT_TOP = 12;
/** Room under the plot for the x labels. */
const PLOT_BOTTOM = 22;
const AXIS_WIDTH = 44;
const MAX_BAR = 22;
const RADIUS = 4;
/** About how many x labels fit on one line. */
const MAX_LABELS = 6;

export type ComboPoint = {
  key: string;
  /** The full name, shown in the readout: "Nov 2026". */
  label: string;
  /** What the axis shows under the column: "Nov". */
  short: string;
  /** The column, on the left axis. */
  bar: number;
  /** The line, on the right axis. */
  line: number;
};

export interface ComboChartProps {
  data: ComboPoint[];
  /** Names of the two series, for the readout: "Active dealers", "Sales". */
  barName: string;
  lineName: string;
  /** How a value reads: whole numbers for the column, money for the line. */
  formatBar: (value: number) => string;
  formatLine: (value: number) => string;
  /** The axis labels of the line, short enough to sit in a narrow gutter. */
  formatLineAxis: (value: number) => string;
  /** Read out by screen readers before the values, such as "Active dealers and sales". */
  label: string;
}

/** A column with a rounded top and a square foot on the baseline. */
function columnPath(x: number, y: number, width: number, height: number): string {
  const radius = Math.min(RADIUS, width / 2, height);
  return (
    `M${x},${y + height}V${y + radius}Q${x},${y} ${x + radius},${y}` +
    `H${x + width - radius}Q${x + width},${y} ${x + width},${y + radius}V${y + height}Z`
  );
}

/**
 * Columns on the left axis with a smooth line over them on the right axis, for two figures whose
 * scales differ a lot (dealers against sales). Touch or drag across it to read a period; the
 * readout above shows the latest one until then. Screen readers step with the adjust gestures.
 */
export function ComboChart({
  data,
  barName,
  lineName,
  formatBar,
  formatLine,
  formatLineAxis,
  label,
}: ComboChartProps) {
  const colors = useColors();
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const last = data.length - 1;
  const selected = Math.min(picked ?? last, last);
  const point = data[selected];
  if (!point) return null;

  const barTicks = gridTicks(Math.max(...data.map((item) => item.bar), 0));
  const lineTicks = gridTicks(Math.max(...data.map((item) => item.line), 0));
  const plotWidth = Math.max(width - AXIS_WIDTH * 2, 0);
  const plotHeight = HEIGHT - PLOT_TOP - PLOT_BOTTOM;
  const slot = data.length > 0 ? plotWidth / data.length : 0;
  const barWidth = Math.min(MAX_BAR, slot * 0.6);
  const baseline = PLOT_TOP + plotHeight;
  const centre = (index: number) => AXIS_WIDTH + index * slot + slot / 2;
  const barY = (value: number) => baseline - (Math.max(value, 0) / barTicks[2]) * plotHeight;
  const lineY = (value: number) => baseline - (Math.max(value, 0) / lineTicks[2]) * plotHeight;
  const linePoints = data.map((item, index) => ({ x: centre(index), y: lineY(item.line) }));
  const every = Math.ceil(data.length / MAX_LABELS);

  const pick = (event: GestureResponderEvent) => {
    if (slot <= 0) return;
    const index = Math.floor((event.nativeEvent.locationX - AXIS_WIDTH) / slot);
    setPicked(Math.min(Math.max(index, 0), last));
  };

  return (
    <View className="gap-3">
      <View aria-live="polite" className="gap-1">
        <AppText variant="caption-strong">{point.label}</AppText>
        <View className="flex-row flex-wrap gap-x-4 gap-y-1">
          <View className="flex-row items-center gap-2">
            <View aria-hidden className="size-2.5 rounded-sm bg-accent" />
            <AppText variant="caption" tone="muted">
              {`${barName} ${formatBar(point.bar)}`}
            </AppText>
          </View>
          <View className="flex-row items-center gap-2">
            <View aria-hidden className="size-2.5 rounded-pill bg-ink" />
            <AppText variant="caption" tone="muted">
              {`${lineName} ${formatLine(point.line)}`}
            </AppText>
          </View>
        </View>
      </View>
      <Reveal>
        <View
          accessible
          accessibilityRole="adjustable"
          aria-label={label}
          accessibilityValue={{
            text: `${point.label}, ${barName} ${formatBar(point.bar)}, ${lineName} ${formatLine(point.line)}`,
          }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={({ nativeEvent }) =>
            setPicked(
              Math.min(
                Math.max(selected + (nativeEvent.actionName === 'increment' ? 1 : -1), 0),
                last,
              ),
            )
          }
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          onStartShouldSetResponder={() => true}
          onMoveShouldSetResponder={() => true}
          // A vertical drag still scrolls the screen.
          onResponderTerminationRequest={() => true}
          onResponderGrant={pick}
          onResponderMove={pick}
          style={{ height: HEIGHT }}>
          {width > 0 ? (
            // Children ignore touches, so `locationX` is always measured from this chart's edge.
            <View className="pointer-events-none absolute inset-0">
              <Svg width={width} height={HEIGHT}>
                {barTicks.map((tick) => (
                  <Line
                    key={tick}
                    x1={AXIS_WIDTH}
                    x2={width - AXIS_WIDTH}
                    y1={barY(tick)}
                    y2={barY(tick)}
                    stroke={colors.border}
                    strokeWidth={1}
                    strokeDasharray={tick === 0 ? undefined : '4 4'}
                  />
                ))}
                {data.map((item, index) =>
                  item.bar > 0 ? (
                    <Path
                      key={item.key}
                      d={columnPath(
                        centre(index) - barWidth / 2,
                        barY(item.bar),
                        barWidth,
                        baseline - barY(item.bar),
                      )}
                      fill={index === selected ? colors['accent-soft'] : colors.accent}
                      stroke={index === selected ? colors.ink : 'none'}
                      strokeWidth={index === selected ? 1 : 0}
                    />
                  ) : null,
                )}
                <Path
                  d={smoothLine(linePoints)}
                  stroke={colors.ink}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                {linePoints.map((p, index) => (
                  <Circle
                    key={data[index]!.key}
                    cx={p.x}
                    cy={p.y}
                    r={index === selected ? 5 : 3}
                    fill={colors.ink}
                    stroke={colors.surface}
                    strokeWidth={index === selected ? 2 : 1}
                  />
                ))}
              </Svg>
              {barTicks.slice(1).map((tick, index) => (
                <View
                  key={tick}
                  className="absolute left-0"
                  style={{ top: barY(tick) - 18, width: AXIS_WIDTH - 4 }}>
                  <AppText variant="label" tone="muted" numberOfLines={1}>
                    {formatBar(tick)}
                  </AppText>
                  {/* The right axis shares the gridlines: its tick sits at the same height. */}
                  <View
                    className="absolute items-end"
                    style={{ left: width - AXIS_WIDTH, width: AXIS_WIDTH }}>
                    <AppText variant="label" tone="muted" numberOfLines={1}>
                      {formatLineAxis(lineTicks[index + 1] ?? 0)}
                    </AppText>
                  </View>
                </View>
              ))}
              {data.map((item, index) =>
                index % every === 0 ? (
                  <View
                    key={item.key}
                    className="absolute items-center"
                    style={{ left: centre(index) - slot, width: slot * 2, top: baseline + 4 }}>
                    <AppText variant="label" tone="muted" numberOfLines={1}>
                      {item.short}
                    </AppText>
                  </View>
                ) : null,
              )}
            </View>
          ) : null}
        </View>
      </Reveal>
    </View>
  );
}
