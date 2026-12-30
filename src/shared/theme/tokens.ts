/**
 * Token values for native props that cannot take a class name: icon colors, placeholder
 * text, and the activity indicator. src/global.css is the source of truth and tokens.test.ts
 * fails if the two drift apart. Style everything else with Tailwind utilities.
 */
export const colors = {
  primary: '#282828',
  'primary-pressed': '#404040',
  'on-primary': '#ffffff',
  'primary-soft': '#eeeeee',
  highlight: '#dddddd',
  accent: '#cbd77e',
  'accent-soft': '#d9e29f',
  hazel: '#e6ca9a',
  'chart-first': '#3d450f',
  'chart-second': '#5c671a',
  'chart-third': '#80892c',
  'chart-fourth': '#a8b34c',
  ink: '#282828',
  'ink-muted': '#6b6b6b',
  surface: '#ffffff',
  ground: '#f7f7f7',
  'ground-glow': '#d6e8ed',
  'surface-gray': '#f7f7f7',
  border: '#e6e6e6',
  'field-line': '#8c8c8c',
  'ink-raised': '#282828',
  'ink-line': '#3f3f3f',
  'on-ink-muted': '#adadad',
  scrim: 'rgba(40, 40, 40, 0.4)',
  glass: 'rgba(255, 255, 255, 0.7)',
  'control-off': '#8c8c8c',
  success: '#176a42',
  'success-bg': '#e6f4ec',
  danger: '#b42318',
  'danger-bg': '#fde8e8',
  warning: '#8a5a00',
  'warning-bg': '#fff4d6',
  blue: '#1d4ed8',
  'blue-soft': '#e6eeff',
  transparent: 'transparent',
} as const;

export type ColorToken = keyof typeof colors;

/** The `@media (prefers-color-scheme: dark)` block of global.css: only the tokens that change. */
export const darkOverrides = {
  primary: '#f2f2f2',
  'primary-pressed': '#d9d9d9',
  'on-primary': '#121212',
  'primary-soft': '#2c2c2c',
  highlight: '#3a3a3a',
  accent: '#5c671a',
  'accent-soft': '#76832a',
  hazel: '#6b5a34',
  'chart-first': '#c5d26b',
  'chart-second': '#a8b34c',
  'chart-third': '#849030',
  'chart-fourth': '#6b7720',
  'ground-glow': '#1c2a2e',
  ink: '#f2f2f2',
  'ink-muted': '#a3a3a3',
  surface: '#1e1e1e',
  ground: '#121212',
  'surface-gray': '#2a2a2a',
  border: '#333333',
  scrim: 'rgba(0, 0, 0, 0.6)',
  glass: 'rgba(30, 30, 30, 0.7)',
  'control-off': '#6b6b6b',
  success: '#6fd39b',
  'success-bg': '#14301f',
  danger: '#ff8a80',
  'danger-bg': '#3a1814',
  warning: '#f2c14e',
  'warning-bg': '#3a2d0c',
  blue: '#8fb0ff',
  'blue-soft': '#172342',
  'ink-raised': '#f2f2f2',
  'ink-line': '#d4d4d4',
  'on-ink-muted': '#5c5c5c',
} as const satisfies Partial<Record<ColorToken, string>>;

export const darkColors: Record<ColorToken, string> = { ...colors, ...darkOverrides };

/** Sizes that native logic needs as numbers, such as the safe-area maths for the tab bar. */
export const sizes = {
  tabBar: 72,
  tabBarOffset: 16,
  tabBarContentGap: 32,
  toastOffset: 8,
  screenTopGap: 16,
  /** `--spacing-touch`: the height of a one-line control. */
  touch: 48,
} as const;

/** The `rounded-pill` radius, for native views that cannot take a class. */
export const radiusPill = 999;
