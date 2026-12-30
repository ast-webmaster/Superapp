import '../global.css';

import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';

import { useThemeStore } from '@/core/theme';
import { AnimatedSplashOverlay } from '@/bootstrap/splash-overlay';
import { useAppFonts } from '@/bootstrap/use-app-fonts';
import { RootNavigator } from '@/navigation/root-navigator';
import { AppProviders } from '@/providers/app-providers';

export { AppErrorBoundary as ErrorBoundary } from '@/bootstrap/app-error-boundary';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const fontsReady = useAppFonts();
  const themeReady = useThemeStore((state) => state.ready);
  const restoreTheme = useThemeStore((state) => state.restore);

  useEffect(() => {
    void restoreTheme();
  }, [restoreTheme]);

  // The native splash stays up until AnimatedSplashOverlay lays out. Waiting for the saved theme
  // keeps the first frame from flashing the wrong scheme.
  if (!fontsReady || !themeReady) return null;

  return (
    <AppProviders>
      {/* Icons follow the scheme (dark on the light `ground`, light on the dark one). Mounted first, so
          the splash overlay, which is black and sets light icons, stacks above it while it is on screen. */}
      <StatusBar style="auto" />
      <AnimatedSplashOverlay />
      <RootNavigator />
    </AppProviders>
  );
}
