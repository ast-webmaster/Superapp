import { Stack } from 'expo-router/stack';

import { morphScreenOptions } from '@/shared/motion/morph';
import { useColors } from '@/shared/theme/use-colors';
import { renderTopAppBar } from '@/shared/ui';

export function ProductBorrowingLayout() {
  const colors = useColors();
  return (
    <Stack
      screenOptions={{
        ...morphScreenOptions,
        header: renderTopAppBar,
        contentStyle: { backgroundColor: colors.ground },
      }}>
      <Stack.Screen name="index" options={{ title: 'Product Borrowing' }} />
      <Stack.Screen name="[id]" options={{ title: 'Borrowing' }} />
      <Stack.Screen name="new" options={{ title: 'New borrowing' }} />
      <Stack.Screen name="resubmit/[id]" options={{ title: 'Revise borrowing' }} />
    </Stack>
  );
}
