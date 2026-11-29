import { border, colors, contrastRatio, radius, shadow, space, type } from '../tokens';

describe('contrastRatio (WCAG relative luminance)', () => {
  it('returns 21 for black on white and 1 for identical colours', () => {
    expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrastRatio('#ECEAE3', '#ECEAE3')).toBeCloseTo(1, 5);
  });

  it('gives the same ratio whichever colour is in front', () => {
    expect(contrastRatio(colors.ink, colors.accent)).toBeCloseTo(
      contrastRatio(colors.accent, colors.ink),
      10,
    );
  });

  it('rejects values that are not #RRGGBB hex colours', () => {
    expect(() => contrastRatio('lime', '#FFFFFF')).toThrow('Invalid hex colour: lime');
  });
});

describe('colour tokens', () => {
  it('use the exact hex values from design-system.md §1', () => {
    expect(colors).toEqual({
      paper: '#ECEAE3',
      ink: '#0A0A0A',
      accent: '#D4FF1F',
      muted: '#5A5A55',
      paperDeep: '#CFCCC2',
      danger: '#B3261E',
      success: '#1B6E31',
    });
  });

  it.each([
    ['ink', 'paper'],
    ['muted', 'paper'],
    ['ink', 'accent'],
    ['danger', 'paper'],
    ['success', 'paper'],
    ['paper', 'danger'],
    ['accent', 'ink'],
  ] as const)('%s text on %s meets 4.5:1', (fg, bg) => {
    expect(contrastRatio(colors[fg], colors[bg])).toBeGreaterThanOrEqual(4.5);
  });
});

describe('shape, spacing and type tokens', () => {
  it('keep every corner square', () => {
    expect(radius).toBe(0);
  });

  it('match design-system.md §2-3', () => {
    expect(space).toEqual({ xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 });
    expect(border).toEqual({ main: 3, divider: 2 });
    expect(shadow).toEqual({ offset: 6 });
    expect(type.hero).toMatchObject({ fontSize: 120, lineHeight: 114 });
    expect(type.h1).toMatchObject({ fontSize: 44, lineHeight: 42 });
    expect(type.h2).toMatchObject({ fontSize: 26, lineHeight: 28 });
    expect(type.body).toMatchObject({ fontSize: 14, lineHeight: 20 });
    expect(type.label.lineHeight).toBe(16);
  });
});
