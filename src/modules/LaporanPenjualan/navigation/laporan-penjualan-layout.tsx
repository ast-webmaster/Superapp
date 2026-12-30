import { Stack } from 'expo-router/stack';

import { morphScreenOptions } from '@/shared/motion/morph';
import { useColors } from '@/shared/theme/use-colors';
import { renderTopAppBar } from '@/shared/ui';

export function LaporanPenjualanLayout() {
  const colors = useColors();
  return (
    <Stack
      screenOptions={{
        ...morphScreenOptions,
        header: renderTopAppBar,
        contentStyle: { backgroundColor: colors.ground },
      }}>
      <Stack.Screen name="index" options={{ title: 'Laporan Penjualan' }} />
      {/* The screen replaces this with the group's name. */}
      <Stack.Screen name="[group]" options={{ title: 'Group' }} />
    </Stack>
  );
}
