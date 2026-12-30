import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { colors, darkColors, darkOverrides, radiusPill, sizes } from './tokens';

const css = readFileSync(join(process.cwd(), 'src/global.css'), 'utf8');

const darkStart = css.indexOf('@media (prefers-color-scheme: dark)');
const lightCss = css.slice(0, darkStart);
const darkCss = css.slice(darkStart);

function cssColors(source: string) {
  const found: Record<string, string> = {};
  for (const [, name, value] of source.matchAll(/--color-([a-z-]+):\s*([^;]+);/g)) {
    if (name && value && name !== '*') found[name] = value.trim();
  }
  return found;
}

describe('design tokens', () => {
  it('keeps the native color values identical to global.css', () => {
    expect(colors).toEqual(cssColors(lightCss));
  });

  it('keeps the dark overrides identical to the dark block of global.css', () => {
    expect(darkStart).toBeGreaterThan(0);
    expect(darkOverrides).toEqual(cssColors(darkCss));
    expect(Object.keys(darkColors)).toEqual(Object.keys(colors));
  });

  // react-native-css reads any line-height that reaches it through var() (which every
  // Tailwind text-* utility does) as a multiple of the font size, so 24px became 24 × 16 = 384
  // on native. Line heights must be unitless ratios; this checks each one still lands on its px.
  it('writes line heights as ratios that resolve to the intended px', () => {
    const intendedPx: Record<string, number> = {
      avatar: 40,
      hero: 48,
      display: 28,
      heading: 24,
      title: 22,
      'module-title': 20,
      body: 20,
      'body-strong': 20,
      caption: 20,
      'caption-strong': 20,
      button: 20,
      label: 16,
      'tile-title': 16,
    };
    const found: Record<string, number> = {};
    for (const [, name, ratio] of css.matchAll(/--text-([a-z-]+)--line-height:\s*([^;]+);/g)) {
      expect(ratio).toMatch(/^\d+(\.\d+)?$/);
      const size = css.match(new RegExp(`--text-${name}:\\s*(\\d+)px;`))?.[1];
      found[name!] = Math.round(Number(ratio) * Number(size) * 100) / 100;
    }
    expect(found).toEqual(intendedPx);
  });

  it('keeps the native sizes identical to global.css', () => {
    expect(css).toContain(`--spacing-tabbar: ${sizes.tabBar}px;`);
    expect(css).toContain(`--radius-pill: ${radiusPill}px;`);
  });
});
