import { Stack } from 'expo-router/stack';

import { morphScreenOptions } from '@/shared/motion/morph';
import { useColors } from '@/shared/theme/use-colors';
import { renderTopAppBar } from '@/shared/ui';

export function RegisterCustomerLayout() {
  const colors = useColors();
  return (
    <Stack
      screenOptions={{
        ...morphScreenOptions,
        header: renderTopAppBar,
        contentStyle: { backgroundColor: colors.ground },
      }}>
      <Stack.Screen name="index" options={{ title: 'Register Customer' }} />
      <Stack.Screen name="[id]" options={{ title: 'Registration' }} />
      <Stack.Screen name="new" options={{ title: 'New registration' }} />
    </Stack>
  );
}
