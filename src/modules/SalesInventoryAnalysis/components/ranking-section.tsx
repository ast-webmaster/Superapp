import { useState } from 'react';
import { View } from 'react-native';

import { AppText, EmptyState, SegmentedControl, TextField } from '@/shared/ui';
import { formatCompactMoney, formatMoney } from '@/shared/utils/format';

import type { Ranking, RankingRow } from '../types';
import { formatNumber, formatPercent } from './number';
import { SectionTitle } from './section-title';
import { ShareBar } from './share-bar';
import { PAGE, ShowMore } from './show-more';

const MODES = [
  { value: 'sales', label: 'Sales' },
  { value: 'customers', label: 'Customer' },
] as const;

type Mode = (typeof MODES)[number]['value'];

/** Rows whose name or code holds `term`, ignoring case. An empty term keeps every row. */
export function matchRows(rows: RankingRow[], term: string): RankingRow[] {
  const needle = term.trim().toLowerCase();
  if (!needle) return rows;
  return rows.filter(
    (row) => row.nama.toLowerCase().includes(needle) || row.kode.toLowerCase().includes(needle),
  );
}

function Row({ row, rank }: { row: RankingRow; rank: number }) {
  return (
    <View
      accessible
      aria-label={`Number ${rank}, ${row.nama}, ${formatMoney(row.total)}, ${formatPercent(row.percentage)} of the total`}
      className="gap-2 py-2">
      <View className="flex-row items-start gap-3">
        <AppText variant="caption" tone="muted" className="w-8" style={{ fontVariant: ['tabular-nums'] }}>
          {rank}
        </AppText>
        <View className="min-w-0 flex-1 gap-1">
          <AppText variant="body-strong" numberOfLines={2}>
            {row.nama}
          </AppText>
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {row.kode}
          </AppText>
        </View>
        <View className="items-end gap-1">
          <AppText variant="body-strong" style={{ fontVariant: ['tabular-nums'] }}>
            {formatCompactMoney(row.total)}
          </AppText>
          <AppText variant="caption" tone="muted">
            {formatPercent(row.percentage)}
          </AppText>
        </View>
      </View>
      <ShareBar percentage={row.percentage} />
    </View>
  );
}

/** Every sales person or every customer by net sales of the period, with a search over the list. */
export function RankingSection({ data }: { data: Ranking }) {
  const [mode, setMode] = useState<Mode>('sales');
  const [term, setTerm] = useState('');
  const [shown, setShown] = useState(PAGE);
  const rows = matchRows(data[mode], term);

  return (
    <>
      <SectionTitle
        title="Sales and customers"
        note={`By net sales of ${data.acuan.periode}. ${formatNumber(data[mode].length)} ${mode === 'sales' ? 'sales people' : 'customers'}.`}
      />
      <SegmentedControl
        fullWidth
        label="Rank by"
        options={MODES}
        value={mode}
        onChange={(value) => {
          setMode(value as Mode);
          setShown(PAGE);
        }}
      />
      <TextField
        icon="search"
        placeholder="Search name or code"
        value={term}
        onChangeText={(value) => {
          setTerm(value);
          setShown(PAGE);
        }}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <View className="rounded-xl bg-surface px-4 py-2 shadow-card">
        {rows.length === 0 ? (
          <EmptyState icon="search" title="No match" description="Try another name or code." />
        ) : (
          rows.slice(0, shown).map((row, index) => <Row key={row.kode} row={row} rank={index + 1} />)
        )}
      </View>
      <ShowMore shown={shown} total={rows.length} onPress={() => setShown((count) => count + PAGE)} />
    </>
  );
}
