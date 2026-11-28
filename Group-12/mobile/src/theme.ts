// MedSathi design tokens. Keep values identical to web/src/styles/tokens.css (see docs/DESIGN.md).

export const palettes = {
  light: {
    bg: '#F7F3EC', surface: '#FFFDF8', text: '#1E2A2F', textMuted: '#45545A',
    accent: '#9E3F24', onAccent: '#FFFDF8', line: '#DDD3C2', border: '#7A6E5C',
    success: '#285C32', warning: '#6E4A00', danger: '#8F1D1D', focus: '#14567F',
  },
  dark: {
    bg: '#211D1A', surface: '#2C2723', text: '#F3ECE1', textMuted: '#CBC1B3',
    accent: '#F09A76', onAccent: '#211D1A', line: '#453E37', border: '#968A7B',
    success: '#97D19F', warning: '#EBC269', danger: '#FFA69C', focus: '#93CAF0',
  },
  highContrast: {
    bg: '#000000', surface: '#000000', text: '#FFFFFF', textMuted: '#FFFFFF',
    accent: '#FFFFFF', onAccent: '#000000', line: '#FFFFFF', border: '#FFFFFF',
    success: '#8CFF9A', warning: '#FFD400', danger: '#FFB8B0', focus: '#FFD400',
  },
} as const;

export type Palette = { [K in keyof (typeof palettes)['light']]: string };

export const fontSizes = { small: 16, body: 18, large: 22, title: 28, display: 40 } as const;
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 24, 6: 32, 7: 48 } as const;
export const radius = { control: 6, card: 14 } as const;
export const touch = 48;
// Font family names to register with the font loader.
export const fonts = {
  heading: 'Fraunces_600SemiBold',
  body: 'AtkinsonHyperlegible_400Regular',
  bodyBold: 'AtkinsonHyperlegible_700Bold',
} as const;

export function getTheme(
  mode: 'light' | 'dark' | 'system',
  highContrast: boolean,
  textScale: number,
  systemScheme: 'light' | 'dark',
) {
  const scheme = mode === 'system' ? systemScheme : mode;
  const colors: Palette = palettes[highContrast ? 'highContrast' : scheme];
  const scale = Math.min(2, Math.max(1, textScale));
  const text = Object.fromEntries(
    Object.entries(fontSizes).map(([k, v]) => [k, Math.round(v * scale)]),
  ) as Record<keyof typeof fontSizes, number>;
  return { colors, text, space, radius, touch, fonts };
}
