import { Stack } from 'expo-router/stack';

import { morphScreenOptions } from '@/shared/motion/morph';
import { useColors } from '@/shared/theme/use-colors';
import { renderTopAppBar } from '@/shared/ui';

export function CarReservationLayout() {
  const colors = useColors();
  return (
    <Stack
      screenOptions={{
        ...morphScreenOptions,
        header: renderTopAppBar,
        contentStyle: { backgroundColor: colors.ground },
      }}>
      <Stack.Screen name="index" options={{ title: 'Car Reservation' }} />
      <Stack.Screen name="new" options={{ title: 'New booking' }} />
      <Stack.Screen name="board" options={{ title: 'Vehicle board' }} />
      <Stack.Screen name="[uuid]" options={{ title: 'Booking' }} />
      <Stack.Screen name="edit/[uuid]" options={{ title: 'Edit booking' }} />
      <Stack.Screen name="reschedule/[uuid]" options={{ title: 'Change schedule' }} />
    </Stack>
  );
}
