/**
 * OVERTAKE design tokens: the single source for colours, spacing, shape and type.
 * Values mirror docs/design/design-system.md exactly; change the look here, nowhere else.
 */

/** §1 Colour. Lime (`accent`) is always paired with black `ink` text, never white. */
export const colors = {
  paper: '#ECEAE3',
  ink: '#0A0A0A',
  accent: '#D4FF1F',
  muted: '#5A5A55',
  paperDeep: '#CFCCC2',
  danger: '#B3261E',
  success: '#1B6E31',
} as const;

/** §3 Spacing scale (dp). Screen side margin is `space.lg` (16). */
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

/** §3 Border widths (dp): main = 3 px solid ink, dividers/list rows = 2 px. */
export const border = { main: 3, divider: 2 } as const;

/** §3 Everything is square. */
export const radius = 0;

/** §3 Hard shadow: solid ink block offset right and down, no blur. */
export const shadow = { offset: 6 } as const;

/**
 * Font family names as registered by `useAppFonts` (see fonts.ts).
 * Display uses Archivo Black until the DX Brutalist licence is checked and the font added.
 */
export const fontFamily = {
  display: 'ArchivoBlack',
  mono: 'SpaceMono',
  monoBold: 'SpaceMono-Bold',
} as const;

/**
 * §2 Type scale (size / line height in dp). `stat` defaults to 32 (spec range 24-38) and
 * `label` to 12 (spec range 11-13; tab labels use 11).
 */
export const type = {
  hero: { fontFamily: fontFamily.display, fontSize: 120, lineHeight: 114 },
  h1: { fontFamily: fontFamily.display, fontSize: 44, lineHeight: 42 },
  h2: { fontFamily: fontFamily.display, fontSize: 26, lineHeight: 28 },
  stat: { fontFamily: fontFamily.display, fontSize: 32, lineHeight: 32 },
  body: { fontFamily: fontFamily.mono, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fontFamily.monoBold, fontSize: 12, lineHeight: 16 },
} as const;

const HEX_COLOUR = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;

/** WCAG 2.x relative luminance of an sRGB `#RRGGBB` colour. */
function relativeLuminance(hex: string): number {
  const match = HEX_COLOUR.exec(hex);
  if (!match) {
    throw new Error(`Invalid hex colour: ${hex}`);
  }
  const [r, g, b] = match.slice(1).map((channel) => {
    const value = parseInt(channel, 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two `#RRGGBB` colours (1 = none, 21 = black on white). */
export function contrastRatio(fg: string, bg: string): number {
  const a = relativeLuminance(fg);
  const b = relativeLuminance(bg);
  const [lighter, darker] = a > b ? [a, b] : [b, a];
  return (lighter + 0.05) / (darker + 0.05);
}
