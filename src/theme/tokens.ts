/* Generated from the Nightstand design system tokens (tokens.json). Do not edit by hand. */

export const palette = {
  "graphite50": "#f7f5f1",
  "graphite100": "#eeebe6",
  "graphite200": "#dbd7d1",
  "graphite300": "#c1bdb7",
  "graphite400": "#9f9b94",
  "graphite500": "#7e7a73",
  "graphite600": "#5e5a55",
  "graphite700": "#433f3a",
  "graphite800": "#292622",
  "graphite900": "#161310",
  "graphite950": "#080705",
  "brass50": "#fcf4e6",
  "brass100": "#f8e5c7",
  "brass200": "#eecf9c",
  "brass300": "#e0b771",
  "brass400": "#cf9f46",
  "brass500": "#b78520",
  "brass600": "#966c13",
  "brass700": "#765406",
  "brass800": "#573d06",
  "brass900": "#3a2805",
  "brass950": "#221602",
  "ember50": "#ffe9e5",
  "ember100": "#facfc8",
  "ember200": "#f2a89c",
  "ember300": "#ef8070",
  "ember400": "#e86152",
  "ember500": "#da4336",
  "ember600": "#be241b",
  "ember700": "#920c08",
  "ember800": "#6c0a07",
  "ember900": "#400503",
  "ember950": "#1d0101",
  "sage50": "#ecf9ee",
  "sage100": "#d6f0da",
  "sage200": "#b4e2bc",
  "sage300": "#8ed09c",
  "sage400": "#69ba7c",
  "sage500": "#4d9d61",
  "sage600": "#38804b",
  "sage700": "#2b6339",
  "sage800": "#1e4729",
  "sage900": "#122d19",
  "sage950": "#07180b",
  "saffron50": "#fff2e4",
  "saffron100": "#ffe2c6",
  "saffron200": "#ffcc98",
  "saffron300": "#feb263",
  "saffron400": "#f19b37",
  "saffron500": "#d6810c",
  "saffron600": "#ae6700",
  "saffron700": "#874e00",
  "saffron800": "#613700",
  "saffron900": "#3f2404",
  "saffron950": "#221202",
  "signal50": "#ffeded",
  "signal100": "#fed6d8",
  "signal200": "#f7b3b7",
  "signal300": "#f18790",
  "signal400": "#e75e70",
  "signal500": "#d23855",
  "signal600": "#b21f41",
  "signal700": "#8e1331",
  "signal800": "#681023",
  "signal900": "#440c16",
  "signal950": "#250509",
  "slate50": "#eff6fb",
  "slate100": "#d9ebf7",
  "slate200": "#b9daee",
  "slate300": "#92c2df",
  "slate400": "#6ba7c9",
  "slate500": "#4c8baf",
  "slate600": "#357090",
  "slate700": "#235671",
  "slate800": "#173c50",
  "slate900": "#0e2735",
  "slate950": "#05131c"
} as const;

export const darkColors = {
  "canvas": "#000000",
  "surface1": "#161310",
  "surface2": "#292622",
  "hairline": "#292622",
  "borderStrong": "#7e7a73",
  "ink": "#eeebe6",
  "inkMuted": "#9f9b94",
  "clock": "#f8e5c7",
  "accent": "#cf9f46",
  "onAccent": "#080705",
  "focus": "#e0b771",
  "success": "#69ba7c",
  "warning": "#f19b37",
  "danger": "#e75e70",
  "info": "#92c2df",
  "scrim": "rgba(0,0,0,0.64)"
};

export const nightColors = {
  "canvas": "#000000",
  "surface1": "#1d0101",
  "surface2": "#400503",
  "hairline": "#400503",
  "borderStrong": "#be241b",
  "ink": "#e86152",
  "inkMuted": "#da4336",
  "clock": "#be241b",
  "accent": "#e86152",
  "onAccent": "#000000",
  "focus": "#ef8070",
  "success": "#e86152",
  "warning": "#e86152",
  "danger": "#ef8070",
  "info": "#e86152",
  "scrim": "rgba(0,0,0,0.72)"
};

export const lightColors = {
  "canvas": "#eeebe6",
  "surface1": "#f7f5f1",
  "surface2": "#dbd7d1",
  "hairline": "#c1bdb7",
  "borderStrong": "#7e7a73",
  "ink": "#161310",
  "inkMuted": "#5e5a55",
  "clock": "#080705",
  "accent": "#765406",
  "onAccent": "#fcf4e6",
  "focus": "#966c13",
  "success": "#2b6339",
  "warning": "#874e00",
  "danger": "#b21f41",
  "info": "#357090",
  "scrim": "rgba(30,27,24,0.4)"
};

export type ColorTokens = typeof darkColors;

export const space = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64, 20: 80, 24: 96 } as const;

export const radius = { none: 0, xs: 2, sm: 6, md: 12, lg: 20, xl: 28, full: 9999 } as const;

export const opacity = { ambient: 1, dim: 0.6, night: 0.45, disabled: 0.38 } as const;

export const fonts = {
  displayLight: 'BigShouldersDisplay-Light',
  display: 'BigShouldersDisplay-Regular',
  displayMedium: 'BigShouldersDisplay-Medium',
  displaySemiBold: 'BigShouldersDisplay-SemiBold',
  text: 'AtkinsonHyperlegibleNext-Regular',
  textSemiBold: 'AtkinsonHyperlegibleNext-SemiBold',
} as const;

export const type = {
  clockHero: { fontFamily: fonts.displayLight, fontSize: 240, lineHeight: 197 },
  clockHalf: { fontFamily: fonts.displayLight, fontSize: 160, lineHeight: 131 },
  clockSmall: { fontFamily: fonts.display, fontSize: 96, lineHeight: 82 },
  displayLg: { fontFamily: fonts.displayMedium, fontSize: 56, lineHeight: 53 },
  displayMd: { fontFamily: fonts.displaySemiBold, fontSize: 40, lineHeight: 40 },
  titleLg: { fontFamily: fonts.textSemiBold, fontSize: 28, lineHeight: 34 },
  titleMd: { fontFamily: fonts.textSemiBold, fontSize: 22, lineHeight: 28 },
  bodyLg: { fontFamily: fonts.text, fontSize: 18, lineHeight: 26 },
  bodyMd: { fontFamily: fonts.text, fontSize: 16, lineHeight: 24 },
  labelMd: { fontFamily: fonts.textSemiBold, fontSize: 14, lineHeight: 18, letterSpacing: 0.3 },
  caption: { fontFamily: fonts.text, fontSize: 12, lineHeight: 16, letterSpacing: 0.36 },
} as const;

/** Durations in ms. Easing: out = (0.16, 1, 0.3, 1), standard = (0.45, 0, 0.55, 1). */
export const motion = { fast: 150, base: 250, slow: 400, fade: 1200 } as const;
