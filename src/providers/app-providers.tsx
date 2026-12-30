import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import type { ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { colors, darkColors } from '@/shared/theme/tokens';
import { ConfirmProvider, ToastProvider } from '@/shared/ui';

import { queryClient } from './query-client';

// The navigation chrome follows the scheme the Astrindo tokens are showing.
const navigationThemes = {
  light: themeFor(DefaultTheme, colors),
  dark: themeFor(DarkTheme, darkColors),
};

function themeFor(base: typeof DefaultTheme, palette: typeof colors | typeof darkColors) {
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: palette.primary,
      background: palette.ground,
      card: palette.ground,
      text: palette.ink,
      border: palette.border,
      notification: palette.danger,
    },
  };
}

export function AppProviders({ children }: { children: ReactNode }) {
  const navigationTheme = navigationThemes[useColorScheme() === 'dark' ? 'dark' : 'light'];

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={navigationTheme}>
        {/* App-wide feedback: any screen can show a toast or ask to confirm. */}
        <ToastProvider>
          <ConfirmProvider>{children}</ConfirmProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
