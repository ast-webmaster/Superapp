import { clsx } from 'clsx';
import { Text, type TextProps } from 'react-native';

const textVariants = {
  hero: 'text-hero',
  avatar: 'text-avatar',
  display: 'text-display',
  heading: 'text-heading',
  title: 'text-title',
  'module-title': 'text-module-title',
  body: 'text-body',
  'body-strong': 'text-body-strong',
  caption: 'text-caption',
  'caption-strong': 'text-caption-strong',
  button: 'text-button',
  label: 'text-label',
  'tile-title': 'text-tile-title',
} as const;

/** Three weights, each its own family: SemiBold titles, Medium emphasis and meta, Regular reading text. */
const semibold = new Set<keyof typeof textVariants>([
  'hero',
  'avatar',
  'display',
  'heading',
  'title',
  'module-title',
  'caption-strong',
  'button',
]);
const regular = new Set<keyof typeof textVariants>(['body', 'tile-title']);

const textTones = {
  ink: 'text-ink',
  muted: 'text-ink-muted',
  primary: 'text-primary',
  'on-primary': 'text-on-primary',
  success: 'text-success',
  danger: 'text-danger',
  warning: 'text-warning',
  blue: 'text-blue',
  // For text on a dark `ink` card: `on-primary` is the main text, this is the quiet one.
  'on-ink-muted': 'text-on-ink-muted',
} as const;

/** Each weight is its own family on native, so the variant picks the face, not `font-weight`. */
function fontFamily(variant: keyof typeof textVariants, tone: keyof typeof textTones) {
  if (semibold.has(variant)) return 'font-sora-semibold';
  // Quiet tones lighten emphasis and meta text to Regular; titles keep their weight.
  return regular.has(variant) || tone === 'muted' || tone === 'on-ink-muted'
    ? 'font-sora'
    : 'font-sora-medium';
}

export interface AppTextProps extends TextProps {
  variant?: keyof typeof textVariants;
  tone?: keyof typeof textTones;
}

/** All text in the design system. `className` is for layout; use `variant` and `tone` for looks. */
export function AppText({ variant = 'body', tone = 'ink', className, ...props }: AppTextProps) {
  return (
    <Text
      // Large system text would break fixed heights (tab bar, tiles, chart labels): cap it.
      maxFontSizeMultiplier={1.3}
      className={clsx(fontFamily(variant, tone), textVariants[variant], textTones[tone], className)}
      {...props}
    />
  );
}
