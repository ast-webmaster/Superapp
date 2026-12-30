import { clsx } from 'clsx';
import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { AppText, Badge, focusRing } from '@/shared/ui';
import { formatCompactMoney, formatDate, formatMoney } from '@/shared/utils/format';

import type { DealerMetric, KpiSummary, Tipe } from '../types';
import { DealerListSheet } from './dealer-list-sheet';
import { DeltaPill } from './delta-pill';
import { formatNumber, formatPercent } from './number';
import { Stat } from './section-title';
import { ShareBar } from './share-bar';
import { achievementBadge } from './status';

function Mini({
  label,
  value,
  change,
  unit,
}: {
  label: string;
  value: string;
  change: number | null;
  unit?: string;
}) {
  return (
    <View className="min-w-0 flex-1 gap-1 rounded-sm bg-surface-gray p-3">
      <Stat label={label} value={value} />
      <DeltaPill value={change} unit={unit} />
    </View>
  );
}

/** The headline: sales of the period against the period before, the target reached, orders and units. */
function TotalCard({ data }: { data: KpiSummary }) {
  const { target, perubahan, acuan, pembanding } = data;
  const against = `vs ${pembanding.periode}`;

  return (
    <View className="gap-3 rounded-xl bg-surface p-4 shadow-card">
      <View className="flex-row items-start justify-between gap-3">
        <View className="min-w-0 shrink gap-1">
          <AppText variant="label" tone="muted">
            Total sales
          </AppText>
          <AppText variant="caption" tone="muted">
            {`${acuan.periode} up to ${formatDate(acuan.tanggal)}`}
          </AppText>
        </View>
        <Badge size="sm" {...achievementBadge(target.status)} />
      </View>
      <View aria-label={formatMoney(data.total_sales)} accessible className="gap-2">
        <AppText variant="display" style={{ fontVariant: ['tabular-nums'] }}>
          {formatCompactMoney(data.total_sales)}
        </AppText>
        <DeltaPill value={perubahan.total_sales} against={against} size="md" />
      </View>
      <ShareBar percentage={target.has_target ? target.percentage : 0} />
      <View className="flex-row items-baseline justify-between gap-3">
        <AppText variant="caption" tone="muted">
          {target.has_target ? `${formatPercent(target.percentage)} of target` : 'No target uploaded'}
        </AppText>
        <AppText variant="caption" tone="muted" style={{ fontVariant: ['tabular-nums'] }}>
          {target.has_target ? formatCompactMoney(target.amount) : '-'}
        </AppText>
      </View>
      <View className="flex-row gap-3">
        <Mini
          label="Target"
          value={target.has_target ? formatPercent(target.percentage) : '-'}
          change={perubahan.target}
          unit=" pts"
        />
        <Mini
          label="Orders"
          value={formatNumber(data.sales_orders)}
          change={perubahan.sales_orders}
        />
        <Mini label="Units" value={formatNumber(data.total_qty)} change={perubahan.total_qty} />
      </View>
    </View>
  );
}

function Tile({
  label,
  value,
  note,
  hero,
  onPress,
  children,
}: {
  label: string;
  value: number;
  note?: string;
  hero?: boolean;
  onPress: () => void;
  children?: ReactNode;
}) {
  return (
    <Pressable
      role="button"
      aria-label={`${label}, ${formatNumber(value)}. Show dealers`}
      onPress={onPress}
      className={clsx(
        'min-h-touch min-w-0 flex-1 justify-between gap-2 rounded-xl p-4',
        hero ? 'bg-ink active:bg-ink-line' : 'bg-surface shadow-card active:bg-surface-gray',
        focusRing,
      )}>
      <AppText variant="label" tone={hero ? 'on-ink-muted' : 'muted'}>
        {label}
      </AppText>
      <AppText variant="display" tone={hero ? 'on-primary' : 'ink'} style={{ fontVariant: ['tabular-nums'] }}>
        {formatNumber(value)}
      </AppText>
      {children}
      {note ? (
        <AppText variant="caption" tone={hero ? 'on-ink-muted' : 'muted'}>
          {note}
        </AppText>
      ) : null}
    </Pressable>
  );
}

const share = (part: number, whole: number) => (whole > 0 ? (part / whole) * 100 : null);

/** Active, lost, repeat and new dealers. A tile opens the dealers behind it. */
function DealerTiles({ data, tipe }: { data: KpiSummary; tipe: Tipe }) {
  const { active, new: added, repeat, lost } = data.dealers;
  const [open, setOpen] = useState<{ metric: DealerMetric; visible: boolean }>({
    metric: 'active',
    visible: false,
  });
  const show = (metric: DealerMetric) => setOpen({ metric, visible: true });

  return (
    <>
      <DealerListSheet
        metric={open.metric}
        tipe={tipe}
        visible={open.visible}
        onMetric={(metric) => setOpen({ metric, visible: true })}
        onClose={() => setOpen((current) => ({ ...current, visible: false }))}
      />
      <View className="flex-row gap-3">
        <Tile hero label="Active dealers" value={active.current} onPress={() => show('active')}>
          <DeltaPill value={active.growth} />
        </Tile>
        <Tile
          label="Non-active dealers"
          value={lost}
          note={`${formatPercent(share(lost, active.previous))} of ${formatNumber(active.previous)} before`}
          onPress={() => show('lost')}
        />
      </View>
      <View className="flex-row gap-3">
        <Tile
          label="Repeat dealers"
          value={repeat}
          note={`${formatPercent(share(repeat, active.current))} of active`}
          onPress={() => show('repeat')}
        />
        <Tile
          label="New dealers"
          value={added}
          note={`${formatPercent(share(added, active.current))} of active`}
          onPress={() => show('new')}
        />
      </View>
    </>
  );
}

export function KpiCards({ data, tipe }: { data: KpiSummary; tipe: Tipe }) {
  return (
    <>
      <TotalCard data={data} />
      <DealerTiles data={data} tipe={tipe} />
    </>
  );
}
