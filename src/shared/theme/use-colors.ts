import { useColorScheme } from 'react-native';

import { colors, darkColors } from './tokens';

/**
 * The color tokens for the scheme that is showing. Use it for native props that cannot take a class
 * (icon color, tint, placeholder). It re-renders the component when the scheme changes, which a
 * module-level `colors` import would not.
 */
export function useColors() {
  return useColorScheme() === 'dark' ? darkColors : colors;
}
