import { useState } from 'react';
import { View } from 'react-native';

import { Chip, ListToolbar, Screen, SegmentedControl } from '@/shared/ui';

import { FilterSheet } from '../components/filter-sheet';
import { InventoryTab } from '../components/inventory-tab';
import { SalesTab } from '../components/sales-tab';
import { useSalesInventoryAnalysisFilter } from '../store/salesInventoryAnalysisFilterStore';
import type { Tipe } from '../types';

const TABS = [
  { value: 'sales', label: 'Sales', icon: 'chart' },
  { value: 'inventory', label: 'Inventory', icon: 'box' },
] as const;

const PERIODS: { value: Tipe; label: string }[] = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
];

type TabKey = (typeof TABS)[number]['value'];

export function SalesInventoryAnalysisScreen() {
  const [tab, setTab] = useState<TabKey>('sales');
  const [tipe, setTipe] = useState<Tipe>('monthly');
  const [filtering, setFiltering] = useState(false);
  const branchCount = useSalesInventoryAnalysisFilter((state) => state.branch.length);
  const brandCount = useSalesInventoryAnalysisFilter((state) => state.brand.length);

  return (
    <Screen>
      <FilterSheet visible={filtering} onClose={() => setFiltering(false)} />
      <View className="gap-3 pb-4 pt-2">
        <SegmentedControl
          fullWidth
          label="Analysis"
          className="mx-5 self-auto"
          options={TABS}
          value={tab}
          onChange={(value) => setTab(value as TabKey)}
        />
        <ListToolbar
          onFilter={() => setFiltering(true)}
          filterCount={(branchCount > 0 ? 1 : 0) + (brandCount > 0 ? 1 : 0)}>
          {/* The period is for the Sales tab only: stock has its own months. */}
          {tab === 'sales'
            ? PERIODS.map((period) => (
                <Chip
                  key={period.value}
                  label={period.label}
                  selected={tipe === period.value}
                  onPress={() => setTipe(period.value)}
                />
              ))
            : null}
        </ListToolbar>
      </View>
      {tab === 'sales' ? <SalesTab tipe={tipe} /> : <InventoryTab />}
    </Screen>
  );
}
