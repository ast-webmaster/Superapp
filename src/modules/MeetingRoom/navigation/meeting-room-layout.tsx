import { Stack } from 'expo-router/stack';

import { morphScreenOptions } from '@/shared/motion/morph';
import { useColors } from '@/shared/theme/use-colors';
import { renderTopAppBar } from '@/shared/ui';

export function MeetingRoomLayout() {
  const colors = useColors();
  return (
    <Stack
      screenOptions={{
        ...morphScreenOptions,
        header: renderTopAppBar,
        contentStyle: { backgroundColor: colors.ground },
      }}>
      <Stack.Screen name="index" options={{ title: 'Meeting Room' }} />
      <Stack.Screen name="new" options={{ title: 'Book a room' }} />
      <Stack.Screen name="[id]" options={{ title: 'Booking' }} />
    </Stack>
  );
}
