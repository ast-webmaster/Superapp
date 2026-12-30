import { Stack } from 'expo-router/stack';

import { morphScreenOptions } from '@/shared/motion/morph';
import { useColors } from '@/shared/theme/use-colors';
import { renderTopAppBar } from '@/shared/ui';

export function PurchaseRequestLayout() {
  const colors = useColors();
  return (
    <Stack
      screenOptions={{
        ...morphScreenOptions,
        header: renderTopAppBar,
        contentStyle: { backgroundColor: colors.ground },
      }}>
      <Stack.Screen name="index" options={{ title: 'Purchase Request' }} />
      <Stack.Screen name="[id]" options={{ title: 'Request' }} />
      <Stack.Screen name="new" options={{ title: 'New request' }} />
    </Stack>
  );
}
